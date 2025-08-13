import { useEffect, useRef, useState } from "react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";
import TypingText from "./typing-text";
import LoadingDots from "./loading-dots";
import { queryClient } from "@/lib/queryClient";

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

  const formatTime = (dateString?: string | Date) => {
    if (!dateString) return '';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="chat-messages">
      {/* Conversation header for empty chats */}
      {messages.length === 0 && character && (
        <div className="conversation-header">
          <div className="conversation-intro">
            <img 
              src={character.avatar?.replace('@assets/', '/attached_assets/') || '/attached_assets/user-placeholder-avatar.png'} 
              alt={character.name} 
              className="intro-avatar"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/attached_assets/user-placeholder-avatar.png';
              }}
            />
            <div className="intro-text">
              <h2 className="intro-title">{character.name}</h2>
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
            <img 
              src={character?.avatar?.replace('@assets/', '/attached_assets/') || '/attached_assets/user-placeholder-avatar.png'} 
              alt={character?.name || "Character"} 
              className="message-avatar character-message"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/attached_assets/user-placeholder-avatar.png';
              }}
            />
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
                  newlyGeneratedMessageId && message.id === newlyGeneratedMessageId && !typingCompletedIds.has(message.id || '') ? (
                    <TypingText 
                      text={messageContentMap.get(message.id || '') || ""} 
                      delay={100} 
                      speed={30}
                      onComplete={() => {
                        if (message.id) {
                          const finalContent = messageContentMap.get(message.id || '');
                          
                          // Update localStorage and React Query cache with final content
                          if (finalContent) {
                            // Update localStorage
                            const chats = JSON.parse(localStorage.getItem('brutal-knights-chats') || '[]');
                            chats.forEach((chat: any) => {
                              chat.messages?.forEach((msg: any) => {
                                if (msg.id === message.id) {
                                  msg.content = finalContent;
                                }
                              });
                            });
                            localStorage.setItem('brutal-knights-chats', JSON.stringify(chats));
                            
                            // Update React Query cache so the UI shows the content
                            const currentChatId = chats.find((c: any) => 
                              c.messages?.some((m: any) => m.id === message.id)
                            )?.id;
                            
                            if (currentChatId) {
                              queryClient.setQueryData(["/api/chats", currentChatId], (old: any) => {
                                if (!old?.chat) return old;
                                const updatedMessages = old.chat.messages.map((msg: any) => {
                                  if (msg.id === message.id) {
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
                            
                            sessionStorage.removeItem(`typing-content-${message.id}`);
                          }
                          
                          // Mark typing as completed FIRST
                          setTypingCompletedIds(prev => new Set(prev).add(message.id!));
                          
                          // Clean up immediately since typing shows full content at end
                          setMessageContentMap(prev => {
                            const newMap = new Map(prev);
                            newMap.delete(message.id!);
                            return newMap;
                          });
                          
                          // Notify parent that typing is complete
                          onTypingComplete?.();
                          
                          // Force React Query refresh to ensure content persists
                          queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
                        }
                      }}
                    />
                  ) : (
                    // Show regular content for existing messages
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
  );
}
