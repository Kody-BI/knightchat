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
  onOptimisticMessage?: (userMessage: any, loadingMessage: any) => void;
  onNewMessageGenerated?: (messageId: string) => void;
}

export default function MessageInput({ chatId, characterId, show, onOptimisticMessage, onNewMessageGenerated }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [, setLocation] = useLocation();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { content: string; loadingMessageId: string }) => {
      const { content, loadingMessageId } = data;
      if (!characterId) throw new Error("No character selected");

      // Wait a moment to ensure UI has updated
      await new Promise(resolve => setTimeout(resolve, 100));

      // Get existing messages for context (excluding loading messages)
      const existingMessages = chatId 
        ? (queryClient.getQueryData(["/api/chats", chatId]) as any)?.chat?.messages || []
        : [];

      const messageHistory = existingMessages
        .filter((msg: any) => !msg.isLoading)
        .map((msg: any) => ({
          role: msg.role,
          content: msg.content,
        }));

      // Add the new user message
      messageHistory.push({ role: "user" as const, content });

      const result = await sendMessage(messageHistory, characterId, chatId);
      return { ...result, loadingMessageId };
    },
    onMutate: async (data: { content: string; loadingMessageId: string }) => {
      // This runs BEFORE the API call, just return the data we need
      return { loadingMessageId: data.loadingMessageId };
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
          if (!old?.chat) return old;
          
          // Remove the loading message and add the real response
          const messagesWithoutLoading = old.chat.messages.filter((msg: any) => 
            msg.id !== context.loadingMessageId
          );
          
          // Add the actual assistant response
          const responseId = nanoid();
          const actualResponse = {
            id: responseId,
            role: "assistant" as const,
            content: response.message,
            createdAt: new Date().toISOString(),
          };
          
          // Notify parent that this message should have typing effect
          onNewMessageGenerated?.(responseId);
          
          return {
            ...old,
            chat: {
              ...old.chat,
              messages: [...messagesWithoutLoading, actualResponse]
            }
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
      // Handle error - invalidate query to refetch
      if (chatId) {
        queryClient.invalidateQueries({ queryKey: ["/api/chats", chatId] });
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
      
      // Create messages and update UI FIRST
      const userMessage = {
        id: nanoid(),
        role: "user" as const,
        content: messageToSend,
        createdAt: new Date().toISOString(),
      };

      const loadingMessage = {
        id: `loading-${nanoid()}`,
        role: "assistant" as const,
        content: "...",
        createdAt: new Date().toISOString(),
        isLoading: true,
      };

      // Update UI immediately
      if (chatId) {
        queryClient.setQueryData(["/api/chats", chatId], (old: any) => {
          if (!old?.chat) return old;
          return {
            ...old,
            chat: {
              ...old.chat,
              messages: [...old.chat.messages, userMessage, loadingMessage]
            }
          };
        });
      } else if (onOptimisticMessage) {
        onOptimisticMessage(userMessage, loadingMessage);
      }

      // THEN make the API call
      sendMessageMutation.mutate({
        content: messageToSend,
        loadingMessageId: loadingMessage.id
      });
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
