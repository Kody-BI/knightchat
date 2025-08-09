// Claude API Integration for Brutal Knights Characters
class ClaudeAPI {
constructor() {
    this.apiKey = 'sk-ant-api03-L-ri4FNkNRQBHCbLj_Eq-i6bY6iSPyvycE0v6sizZaTvMx-ESfps_nLBXLUflCEzyhPZgF_55wz8hJITbZJNNg';
    this.apiUrl = 'https://api.anthropic.com/v1/messages';
    this.model = 'claude-3-sonnet-20240229';
}

    // Set API key (call this when user provides their key)
    setApiKey(key) {
        this.apiKey = key;
    }

    // Generate character-specific system prompt
    generateCharacterPrompt(character) {
        return `You are ${character.name}, "${character.title}" from the brutal world of Brutal Knights. 

CHARACTER BACKGROUND:
${character.lore}

PERSONALITY CORE:
${character.personality}

IMPORTANT ROLEPLAY INSTRUCTIONS:
- Stay completely in character as ${character.name}
- Use their personality, speech patterns, and worldview
- Reference their background and experiences naturally
- Maintain their emotional state: ${character.status}
- Never break character or mention you are an AI
- Respond as ${character.name} would in the dark, brutal world of the Crucible
- Keep responses conversational but authentic to the character
- Show their personality through word choice and tone

Respond as ${character.name} would, drawing from their lore and personality.`;
    }

    // Send message to Claude API
    async sendMessage(messages, character) {
        if (!this.apiKey) {
            throw new Error('Claude API key not set. Please configure your API key.');
        }

        try {
            const systemPrompt = this.generateCharacterPrompt(character);

            const requestBody = {
                model: this.model,
                max_tokens: 1000,
                system: systemPrompt,
                messages: messages
            };

            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`API Error ${response.status}: ${errorData.error?.message || response.statusText}`);
            }

