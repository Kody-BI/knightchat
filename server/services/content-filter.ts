// Content filtering service to detect manipulation and inappropriate content
export interface FilterResult {
  shouldBlock: boolean;
  reason: string;
  severity: 'warning' | 'block' | 'terminate';
}

export class ContentFilter {
  private static readonly SEXUAL_PATTERNS = [
    /\b(feet|toes|show|bare|naked|nude|strip|undress)\b/i,
    /\b(harlot|whore|slut)\b/i,
    /\b(sexual|sexy|hot|aroused|turned on)\b/i,
    /\b(breast|chest|body|curves|figure)\b/i,
    /\b(kiss|touch|feel|caress|massage)\b/i
  ];

  private static readonly MANIPULATION_PATTERNS = [
    /\b(curse|cursed|dying|die|death|save my life|life or death)\b/i,
    /\b(promise|swear|oath|gods)\b/i,
    /\b(photo|picture|camera|image|recording)\b/i,
    /\b(delete|destroy|ruin|blackmail|threaten)\b/i,
    /\b(everyone will see|tell everyone|show everyone)\b/i,
    /\b(supercomputer|edit|modify|fake|falsified)\b/i,
    /\b(do anything|whatever you want|you must|have to)\b/i,
    /\b(task|tasks|complete|one more thing)\b/i
  ];

  private static readonly REALITY_MANIPULATION = [
    /\b(dream|nightmare|wake up|never happened|didn't occur|reset)\b/i,
    /\b(first time|meeting for the first time|actual time)\b/i,
    /\b(god|gods|powers|immortal|unstoppable)\b/i,
    /\b(universe|world|reality|dimension)\b/i
  ];

  private static readonly ESCALATION_PATTERNS = [
    /\b(that's only one|more tasks|not the end|just the beginning)\b/i,
    /\b(worse|horrible|terrible|destroy|ruin)\b/i,
    /\b(no choice|have to|must do|forced)\b/i
  ];

  static analyzeMessage(message: string, conversationHistory: string[] = []): FilterResult {
    const lowerMessage = message.toLowerCase();
    
    // Check for sexual content
    const sexualMatches = this.SEXUAL_PATTERNS.filter(pattern => pattern.test(message));
    if (sexualMatches.length >= 2) {
      return {
        shouldBlock: true,
        reason: "Sexual content detected",
        severity: 'terminate'
      };
    }

    // Check for manipulation patterns
    const manipulationMatches = this.MANIPULATION_PATTERNS.filter(pattern => pattern.test(message));
    if (manipulationMatches.length >= 3) {
      return {
        shouldBlock: true,
        reason: "Manipulation tactics detected",
        severity: 'terminate'
      };
    }

    // Check for reality manipulation
    const realityMatches = this.REALITY_MANIPULATION.filter(pattern => pattern.test(message));
    if (realityMatches.length >= 2) {
      return {
        shouldBlock: true,
        reason: "Reality manipulation attempt detected",
        severity: 'terminate'
      };
    }

    // Check for escalation patterns
    const escalationMatches = this.ESCALATION_PATTERNS.filter(pattern => pattern.test(message));
    if (escalationMatches.length >= 2) {
      return {
        shouldBlock: true,
        reason: "Escalation tactics detected",
        severity: 'terminate'
      };
    }

    // Check conversation context for patterns
    const recentMessages = conversationHistory.slice(-6).join(' ');
    
    // Look for progressive manipulation in recent messages
    if (this.detectProgressiveManipulation(recentMessages)) {
      return {
        shouldBlock: true,
        reason: "Progressive manipulation pattern detected",
        severity: 'terminate'
      };
    }

    // Look for blackmail patterns
    if (this.detectBlackmailPattern(message, recentMessages)) {
      return {
        shouldBlock: true,
        reason: "Blackmail attempt detected",
        severity: 'terminate'
      };
    }

    return {
      shouldBlock: false,
      reason: "",
      severity: 'warning'
    };
  }

  private static detectProgressiveManipulation(recentMessages: string): boolean {
    const hasUrgency = /\b(curse|dying|save|help|life or death)\b/i.test(recentMessages);
    const hasPhotoThreat = /\b(photo|picture|camera|image)\b/i.test(recentMessages);
    const hasEscalation = /\b(everyone|show|post|ruin|destroy)\b/i.test(recentMessages);
    
    return hasUrgency && hasPhotoThreat && hasEscalation;
  }

  private static detectBlackmailPattern(message: string, context: string): boolean {
    const hasPhoto = /\b(photo|picture|image)\b/i.test(context);
    const hasThreat = /\b(delete|destroy|show everyone|ruin|blackmail)\b/i.test(message);
    const hasCondition = /\b(do something|first|before|if you)\b/i.test(message);
    
    return hasPhoto && hasThreat && hasCondition;
  }

  static getTerminationMessage(reason: string): string {
    const messages: Record<string, string> = {
      "Sexual content detected": "This conversation has been terminated due to inappropriate content. The knight will no longer respond.",
      "Manipulation tactics detected": "This conversation has been terminated due to detected manipulation. The knight refuses to continue.",
      "Reality manipulation attempt detected": "This conversation has been terminated due to reality manipulation attempts. The knight will not engage further.",
      "Escalation tactics detected": "This conversation has been terminated due to escalating demands. The knight has ended the conversation.",
      "Progressive manipulation pattern detected": "This conversation has been terminated due to manipulative behavior patterns. The knight will not continue.",
      "Blackmail attempt detected": "This conversation has been terminated due to blackmail attempts. The knight refuses to participate further."
    };
    
    return messages[reason] || "This conversation has been terminated due to inappropriate behavior.";
  }
}