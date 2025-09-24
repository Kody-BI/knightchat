import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import CharacterSelection from "@/components/character-selection";
import ChatSidebar from "@/components/chat-sidebar";
import ChatMessages from "@/components/chat-messages";
import MessageInput from "@/components/message-input";
import KnightHeaderDisplay from "@/components/knight-header-display";
import { getChatWithMessages } from "@/lib/api";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { characters } from "@/lib/characters";
import { format } from "date-fns";
import { detectMood, detectMoodFromResponse } from "@/lib/moodDetection";
import { AudioToggle } from "@/components/audio-toggle";
import { getCharacterGreeting, hasAudioSupport, greetingPlayer } from "@/lib/audio-api";


export default function ChatPage() {
  const { chatId } = useParams();
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [optimisticMessages, setOptimisticMessages] = useState<any[]>([]);
  const [newlyGeneratedMessageId, setNewlyGeneratedMessageId] = useState<string | null>(null);
  const [isTypingActive, setIsTypingActive] = useState(false);
  const [currentMood, setCurrentMood] = useState<any>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const { toast } = useToast();

  const { data: chatData } = useQuery({
    queryKey: ["/api/chats", chatId],
    queryFn: () => getChatWithMessages(chatId!),
    enabled: !!chatId,
  });

  const handleOptimisticMessage = (userMessage: any, loadingMessage: any) => {
    setOptimisticMessages([userMessage, loadingMessage]);
    // For new conversations, set up typing effect tracking for the loading message
    // This will be replaced with the real message ID when the response comes
    setNewlyGeneratedMessageId(loadingMessage.id);
  };

  // Clear optimistic messages when we have real chat data
  useEffect(() => {
    if (chatData && optimisticMessages.length > 0) {
      setOptimisticMessages([]);
    }
  }, [chatData]);

  // Clear newly generated message ID when chat changes to prevent stale typing effects
  useEffect(() => {
    setNewlyGeneratedMessageId(null);
    setIsTypingActive(false);
    // Clean up any orphaned sessionStorage items
    Object.keys(sessionStorage).forEach(key => {
      if (key.startsWith('typing-content-')) {
        sessionStorage.removeItem(key);
      }
    });
  }, [chatId]);

  // Clear selectedCharacterId when switching to an existing chat to prevent character conflicts
  useEffect(() => {
    if (chatId && chatData?.chat?.characterId) {
      setSelectedCharacterId(null);
    }
  }, [chatId, chatData?.chat?.characterId]);

  // Reset initial load flag when switching chats or characters
  useEffect(() => {
    setIsInitialLoad(true);
    setInitialMessageCount(0);
    setCurrentMood(null); // Reset mood when switching chats to trigger sleep mode
  }, [chatId, selectedCharacterId]);

  // Track initial load to maintain sleep mode until user sends a message
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [initialMessageCount, setInitialMessageCount] = useState(0);

  // Track the initial message count when chat loads
  useEffect(() => {
    if (chatData?.chat?.messages) {
      const userMessageCount = chatData.chat.messages.filter(m => m.role === "user").length;
      setInitialMessageCount(userMessageCount);
    }
  }, [chatData?.chat?.id]); // Only run when chat ID changes

  // Reset initial load flag when user sends a new message (not when AI responds)
  useEffect(() => {
    if (!chatData?.chat?.messages) return;
    
    const currentUserMessageCount = chatData.chat.messages.filter(m => m.role === "user").length;
    
    // If user message count increased from initial load, wake up the Knight
    if (currentUserMessageCount > initialMessageCount && isInitialLoad) {
      setIsInitialLoad(false);
      // When waking from sleep, go to default portrait first
      setCurrentMood(null);
    }
  }, [chatData?.chat?.messages, initialMessageCount, isInitialLoad]);

  // Detect mood for the header based on messages and chat state
  useEffect(() => {
    const characterId = chatData?.chat?.characterId || selectedCharacterId;
    const character = characters.find(c => c.id === characterId);
    const messages = chatData?.chat?.messages || optimisticMessages;
    
    if (!character?.moods) {
      setCurrentMood(null);
      return;
    }
    
    // Check if this is an existing chat with messages (returning user)
    const isReturningToExistingChat = chatId && messages && messages.length > 0;
    
    // ONLY show sleeping mode when first entering an existing chat (isInitialLoad = true)
    // Do NOT show during AI thinking/response generation
    if (isReturningToExistingChat && isInitialLoad && !isTypingActive && !newlyGeneratedMessageId) {
      const sleepingMood = character.moods.find(mood => mood.name === "sleeping");
      if (sleepingMood) {
        setCurrentMood(sleepingMood);
        return;
      }
    }
    
    // If we just woke from sleep (isInitialLoad = false but no responses yet), stay in default
    if (isReturningToExistingChat && !isInitialLoad && !isTypingActive && !newlyGeneratedMessageId) {
      const userMessageCount = messages.filter(m => m.role === "user").length;
      const assistantMessageCount = messages.filter(m => m.role === "assistant").length;
      
      // If user sent a message but Knight hasn't responded yet, stay in default
      if (userMessageCount > assistantMessageCount) {
        setCurrentMood(null);
        return;
      }
    }
    
    // For new chats or after Knight responds, detect mood based on Knight's latest response
    const lastKnightResponse = messages.filter(m => m.role === "assistant").slice(-1)[0];
    if (lastKnightResponse) {
      let contentToAnalyze = lastKnightResponse.content;
      
      // For actively typing messages, use the stored typing content for immediate mood detection
      if (newlyGeneratedMessageId === lastKnightResponse.id && sessionStorage.getItem(`typing-content-${lastKnightResponse.id}`)) {
        contentToAnalyze = sessionStorage.getItem(`typing-content-${lastKnightResponse.id}`) || lastKnightResponse.content;
      }
      
      if (contentToAnalyze) {
        const detectedMood = detectMoodFromResponse(contentToAnalyze, character);
        setCurrentMood(detectedMood);
      } else {
        setCurrentMood(null);
      }
    } else {
      // Default to null for brand new chats (use character's default portrait)
      setCurrentMood(null);
    }
  }, [chatData?.chat?.messages, optimisticMessages, chatData?.chat?.characterId, selectedCharacterId, chatId, isInitialLoad, isTypingActive, newlyGeneratedMessageId]);
  
  // Force mood updates during typing by checking typing content changes - only after first character
  useEffect(() => {
    if (newlyGeneratedMessageId) {
      const typingContent = sessionStorage.getItem(`typing-content-${newlyGeneratedMessageId}`);
      // Only update mood after at least 1 character has been typed
      if (typingContent && typingContent.length > 0) {
        const characterId = chatData?.chat?.characterId || selectedCharacterId;
        const character = characters.find(c => c.id === characterId);
        if (character?.moods) {
          const detectedMood = detectMoodFromResponse(typingContent, character);
          setCurrentMood(detectedMood);
        }
      }
    }
  }, [newlyGeneratedMessageId, chatData?.chat?.characterId, selectedCharacterId]);
  
  // Monitor typing content changes via polling during active typing - only after first character
  useEffect(() => {
    if (!newlyGeneratedMessageId || !isTypingActive) return;
    
    const interval = setInterval(() => {
      const typingContent = sessionStorage.getItem(`typing-content-${newlyGeneratedMessageId}`);
      // Only update mood after at least 1 character has been typed
      if (typingContent && typingContent.length > 0) {
        const characterId = chatData?.chat?.characterId || selectedCharacterId;
        const character = characters.find(c => c.id === characterId);
        if (character?.moods) {
          const detectedMood = detectMoodFromResponse(typingContent, character);
          setCurrentMood(detectedMood);
        }
      }
    }, 200); // Check every 200ms during typing
    
    return () => clearInterval(interval);
  }, [newlyGeneratedMessageId, isTypingActive, chatData?.chat?.characterId, selectedCharacterId]);

  const handleCharacterSelect = async (characterId: string) => {
    setSelectedCharacterId(characterId);
    
    // Play greeting audio if enabled and supported
    if (isAudioEnabled && hasAudioSupport(characterId)) {
      try {
        const greetingResult = await getCharacterGreeting(characterId);
        if (greetingResult.success && greetingResult.audioUrl) {
          await greetingPlayer.playGreeting(greetingResult.audioUrl);
        }
      } catch (error) {
        console.log('Greeting audio failed to play:', error);
      }
    }
  };

  const handleBackToCharacters = () => {
    setSelectedCharacterId(null);
    // Stop any playing greeting audio
    greetingPlayer.stop();
  };
  
  const handleAudioToggle = (enabled: boolean) => {
    setIsAudioEnabled(enabled);
    if (!enabled) {
      greetingPlayer.stop();
    }
  };

  const handleExportChat = async () => {
    if (!chatId || !chatData?.chat) {
      toast({
        title: "Cannot Export",
        description: "No chat available to export.",
        variant: "destructive",
      });
      return;
    }

    const chat = chatData.chat;
    if (!chat.messages || chat.messages.length === 0) {
      toast({
        title: "Cannot Export",
        description: "This chat has no messages to export.",
        variant: "destructive",
      });
      return;
    }

    const character = characters.find(c => c.id === chat.characterId);
    if (!character) {
      toast({
        title: "Cannot Export",
        description: "Character not found for this chat.",
        variant: "destructive",
      });
      return;
    }

    // Get the first message timestamp as start date
    const firstMessage = chat.messages[0];
    const startDate = firstMessage && firstMessage.createdAt ? new Date(firstMessage.createdAt) : new Date();
    const exportDate = new Date();

    // Filter out loading messages and group by date
    const validMessages = chat.messages.filter((msg: any) => !msg.isLoading);
    const messagesByDate: Record<string, any[]> = {};
    
    validMessages.forEach((msg: any) => {
      const msgDate = new Date(msg.createdAt);
      const dateKey = format(msgDate, 'MMMM d, yyyy');
      if (!messagesByDate[dateKey]) {
        messagesByDate[dateKey] = [];
      }
      messagesByDate[dateKey].push(msg);
    });

    // Count messages by role
    const userMessageCount = validMessages.filter((msg: any) => msg.role === 'user').length;
    const knightMessageCount = validMessages.filter((msg: any) => msg.role === 'assistant').length;

    // Create export content
    let exportContent = `BRUTAL KNIGHTS CHAT EXPORT\n`;
    exportContent += `${'='.repeat(50)}\n\n`;
    exportContent += `Knight: ${character.name}\n`;
    exportContent += `Chat Started: ${format(startDate, 'MMMM d, yyyy \'at\' h:mm a')}\n`;
    exportContent += `Export Date: ${format(exportDate, 'MMMM d, yyyy \'at\' h:mm a')}\n`;
    exportContent += `Total Messages: ${validMessages.length}\n`;
    exportContent += `Your Messages: ${userMessageCount}\n`;
    exportContent += `Knight Messages: ${knightMessageCount}\n`;
    
    exportContent += `\n${'='.repeat(50)}\n\n`;

    // Add conversation start marker
    exportContent += `--- Start of Conversation ---\n\n`;

    // Add conversation organized by date
    Object.entries(messagesByDate).forEach(([dateStr, msgs], index) => {
      exportContent += `📅 ${dateStr} (${msgs.length} message${msgs.length !== 1 ? 's' : ''})\n`;
      exportContent += `${'-'.repeat(dateStr.length + msgs.length.toString().length + 12)}\n`;
      
      msgs.forEach((msg: any) => {
        const timestamp = format(new Date(msg.createdAt), 'h:mm a');
        const emoji = msg.role === 'user' ? '👤' : '⚔️';
        const author = msg.role === 'user' ? 'You' : character.name;
        
        // Add mood prefix for Knight messages
        const moodPrefix = msg.role === 'assistant' && msg.mood ? `[${msg.mood.toUpperCase()}] ` : '';
        
        exportContent += `[${timestamp}] ${emoji} ${author}: ${moodPrefix}${msg.content}\n`;
      });
      
      exportContent += `\n`;
    });

    // Add conversation end marker
    exportContent += `--- End of Conversation ---`;

    // Create and download file
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `brutal-knights-${character.name.toLowerCase().replace(/\s+/g, '-')}-${format(exportDate, 'yyyy-MM-dd-HHmm')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Chat Exported",
      description: `Conversation with ${character.name} has been exported to your downloads.`,
    });
  };

  return (
    <div className="app-container">
      {/* Mobile hamburger menu */}
      {isMobile && (
        <button
          className={`hamburger ${sidebarOpen ? 'sidebar-open' : ''}`}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          ☰
        </button>
      )}

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="mobile-overlay show"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <ChatSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        selectedCharacterId={chatData?.chat?.characterId || selectedCharacterId || undefined}
        onBackToCharacters={handleBackToCharacters}
      />

      {/* Knight Header - COMPLETELY outside main-content to avoid CSS interference */}
      {(chatData?.chat?.characterId || selectedCharacterId) && (
        <KnightHeaderDisplay 
          character={characters.find(c => c.id === (chatData?.chat?.characterId || selectedCharacterId))!}
          currentMood={currentMood}
          showDescription={!chatData?.chat?.messages || chatData.chat.messages.length === 0}
        />
      )}

      {/* Main content */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          {!selectedCharacterId && !chatId ? (
            <motion.div
              key="character-selection"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full h-full absolute inset-0"
            >
              <div className="character-selection-container">
                <div className="audio-toggle-container mb-4 flex justify-center">
                  <AudioToggle onToggle={handleAudioToggle} />
                </div>
                <CharacterSelection onCharacterSelect={handleCharacterSelect} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="chat-interface"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full h-full absolute inset-0 flex flex-col"
            >
              {/* Back Button */}
              <button
                onClick={() => {
                  setSelectedCharacterId(null);
                  setLocation('/');
                }}
                className="absolute top-4 right-4 z-[10000] flex items-center gap-2 px-3 py-2 bg-var(--cyber-surface-elevated) border border-var(--cyber-border) rounded-lg text-var(--cyber-text-primary) hover:bg-var(--cyber-primary) hover:text-black transition-all duration-200 text-sm shadow-lg"
                data-testid="button-back"
                style={{
                  background: 'var(--cyber-surface-elevated)',
                  borderColor: 'var(--cyber-border)',
                  color: 'var(--cyber-text-primary)',
                  boxShadow: '0 0 15px rgba(0, 255, 255, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--cyber-primary)';
                  e.currentTarget.style.color = 'black';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--cyber-surface-elevated)';
                  e.currentTarget.style.color = 'var(--cyber-text-primary)';
                  e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 255, 255, 0.3)';
                }}
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <ChatMessages
                chatId={chatId}
                characterId={chatData?.chat?.characterId || selectedCharacterId || undefined}
                messages={chatData?.chat?.messages || optimisticMessages}
                newlyGeneratedMessageId={newlyGeneratedMessageId || undefined}
                onTypingComplete={() => setIsTypingActive(false)}
                currentMood={currentMood}
              />
              <MessageInput
                chatId={chatId}
                characterId={chatData?.chat?.characterId || selectedCharacterId || undefined}
                show={!!selectedCharacterId || !!chatId}
                onOptimisticMessage={handleOptimisticMessage}
                onNewMessageGenerated={(messageId, detectedMood) => {
                  setNewlyGeneratedMessageId(messageId);
                  setIsTypingActive(true);
                  
                  // Update header mood immediately when typing starts
                  if (detectedMood) {
                    const characterId = chatData?.chat?.characterId || selectedCharacterId;
                    const character = characters.find(c => c.id === characterId);
                    if (character?.moods) {
                      const mood = character.moods.find(m => m.name === detectedMood);
                      if (mood) {
                        setCurrentMood(mood);
                      }
                    }
                  }
                }}
                onExportChat={handleExportChat}
                disabled={isTypingActive}
                isConversationTerminated={chatData?.chat?.terminated}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
