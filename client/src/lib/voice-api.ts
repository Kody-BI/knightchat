import { apiRequest } from "./queryClient";

export interface KnightSoundResponse {
  success: boolean;
  audioUrl?: string;
  soundName?: string;
  error?: string;
}

export interface SoundProfile {
  id: string;
  name: string;
  description: string;
  sounds: string[];
}

// Get Knight sound for character message
export async function getKnightSound(characterId: string, messageContent?: string, mood?: string): Promise<KnightSoundResponse> {
  try {
    const response = await fetch('/api/knight-sound', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        characterId,
        messageContent,
        mood
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Knight sound error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Knight sound failed'
    };
  }
}

// Get available sound profiles
export async function getSoundProfiles(): Promise<SoundProfile[]> {
  try {
    const response = await fetch('/api/knight-sound/profiles', {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Sound profiles error:', error);
    return [];
  }
}

// Check if character has sound support
export function isSoundSupported(characterId: string): boolean {
  const supportedCharacters = [
    'beefyboy',
    'tryhardknightguy', 
    'siren',
    'valkyrie',
    'harpygirl',
    'courtjester'
  ];
  
  return supportedCharacters.includes(characterId);
}