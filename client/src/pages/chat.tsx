import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import CharacterSelection from "@/components/character-selection";
import ChatSidebar from "@/components/chat-sidebar";
import ChatMessages from "@/components/chat-messages";
import MessageInput from "@/components/message-input";
import { getChatWithMessages } from "@/lib/api";
import { useIsMobile } from "@/hooks/use-mobile";

export default function ChatPage() {
  const { chatId } = useParams();
  const isMobile = useIsMobile();
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [optimisticMessages, setOptimisticMessages] = useState<any[]>([]);
  const [newlyGeneratedMessageId, setNewlyGeneratedMessageId] = useState<string | null>(null);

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
  }, [chatId]);

  // Clear selectedCharacterId when switching to an existing chat to prevent character conflicts
  useEffect(() => {
    if (chatId && chatData?.chat?.characterId) {
      setSelectedCharacterId(null);
    }
  }, [chatId, chatData?.chat?.characterId]);

  const handleCharacterSelect = (characterId: string) => {
    setSelectedCharacterId(characterId);
  };

  const handleBackToCharacters = () => {
    setSelectedCharacterId(null);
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
        selectedCharacterId={chatData?.chat?.characterId || selectedCharacterId}
        onBackToCharacters={handleBackToCharacters}
      />

      {/* Main content */}
      <main className="main-content">
        {!selectedCharacterId && !chatId ? (
          <CharacterSelection onCharacterSelect={handleCharacterSelect} />
        ) : (
          <>
            <ChatMessages
              chatId={chatId}
              characterId={chatData?.chat?.characterId || selectedCharacterId}
              messages={chatData?.chat?.messages || optimisticMessages}
              newlyGeneratedMessageId={newlyGeneratedMessageId || undefined}
            />
            <MessageInput
              chatId={chatId}
              characterId={chatData?.chat?.characterId || selectedCharacterId}
              show={!!selectedCharacterId || !!chatId}
              messages={chatData?.chat?.messages || optimisticMessages}
              onOptimisticMessage={handleOptimisticMessage}
              onNewMessageGenerated={setNewlyGeneratedMessageId}
            />
          </>
        )}
      </main>
    </div>
  );
}
