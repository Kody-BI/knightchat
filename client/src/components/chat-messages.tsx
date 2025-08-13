import { useEffect, useRef, useState } from "react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";
import TypingText from "./typing-text";
import LoadingDots from "./loading-dots";

interface ChatMessagesProps {
  chatId?: string;
  characterId?: string;
  messages: Message[];
  newlyGeneratedMessageId?: string; // ID of message that should have typing effect
}

export default function ChatMessages({ characterId, messages, newlyGeneratedMessageId }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [typingCompletedIds, setTypingCompletedIds] = useState<Set<string>>(new Set());
  const [messageContentMap, setMessageContentMap] = useState<Map<string, string>>(new Map());

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Store original content for typing messages
  useEffect(() => {
    if (newlyGeneratedMessageId) {
      const message = messages.find(m => m.id === newlyGeneratedMessageId);
      if (message && message.role === "assistant" && !messageContentMap.has(newlyGeneratedMessageId)) {
        setMessageContentMap(prev => new Map(prev).set(newlyGeneratedMessageId, message.content));
      }
    }
  }, [newlyGeneratedMessageId, messages, messageContentMap]);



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
                  (() => {
                    const isNewlyGenerated = newlyGeneratedMessageId && message.id === newlyGeneratedMessageId && !typingCompletedIds.has(message.id || '');
                    const storedContent = messageContentMap.get(message.id || '');
                    
                    if (isNewlyGenerated && storedContent) {
                      // Use stored content for typing effect
                      return (
                        <TypingText 
                          text={storedContent} 
                          delay={100} 
                          speed={30}
                          onComplete={() => {
                            if (message.id) {
                              setTypingCompletedIds(prev => new Set(prev).add(message.id!));
                              setMessageContentMap(prev => {
                                const newMap = new Map(prev);
                                newMap.delete(message.id!);
                                return newMap;
                              });
                            }
                          }}
                        />
                      );
                    } else if (isNewlyGenerated && !storedContent) {
                      // No content stored yet, show empty to prevent flash
                      return <span style={{ minHeight: '1rem', display: 'block' }}>&nbsp;</span>;
                    }
                    
                    // For existing messages or completed typing, show content instantly
                    return message.content;
                  })()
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
