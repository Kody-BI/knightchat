import { Character, CharacterMood } from './characters';

export function detectMood(userMessage: string, character: Character): CharacterMood | null {
  if (!character.moods) return null;

  const messageLower = userMessage.toLowerCase();
  
  // Find the mood with the most matching triggers
  let bestMood: CharacterMood | null = null;
  let maxMatches = 0;

  for (const mood of character.moods) {
    const matches = mood.triggers.filter(trigger => 
      messageLower.includes(trigger.toLowerCase())
    ).length;

    if (matches > maxMatches) {
      maxMatches = matches;
      bestMood = mood;
    }
  }

  // If no specific triggers match, use content analysis for common patterns
  if (!bestMood) {
    // Happiness/excitement patterns
    if (/\b(haha|lol|funny|great|awesome|amazing|love|good|yes|yeah)\b/i.test(userMessage)) {
      return character.moods.find(m => m.name === 'laughing') || null;
    }
    
    // Confusion patterns
    if (/\b(what|why|how|confused|understand|explain|meaning|help)\b/i.test(userMessage) || 
        userMessage.includes('?')) {
      return character.moods.find(m => m.name === 'confused') || null;
    }
    
    // Sadness patterns
    if (/\b(sad|sorry|no|bad|terrible|awful|hate|upset|disappointed|ugly|stupid|dumb|loser)\b/i.test(userMessage)) {
      return character.moods.find(m => m.name === 'sad') || null;
    }
  }

  return bestMood;
}

export function getDefaultMood(character: Character): CharacterMood | null {
  if (!character.moods || character.moods.length === 0) return null;
  
  // Default to the first mood (typically neutral/default state)
  return character.moods[0];
}