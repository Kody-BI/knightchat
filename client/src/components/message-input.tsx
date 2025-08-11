import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { sendMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid";

interface MessageInputProps {
  chatId?: string;
  characterId?: string;
  show: boolean;
}

export default function MessageInput({ chatId, characterId, show }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [, setLocation] = useLocation();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!characterId) throw new Error("No character selected");

      // Get existing messages for context
      const existingMessages = chatId 
        ? (queryClient.getQueryData(["/api/chats", chatId]) as any)?.messages || []
        : [];

      const messageHistory = existingMessages.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Add the new user message
      messageHistory.push({ role: "user" as const, content });

      return sendMessage(messageHistory, characterId, chatId);
    },
    onMutate: async (content: string) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["/api/chats", chatId] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(["/api/chats", chatId]);

      // Create optimistic user message
      const userMessage = {
        id: nanoid(),
        role: "user" as const,
        content,
        createdAt: new Date().toISOString(),
      };

      // Create loading placeholder for champion response
      const loadingMessage = {
        id: `loading-${nanoid()}`,
        role: "assistant" as const,
        content: "...",
        createdAt: new Date().toISOString(),
        isLoading: true,
      };

      // Optimistically update the cache for existing chats
      if (chatId) {
        queryClient.setQueryData(["/api/chats", chatId], (old: any) => {
          if (!old) return old;
          return {
            ...old,
            messages: [...old.messages, userMessage, loadingMessage]
          };
        });
      } else {
        // For new conversations, create a temporary optimistic chat
        const tempChatId = `temp-${nanoid()}`;
        queryClient.setQueryData(["/api/chats", tempChatId], {
          chat: {
            id: tempChatId,
            title: `Chat with ${characterId}`,
            characterId,
            createdAt: new Date().toISOString(),
          },
          messages: [userMessage, loadingMessage]
        });
      }

      return { previousData, userMessage, loadingMessage };
    },
    onSuccess: (response, content, context) => {
      // Update the URL if we got a new chat ID
      if (response.chatId && !chatId) {
        setLocation(`/chat/${response.chatId}`);
      }
      
      // Remove the loading message and replace with actual response
      const currentChatId = response.chatId || chatId;
      if (currentChatId && context) {
        queryClient.setQueryData(["/api/chats", currentChatId], (old: any) => {
          if (!old) return old;
          
          // Remove the loading message and add the real response
          const messagesWithoutLoading = old.messages.filter((msg: any) => 
            msg.id !== context.loadingMessage.id
          );
          
          // Add the actual assistant response
          const actualResponse = {
            id: nanoid(),
            role: "assistant" as const,
            content: response.message,
            createdAt: new Date().toISOString(),
          };
          
          return {
            ...old,
            messages: [...messagesWithoutLoading, actualResponse]
          };
        });
      }
      
      // Invalidate and refetch chat data for consistency
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      if (currentChatId) {
        queryClient.invalidateQueries({ queryKey: ["/api/chats", currentChatId] });
      }
      
      // Message already cleared in handleSubmit
    },
    onError: (error, content, context) => {
      // Revert to previous state on error
      if (chatId && context?.previousData) {
        queryClient.setQueryData(["/api/chats", chatId], context.previousData);
      }
      
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !sendMessageMutation.isPending) {
      const messageToSend = message.trim();
      setMessage(""); // Clear input immediately
      sendMessageMutation.mutate(messageToSend);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [message]);

  return (
    <div className={cn("input-container", show && "show")}>
      <form onSubmit={handleSubmit}>
        <div className="input-wrapper">
          <textarea
            ref={textareaRef}
            className="message-input"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={sendMessageMutation.isPending}
          />
          <button
            type="submit"
            className="send-btn"
            disabled={!message.trim() || sendMessageMutation.isPending}
          >
            <Send size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
