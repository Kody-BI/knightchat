import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { chatRequestSchema, insertChatSchema, insertMessageSchema } from "@shared/schema";
import { generateCharacterResponse } from "./services/claude";
import { getCharacterById } from "../client/src/lib/characters";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all chats
  app.get("/api/chats", async (req, res) => {
    try {
      const chats = await storage.getChats();
      res.json(chats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chats" });
    }
  });

  // Get specific chat with messages
  app.get("/api/chats/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const chat = await storage.getChat(id);
      if (!chat) {
        return res.status(404).json({ error: "Chat not found" });
      }
      
      const messages = await storage.getMessages(id);
      res.json({ chat, messages });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat" });
    }
  });

  // Create new chat
  app.post("/api/chats", async (req, res) => {
    try {
      const validatedData = insertChatSchema.parse(req.body);
      const chat = await storage.createChat(validatedData);
      res.status(201).json(chat);
    } catch (error) {
      res.status(400).json({ error: "Invalid chat data" });
    }
  });

  // Update chat
  app.patch("/api/chats/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { title } = req.body;
      
      if (!title || typeof title !== 'string') {
        return res.status(400).json({ error: "Title is required" });
      }
      
      const updated = await storage.updateChat(id, { title });
      if (!updated) {
        return res.status(404).json({ error: "Chat not found" });
      }
      
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update chat" });
    }
  });

  // Delete chat
  app.delete("/api/chats/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteChat(id);
      if (!deleted) {
        return res.status(404).json({ error: "Chat not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete chat" });
    }
  });

  // Send message and get character response
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, characterId, chatId } = chatRequestSchema.parse(req.body);
      
      const character = getCharacterById(characterId);
      if (!character) {
        return res.status(400).json({ error: "Invalid character ID" });
      }

      // Get or create chat
      let currentChatId = chatId;
      if (!currentChatId) {
        const newChat = await storage.createChat({
          title: `Chat with ${character.name}`,
          characterId,
        });
        currentChatId = newChat.id;
      }

      // Save user message if this is a new message (not just context)
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === "user") {
        await storage.createMessage({
          chatId: currentChatId,
          role: "user",
          content: lastMessage.content,
        });
      }

      // Generate character response
      const response = await generateCharacterResponse(messages, character);
      
      // Save assistant message
      await storage.createMessage({
        chatId: currentChatId,
        role: "assistant",
        content: response.message,
      });

      // Update chat timestamp
      await storage.updateChat(currentChatId, { updatedAt: new Date() });

      res.json({
        success: true,
        message: response.message,
        usage: response.usage,
        chatId: currentChatId,
      });
    } catch (error) {
      console.error('Chat API error:', error);
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to process chat request" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
