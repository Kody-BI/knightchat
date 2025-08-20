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

  // If no specific triggers match, use character-specific and general content analysis
  if (!bestMood) {
    // Prevent gaming the system - ignore simple mood commands
    if (/^(be |get |become |feel |act )?(sad|happy|confused|angry|excited|mad|glad)\.?!?$/i.test(userMessage.trim())) {
      return null; // Don't change mood for direct commands
    }

    // Character-specific mood patterns
    if (character.id === 'beefyboy') {
      // Beefy Boy finds insults, threats, and violence amusing
      if (/\b(stupid|dumb|idiot|fat|ugly|weak|pathetic|loser|moron|fool|meanie|jerk|kill|hurt|fight|battle|violence|threat|insult)\b/i.test(userMessage) ||
          /\b(you (are|look like|seem like) (a )?)/i.test(userMessage)) {
        return character.moods.find(m => m.name === 'laughing') || null;
      }
    }

    // General happiness/excitement patterns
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

// Detect mood from Knight's response content (not user input)
export function detectMoodFromResponse(knightResponse: string, character: Character): CharacterMood | null {
  if (!character.moods) return null;

  const responseLower = knightResponse.toLowerCase();
  
  // Universal mood patterns for all Knights
  
  // Laughter/joy indicators - comprehensive for all Knights
  if (/\b(haha|hehe|lol|chuckle|giggle|grin|laugh|ahaha|hahaha|heehee|chortle|cackle|guffaw|graaahhh|rawwr)\b/i.test(knightResponse) ||
      /\b(amusing|delightful|wonderful|excellent|splendid|marvelous|brilliant|hilarious|jest|joke|punchline|riddle|delicious)\b/i.test(knightResponse) ||
      /\b(joy|delight|pleasure|happiness|cheerful|merry|gleeful|ecstatic|thrilled|excited|elated|triumphant|victorious)\b/i.test(knightResponse) ||
      /\b(magnificent|perfect|theater|drama|performance|act|crush|smash|fun|play|likes?|love|yay|woohoo)\b/i.test(knightResponse) ||
      /[!]{2,}/.test(knightResponse) && /\b(yes|great|amazing|perfect|good|fine|well|oh|ah|indeed|quite|precisely)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'laughing') || null;
  }
  
  // Confusion/inquisitive indicators - comprehensive for all Knights  
  if (/\b(confusing|puzzling|unclear|strange|odd|peculiar|bizarre|curious|mysterious|perplexing|interesting|intriguing)\b/i.test(knightResponse) ||
      /\b(puzzle|mystery|riddle|question|huh\?|what\?|confused|don't understand|dunno|puzzled|lost|uncertain|unsure|bewildered|baffled)\b/i.test(knightResponse) ||
      /\b(what do you mean|i don't understand|no get|not understand|too hard|complicated)\b/i.test(knightResponse) ||
      /\?{2,}/.test(knightResponse) || /\b(what|why|how|where|when|who|which|hmm|huh|indeed\?|truly\?|really\?)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'confused') || character.moods.find(m => m.name === 'inquisitive') || null;
  }
  
  // Anger indicators - comprehensive for all Knights
  if (/\b(angry|furious|rage|mad|livid|pissed|irritated|annoyed|frustrated|outraged|incensed|seething|violent)\b/i.test(knightResponse) ||
      /\b(kill|destroy|blood|murder|damn|curse|hell|bastard|fool|idiot|stupid|pathetic|disgusting|revolting|despise|hate)\b/i.test(knightResponse) ||
      /\b(fury|anger|wrath|ire)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'mad') || null;
  }
  
  // Sadness indicators - comprehensive for all Knights
  if (/\b(unfortunate|tragic|sorrowful|melancholy|grim|dark|heavy|burden|pain|loss|sorrow|grief|suffering|anguish|torment|darkness|bleak)\b/i.test(knightResponse) ||
      /\b(i'm sorry|my apologies|regret|saddened|troubled|depressed|sad|weeping|crying|tears|cry|hurt|sorry|lonely|miss|aww|ohh)\b/i.test(knightResponse) ||
      /\b(broken|shattered|devastated|heartbroken|despair|hopeless|empty|hollow|feel bad|no like|upset|lost)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'sad') || null;
  }

  return null; // No specific mood detected
}