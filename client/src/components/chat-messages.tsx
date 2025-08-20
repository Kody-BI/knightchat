import { useEffect, useRef, useState } from "react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";
import TypingText from "./typing-text";
import LoadingDots from "./loading-dots";
import { queryClient } from "@/lib/queryClient";
import { detectMood, getDefaultMood, detectMoodFromResponse } from "@/lib/moodDetection";


interface ChatMessagesProps {
  chatId?: string;
  characterId?: string;
  messages: Message[];
  newlyGeneratedMessageId?: string; // ID of message that should have typing effect
  onTypingComplete?: () => void;
  currentMood?: any; // Pass mood from parent to sync with header
}

export default function ChatMessages({ characterId, messages, newlyGeneratedMessageId, onTypingComplete, currentMood }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [typingCompletedIds, setTypingCompletedIds] = useState<Set<string>>(new Set());
  const [messageContentMap, setMessageContentMap] = useState<Map<string, string>>(new Map());
  const [typingTrigger, setTypingTrigger] = useState<number>(0); // Force re-renders during typing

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
  
  // Monitor typing content changes and trigger re-renders for reply portraits
  useEffect(() => {
    if (!newlyGeneratedMessageId) return;
    
    const interval = setInterval(() => {
      const storedContent = sessionStorage.getItem(`typing-content-${newlyGeneratedMessageId}`);
      if (storedContent) {
        const currentContent = messageContentMap.get(newlyGeneratedMessageId);
        if (storedContent !== currentContent) {
          setMessageContentMap(prev => new Map(prev).set(newlyGeneratedMessageId, storedContent));
          setTypingTrigger(prev => prev + 1); // Force re-render for mood updates
        }
      }
    }, 200); // Check every 200ms
    
    return () => clearInterval(interval);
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
          key={`${message.id || `message-${index}`}-${newlyGeneratedMessageId === message.id ? typingTrigger : 0}`}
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
              
              // Use stored mood from message if available, otherwise detect from content
              if (character?.moods) {
                let contentToAnalyze = message.content;
                
                // For typing messages, use the stored typing content for immediate mood detection
                if (newlyGeneratedMessageId === message.id && messageContentMap.has(message.id || '')) {
                  contentToAnalyze = messageContentMap.get(message.id || '') || message.content;
                }
                
                if (contentToAnalyze) {
                  // Check if message has stored mood
                  if ((message as any).mood) {
                    const storedMood = character.moods.find(m => m.name === (message as any).mood);
                    if (storedMood) {
                      avatarSrc = storedMood.avatar.replace('@assets/', '/attached_assets/');
                      moodName = storedMood.name;
                    }
                  } else {
                    // Detect mood from content and store it (for new messages)
                    const responseMood = detectMoodFromResponse(contentToAnalyze, character);
                    if (responseMood) {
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
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
      </div>
    </div>
  );
}