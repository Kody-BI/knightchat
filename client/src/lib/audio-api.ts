export interface AudioGreetingResponse {
  success: boolean;
  audioUrl?: string;
  fileName?: string;
  error?: string;
}

export interface CharacterAudioInfo {
  characterId: string;
  greetingCount: number;
  audioFiles: string[];
}

// Get random greeting audio for character
export async function getCharacterGreeting(characterId: string): Promise<AudioGreetingResponse> {
  try {
    const response = await fetch(`/api/audio/greeting/${characterId}`, {
      method: 'GET'
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Character greeting error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get greeting audio'
    };
  }
}

// Get available audio characters
export async function getAudioCharacters(): Promise<CharacterAudioInfo[]> {
  try {
    const response = await fetch('/api/audio/characters', {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Audio characters error:', error);
    return [];
  }
}

// Check if character has audio support
export function hasAudioSupport(characterId: string): boolean {
  const supportedCharacters = [
    'beefyboy',
    'harpygirl', 
    'courtjester',
    'tryhardknightguy',
    'siren',
    'valkyrie'
  ];
  
  return supportedCharacters.includes(characterId);
}

// Audio playback utilities
export class GreetingAudioPlayer {
  private audio: HTMLAudioElement | null = null;
  private isPlaying = false;

  async playGreeting(audioUrl: string): Promise<boolean> {
    try {
      // Stop any existing audio
      this.stop();

      this.audio = new Audio(audioUrl);
      this.audio.volume = 0.8; // Default volume
      
      // Set up event listeners
      this.audio.addEventListener('ended', () => {
        this.isPlaying = false;
      });

      this.audio.addEventListener('error', (e) => {
        console.error('Audio playback error:', e);
        this.isPlaying = false;
      });

      await this.audio.play();
      this.isPlaying = true;
      return true;

    } catch (error) {
      console.error('Failed to play greeting audio:', error);
      this.isPlaying = false;
      return false;
    }
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    this.isPlaying = false;
  }

  setVolume(volume: number) {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

// Global audio player instance
export const greetingPlayer = new GreetingAudioPlayer();