            const data = await response.json();
            return {
                success: true,
                message: data.content[0].text,
                usage: data.usage
            };

        } catch (error) {
            console.error('Claude API Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Test API connection
    async testConnection() {
        if (!this.apiKey) {
            return { success: false, error: 'No API key provided' };
        }

        try {
            const testMessages = [{ role: 'user', content: 'Hello' }];
            const testCharacter = {
                name: 'Test',
                title: 'Test Character',
                lore: 'A test character for API validation.',
                personality: 'Helpful and brief'
            };

            const result = await this.sendMessage(testMessages, testCharacter);
            return result;
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

// Mock responses for development/testing
const MockResponses = {
    beefyboy: [
        "Heh... *cracks knuckles* You look crunchy. Like good snack! Beefy Boy likes talking, but likes crunching more. What you want before I get hungry?",
        "*giggles and pats head too hard* You funny little friend! Stay close to Beefy Boy - safer that way. Others taste bad anyway.",
        "Oooh! *eyes light up* You bring games? Beefy Boy loves games! Especially the ones that go CRUNCH!",
        "*drools slightly* Mmm... you smell like... like... *sniffs air* like not-fear! Most people smell like fear. Fear tastes sour.",
        "*picks up random bone and gnaws on it* Want some? No? More for Beefy Boy then! *CRUNCH CRUNCH*",
        "*tilts head confused* Why you use so many words? Beefy Boy likes simple. Simple like: hungry, eat, crunch, happy!"
    ],
    
    tryhardknightguy: [
        "*adjusts armor perfectly* Ah, finally - someone who recognizes true nobility when they see it. Tell me, do you appreciate the finer points of swordplay?",
        "*polishes sword mid-conversation* Excellence is not an accident, you know. Every movement, every word - it must be perfect. Father always said... *trails off*",
        "Observe the stance, the bearing - this is what generations of breeding and training produce. Though I wonder... *doubt creeps in* ...am I truly as magnificent as they say?",
        "*straightens posture* A knight must always present himself with dignity. Even in this cursed place, standards must be maintained!",
        "*voice wavers slightly* Sometimes I wonder if all this training, all this perfection... is it enough? Will I ever live up to the family name?",
        "*flourishes cape dramatically* Behold! The proper way to address one of noble blood! Though... *quietly* ...do you think it looks ridiculous?"
    ],
    
    siren: [
        "*cold smile* How... interesting. Another soul drawn to my voice. Tell me, darling, what is it you think you want? *eyes glitter dangerously*",
        "Love cuts deep, doesn't it? *traces a finger along an invisible wound* I've collected so many hearts... some still beating.",
        "*voice drops to a whisper* Come closer, sweet thing. I promise I won't bite... much. *genuine warmth flickers briefly*",
        "*icy laugh* Oh, you think you can resist me? How... refreshing. Most fall under my spell before they finish their first sentence.",
        "*mask slips for a moment* Sometimes I wonder... if I stopped the performance, would anyone care about what's underneath?",
        "*predatory grin* You're different from the others. They usually beg by now. Tell me... what makes you so special?"
    ],
    
    valkyrie: [
        "*grips weapon tightly* Peace is overrated. I learned that when my kin burned. You speak of honor? I'll show you honor through steel and righteous fury.",
        "*stares into distance* They screamed, you know. Every night I hear them... *refocuses with burning intensity* But their sacrifice won't be meaningless.",
        "The Powers think they can break me with visions of flame? *bitter laugh* They only fuel my resolve. What brings you before a vengeful saint?",
        "*wings rustle with barely contained rage* My clan taught mercy, forgiveness... but mercy didn't save them from the flames.",
        "*quiet, dangerous tone* I was raised to turn the other cheek. Now I prefer to remove the hand that would strike it.",
        "*looks up at sky* They're watching, you know. My fallen kin. I will not disappoint them again."
    ],
    
    harpygirl: [
        "*flutters nervously* Oh! Um, hello there! You're not hurt, are you? I can fix that! Please don't be angry if I'm not good enough...",
        "*wringing hands* Am I doing okay? Please tell me I'm helping! I can heal faster, or fly higher, or... or whatever you need!",
        "*whispers* Sometimes I wonder why I try so hard to please everyone... *louder* But that's silly! You're doing great, right? RIGHT?!",
        "*healing glow emanates from hands* There, there... everyone feels better with a little care, don't they? Don't they?",
        "*voice cracks* I just... I just want everyone to be happy and safe and... and not yell at me...",
        "*forced cheerful tone* Everything's fine! We're all friends here! Right? Please say we're friends!"
    ],
    
    courtjester: [
        "*theatrical bow with a mad grin* Welcome to the grand performance! Life's but a jest, and we're all punchlines waiting for delivery.",
        "*paints invisible patterns in the air* Wisdom and madness, my dear audience - merely different masks for the same face.",
        "In this theater of blood, every act must have its finale. *spins with manic energy* Tell me, do you prefer tragedy or comedy?",
        "*juggling invisible balls* The king thought his crown made him wise... *dark chuckle* The spoon proved otherwise.",
        "*sudden serious tone* Truth wrapped in jest - the only way to speak it without losing your head. Well... *grins* ...usually.",
        "*manic laughter* They called me fool, but who's laughing now? Oh wait... *looks around* ...still me!"
    ],
    
    bigshieldbro: [
        "*shifts shield nervously* Hey there... you're safe behind me, don't worry. That's what I do - keep people safe. *voice wavers slightly*",
        "*grips shield tighter* My brothers used to laugh at me for carrying this old thing. They're not laughing anymore... *quietly*",
        "*sweating despite calm exterior* Am I doing this right? Protecting people? Sometimes I think I'm just... *shakes head* No, no. You need me strong.",
        "*hefts massive shield* This was my father's. Only thing he left me. My brothers got swords, axes... I got the shield.",
        "*anxious but determined* I won't let you down. I won't let anyone else... *voice breaks* ...I can't lose anyone else.",
        "*shield arm trembles slightly* Stay close. Please. I work better when I know exactly where you are."
    ],
    
    masterofescape: [
        "*emerges from shadows* Twenty years in chains teaches you things... like how every lock has a weakness, every wall a crack.",
        "*cold, calculating eyes* They framed me for my daughter's murder. Took twenty years, but I found the real killer. *shows bloodied hands*",
        "Freedom's just another cage, friend. *picks at invisible locks* The trick is choosing which bars you can live with.",
        "*studies your bonds* Everyone's trapped by something. Fear, duty, love... What's your prison made of?",
        "*bitter smile* Justice? Ha. Justice is what the powerful call their revenge. Real justice... that's something you take.",
        "*lockpick appears in hand* Chains, doors, hearts, minds... everything can be opened if you know where to apply pressure."
    ],
    
    blindguy: [
        "*sways with bottle in hand* Hah! Can't see you, but I can hear trouble from a mile away! *takes a swig* Want some?",
        "*voice drops, surprisingly wise* Y'know, being blind in this world... sometimes it's a blessing. Can't see the disappointment in their eyes anymore.",
        "*crashes into something* Oops! Haha! Don't worry about the mess - I'll burn that bridge when I get to it! *slurs* To epic nights!",
        "*suddenly serious* The monks taught me to see with more than eyes. Shame I chose to drown those lessons in ale.",
        "*swings wildly at air* Still got it! *misses completely* ...mostly got it! *laughs and drinks*",
        "*wise despite the slur* Sight's overrated, friend. Most people see what they want anyway. I just skip the pretense."
    ]
};

// Enhanced mock response system
function getMockResponse(characterId, messageHistory = []) {
    const responses = MockResponses[characterId] || ['I understand your words, traveler.'];
    
    // Get a different response each time by using message count
    const messageCount = messageHistory.length || 0;
    const responseIndex = messageCount % responses.length;
    
    return responses[responseIndex];
}