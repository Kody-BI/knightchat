import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { getChats, deleteChat, updateChat } from "@/lib/api";
import { characters } from "@/lib/characters";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Trash2, Edit3, Check, X, MoreVertical, Download } from "lucide-react";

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
  const [menuOpenChatId, setMenuOpenChatId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);

  const { data: chatData = { chats: [] } } = useQuery({
    queryKey: ["/api/chats"],
    queryFn: getChats,
  });
  
  const chats = chatData.chats || [];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.menu-container') && !target.closest('.dropdown-menu')) {
        setMenuOpenChatId(null);
        setMenuPosition(null);
      }
    };

    if (menuOpenChatId) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [menuOpenChatId]);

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

  const handleMenuToggle = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (menuOpenChatId === chatId) {
      console.log('Closing menu');
      setMenuOpenChatId(null);
      setMenuPosition(null);
    } else {
      const button = e.currentTarget as HTMLElement;
      const rect = button.getBoundingClientRect();
      const position = {
        top: rect.top,
        left: Math.min(rect.right + 8, window.innerWidth - 150) // Keep within viewport
      };
      console.log('Opening menu for chat:', chatId, 'at position:', position);
      setMenuPosition(position);
      setMenuOpenChatId(chatId);
    }
  };

  const exportChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpenChatId(null);
    setMenuPosition(null);

    // Get the chat from the local chats list first
    const chat = chats.find(c => c.id === chatId);
    if (!chat || !chat.messages || chat.messages.length === 0) {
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
    const userMessages = validMessages.filter((msg: any) => msg.role === 'user').length;
    const knightMessages = validMessages.filter((msg: any) => msg.role === 'assistant').length;
    
    // Calculate conversation duration
    const lastMessage = validMessages[validMessages.length - 1];
    const duration = lastMessage && lastMessage.createdAt
      ? Math.floor((new Date(lastMessage.createdAt).getTime() - startDate.getTime()) / (1000 * 60))
      : 0;
    
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    const durationText = hours > 0 
      ? `${hours} hours ${minutes} minutes`
      : `${minutes} minutes`;

    // Create export content with the enhanced format
    let exportContent = `Brutal Knights - Chat Export\n`;
    exportContent += `Knight: ${character.name} (${character.title})\n`;
    exportContent += `Description: ${character.lore}\n`;
    exportContent += `Started Chat: ${format(startDate, 'MMMM d, yyyy \'at\' h:mm a')}\n`;
    exportContent += `Export Date: ${format(exportDate, 'MMMM d, yyyy \'at\' h:mm a')}\n`;
    exportContent += `Total Messages: ${validMessages.length}\n`;
    exportContent += `User Messages: ${userMessages}\n`;
    exportContent += `Knight Messages: ${knightMessages}\n`;
    exportContent += `Conversation Duration: ${durationText}\n\n`;

    exportContent += `--- Start of Conversation ---\n\n`;

    // Add messages organized by date
    Object.entries(messagesByDate).forEach(([dateKey, dateMessages]) => {
      exportContent += `=== ${dateKey} (${dateMessages.length} messages) ===\n\n`;
      
      dateMessages.forEach((msg: any) => {
        const timestamp = format(new Date(msg.createdAt), '[hh:mm a]');
        const authorIcon = msg.role === 'user' ? '👤' : '⚔️';
        const authorName = msg.role === 'user' ? 'You' : character.name;
        
        exportContent += `${timestamp} ${authorIcon} ${authorName}: ${msg.content}\n\n`;
      });
    });

    exportContent += `--- End of Conversation`;

    // Download the file
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `brutal-knights-${character.name.toLowerCase().replace(/\s+/g, '-')}-${format(exportDate, 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Chat Exported",
      description: `Your conversation with ${character.name} has been downloaded.`,
    });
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
          New conversation
        </button>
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
                  <div className="menu-container">
                    <button 
                      className="action-btn menu-btn" 
                      title="More options"
                      onClick={(e) => handleMenuToggle(chat.id, e)}
                    >
                      <MoreVertical size={12} />
                    </button>
                  </div>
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

      {/* Render dropdown menu at document level for proper z-index */}
      {menuOpenChatId && menuPosition && (
        <div 
          className="dropdown-menu"
          style={{
            position: 'fixed',
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            zIndex: 999999,
            backgroundColor: 'var(--cyber-surface-elevated)',
            border: '1px solid var(--cyber-border)',
            borderRadius: '6px',
            minWidth: '140px',
            padding: '4px 0'
          }}
        >
          <button 
            className="dropdown-item"
            onClick={(e) => exportChat(menuOpenChatId, e)}
          >
            <Download size={12} />
            Export Chat
          </button>
        </div>
      )}
    </div>
  );
}
