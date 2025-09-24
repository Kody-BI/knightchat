import path from 'path';
import fs from 'fs/promises';
import { existsSync } from 'fs';

// Audio greeting mapping for characters
export const CHARACTER_AUDIO_MAPPING = {
  beefyboy: [
    'BeefyBoy_HehYouLookCrunchy_1758684942011.wav',
    'BeefyBoy_LoveGames_1758684942007.wav', 
    'BeefyBoy_NewFriendsNewMeals_1758684942008.wav',
    'BeefyBoy_SourFear_1758684942009.wav',
    'BeefyBoy_TinyFun_1758684942010.wav'
  ],
  harpygirl: [
    'HarpyGirl_DoingGreat_1758684948430.wav',
    'HarpyGirl_GoodEnough_1758684948427.wav',
    'HarpyGirl_HappyAndSafe_1758684948428.wav', 
    'HarpyGirl_HurtFix_1758684948429.wav',
    'HarpyGirl_IPromise_1758684948430.wav'
  ],
  courtjester: [
    'Jester_DifferentMasks_1758684956566.wav',
    'Jester_GrandPerformance_1758684956565.wav',
    'Jester_SpeakHead_1758684956565.wav',
    'Jester_SpoonCrown_1758684956565.wav', 
    'Jester_TheaterBlood_1758684956566.wav'
  ],
  tryhardknightguy: [
    'KnightGuy_BreedingProduce_1758684973577.wav',
    'KnightGuy_FinerPoints_1758684973578.wav',
    'KnightGuy_GreatnessItself_1758684973575.wav',
    'KnightGuy_NobleBlood_1758684973576.wav',
    'KnightGuy_TrueNobility_1758684973576.wav'
  ],
  siren: [
    'Siren_CloserSweetThing_1758684961799.wav',
    'Siren_ResistCharms_1758684961800.wav',
    'Siren_SoulDrawn_1758684961800.wav',
    'Siren_WantFromMe_1758684961800.wav',
    'Siren_BegNow_1758684961801.wav'
  ],
  valkyrie: [
    'Valkyrie_CheekStrike_1758684979357.wav',
    'Valkyrie_HearMeaningless_1758684979358.wav',
    'Valkyrie_Skyborne_1758684979359.wav',
    'Valkyrie_TravelerKin_1758684979361.wav',
    'Valkyrie_VisionsOfFlame_1758684979364.wav'
  ]
} as const;

export type AudioCharacterId = keyof typeof CHARACTER_AUDIO_MAPPING;

// Directory for audio greetings
const GREETINGS_DIR = path.join(process.cwd(), 'public', 'audio', 'greetings');

export interface AudioGreetingResult {
  success: boolean;
  audioPath?: string;
  audioUrl?: string;
  fileName?: string;
  error?: string;
}

// Get random greeting audio for character
export async function getRandomGreeting(characterId: string): Promise<AudioGreetingResult> {
  try {
    // Validate character ID
    if (!isAudioSupported(characterId)) {
      return {
        success: false,
        error: `Audio greetings not available for character: ${characterId}`
      };
    }

    const audioFiles = CHARACTER_AUDIO_MAPPING[characterId as AudioCharacterId];
    const randomIndex = Math.floor(Math.random() * audioFiles.length);
    const selectedFile = audioFiles[randomIndex];
    
    const audioPath = path.join(GREETINGS_DIR, selectedFile);
    
    // Check if file exists
    if (!existsSync(audioPath)) {
      return {
        success: false,
        error: `Audio file not found: ${selectedFile}`
      };
    }

    const audioUrl = `/audio/greetings/${selectedFile}`;
    
    console.log(`[Audio Service] Selected greeting for ${characterId}: ${selectedFile}`);

    return {
      success: true,
      audioPath,
      audioUrl,
      fileName: selectedFile
    };

  } catch (error) {
    console.error('[Audio Service] Error getting greeting:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

// Get all available audio character IDs
export function getAudioCharacters(): AudioCharacterId[] {
  return Object.keys(CHARACTER_AUDIO_MAPPING) as AudioCharacterId[];
}

// Check if character has audio support
export function isAudioSupported(characterId: string): characterId is AudioCharacterId {
  return characterId in CHARACTER_AUDIO_MAPPING;
}

// Get character audio info
export function getCharacterAudioInfo(characterId: string) {
  if (!isAudioSupported(characterId)) {
    return null;
  }
  
  const audioFiles = CHARACTER_AUDIO_MAPPING[characterId];
  return {
    characterId,
    greetingCount: audioFiles.length,
    audioFiles: audioFiles
  };
}