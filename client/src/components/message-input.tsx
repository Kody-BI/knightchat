import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { sendMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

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
    onSuccess: (response) => {
      // Update the URL if we got a new chat ID
      if (response.chatId && !chatId) {
        setLocation(`/chat/${response.chatId}`);
      }
      
      // Invalidate and refetch chat data
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      if (response.chatId) {
        queryClient.invalidateQueries({ queryKey: ["/api/chats", response.chatId] });
      }
      
      setMessage("");
    },
    onError: (error) => {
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
      sendMessageMutation.mutate(message.trim());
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
