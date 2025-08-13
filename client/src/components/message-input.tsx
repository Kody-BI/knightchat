import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { sendMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Send, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid";
import { characters } from "@/lib/characters";
import { format } from "date-fns";

interface MessageInputProps {
  chatId?: string;
  characterId?: string;
  show: boolean;
  onOptimisticMessage?: (userMessage: any, loadingMessage: any) => void;
  onNewMessageGenerated?: (messageId: string) => void;
  messages?: any[];
}

export default function MessageInput({ chatId, characterId, show, onOptimisticMessage, onNewMessageGenerated, messages = [] }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [, setLocation] = useLocation();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Export functionality
  const exportChat = () => {
    if (!messages.length || !characterId) return;

    const character = characters.find(c => c.id === characterId);
    if (!character) return;

    // Get the first message timestamp as start date
    const firstMessage = messages[0];
    const startDate = firstMessage ? new Date(firstMessage.createdAt) : new Date();
    const exportDate = new Date();

    // Group messages by date
    const messagesByDate: Record<string, any[]> = {};
    
    messages.forEach((msg) => {
      if (msg.isLoading) return; // Skip loading messages
      const msgDate = new Date(msg.createdAt);
      const dateKey = format(msgDate, 'MMMM d, yyyy');
      
      if (!messagesByDate[dateKey]) {
        messagesByDate[dateKey] = [];
      }
      messagesByDate[dateKey].push(msg);
    });

    // Create export content
    let exportContent = `Brutal Knights - Chat Export\n`;
    exportContent += `Knight: ${character.name} (${character.title})\n`;
    exportContent += `Started Chat: ${format(startDate, 'MMMM d, yyyy \'at\' h:mm a')}\n`;
    exportContent += `Export Date: ${format(exportDate, 'MMMM d, yyyy \'at\' h:mm a')}\n`;
    exportContent += `Total Messages: ${messages.filter(m => !m.isLoading).length}\n\n`;

    // Add messages organized by date
    Object.entries(messagesByDate).forEach(([dateKey, dateMessages]) => {
      exportContent += `=== ${dateKey} ===\n\n`;
      
      dateMessages.forEach((msg) => {
        const timestamp = format(new Date(msg.createdAt), '[hh:mm a]');
        const authorIcon = msg.role === 'user' ? '👤' : '⚔️';
        const authorName = msg.role === 'user' ? 'You' : character.name;
        
        exportContent += `${timestamp} ${authorIcon} ${authorName}: ${msg.content}\n\n`;
      });
    });

    exportContent += `---\nEnd of conversation`;

    // Download the file
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `brutal-knights-${character.name.toLowerCase().replace(/\s+/g, '-')}-${format(exportDate, 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Chat Exported",
      description: `Your conversation with ${character.name} has been downloaded.`,
    });
  };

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
      
      const currentChatId = response.chatId || chatId;
      
      // Store AI response in a hidden location for typing effect
      sessionStorage.setItem(`typing-content-${context.loadingMessageId}`, response.message);
      
      // Update React Query cache to remove loading and trigger typing
      if (currentChatId) {
        queryClient.setQueryData(["/api/chats", currentChatId], (old: any) => {
          if (!old?.chat) return old;
          const updatedMessages = old.chat.messages.map((msg: any) => {
            if (msg.id === context.loadingMessageId) {
              return {
                ...msg,
                isLoading: false, // Stop loading animation
                content: "" // Keep empty for typing effect
              };
            }
            return msg;
          });
          return {
            ...old,
            chat: {
              ...old.chat,
              messages: updatedMessages
            }
          };
        });
      } else {
        // For new chats, update optimistic state
        queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      }
      
      // Trigger typing effect
      onNewMessageGenerated?.(context.loadingMessageId);
      
      // Save to localStorage with empty content (typing will fill it)
      if (currentChatId) {
        const existingChats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
        let targetChat = existingChats.find((c: any) => c.id === currentChatId);
        
        if (targetChat && targetChat.messages) {
          targetChat.messages.forEach((msg: any) => {
            if (msg.id === context.loadingMessageId) {
              msg.isLoading = false;
              msg.content = ""; // Empty - typing will reveal content
            }
          });
          localStorage.setItem('brutal-knights-chats', JSON.stringify(existingChats));
        }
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
