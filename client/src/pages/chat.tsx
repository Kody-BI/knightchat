import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import CharacterSelection from "@/components/character-selection";
import ChatSidebar from "@/components/chat-sidebar";
import ChatMessages from "@/components/chat-messages";
import MessageInput from "@/components/message-input";
import { getChatWithMessages } from "@/lib/api";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { characters } from "@/lib/characters";
import { format } from "date-fns";

export default function ChatPage() {
  const { chatId } = useParams();
  const isMobile = useIsMobile();
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [optimisticMessages, setOptimisticMessages] = useState<any[]>([]);
  const [newlyGeneratedMessageId, setNewlyGeneratedMessageId] = useState<string | null>(null);
  const [isTypingActive, setIsTypingActive] = useState(false);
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

    // Calculate conversation duration
    const lastMessage = validMessages[validMessages.length - 1];
    const endDate = lastMessage && lastMessage.createdAt ? new Date(lastMessage.createdAt) : exportDate;
    const durationMs = endDate.getTime() - startDate.getTime();
    const durationHours = Math.floor(durationMs / (1000 * 60 * 60));
    const durationMinutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));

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
    
    if (durationHours > 0 || durationMinutes > 0) {
      exportContent += `Conversation Duration: `;
      if (durationHours > 0) {
        exportContent += `${durationHours} hour${durationHours !== 1 ? 's' : ''}`;
        if (durationMinutes > 0) exportContent += ` and `;
      }
      if (durationMinutes > 0 || durationHours === 0) {
        exportContent += `${durationMinutes} minute${durationMinutes !== 1 ? 's' : ''}`;
      }
      exportContent += `\n`;
    }
    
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
        exportContent += `[${timestamp}] ${emoji} ${author}: ${msg.content}\n`;
      });
      
      exportContent += `\n`;
    });

    // Add conversation end marker
    exportContent += `--- End of Conversation ---\n\n`;
    exportContent += `Generated by Brutal Knights Chat Application\n`;
    exportContent += `Export completed on ${format(exportDate, 'MMMM d, yyyy \'at\' h:mm a')}`;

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

      {/* Main content */}
      <main className="main-content">
        {!selectedCharacterId && !chatId ? (
          <CharacterSelection onCharacterSelect={handleCharacterSelect} />
        ) : (
          <>
            <ChatMessages
              chatId={chatId}
              characterId={chatData?.chat?.characterId || selectedCharacterId || undefined}
              messages={chatData?.chat?.messages || optimisticMessages}
              newlyGeneratedMessageId={newlyGeneratedMessageId || undefined}
              onTypingComplete={() => setIsTypingActive(false)}
            />
            <MessageInput
              chatId={chatId}
              characterId={chatData?.chat?.characterId || selectedCharacterId || undefined}
              show={!!selectedCharacterId || !!chatId}
              onOptimisticMessage={handleOptimisticMessage}
              onNewMessageGenerated={(messageId) => {
                setNewlyGeneratedMessageId(messageId);
                setIsTypingActive(true);
              }}
              onExportChat={handleExportChat}
              disabled={isTypingActive}
            />
          </>
        )}
      </main>
    </div>
  );
}
