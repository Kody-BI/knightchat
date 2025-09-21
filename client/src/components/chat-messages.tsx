import { useEffect, useRef, useState } from "react";
import { characters } from "@/lib/characters";
import type { Message } from "@shared/schema";
import TypingText from "./typing-text";
import LoadingDots from "./loading-dots";
import { AudioPlayer } from "./audio-player";
import { queryClient } from "@/lib/queryClient";
import { detectMood, getDefaultMood, detectMoodFromResponse } from "@/lib/moodDetection";
import { synthesizeVoice, isVoiceSupported } from "@/lib/voice-api";


interface ChatMessagesProps {
  chatId?: string;
  characterId?: string;
  messages: Message[];
  newlyGeneratedMessageId?: string; // ID of message that should have typing effect
  onTypingComplete?: () => void;
  currentMood?: any; // Pass mood from parent to sync with header
}

interface MessageAudioState {
  [messageId: string]: {
    audioUrl?: string;
    isGenerating?: boolean;
    error?: string;
  };
}

export default function ChatMessages({ characterId, messages, newlyGeneratedMessageId, onTypingComplete, currentMood }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [typingCompletedIds, setTypingCompletedIds] = useState<Set<string>>(new Set());
  const [messageContentMap, setMessageContentMap] = useState<Map<string, string>>(new Map());
  const [messageAudioState, setMessageAudioState] = useState<MessageAudioState>({});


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
  
  // Generate voice for completed Knight messages
  const generateVoiceForMessage = async (message: Message) => {
    if (!characterId || !isVoiceSupported(characterId) || message.role !== 'assistant') {
      return;
    }
    
    // Don't generate voice for messages that are still typing
    if (message.id === newlyGeneratedMessageId || typingCompletedIds.has(message.id)) {
      return;
    }
    
    // Don't generate if already generated or in progress
    const audioState = messageAudioState[message.id];
    if (audioState?.audioUrl || audioState?.isGenerating) {
      return;
    }
    
    // Set generating state
    setMessageAudioState(prev => ({
      ...prev,
      [message.id]: { isGenerating: true }
    }));
    
    try {
      const result = await synthesizeVoice(characterId, message.content);
      
      if (result.success && result.audioUrl) {
        setMessageAudioState(prev => ({
          ...prev,
          [message.id]: { audioUrl: result.audioUrl }
        }));
      } else {
        setMessageAudioState(prev => ({
          ...prev,
          [message.id]: { error: result.error || 'Voice generation failed' }
        }));
      }
    } catch (error) {
      console.error('Voice generation error:', error);
      setMessageAudioState(prev => ({
        ...prev,
        [message.id]: { error: 'Voice generation failed' }
      }));
    }
  };
  
  // Auto-generate voice for new assistant messages
  useEffect(() => {
    messages.forEach(message => {
      if (message.role === 'assistant' && 
          message.id !== newlyGeneratedMessageId && 
          !typingCompletedIds.has(message.id)) {
        generateVoiceForMessage(message);
      }
    });
  }, [messages, newlyGeneratedMessageId, typingCompletedIds, characterId, messageAudioState]);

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
            
            {/* Audio Player for Assistant Messages */}
            {message.role === "assistant" && characterId && isVoiceSupported(characterId) && (
              (() => {
                const audioState = messageAudioState[message.id || ''];
                
                // Don't show audio player for typing messages
                if (message.id === newlyGeneratedMessageId && !typingCompletedIds.has(message.id || '')) {
                  return null;
                }
                
                // Show loading state while generating voice
                if (audioState?.isGenerating) {
                  return (
                    <div className="flex items-center gap-2 mt-2 p-2 text-xs text-cyber-text-secondary">
                      <div className="w-3 h-3 border border-cyber-primary border-t-transparent rounded-full animate-spin" />
                      <span>Generating voice...</span>
                    </div>
                  );
                }
                
                // Show audio player if audio is available
                if (audioState?.audioUrl) {
                  return (
                    <AudioPlayer
                      audioUrl={audioState.audioUrl}
                      characterName={character?.name}
                      compact={true}
                      className="mt-2"
                    />
                  );
                }
                
                // Show error state if voice generation failed
                if (audioState?.error) {
                  return (
                    <div className="flex items-center gap-2 mt-2 p-2 text-xs text-red-400">
                      <span>Voice unavailable</span>
                    </div>
                  );
                }
                
                return null;
              })()
            )}
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
      </div>
    </div>
  );
}