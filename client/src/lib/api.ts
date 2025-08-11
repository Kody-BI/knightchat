import { apiRequest } from "./queryClient";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  success: boolean;
  message: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
  chatId: string;
}

export async function sendMessage(
  messages: ChatMessage[],
  characterId: string,
  chatId?: string
): Promise<ChatResponse> {
  const response = await apiRequest("POST", "/api/chat", {
    messages,
    characterId,
    chatId,
  });

  return await response.json();
}

export async function getChats() {
  const response = await apiRequest("GET", "/api/chats");
  return await response.json();
}

export async function getChatWithMessages(chatId: string) {
  const response = await apiRequest("GET", `/api/chats/${chatId}`);
  return await response.json();
}

export async function deleteChat(chatId: string) {
  const response = await apiRequest("DELETE", `/api/chats/${chatId}`);
  return await response.json();
}

export async function updateChat(chatId: string, updates: { title?: string }) {
  const response = await apiRequest("PATCH", `/api/chats/${chatId}`, updates);
  return await response.json();
}
