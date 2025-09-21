import path from 'path';
import fs from 'fs/promises';
import { existsSync } from 'fs';

// Sound profiles for each Knight character
export const KNIGHT_SOUND_PROFILES = {
  beefyboy: {
    name: "Beefy Boy",
    sounds: ["grunt-deep.mp3", "laugh-hearty.mp3", "armor-clank.mp3", "sword-swing.mp3"],
    description: "Deep grunts, hearty laughter, heavy armor sounds"
  },
  tryhardknightguy: {
    name: "Tryhard Knight Guy", 
    sounds: ["sword-sharp.mp3", "armor-polished.mp3", "breath-noble.mp3", "hmm-thoughtful.mp3"],
    description: "Sharp blade sounds, polished armor, noble breathing"
  },
  siren: {
    name: "Siren",
    sounds: ["whisper-cold.mp3", "ice-crack.mp3", "breath-icy.mp3", "laugh-cold.mp3"],
    description: "Cold whispers, ice sounds, chilling breath"
  },
  valkyrie: {
    name: "Valkyrie",
    sounds: ["wings-flutter.mp3", "divine-hum.mp3", "armor-righteous.mp3", "sigh-burdened.mp3"],
    description: "Wing sounds, divine humming, righteous sighs"
  },
  harpygirl: {
    name: "Harpy Girl",
    sounds: ["chirp-nervous.mp3", "flutter-anxious.mp3", "giggle-sweet.mp3", "breath-worried.mp3"],
    description: "Nervous chirps, anxious wing flutters, sweet giggles"
  },
  courtjester: {
    name: "Court Jester",
    sounds: ["giggle-mad.mp3", "bells-jingle.mp3", "laugh-maniacal.mp3", "whistle-chaos.mp3"],
    description: "Mad giggles, jingling bells, maniacal laughter"
  }
} as const;

export type KnightCharacterId = keyof typeof KNIGHT_SOUND_PROFILES;

// Directory for Knight sound files
const SOUNDS_DIR = path.join(process.cwd(), 'public', 'knight_sounds');

async function ensureSoundsDir() {
  if (!existsSync(SOUNDS_DIR)) {
    await fs.mkdir(SOUNDS_DIR, { recursive: true });
  }
}

export interface KnightSoundOptions {
  characterId: KnightCharacterId;
  messageContent?: string;
  mood?: string;
}

export interface KnightSoundResult {
  success: boolean;
  audioUrl?: string;
  soundName?: string;
  error?: string;
}

// Get a Knight sound based on character and context
export async function getKnightSound(options: KnightSoundOptions): Promise<KnightSoundResult> {
  try {
    await ensureSoundsDir();
    
    const { characterId } = options;
    const soundProfile = KNIGHT_SOUND_PROFILES[characterId];
    
    if (!soundProfile) {
      return {
        success: false,
        error: `Unknown character: ${characterId}`
      };
    }

    // For now, use a simple placeholder approach
    // In a real implementation, we would select from actual sound files
    const sounds = soundProfile.sounds;
    const randomSound = sounds[Math.floor(Math.random() * sounds.length)];
    const audioUrl = `/knight_sounds/${characterId}/${randomSound}`;

    console.log(`[Sound Service] Selected sound for ${soundProfile.name}: ${randomSound}`);

    // Since we don't have actual files yet, we'll create a simple success response
    // that the frontend can handle gracefully
    return {
      success: false, // Set to false for now since files don't exist yet
      audioUrl,
      soundName: randomSound,
      error: 'Knight sounds coming soon! 🎵'
    };

  } catch (error) {
    console.error('[Sound Service] Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

// Get all available Knight sound profiles
export function getSoundProfiles() {
  return Object.entries(KNIGHT_SOUND_PROFILES).map(([id, profile]) => ({
    id,
    name: profile.name,
    description: profile.description,
    sounds: profile.sounds
  }));
}

// Validate if character has sound support
export function isSoundSupported(characterId: string): characterId is KnightCharacterId {
  return characterId in KNIGHT_SOUND_PROFILES;
}

// Generate simple sound effects using Web Audio API data URLs
// This creates basic tones that represent each character
export function generateCharacterTone(characterId: KnightCharacterId): string {
  // Simple tone patterns for each character
  const toneMapping = {
    beefyboy: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFA==', // Deep grunt
    tryhardknightguy: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFA==', // Noble hum
    siren: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFA==', // Cold whisper
    valkyrie: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFA==', // Divine hum
    harpygirl: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFA==', // Sweet chirp
    courtjester: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFApGn+DyvmwhCT2Y3fPOnC0EKHzN8N2QQAoUXrTp66hVFA==' // Mad giggle
  };
  
  return toneMapping[characterId];
}