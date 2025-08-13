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
      
      // Store the AI response content separately and save message with empty content
      const currentChatId = response.chatId || chatId;
      const messageId = nanoid();
      
      // Store the actual AI response content in sessionStorage for typing
      sessionStorage.setItem(`typing-content-${messageId}`, response.message);
      
      // Create message with EMPTY content to prevent flash
      const assistantMessage = {
        id: messageId,
        role: "assistant" as const,
        content: "", // EMPTY - content will be revealed through typing
        createdAt: new Date().toISOString(),
      };

      // Save to localStorage with empty content
      if (currentChatId) {
        const existingChats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
        let targetChat = existingChats.find((c: any) => c.id === currentChatId);
        
        if (targetChat) {
          // Remove loading message and add real message with empty content
          targetChat.messages = targetChat.messages.filter((m: any) => !m.isLoading);
          targetChat.messages.push(assistantMessage);
        } else {
          // New chat
          const userMessage = {
            id: nanoid(),
            role: "user" as const,
            content: context.content,
            createdAt: new Date().toISOString(),
          };
          
          targetChat = {
            id: currentChatId,
            characterId,
            title: context.content.slice(0, 50) + (context.content.length > 50 ? "..." : ""),
            messages: [userMessage, assistantMessage],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          existingChats.push(targetChat);
        }
        
        localStorage.setItem('brutal-knights-chats', JSON.stringify(existingChats));
      }
      
      // Trigger typing effect
      onNewMessageGenerated?.(messageId);
      
      // Update React Query cache
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      if (currentChatId) {
        queryClient.invalidateQueries({ queryKey: ["/api/chats", currentChatId] });
      }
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
        // For new chats, trigger typing effect with loading message ID initially
        // The real message ID will be set when the response comes back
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
