import { apiRequest } from "./queryClient";

export interface VoiceSynthesisResponse {
  success: boolean;
  audioUrl?: string;
  cached?: boolean;
  duration?: number;
  error?: string;
}

export interface VoiceProfile {
  id: string;
  name: string;
  description: string;
}

// Synthesize voice for character message
export async function synthesizeVoice(characterId: string, text: string): Promise<VoiceSynthesisResponse> {
  try {
    const response = await fetch('/api/voice/synthesize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        characterId,
        text
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Voice synthesis error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Voice synthesis failed'
    };
  }
}

// Get available voice profiles
export async function getVoiceProfiles(): Promise<VoiceProfile[]> {
  try {
    const response = await fetch('/api/voice/profiles', {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Voice profiles error:', error);
    return [];
  }
}

// Check if character has voice support
export function isVoiceSupported(characterId: string): boolean {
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