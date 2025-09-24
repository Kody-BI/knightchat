import { useEffect, useRef, useState } from "react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";
import TypingText from "./typing-text";
import LoadingDots from "./loading-dots";
// AudioPlayer removed - using greeting system instead
import { queryClient } from "@/lib/queryClient";
import { detectMood, getDefaultMood, detectMoodFromResponse } from "@/lib/moodDetection";
// Audio is handled by greeting system, not per-message sounds


interface ChatMessagesProps {
  chatId?: string;
  characterId?: string;
  messages: Message[];
  newlyGeneratedMessageId?: string; // ID of message that should have typing effect
  onTypingComplete?: () => void;
  currentMood?: any; // Pass mood from parent to sync with header
}

// Audio state interface removed - using greeting system instead

export default function ChatMessages({ characterId, messages, newlyGeneratedMessageId, onTypingComplete, currentMood }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [typingCompletedIds, setTypingCompletedIds] = useState<Set<string>>(new Set());
  const [messageContentMap, setMessageContentMap] = useState<Map<string, string>>(new Map());
  // Audio state removed - using greeting system instead


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Retrieve actual content from sessionStorage for typing messages
  useEffect(() => {
    if (newlyGeneratedMessageId) {
      const storedContent = sessionStorage.getItem(`typing-content-${newlyGeneratedMessageId}`);
      if (storedContent && !messageContentMap.has(newlyGeneratedMessageId)) {
        setMessageContentMap(prev => new Map(prev).set(newlyGeneratedMessageId, storedContent));
      }
    }
  }, [newlyGeneratedMessageId, messageContentMap]);


  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      // Clear all typing content from sessionStorage when component unmounts
      Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith('typing-content-')) {
          sessionStorage.removeItem(key);
        }
      });
    };
  }, []);
  
  // Sound generation removed - using greeting audio system instead
  
  // Auto sound generation removed - using greeting audio system instead

  const character = characterId ? characters.find(c => c.id === characterId) : null;

  const formatTime = (dateString?: string | Date) => {
    if (!dateString) return '';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleTypingComplete = (messageId: string) => {
    const finalContent = messageContentMap.get(messageId);
    
    // Update localStorage and React Query cache with final content
    if (finalContent) {
      // Update localStorage with content and mood
      const chats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
      chats.forEach((chat: any) => {
        chat.messages?.forEach((msg: any) => {
          if (msg.id === messageId) {
            msg.content = finalContent;
            // Preserve mood if it exists
            if (!msg.mood && msg.role === 'assistant') {
              // Detect mood for localStorage persistence
              const character = characters.find(c => c.id === chat.characterId);
              if (character?.moods) {
                const detectedMood = detectMoodFromResponse(finalContent, character);
                msg.mood = detectedMood ? detectedMood.name : "default";
              }
            }
          }
        });
      });
      localStorage.setItem('brutal-knights-chats', JSON.stringify(chats));
      
      // Update React Query cache so the UI shows the content
      const currentChatId = chats.find((c: any) => 
        c.messages?.some((m: any) => m.id === messageId)
      )?.id;
      
      if (currentChatId) {
        queryClient.setQueryData(["/api/chats", currentChatId], (old: any) => {
          if (!old?.chat) return old;
          const updatedMessages = old.chat.messages.map((msg: any) => {
            if (msg.id === messageId) {
              return { ...msg, content: finalContent };
            }
            return msg;
          });
          return {
            ...old,
            chat: { ...old.chat, messages: updatedMessages }
          };
        });
      }
      
      sessionStorage.removeItem(`typing-content-${messageId}`);
    }
    
    // Mark typing as completed FIRST
    setTypingCompletedIds(prev => new Set(prev).add(messageId));
    
    // Clean up immediately since typing shows full content at end
    setMessageContentMap(prev => {
      const newMap = new Map(prev);
      newMap.delete(messageId);
      return newMap;
    });
    
    // CRITICAL: Notify parent that typing is complete immediately
    // This re-enables the input field
    onTypingComplete?.();
    
    // Force React Query refresh to ensure content persists
    queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
  };

  return (
    <div className="chat-messages">
      {/* Messages container with padding for external header */}
      <div className="messages-container" style={{ paddingTop: 'var(--knight-header-height)' }}>
        {/* Conversation intro removed - now in header */}
      
      {messages.map((message, index) => (
        <div
          key={message.id || `message-${index}`}
          className={`message ${message.role === "user" ? "user" : ""}`}
        >
          {message.role === "user" ? (
            <img 
              src="/attached_assets/user-placeholder-avatar.png" 
              alt="You" 
              className="message-avatar user-message"
            />
          ) : (
            (() => {
              // Find the user message that triggered this assistant response
              const messageIndex = messages.indexOf(message);
              const userMessages = messages.slice(0, messageIndex).filter(m => m.role === "user");
              const triggeringUserMessage = userMessages[userMessages.length - 1];
              
              let avatarSrc = character?.avatar?.replace('@assets/', '/attached_assets/') || '/attached_assets/user-placeholder-avatar.png';
              let moodName = "default";
              
              // REPLY PORTRAITS: Always use stored mood or detect from content - NEVER use current header mood
              if (character?.moods) {
                // For actively typing messages ONLY, sync with main header
                if (newlyGeneratedMessageId === message.id && currentMood && !currentMood.name.includes('sleeping')) {
                  avatarSrc = currentMood.avatar.replace('@assets/', '/attached_assets/');
                  moodName = currentMood.name;
                } else {
                  // For completed messages, use stored mood or detect from final content - NEVER sleeping
                  if ((message as any).mood && (message as any).mood !== 'sleeping') {
                    const storedMood = character.moods.find(m => m.name === (message as any).mood);
                    if (storedMood) {
                      avatarSrc = storedMood.avatar.replace('@assets/', '/attached_assets/');
                      moodName = storedMood.name;
                    }
                  } else if (message.content) {
                    // Detect mood from final content and store it (exclude sleeping)
                    const responseMood = detectMoodFromResponse(message.content, character);
                    if (responseMood && responseMood.name !== 'sleeping') {
                      avatarSrc = responseMood.avatar.replace('@assets/', '/attached_assets/');
                      moodName = responseMood.name;
                      // Store mood in message for future consistency
                      (message as any).mood = responseMood.name;
                    } else {
                      // No mood detected, use default character portrait
                      avatarSrc = character.avatar.replace('@assets/', '/attached_assets/');
                      moodName = "default";
                      (message as any).mood = "default";
                    }
                  }
                }
              }
              
              return (
                <div className="relative">
                  <img 
                    src={avatarSrc} 
                    alt={`${character?.name || "Character"} - ${moodName}`} 
                    className="message-avatar character-message transition-all duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = character?.avatar?.replace('@assets/', '/attached_assets/') || '/attached_assets/user-placeholder-avatar.png';
                    }}
                  />
                  {/* Mood indicator glow effect for characters with mood system */}
                  {character?.moods && (
                    <div className="absolute -inset-0.5 rounded-full border border-purple-400/40 animate-pulse bg-gradient-to-r from-cyan-400/10 to-purple-400/10"></div>
                  )}
                </div>
              );
            })()
          )}
          <div className="message-wrapper">
            <div className="message-header">
              <span className="message-author">
                {message.role === "user" ? "You" : character?.name || "Character"}
              </span>
              <span className="message-time">
                {formatTime(message.createdAt)}
              </span>
            </div>
            <div className="message-content">
              {message.role === "assistant" ? (
                (message as any).isLoading ? (
                  <LoadingDots />
                ) : (
                  // Check if this message should use typing effect
                  newlyGeneratedMessageId && 
                  message.id === newlyGeneratedMessageId && 
                  !typingCompletedIds.has(message.id || '') && 
                  messageContentMap.has(message.id || '') && 
                  messageContentMap.get(message.id || '') ? (
                    <TypingText 
                      text={messageContentMap.get(message.id || '') || ""} 
                      delay={100} 
                      speed={30}
                      onComplete={() => {
                        if (message.id) {
                          handleTypingComplete(message.id);
                        }
                      }}
                    />
                  ) : (
                    // Always show regular content as fallback - prevents empty boxes
                    message.content || "..."
                  )
                )
              ) : (
                message.content
              )}
            </div>
            
            {/* Audio player removed - using greeting system instead */}
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
      </div>
    </div>
  );
}