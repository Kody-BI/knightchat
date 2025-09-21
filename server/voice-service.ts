import { Resemble } from '@resemble/node';
import { createHash } from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import { existsSync } from 'fs';

// Initialize Resemble API
Resemble.setApiKey(process.env.RESEMBLE_AI_API_KEY || '');

// Voice profiles for each Knight character
export const KNIGHT_VOICE_PROFILES = {
  beefyboy: {
    uuid: "55592656", // Default voice UUID - will be replaced with custom voices later
    name: "Beefy Boy",
    description: "Deep, booming voice with simple, direct delivery",
    settings: {
      sample_rate: 22050,
      output_format: "mp3" as const,
      precision: "PCM_16" as const
    }
  },
  tryhardknightguy: {
    uuid: "55592656", // Default voice UUID
    name: "Tryhard Knight Guy", 
    description: "Noble, articulated voice with perfect pronunciation",
    settings: {
      sample_rate: 22050,
      output_format: "mp3" as const,
      precision: "PCM_16" as const
    }
  },
  siren: {
    uuid: "55592656", // Default voice UUID
    name: "Siren",
    description: "Sultry, manipulative voice with cold undertones",
    settings: {
      sample_rate: 22050,
      output_format: "mp3" as const,
      precision: "PCM_16" as const
    }
  },
  valkyrie: {
    uuid: "55592656", // Default voice UUID
    name: "Valkyrie",
    description: "Strong, righteous voice with underlying pain",
    settings: {
      sample_rate: 22050,
      output_format: "mp3" as const,
      precision: "PCM_16" as const
    }
  },
  harpygirl: {
    uuid: "55592656", // Default voice UUID
    name: "Harpy Girl",
    description: "Nervous, pleasing voice seeking approval",
    settings: {
      sample_rate: 22050,
      output_format: "mp3" as const,
      precision: "PCM_16" as const
    }
  },
  courtjester: {
    uuid: "55592656", // Default voice UUID
    name: "Court Jester",
    description: "Mad, theatrical voice with maniacal undertones",
    settings: {
      sample_rate: 22050,
      output_format: "mp3" as const,
      precision: "PCM_16" as const
    }
  }
} as const;

export type KnightCharacterId = keyof typeof KNIGHT_VOICE_PROFILES;

// Create audio directory if it doesn't exist
const AUDIO_DIR = path.join(process.cwd(), 'public', 'audio');

async function ensureAudioDir() {
  if (!existsSync(AUDIO_DIR)) {
    await fs.mkdir(AUDIO_DIR, { recursive: true });
  }
}

// Generate a unique hash for caching audio files
function generateAudioHash(characterId: string, text: string): string {
  return createHash('md5')
    .update(`${characterId}-${text}`)
    .digest('hex');
}

// Clean text for voice synthesis (remove markdown, special chars, etc.)
function cleanTextForVoice(text: string): string {
  return text
    // Remove markdown formatting
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
    .replace(/\*(.*?)\*/g, '$1')     // Italic
    .replace(/~~(.*?)~~/g, '$1')     // Strikethrough
    .replace(/`([^`]+)`/g, '$1')     // Inline code
    .replace(/```[\s\S]*?```/g, '')  // Code blocks
    .replace(/^\s*[>-]\s*/gm, '')    // Lists and quotes
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
    // Remove excessive punctuation and normalize
    .replace(/[.]{2,}/g, '.')
    .replace(/[!]{2,}/g, '!')
    .replace(/[?]{2,}/g, '?')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface VoiceSynthesisOptions {
  characterId: KnightCharacterId;
  text: string;
  useCache?: boolean;
}

export interface VoiceSynthesisResult {
  success: boolean;
  audioUrl?: string;
  error?: string;
  cached?: boolean;
  duration?: number;
}

export async function synthesizeVoice(options: VoiceSynthesisOptions): Promise<VoiceSynthesisResult> {
  try {
    await ensureAudioDir();
    
    const { characterId, text, useCache = true } = options;
    const voiceProfile = KNIGHT_VOICE_PROFILES[characterId];
    
    if (!voiceProfile) {
      return {
        success: false,
        error: `Unknown character: ${characterId}`
      };
    }

    // Clean the text for voice synthesis
    const cleanText = cleanTextForVoice(text);
    if (!cleanText.trim()) {
      return {
        success: false,
        error: 'No synthesizable text content found'
      };
    }

    // Generate file hash and path
    const audioHash = generateAudioHash(characterId, cleanText);
    const audioFileName = `${characterId}-${audioHash}.mp3`;
    const audioFilePath = path.join(AUDIO_DIR, audioFileName);
    const audioUrl = `/audio/${audioFileName}`;

    // Check cache first
    if (useCache && existsSync(audioFilePath)) {
      return {
        success: true,
        audioUrl,
        cached: true
      };
    }

    console.log(`[Voice Service] Synthesizing audio for ${voiceProfile.name}: "${cleanText.substring(0, 100)}..."`);

    const startTime = Date.now();

    // Call Resemble.ai API for voice synthesis
    const response = await fetch('https://f.cluster.resemble.ai/synthesize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEMBLE_AI_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept-Encoding': 'gzip'
      },
      body: JSON.stringify({
        voice_uuid: voiceProfile.uuid,
        data: cleanText,
        sample_rate: voiceProfile.settings.sample_rate,
        output_format: voiceProfile.settings.output_format,
        precision: voiceProfile.settings.precision
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[Voice Service] Resemble API Error:', response.status, errorData);
      return {
        success: false,
        error: `Voice synthesis failed: ${response.status} ${response.statusText}`
      };
    }

    const result = await response.json();
    
    if (!result.audio_content) {
      return {
        success: false,
        error: 'No audio content returned from Resemble.ai'
      };
    }

    // Decode base64 audio and save to file
    const audioBuffer = Buffer.from(result.audio_content, 'base64');
    await fs.writeFile(audioFilePath, audioBuffer);

    const duration = Date.now() - startTime;
    console.log(`[Voice Service] Audio generated successfully in ${duration}ms: ${audioUrl}`);

    return {
      success: true,
      audioUrl,
      cached: false,
      duration
    };

  } catch (error) {
    console.error('[Voice Service] Synthesis error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

// Get all available Knight voice profiles
export function getVoiceProfiles() {
  return Object.entries(KNIGHT_VOICE_PROFILES).map(([id, profile]) => ({
    id,
    name: profile.name,
    description: profile.description
  }));
}

// Validate if character has voice support
export function isVoiceSupported(characterId: string): characterId is KnightCharacterId {
  return characterId in KNIGHT_VOICE_PROFILES;
}

// Clean up old cached audio files (optional maintenance function)
export async function cleanupOldAudio(maxAgeHours: number = 24 * 7) { // 1 week default
  try {
    if (!existsSync(AUDIO_DIR)) return;
    
    const files = await fs.readdir(AUDIO_DIR);
    const maxAge = Date.now() - (maxAgeHours * 60 * 60 * 1000);
    let cleanedCount = 0;

    for (const file of files) {
      if (file.endsWith('.mp3')) {
        const filePath = path.join(AUDIO_DIR, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime.getTime() < maxAge) {
          await fs.unlink(filePath);
          cleanedCount++;
        }
      }
    }

    if (cleanedCount > 0) {
      console.log(`[Voice Service] Cleaned up ${cleanedCount} old audio files`);
    }
  } catch (error) {
    console.error('[Voice Service] Cleanup error:', error);
  }
}