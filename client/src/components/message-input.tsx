import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { sendMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Send, Settings, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid";
import { useCredit, getCreditData } from "@/lib/credits";
import { characters } from "@/lib/characters";
import { detectMoodFromResponse } from "@/lib/moodDetection";

interface MessageInputProps {
  chatId?: string;
  characterId?: string;
  show: boolean;
  onOptimisticMessage?: (userMessage: any, loadingMessage: any) => void;
  onNewMessageGenerated?: (messageId: string, detectedMood?: string) => void;
  onExportChat?: () => void;
  disabled?: boolean;
  isConversationTerminated?: boolean;
}

export default function MessageInput({ chatId, characterId, show, onOptimisticMessage, onNewMessageGenerated, onExportChat, disabled, isConversationTerminated }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [messagesInWindow, setMessagesInWindow] = useState(0);
  const [, setLocation] = useLocation();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get character name for placeholder
  const character = characters.find(c => c.id === characterId);
  const characterName = character?.name || "Knight";

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { content: string; loadingMessageId: string; tempChatId?: string }) => {
      const { content, loadingMessageId, tempChatId } = data;
      if (!characterId) throw new Error("No character selected");

      // Wait a moment to ensure UI has updated
      await new Promise(resolve => setTimeout(resolve, 100));

      // Get existing messages for context (excluding loading messages)
      const existingMessages = chatId 
        ? (queryClient.getQueryData(["/api/chats", chatId]) as any)?.chat?.messages || []
        : tempChatId 
          ? JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]')
              .find((c: any) => c.id === tempChatId)?.messages?.filter((msg: any) => !msg.isLoading) || []
          : [];

      const messageHistory = existingMessages
        .filter((msg: any) => !msg.isLoading)
        .map((msg: any) => ({
          role: msg.role,
          content: msg.content,
        }));

      // For temp chats, don't add the user message again as it's already in localStorage
      // For existing chats, add the user message to the history for the API call
      if (!tempChatId) {
        messageHistory.push({ role: "user" as const, content });
      }

      const result = await sendMessage(messageHistory, characterId, tempChatId || chatId);
      return { ...result, loadingMessageId, tempChatId };
    },
    onMutate: async (data: { content: string; loadingMessageId: string }) => {
      // This runs BEFORE the API call, just return the data we need
      return { loadingMessageId: data.loadingMessageId };
    },
    onSuccess: (response, content, context) => {
      const currentChatId = response.chatId || chatId;
      
      // Handle new chat creation - replace temp chat with real one
      if (response.chatId && !chatId) {
        // Update URL to real chat ID
        setLocation(`/chat/${response.chatId}`);
        
        // Replace temp chat in localStorage with real chat
        const existingChats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
        const tempChatIndex = existingChats.findIndex((c: any) => c.id.startsWith('temp-'));
        
        if (tempChatIndex !== -1) {
          // Update the temp chat with real ID
          existingChats[tempChatIndex] = {
            ...existingChats[tempChatIndex],
            id: response.chatId
          };
          localStorage.setItem('brutal-knights-chats', JSON.stringify(existingChats));
          
          // Invalidate sidebar query to refresh with new chat ID
          queryClient.invalidateQueries({ queryKey: ["/api/chats"], exact: true });
        }
      }
      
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
        // For new chats, only invalidate sidebar to refresh chat list
        // DO NOT invalidate the specific chat to prevent message loss
        queryClient.invalidateQueries({ queryKey: ["/api/chats"], exact: true });
      }
      
      // Detect and store mood from response
      const character = characters.find(c => c.id === characterId);
      let detectedMood = "default";
      if (character?.moods && response.message) {
        const mood = detectMoodFromResponse(response.message, character);
        detectedMood = mood ? mood.name : "default";
      }

      // Trigger typing effect and pass detected mood for immediate header update
      onNewMessageGenerated?.(context.loadingMessageId, detectedMood);
      
      // Save to localStorage with empty content and mood (typing will fill content)
      if (currentChatId) {
        const existingChats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
        let targetChat = existingChats.find((c: any) => c.id === currentChatId);
        
        if (targetChat && targetChat.messages) {
          targetChat.messages.forEach((msg: any) => {
            if (msg.id === context.loadingMessageId) {
              msg.isLoading = false;
              msg.content = ""; // Empty - typing will reveal content
              msg.mood = detectedMood; // Store mood as string
            }
          });
          localStorage.setItem('brutal-knights-chats', JSON.stringify(existingChats));
        }
      }
      
      // Reset mutation state after 3 seconds to prevent stale state
      setTimeout(() => {
        sendMessageMutation.reset();
      }, 3000);
    },
    onError: (error, content, context) => {
      // Handle error - but DO NOT invalidate query to prevent message loss
      // Instead, just show error and let user retry
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if conversation is terminated
    if (isConversationTerminated) {
      toast({
        title: "Conversation ended",
        description: "This conversation has been terminated and cannot continue.",
        variant: "destructive",
      });
      return;
    }
    
    // Check if user is on cooldown
    if (isOnCooldown) {
      toast({
        title: "Slow down there!",
        description: `Please wait ${cooldownSeconds} seconds before sending another message.`,
        variant: "destructive",
      });
      return;
    }
    
    // Check rate limit
    if (!checkRateLimit()) {
      toast({
        title: "Rate limit reached",
        description: `You've sent ${RATE_LIMIT} messages in the last minute. Please wait a moment.`,
        variant: "destructive",
      });
      startCooldown();
      return;
    }

    // Check daily credits
    const creditData = getCreditData();
    if (creditData.credits <= 0) {
      toast({
        title: "Daily limit reached",
        description: "You've used all your daily credits. They will reset at midnight.",
        variant: "destructive",
      });
      return;
    }
    
    if (message.trim() && !sendMessageMutation.isPending) {
      // Add timestamp for rate limiting
      addMessageTimestamp();
      
      // Use a credit
      if (!useCredit()) {
        toast({
          title: "No credits remaining",
          description: "You've reached your daily message limit.",
          variant: "destructive",
        });
        return;
      }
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
        // For new chats, immediately create optimistic chat in localStorage
        const tempChatId = `temp-${nanoid()}`;
        const optimisticChat = {
          id: tempChatId,
          characterId: characterId!,
          title: messageToSend.length > 30 ? messageToSend.substring(0, 30) + "..." : messageToSend,
          createdAt: new Date().toISOString(),
          messages: [userMessage, loadingMessage]
        };
        
        // Add to localStorage immediately so it appears in sidebar
        const existingChats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
        existingChats.unshift(optimisticChat); // Add to beginning of list
        localStorage.setItem('brutal-knights-chats', JSON.stringify(existingChats));
        
        // Navigate to the temp chat immediately
        setLocation(`/chat/${tempChatId}`);
        
        // Invalidate sidebar query to show the new chat
        queryClient.invalidateQueries({ queryKey: ["/api/chats"], exact: true });
        
        // Trigger typing effect with loading message ID initially
        onOptimisticMessage(userMessage, loadingMessage);
      }

      // THEN make the API call (but pass the tempChatId if we created one)
      const tempChatId = chatId ? undefined : (() => {
        const chats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
        return chats.length > 0 ? chats[0].id : undefined;
      })();
      
      sendMessageMutation.mutate({
        content: messageToSend,
        loadingMessageId: loadingMessage.id,
        tempChatId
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

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.export-menu-container')) {
        setShowExportMenu(false);
      }
    };

    if (showExportMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showExportMenu]);

  // Focus textarea when Knight stops thinking
  useEffect(() => {
    if (!disabled && textareaRef.current) {
      // Small delay to ensure DOM has updated
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [disabled]);

  // Rate limiting logic
  const RATE_LIMIT = 6; // messages per minute
  const COOLDOWN_DURATION = 15; // seconds
  
  const checkRateLimit = () => {
    const now = Date.now();
    const storageKey = `rateLimit_${chatId || 'new'}`;
    const timestamps = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    // Remove timestamps older than 1 minute
    const oneMinuteAgo = now - 60 * 1000;
    const recentMessages = timestamps.filter((ts: number) => ts > oneMinuteAgo);
    
    setMessagesInWindow(recentMessages.length);
    
    if (recentMessages.length >= RATE_LIMIT) {
      return false; // Rate limit exceeded
    }
    
    return true; // Can send message
  };

  const addMessageTimestamp = () => {
    const now = Date.now();
    const storageKey = `rateLimit_${chatId || 'new'}`;
    const timestamps = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    // Add current timestamp and clean old ones
    const oneMinuteAgo = now - 60 * 1000;
    const updatedTimestamps = [...timestamps.filter((ts: number) => ts > oneMinuteAgo), now];
    
    localStorage.setItem(storageKey, JSON.stringify(updatedTimestamps));
    setMessagesInWindow(updatedTimestamps.length);
  };

  const startCooldown = () => {
    setIsOnCooldown(true);
    setCooldownSeconds(COOLDOWN_DURATION);
    
    const countdown = setInterval(() => {
      setCooldownSeconds(prev => {
        if (prev <= 1) {
          clearInterval(countdown);
          setIsOnCooldown(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Check rate limit on component mount and when chatId changes
  useEffect(() => {
    if (chatId) {
      checkRateLimit();
    }
  }, [chatId]);

  // Refresh rate limit display every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isOnCooldown) {
        checkRateLimit();
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [isOnCooldown, chatId]);

  return (
    <div className={cn("input-container", show && "show")}>
      <div className="input-with-settings">
        <form onSubmit={handleSubmit}>
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="message-input"
              placeholder={
                isConversationTerminated 
                  ? "This conversation has been terminated" 
                  : sendMessageMutation.isPending
                    ? `${characterName} is thinking...`
                    : disabled 
                    ? `${characterName} is typing...` 
                    : "Type your message..."
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={sendMessageMutation.isPending || disabled || isConversationTerminated}
            />
            <button
              type="submit"
              className="send-btn"
              disabled={!message.trim() || sendMessageMutation.isPending || isOnCooldown || disabled || isConversationTerminated}
            >
              <Send size={14} />
            </button>
          </div>
        </form>
        {chatId && (
          <div className="export-menu-container">
            <button
              type="button"
              className="export-btn"
              title="Export Chat"
              onClick={() => setShowExportMenu(!showExportMenu)}
            >
              <Settings size={16} />
            </button>
            {showExportMenu && (
              <div className="export-dropdown">
                <button 
                  className="export-dropdown-item"
                  onClick={() => {
                    setShowExportMenu(false);
                    onExportChat?.();
                  }}
                >
                  <Download size={12} />
                  Export Chat
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Rate limit status */}
      {isOnCooldown && !isConversationTerminated && (
        <div className="rate-limit-status">
          <span className="cooldown-text">
            Too many messages sent, try again in {cooldownSeconds}s
          </span>
        </div>
      )}
      
      {/* Termination status */}
      {isConversationTerminated && (
        <div className="rate-limit-status">
          <span className="termination-text">
            Conversation terminated - Input disabled
          </span>
        </div>
      )}
    </div>
  );
}
