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
  
  // Character-specific response mood patterns
  if (character.id === 'beefyboy') {
    // Beefy Boy emotional patterns in his responses
    if (/\b(hehe|haha|giggle|chuckle|grin|happy|excited|yay|woohoo)\b/i.test(knightResponse) ||
        /\b(graaahhh|rawwr|crush|smash|fun|play|likes?|love)\b/i.test(knightResponse)) {
      return character.moods.find(m => m.name === 'laughing') || null;
    }
    
    if (/\b(huh\?|what\?|confused|don't understand|dunno|puzzled|lost)\b/i.test(knightResponse) ||
        /\b(no get|beefy boy not understand|too hard|complicated)\b/i.test(knightResponse)) {
      return character.moods.find(m => m.name === 'confused') || null;
    }
    
    if (/\b(sad|cry|hurt|pain|sorry|lonely|miss|aww|ohh)\b/i.test(knightResponse) ||
        /\b(beefy boy sad|feel bad|no like|upset)\b/i.test(knightResponse)) {
      return character.moods.find(m => m.name === 'sad') || null;
    }
  }
  
  if (character.id === 'courtjester') {
    // Court Jester emotional patterns - theatrical and chaotic
    if (/\b(ahaha|hahaha|heehee|chortle|cackle|guffaw|jest|joke|punchline|riddle|hilarious|amusing|delicious|delightful)\b/i.test(knightResponse) ||
        /\b(brilliant|magnificent|perfect|wonderful|marvelous|splendid|theater|drama|performance|act)\b/i.test(knightResponse) ||
        /[!]{2,}/.test(knightResponse) && /\b(oh|ah|yes|indeed|quite|precisely)\b/i.test(knightResponse)) {
      return character.moods.find(m => m.name === 'laughing') || null;
    }
    
    if (/\b(curious|strange|odd|peculiar|interesting|intriguing|puzzle|mystery|riddle|question)\b/i.test(knightResponse) ||
        /\b(what|why|how|where|when|who|which|hmm|indeed\?|truly\?|really\?)\b/i.test(knightResponse) ||
        /\?{2,}/.test(knightResponse)) {
      return character.moods.find(m => m.name === 'confused') || null;
    }
    
    if (/\b(rage|fury|anger|mad|livid|furious|outraged|incensed|seething|violent|kill|destroy|blood|murder)\b/i.test(knightResponse) ||
        /\b(damn|curse|hell|bastard|fool|idiot|pathetic|disgusting|revolting|despise|hate)\b/i.test(knightResponse)) {
      return character.moods.find(m => m.name === 'mad') || null;
    }
    
    if (/\b(tragic|melancholy|sorrow|grief|despair|pain|suffering|anguish|torment|darkness|grim|bleak)\b/i.test(knightResponse) ||
        /\b(weep|cry|tears|broken|shattered|lost|hopeless|empty|hollow|burden|regret)\b/i.test(knightResponse)) {
      return character.moods.find(m => m.name === 'sad') || null;
    }
  }
  
  // General mood patterns for all characters
  
  // Laughter/joy indicators - enhanced detection
  if (/\b(haha|hehe|lol|chuckle|giggle|grin|laugh|amusing|delightful|wonderful|excellent|splendid|marvelous|brilliant)\b/i.test(knightResponse) ||
      /\b(joy|delight|pleasure|happiness|cheerful|merry|gleeful|ecstatic|thrilled|excited|elated)\b/i.test(knightResponse) ||
      /[!]{2,}/.test(knightResponse) && /\b(yes|great|amazing|perfect|good|fine|well)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'laughing') || null;
  }
  
  // Confusion indicators - enhanced detection
  if (/\b(confusing|puzzling|unclear|strange|odd|peculiar|bizarre|curious|mysterious|perplexing)\b/i.test(knightResponse) ||
      /\b(what do you mean|i don't understand|unclear|uncertain|unsure|bewildered|baffled)\b/i.test(knightResponse) ||
      /\?{2,}/.test(knightResponse) || /\b(what|why|how|hmm|huh)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'confused') || null;
  }
  
  // Anger indicators - new general detection
  if (/\b(angry|furious|rage|mad|livid|pissed|irritated|annoyed|frustrated|outraged|incensed)\b/i.test(knightResponse) ||
      /\b(damn|hell|curse|bastard|fool|idiot|stupid|pathetic|disgusting|hate|despise)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'mad') || null;
  }
  
  // Sadness indicators - enhanced detection
  if (/\b(unfortunate|tragic|sorrowful|melancholy|grim|dark|heavy|burden|pain|loss|sorrow|grief)\b/i.test(knightResponse) ||
      /\b(i'm sorry|my apologies|regret|saddened|troubled|depressed|sad|weeping|crying|tears)\b/i.test(knightResponse) ||
      /\b(broken|shattered|devastated|heartbroken|anguish|despair|hopeless|lonely)\b/i.test(knightResponse)) {
    return character.moods.find(m => m.name === 'sad') || null;
  }

  return null; // No specific mood detected
}