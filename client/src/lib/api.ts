import { apiRequest } from "./queryClient";
import { 
  getLocalChats, 
  getLocalChat, 
  createLocalChat, 
  updateLocalChat, 
  deleteLocalChat, 
  generateChatTitle,
  type Chat,
  type ChatMessage 
} from "./localStorage";

export { type ChatMessage, type Chat } from "./localStorage";

export interface ChatResponse {
  success: boolean;
  message: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
  chatId: string;
  assistantMessageId?: string;
  terminated?: boolean;
  terminationReason?: string;
}

// Send message to AI and handle local storage
export async function sendMessage(
  messages: ChatMessage[],
  characterId: string,
  chatId?: string
): Promise<ChatResponse> {
  try {
    // Still use backend for AI processing
    const response = await apiRequest("POST", "/api/chat", {
      messages,
      characterId,
      chatId: null, // Don't save to backend
    });

    const result = await response.json();
    
    if (result.success) {
      let finalChatId = chatId;
      
      // If no chatId provided, create new local chat  
      if (!finalChatId) {
        const title = generateChatTitle(messages[messages.length - 1]?.content || "New Chat");
        const newChat = createLocalChat(characterId, title);
        finalChatId = newChat.id;
        
        // Add all messages to the new chat (they include the user message)
        for (const msg of messages) {
          updateLocalChat(finalChatId, { addMessage: {
            ...msg,
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString()
          } });
        }
      } else {
        // For existing chats, add the latest user message 
        const latestUserMessage = messages[messages.length - 1];
        if (latestUserMessage && latestUserMessage.role === "user") {
          updateLocalChat(finalChatId, { addMessage: {
            ...latestUserMessage,
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString()
          } });
        }
      }
      
      // Add assistant response to local chat
      if (finalChatId) {
        const assistantId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const messageData = {
          id: assistantId,
          role: "assistant" as const, 
          content: result.message,
          createdAt: new Date().toISOString(),
          ...(result.terminated && { terminated: true, terminationReason: result.terminationReason })
        };
        
        updateLocalChat(finalChatId, { addMessage: messageData });
        
        // Mark chat as terminated if the response was terminated
        if (result.terminated) {
          updateLocalChat(finalChatId, { 
            terminated: true, 
            terminationReason: result.terminationReason 
          });
        }
        
        // Return the assistant message ID for typing effect tracking
        return {
          ...result,
          chatId: finalChatId,
          assistantMessageId: assistantId
        };
      }
      
      return {
        ...result,
        chatId: finalChatId
      };
    }
    
    return result;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}

// Local storage functions
export async function getChats() {
  return { chats: getLocalChats() };
}

export async function getChatWithMessages(chatId: string) {
  const chat = getLocalChat(chatId);
  return chat ? { chat } : null;
}

export async function deleteChat(chatId: string) {
  const success = deleteLocalChat(chatId);
  return { success };
}

export async function updateChat(chatId: string, updates: { title?: string }) {
  const chat = updateLocalChat(chatId, updates);
  return { success: !!chat, chat };
}
