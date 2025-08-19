// Local storage implementation for chat data
// This ensures all chats are stored locally on the user's device only

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
  timestamp?: string;
  isLoading?: boolean;
  terminated?: boolean;
  terminationReason?: string;
}

export interface Chat {
  id: string;
  title: string;
  characterId: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  terminated?: boolean;
  terminationReason?: string;
}

const STORAGE_KEY = 'brutal-knights-chats';

// Get all chats from localStorage
export function getLocalChats(): Chat[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading chats from localStorage:', error);
    return [];
  }
}

// Save chats to localStorage
export function saveLocalChats(chats: Chat[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch (error) {
    console.error('Error saving chats to localStorage:', error);
  }
}

// Get a specific chat by ID
export function getLocalChat(chatId: string): Chat | null {
  const chats = getLocalChats();
  return chats.find(chat => chat.id === chatId) || null;
}

// Create a new chat
export function createLocalChat(characterId: string, title: string): Chat {
  const newChat: Chat = {
    id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title,
    characterId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: []
  };

  const chats = getLocalChats();
  chats.unshift(newChat); // Add to beginning
  saveLocalChats(chats);
  
  return newChat;
}

// Update a chat (title or add messages)
export function updateLocalChat(chatId: string, updates: {
  title?: string;
  messages?: ChatMessage[];
  addMessage?: ChatMessage;
  terminated?: boolean;
  terminationReason?: string;
  id?: string; // Allow changing chat ID for temp->permanent conversion
}): Chat | null {
  const chats = getLocalChats();
  const chatIndex = chats.findIndex(chat => chat.id === chatId);
  
  if (chatIndex === -1) return null;

  const chat = chats[chatIndex];
  
  if (updates.id) {
    chat.id = updates.id;
  }
  
  if (updates.title) {
    chat.title = updates.title;
  }
  
  if (updates.messages) {
    chat.messages = updates.messages;
  }
  
  if (updates.addMessage) {
    chat.messages.push(updates.addMessage);
  }
  
  if (updates.terminated !== undefined) {
    chat.terminated = updates.terminated;
  }
  
  if (updates.terminationReason) {
    chat.terminationReason = updates.terminationReason;
  }
  
  chat.updatedAt = new Date().toISOString();
  
  saveLocalChats(chats);
  return chat;
}

// Delete a chat
export function deleteLocalChat(chatId: string): boolean {
  const chats = getLocalChats();
  const filteredChats = chats.filter(chat => chat.id !== chatId);
  
  if (filteredChats.length === chats.length) {
    return false; // Chat not found
  }
  
  saveLocalChats(filteredChats);
  return true;
}

// Generate a title from the first user message
export function generateChatTitle(firstMessage: string): string {
  const words = firstMessage.trim().split(' ');
  if (words.length <= 6) {
    return firstMessage;
  }
  return words.slice(0, 6).join(' ') + '...';
}