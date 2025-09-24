import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { chatRequestSchema, insertChatSchema, insertMessageSchema } from "@shared/schema";
import { generateCharacterResponse } from "./services/claude";
import { getCharacterById } from "../client/src/lib/characters";
import { ContentFilter } from "./services/content-filter";
import { getKnightSound, isSoundSupported, getSoundProfiles, type KnightCharacterId } from "./sound-service";
import { getRandomGreeting, isAudioSupported, getAudioCharacters, getCharacterAudioInfo } from "./audio-service";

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
  
  // Generate voice for character message
  app.post("/api/knight-sound", async (req, res) => {
    try {
      const { characterId, messageContent, mood } = req.body;
      
      if (!characterId || !isSoundSupported(characterId)) {
        return res.status(400).json({ error: "Invalid or unsupported character ID" });
      }
      
      const result = await getKnightSound({
        characterId: characterId as KnightCharacterId,
        messageContent,
        mood
      });
      
      res.json(result);
      
    } catch (error) {
      console.error("Knight sound error:", error);
      res.status(500).json({ error: "Failed to get knight sound" });
    }
  });
  
  // Get available voice profiles
  app.get("/api/knight-sound/profiles", async (req, res) => {
    try {
      const profiles = getSoundProfiles();
      res.json(profiles);
    } catch (error) {
      console.error("Sound profiles error:", error);
      res.status(500).json({ error: "Failed to get sound profiles" });
    }
  });

  // Audio greeting endpoints
  app.get("/api/audio/greeting/:characterId", async (req, res) => {
    try {
      const { characterId } = req.params;
      
      if (!characterId || !isAudioSupported(characterId)) {
        return res.status(400).json({ 
          success: false,
          error: "Invalid or unsupported character ID for audio" 
        });
      }

      const result = await getRandomGreeting(characterId);
      
      if (!result.success) {
        return res.status(404).json(result);
      }

      res.json({
        success: true,
        audioUrl: result.audioUrl,
        fileName: result.fileName
      });
      
    } catch (error) {
      console.error("Audio greeting error:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to get greeting audio" 
      });
    }
  });

  app.get("/api/audio/characters", async (req, res) => {
    try {
      const characters = getAudioCharacters();
      const characterInfo = characters.map(id => getCharacterAudioInfo(id));
      res.json(characterInfo);
    } catch (error) {
      console.error("Audio characters error:", error);
      res.status(500).json({ error: "Failed to get audio characters" });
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

      // Get the latest user message for content filtering
      const latestMessage = messages[messages.length - 1];
      if (latestMessage?.role === 'user') {
        // Extract conversation history (last 6 messages for context)
        const conversationHistory = messages
          .slice(-6)
          .map(msg => msg.content);

        // Analyze the message for inappropriate content
        const filterResult = ContentFilter.analyzeMessage(latestMessage.content, conversationHistory);
        
        if (filterResult.shouldBlock && filterResult.severity === 'terminate') {
          // Return termination message instead of generating AI response
          const terminationMessage = ContentFilter.getTerminationMessage(filterResult.reason);
          
          return res.json({
            success: true,
            message: terminationMessage,
            usage: { input_tokens: 0, output_tokens: 0 },
            chatId: chatId || `chat_${Date.now()}`,
            terminated: true,
            terminationReason: filterResult.reason
          });
        }
      }

      // Detect mood from the latest user message for character response
      let detectedMood: string | undefined;
      if (latestMessage?.role === 'user' && character.moods) {
        // Simple mood detection on server side
        const msgLower = latestMessage.content.toLowerCase();
        
        // Prevent gaming the system
        if (!/^(be |get |become |feel |act )?(sad|happy|confused|angry|excited|mad|glad)\.?!?$/i.test(latestMessage.content.trim())) {
          // Detect genuine emotional context
          if (/\b(haha|hehe|lol|funny|hilarious|great|awesome|amazing|fantastic|wonderful|excellent|love|adore|enjoy|good job|well done|congratulations|celebrate|victory|win|success|yes!|yeah!|yay|woohoo|hooray)\b/i.test(msgLower)) {
            detectedMood = 'laughing';
          } else if ((/\b(what|why|how|where|when|who|which|confused|understand|explain|meaning|help|unclear|puzzled|bewildered|lost|dunno|huh)\b/i.test(msgLower) && latestMessage.content.includes('?')) || /\b(i don't get it|makes no sense|what do you mean|i'm lost|help me understand)\b/i.test(msgLower)) {
            detectedMood = 'confused';
          } else if (/\b(sad|depressed|heartbroken|sorry|disappointed|upset|hurt|pain|loss|died|death|terrible|awful|horrible|hate|regret|cry|tears|tragic|devastating|miserable|hopeless|i feel (bad|down|low|terrible)|this sucks|life is hard|everything is wrong)\b/i.test(msgLower)) {
            detectedMood = 'sad';
          }
        }
      }

      // Generate character response if content passes filter
      const response = await generateCharacterResponse(messages, character, detectedMood);

      res.json({
        success: true,
        message: response.message,
        usage: response.usage,
        chatId: chatId || `chat_${Date.now()}`, // Generate ID if needed
        terminated: false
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
