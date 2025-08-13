import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { getChats, deleteChat, updateChat } from "@/lib/api";
import { characters } from "@/lib/characters";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Trash2, Edit3, Check, X } from "lucide-react";
import CreditsDisplay from "@/components/credits-display";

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
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);


  const { data: chatData = { chats: [] } } = useQuery({
    queryKey: ["/api/chats"],
    queryFn: getChats,
  });
  
  const chats = chatData.chats || [];



  const handleNewChat = () => {
    onBackToCharacters();
    setLocation("/");
    onClose();
  };

  const handleChatClick = (chatId: string) => {
    setLocation(`/chat/${chatId}`);
    onClose();
  };

  const handleEditChat = (chatId: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingChatId(chatId);
    setEditingTitle(currentTitle);
  };

  const handleSaveEdit = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editingTitle.trim()) return;
    
    // Always exit edit mode first, then try to save
    setEditingChatId(null);
    setEditingTitle("");
    
    try {
      await updateChat(chatId, { title: editingTitle.trim() });
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      toast({
        title: "Chat saved",
        description: "The conversation title has been saved.",
      });
    } catch (error) {
      // Even if there's an error, we've already exited edit mode
      // Just show a toast but don't get stuck
      const errorMessage = error instanceof Error ? error.message : "Failed to update chat title.";
      toast({
        title: "Note",
        description: "Chat title unchanged.",
      });
    }
  };

  const handleCancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingChatId(null);
    setEditingTitle("");
  };

  const handleDeleteClick = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingChatId(chatId);
  };

  const handleConfirmDelete = async (chatId: string) => {
    try {
      await deleteChat(chatId);
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      setDeletingChatId(null);
      
      // Check if we're deleting the currently active chat
      const currentPath = window.location.pathname;
      if (currentPath === `/chat/${chatId}`) {
        // Redirect back to character selection
        onBackToCharacters();
        setLocation("/");
      }
      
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

  const handleCancelDelete = () => {
    setDeletingChatId(null);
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
            <img src="/attached_assets/brutal_knights_logo.png" alt="Brutal Knights Logo" className="logo-image" />
          </div>
        </div>
      </div>

      <div className="new-chat-section">
        <button className="new-chat-btn" onClick={handleNewChat}>
          <span>+</span>
          New Conversation
        </button>
        <CreditsDisplay />
      </div>

      <div className="chat-history">
        {chats.map((chat: any) => (
          <div key={chat.id}>
            <div
              className="chat-item"
              onClick={() => editingChatId !== chat.id && handleChatClick(chat.id)}
            >
              <div className="chat-item-content">
                <div className="chat-title">{getCharacterName(chat.characterId)}</div>
                {editingChatId === chat.id ? (
                  <div className="edit-form" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      className="edit-input"
                      placeholder="Chat title..."
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSaveEdit(chat.id, e as any);
                        }
                        if (e.key === 'Escape') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleCancelEdit(e as any);
                        }
                      }}
                    />
                    <div className="edit-actions">
                      <button 
                        className="action-btn save-btn" 
                        onClick={(e) => handleSaveEdit(chat.id, e)}
                        title="Save"
                      >
                        <Check size={12} />
                      </button>
                      <button 
                        className="action-btn cancel-btn" 
                        onClick={handleCancelEdit}
                        title="Cancel"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="chat-preview">{getPreview(chat.title, chat.characterId)}</div>
                )}
              </div>
              {editingChatId !== chat.id && (
                <div className="chat-actions">
                  <button 
                    className="action-btn" 
                    title="Edit"
                    onClick={(e) => handleEditChat(chat.id, chat.title, e)}
                  >
                    <Edit3 size={12} />
                  </button>
                  <button 
                    className="action-btn delete-btn" 
                    title="Delete"
                    onClick={(e) => handleDeleteClick(chat.id, e)}
                  >
                    <Trash2 size={12} />
                  </button>

                </div>
              )}
            </div>

            {/* Delete Confirmation Dialog */}
            {deletingChatId === chat.id && (
              <div className="delete-confirmation">
                <div className="delete-message">
                  <span>Delete this conversation?</span>
                  <div className="delete-actions">
                    <button 
                      className="confirm-delete-btn"
                      onClick={() => handleConfirmDelete(chat.id)}
                    >
                      Delete
                    </button>
                    <button 
                      className="cancel-delete-btn"
                      onClick={handleCancelDelete}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>


    </div>
  );
}
