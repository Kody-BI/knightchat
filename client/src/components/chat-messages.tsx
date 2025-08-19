import { useEffect, useRef, useState } from "react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";
import TypingText from "./typing-text";
import LoadingDots from "./loading-dots";
import { queryClient } from "@/lib/queryClient";
import { detectMood, getDefaultMood } from "@/lib/moodDetection";
import { KnightHeaderDisplay } from "./knight-header-display";

interface ChatMessagesProps {
  chatId?: string;
  characterId?: string;
  messages: Message[];
  newlyGeneratedMessageId?: string; // ID of message that should have typing effect
  onTypingComplete?: () => void;
}

export default function ChatMessages({ characterId, messages, newlyGeneratedMessageId, onTypingComplete }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [typingCompletedIds, setTypingCompletedIds] = useState<Set<string>>(new Set());
  const [messageContentMap, setMessageContentMap] = useState<Map<string, string>>(new Map());
  const [currentMood, setCurrentMood] = useState<any>(null);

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

  const character = characterId ? characters.find(c => c.id === characterId) : null;

  // Detect mood for the most recent user message
  useEffect(() => {
    if (!character?.moods) return;
    
    // Find the last user message to determine current mood
    const lastUserMessage = messages.filter(m => m.role === "user").slice(-1)[0];
    if (lastUserMessage) {
      const detectedMood = detectMood(lastUserMessage.content, character);
      setCurrentMood(detectedMood);
    } else {
      // Default to first mood if no user messages yet
      setCurrentMood(character.moods[0] || null);
    }
  }, [messages, character]);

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
      // Update localStorage
      const chats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
      chats.forEach((chat: any) => {
        chat.messages?.forEach((msg: any) => {
          if (msg.id === messageId) {
            msg.content = finalContent;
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
      {/* Knight Header Display - Always visible at top */}
      {character && (
        <KnightHeaderDisplay 
          character={character} 
          currentMood={currentMood}
        />
      )}

      {/* Messages container with padding from header */}
      <div className="messages-container pt-6">
        {/* Conversation header for empty chats */}
        {messages.length === 0 && character && (
        <div className="conversation-header">
          <div className="conversation-intro">
            <div className="relative">
              <img 
                src={character.avatar?.replace('@assets/', '/attached_assets/') || '/attached_assets/user-placeholder-avatar.png'} 
                alt={character.name} 
                className="intro-avatar"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/attached_assets/user-placeholder-avatar.png';
                }}
              />

            </div>
            <div className="intro-text">
              <h2 className="intro-title mb-2">{character.name}</h2>
              <p className="intro-subtitle">{character.title}</p>
              <p className="intro-description">{character.lore}</p>

            </div>
          </div>
        </div>
      )}
      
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
              
              // Always show a mood portrait if character has moods
              if (character?.moods) {
                if (triggeringUserMessage) {
                  const detectedMood = detectMood(triggeringUserMessage.content, character);
                  if (detectedMood) {
                    avatarSrc = detectedMood.avatar.replace('@assets/', '/attached_assets/');
                    moodName = detectedMood.name;
                  } else {
                    // Default to laughing mood if no specific mood detected
                    const defaultMood = character.moods[0];
                    avatarSrc = defaultMood.avatar.replace('@assets/', '/attached_assets/');
                    moodName = defaultMood.name;
                  }
                } else {
                  // No triggering message, use first mood as default
                  const defaultMood = character.moods[0];
                  avatarSrc = defaultMood.avatar.replace('@assets/', '/attached_assets/');
                  moodName = defaultMood.name;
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
                  newlyGeneratedMessageId && message.id === newlyGeneratedMessageId && 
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
                    // Show regular content for existing messages or when no typing content
                    message.content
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