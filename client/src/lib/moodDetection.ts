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

  // If no specific triggers match, use more sophisticated content analysis
  if (!bestMood) {
    // Prevent gaming the system - ignore simple mood commands
    if (/^(be |get |become |feel |act )?(sad|happy|confused|angry|excited|mad|glad)\.?!?$/i.test(userMessage.trim())) {
      return null; // Don't change mood for direct commands
    }

    // Happiness/excitement patterns - require genuine positive context
    if (/\b(haha|hehe|lol|funny|hilarious|great|awesome|amazing|fantastic|wonderful|excellent|love|adore|enjoy|good job|well done|congratulations|celebrate|victory|win|success)\b/i.test(userMessage) ||
        /\b(yes!|yeah!|yay|woohoo|hooray)\b/i.test(userMessage)) {
      return character.moods.find(m => m.name === 'laughing') || null;
    }
    
    // Confusion patterns - require genuine questions or confusion
    if ((/\b(what|why|how|where|when|who|which|confused|understand|explain|meaning|help|unclear|puzzled|bewildered|lost|dunno|huh)\b/i.test(userMessage) && 
         userMessage.includes('?')) ||
        /\b(i don't get it|makes no sense|what do you mean|i'm lost|help me understand)\b/i.test(userMessage)) {
      return character.moods.find(m => m.name === 'confused') || null;
    }
    
    // Sadness patterns - require genuine negative emotions or events
    if (/\b(sad|depressed|heartbroken|sorry|disappointed|upset|hurt|pain|loss|died|death|terrible|awful|horrible|hate|regret|cry|tears|tragic|devastating|miserable|hopeless)\b/i.test(userMessage) ||
        /\b(i feel (bad|down|low|terrible)|this sucks|life is hard|everything is wrong)\b/i.test(userMessage)) {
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