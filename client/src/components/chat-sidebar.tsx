import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { getChats, deleteChat } from "@/lib/api";
import { characters } from "@/lib/characters";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Edit3 } from "lucide-react";

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCharacterId?: string;
  onBackToCharacters: () => void;
}

export default function ChatSidebar({ 
  isOpen, 
  onClose, 
  selectedCharacterId, 
  onBackToCharacters 
}: ChatSidebarProps) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: chats = [] } = useQuery({
    queryKey: ["/api/chats"],
    queryFn: getChats,
  });

  const handleNewChat = () => {
    onBackToCharacters();
    setLocation("/");
    onClose();
  };

  const handleChatClick = (chatId: string) => {
    setLocation(`/chat/${chatId}`);
    onClose();
  };

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteChat(chatId);
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      toast({
        title: "Chat deleted",
        description: "The conversation has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete chat.",
        variant: "destructive",
      });
    }
  };

  const getCharacterName = (characterId: string) => {
    return characters.find(c => c.id === characterId)?.name || "Unknown";
  };

  const getPreview = (chatTitle: string, characterId: string) => {
    const character = characters.find(c => c.id === characterId);
    return character ? `Chat with ${character.name}` : chatTitle;
  };

  return (
    <div className={cn("sidebar", isOpen && "open")}>
      <div className="sidebar-header">
        <div className="logo-container">
          <div className="title-with-logo">
            <span className="title-part">BRUTAL</span>
            <img src="/attached_assets/logo_1754758758332.png" alt="Brutal Knights Logo" className="logo-image" />
            <span className="title-part">KNIGHTS</span>
          </div>
        </div>
      </div>

      <div className="new-chat-section">
        <button className="new-chat-btn" onClick={handleNewChat}>
          <span>+</span>
          New conversation
        </button>
      </div>

      <div className="chat-history">
        {chats.map((chat: any) => (
          <div
            key={chat.id}
            className="chat-item"
            onClick={() => handleChatClick(chat.id)}
          >
            <div className="chat-item-content">
              <div className="chat-title">{getCharacterName(chat.characterId)}</div>
              <div className="chat-preview">{getPreview(chat.title, chat.characterId)}</div>
            </div>
            <div className="chat-actions">
              <button className="action-btn" title="Edit">
                <Edit3 size={12} />
              </button>
              <button 
                className="action-btn delete-btn" 
                title="Delete"
                onClick={(e) => handleDeleteChat(chat.id, e)}
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
