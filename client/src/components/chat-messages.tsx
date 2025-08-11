import { useEffect, useRef } from "react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";
import TypingText from "./typing-text";
import LoadingDots from "./loading-dots";

interface ChatMessagesProps {
  chatId?: string;
  characterId?: string;
  messages: Message[];
}

export default function ChatMessages({ characterId, messages }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const character = characterId ? characters.find(c => c.id === characterId) : null;

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { 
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
              src={character.avatar?.replace('@assets/', '/attached_assets/') || '/attached_assets/user-placeholder-avatar_1754929075510.png'} 
              alt={character.name} 
              className="intro-avatar"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/attached_assets/user-placeholder-avatar_1754929075510.png';
              }}
            />
            <div className="intro-text">
              <h2 className="intro-title">{character.name}</h2>
              <p className="intro-subtitle">{character.title}</p>
              <p className="intro-description">{character.lore}</p>
              <div className="intro-prompt">
                Start a conversation with this brutal warrior...
              </div>
            </div>
          </div>
        </div>
      )}
      
      {messages.map((message) => (
        <div
          key={message.id}
          className={`message ${message.role === "user" ? "user" : ""}`}
        >
          {message.role === "user" ? (
            <img 
              src="/attached_assets/user-placeholder-avatar_1754929075510.png" 
              alt="You" 
              className="message-avatar user-message"
            />
          ) : (
            <img 
              src={character?.avatar?.replace('@assets/', '/attached_assets/') || '/attached_assets/user-placeholder-avatar_1754929075510.png'} 
              alt={character?.name || "Character"} 
              className="message-avatar character-message"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/attached_assets/user-placeholder-avatar_1754929075510.png';
              }}
            />
          )}
          <div className="message-wrapper">
            <div className="message-header">
              <span className="message-author">
                {message.role === "user" ? "You" : character?.name || "Character"}
              </span>
              <span className="message-time">
                {formatTime(message.createdAt.toString())}
              </span>
            </div>
            <div className="message-content">
              {message.role === "assistant" ? (
                (message as any).isLoading ? (
                  <LoadingDots />
                ) : (
                  <TypingText text={message.content} delay={500} speed={30} />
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
