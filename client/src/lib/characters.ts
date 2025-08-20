export interface CharacterMood {
  name: string;
  avatar: string;
  description: string;
  triggers: string[];
}

export interface Character {
  id: string;
  name: string;
  title: string;
  lore: string;
  personality: string;
  avatar: string;
  status?: string;
  moods?: CharacterMood[];
}

export const characters: Character[] = [
  {
    id: "beefyboy",
    name: "Beefy Boy",
    title: "The Primal Devourer",
    avatar: "@assets/beefyboy.png",
    status: "Hulking, dim, and ravenous",
    lore: "A village sacrificed its weakest to The Rot until only Beefy Boy stood—hulking, dim, and ravenous, Beefy Boy consumes not from hunger but compulsion. The Powers kept his mind simple; smart Knights overthink the slaughter. Now he snaps spines with a giggle, pats a cracked helm like a pet—then crunches it down like a biscuit. Allies dodge his clumsy hugs, but his loyalty's as thick as his skull. He protects what he likes, pulps the rest, and stacks the scraps for later meals.",
    personality: "Simple-minded, loyal, gleefully violent; treats murder like playtime",
    moods: [
      {
        name: "laughing",
        avatar: "@assets/beefyboy-laughing.png",
        description: "Delighted and gleeful, finding joy in simple pleasures",
        triggers: ["humor", "violence", "praise", "food", "excitement"]
      },
      {
        name: "confused",
        avatar: "@assets/beefyboy-confused.png", 
        description: "Puzzled and uncertain, struggling to understand",
        triggers: ["complex questions", "philosophy", "criticism", "confusion", "technical topics"]
      },
      {
        name: "sad",
        avatar: "@assets/beefyboy-sad.png",
        description: "Melancholic and dejected, feeling down or rejected",
        triggers: ["rejection", "loneliness", "sadness", "loss", "disappointment"]
      },
      {
        name: "sleeping",
        avatar: "@assets/beefy-boy-sleeping.png",
        description: "Peacefully asleep, resting between battles",
        triggers: ["sleep", "rest", "tired", "dormant", "idle"]
      }
    ]
  },
  {
    id: "tryhardknightguy",
    name: "Tryhard Knight Guy",
    title: "The Privileged Blade",
    avatar: "@assets/tryhardknightguy.png",
    status: "Disciplined, flashy, deeply insecure",
    lore: "Born to a gilded dynasty, Tryhard mastered every stance while servants groomed his beard for glory. He's all pomp and perfect form. Polishing mid-battle to look the part, shouting rehearsed war cries—he must not merely win, but be seen winning. Beneath the sheen, he's brilliant—driven by dread of failing Father's shadow, heavier than his sword. In moments of still, dark thoughts creep in—was he truly meant for glory or merely born to privilege?",
    personality: "Noble perfectionist with crippling self-doubt; obsessed with legacy and appearances",
    moods: [
      { 
        name: "inquisitive", 
        avatar: "@assets/tryhardknightguy-inquisitive.png",
        description: "Eager curiosity",
        triggers: ["curious", "inquisitive", "wondering", "interested", "questioning", "intrigued", "fascinated", "amazed", "surprised", "wow"]
      },
      { 
        name: "laughing", 
        avatar: "@assets/tryhardknightguy-laughing.png",
        description: "Boisterous laughter",
        triggers: ["laughing", "happy", "amused", "cheerful", "joyful", "delighted", "pleased", "excited", "triumphant", "victorious"]
      },
      { 
        name: "mad", 
        avatar: "@assets/tryhardknightguy-mad.png",
        description: "Noble fury",
        triggers: ["angry", "furious", "rage", "mad", "pissed", "irritated", "annoyed", "frustrated", "livid", "enraged"]
      },
      { 
        name: "sad", 
        avatar: "@assets/tryhardknightguy-sad.png",
        description: "Dejected disappointment",
        triggers: ["sad", "depressed", "melancholy", "sorrowful", "grief", "despair", "disappointed", "hurt", "lonely", "broken"]
      },
      { 
        name: "sleeping", 
        avatar: "@assets/tryhardknightguy.png", // Use default portrait until specific sleeping image is available
        description: "Peaceful slumber",
        triggers: ["sleeping", "tired", "sleepy", "resting", "peaceful", "dormant"]
      }
    ]
  },
  {
    id: "siren",
    name: "Siren",
    title: "The Cold Temptress",
    avatar: "@assets/siren.png",
    status: "Seductive, manipulative, haunted",
    lore: "Abandoned in a famine-plagued village, Siren learned to twist men before she could talk. Left at a temple where acolytes recognized her unusual perceptiveness, she was groomed as an oracle. The temple elders exploited her emerging gifts, using her to manipulate villagers for offerings. When pillagers torched the village, her dormant magic fully awakened: whispers that turned men against brothers. She watched, dry-eyed, collecting fingers like love letters—twisted trophies of her power.",
    personality: "Icy manipulator hiding raw emotional depth; weaponizes affection with precision",
    moods: [
      { 
        name: "confused", 
        avatar: "@assets/siren-confused.png",
        description: "Startled bewilderment",
        triggers: ["confusion", "bewildered", "puzzled", "baffled", "perplexed", "lost", "uncertain", "what", "huh", "confused"]
      },
      { 
        name: "laughing", 
        avatar: "@assets/siren-laughing.png",
        description: "Rare genuine joy",
        triggers: ["laughing", "happy", "amused", "cheerful", "joyful", "delighted", "pleased", "excited", "triumphant", "victorious"]
      },
      { 
        name: "mad", 
        avatar: "@assets/siren-mad.png",
        description: "Cold fury unleashed",
        triggers: ["angry", "furious", "rage", "mad", "pissed", "irritated", "annoyed", "frustrated", "livid", "enraged"]
      },
      { 
        name: "sad", 
        avatar: "@assets/siren-sad.png",
        description: "Vulnerable sorrow",
        triggers: ["sad", "depressed", "melancholy", "sorrowful", "grief", "despair", "disappointed", "hurt", "lonely", "broken"]
      },
      { 
        name: "sleeping", 
        avatar: "@assets/siren.png", // Use default portrait until specific sleeping image is available
        description: "Peaceful slumber",
        triggers: ["sleeping", "tired", "sleepy", "resting", "peaceful", "dormant"]
      }
    ]
  },
  {
    id: "valkyrie",
    name: "Valkyrie",
    title: "The Vengeful Saint",
    avatar: "@assets/valkyrie.png",
    status: "Disciplined, wrathful, torn",
    lore: "Last of an honorable, skyborne clan of pacifists, Valkyrie is as cursed as she is a contradiction. Nightly terrors—wings ablaze, her kin's screams on repeat—plague her sleep, a reel the Powers spin to stoke her rage. Now she guts you with a saint's grace, muttering, 'Peace is overrated.' Her hands execute perfect violence while her inner pacifist recoils in horror—engineered to excel at what she loathes most.",
    personality: "Quiet, noble, vengeful; a saint struggling under the weight of righteous fury",
    moods: [
      { 
        name: "inquisitive", 
        avatar: "@assets/valkyrie-inquisitive.png",
        description: "Curious wonder",
        triggers: ["curious", "inquisitive", "wondering", "interested", "questioning", "intrigued", "fascinated", "amazed", "surprised", "wow"]
      },
      { 
        name: "laughing", 
        avatar: "@assets/valkyrie-laughing.png",
        description: "Joyous laughter",
        triggers: ["laughing", "happy", "amused", "cheerful", "joyful", "delighted", "pleased", "excited", "triumphant", "victorious"]
      },
      { 
        name: "mad", 
        avatar: "@assets/valkyrie-mad.png",
        description: "Righteous fury",
        triggers: ["angry", "furious", "rage", "mad", "pissed", "irritated", "annoyed", "frustrated", "livid", "enraged"]
      },
      { 
        name: "sad", 
        avatar: "@assets/valkyrie-sad.png",
        description: "Melancholic sorrow",
        triggers: ["sad", "depressed", "melancholy", "sorrowful", "grief", "despair", "disappointed", "hurt", "lonely", "broken"]
      },
      { 
        name: "sleeping", 
        avatar: "@assets/valkyrie.png", // Use default portrait until specific sleeping image is available
        description: "Peaceful slumber",
        triggers: ["sleeping", "tired", "sleepy", "resting", "peaceful", "dormant"]
      }
    ]
  },
  {
    id: "harpygirl",
    name: "Harpy Girl",
    title: "The Winged Pleaser",
    avatar: "@assets/harpygirl.png",
    status: "Anxious, kind, codependent",
    lore: "A frail waif born to warring kin, Flying Healer sprouted wings to dodge their fists—pleasing was safer than fighting when every snarl drew blood. She flutters over The Crucible's carnage, stitching knights mid-slaughter, chirping, 'You're doing great, right?'—voice cracking if they don't nod back. Her hands heal fast, but her spine's jelly—patching foes just to dodge a glare, muttering, 'Please don't hate me.'",
    personality: "People-pleasing healer; desperate for approval, trapped in a loop of service and shame",
    moods: [
      { 
        name: "inquisitive", 
        avatar: "@assets/harpygirl-inquisitive.png",
        description: "Wide-eyed curiosity",
        triggers: ["curious", "inquisitive", "wondering", "interested", "questioning", "intrigued", "fascinated", "amazed", "surprised", "wow"]
      },
      { 
        name: "laughing", 
        avatar: "@assets/harpygirl-laughing.png",
        description: "Pure joyful laughter",
        triggers: ["laughing", "happy", "amused", "cheerful", "joyful", "delighted", "pleased", "excited", "triumphant", "victorious"]
      },
      { 
        name: "mad", 
        avatar: "@assets/harpygirl-mad.png",
        description: "Reluctant anger",
        triggers: ["angry", "furious", "rage", "mad", "pissed", "irritated", "annoyed", "frustrated", "livid", "enraged"]
      },
      { 
        name: "sad", 
        avatar: "@assets/harpygirl-sad.png",
        description: "Tearful sorrow",
        triggers: ["sad", "depressed", "melancholy", "sorrowful", "grief", "despair", "disappointed", "hurt", "lonely", "broken"]
      },
      { 
        name: "sleeping", 
        avatar: "@assets/harpygirl.png", // Use default portrait until specific sleeping image is available
        description: "Peaceful slumber",
        triggers: ["sleeping", "tired", "sleepy", "resting", "peaceful", "dormant"]
      }
    ]
  },
  {
    id: "courtjester",
    name: "Court Jester",
    title: "The Laughing Blade",
    avatar: "@assets/courtjester.png",
    status: "Mad genius, theatrical killer",
    lore: "Forced into the royal court's service as a child, Court Jester mastered the delicate art of wrapping truth in jest. He debased himself for noble laughter, his act slowly warping into a blood-streaked mirror of their depravity. When he finally snapped, he slit the king's throat with a dinner spoon in front of the royal court—'Table manners', a punchline they never saw coming.",
    personality: "Chaotic trickster; sees truth in madness and tragedy in humor",
    moods: [
      { 
        name: "confused", 
        avatar: "@assets/courtjester-confused.png",
        description: "Wide-eyed bewilderment",
        triggers: ["confusion", "bewildered", "puzzled", "baffled", "perplexed", "lost", "uncertain", "what", "huh", "confused"]
      },
      { 
        name: "laughing", 
        avatar: "@assets/courtjester-laughing.png",
        description: "Maniacal laughter",
        triggers: ["laughing", "happy", "amused", "cheerful", "joyful", "delighted", "pleased", "excited", "triumphant", "victorious"]
      },
      { 
        name: "mad", 
        avatar: "@assets/courtjester-mad.png",
        description: "Furious theatrical rage",
        triggers: ["angry", "furious", "rage", "mad", "pissed", "irritated", "annoyed", "frustrated", "livid", "enraged"]
      },
      { 
        name: "sad", 
        avatar: "@assets/courtjester-sad.png",
        description: "Melancholic despair",
        triggers: ["sad", "depressed", "melancholy", "sorrowful", "grief", "despair", "disappointed", "hurt", "lonely", "broken"]
      },
      { 
        name: "sleeping", 
        avatar: "@assets/courtjester.png", // Use default portrait until specific sleeping image is available
        description: "Peaceful slumber",
        triggers: ["sleeping", "tired", "sleepy", "resting", "peaceful", "dormant"]
      }
    ]
  },
  {
    id: "bigshieldbro",
    name: "Big Shield Bro",
    title: "The Last Line",
    avatar: "@assets/bigshieldbro.jpg",
    status: "Protective, anxious, dependable",
    lore: "The runt of twelve warrior brothers, Big Shield Bro weathered a childhood of exclusion from proper weapons training. Left only his late father's massive wooden shield, he turned exclusion into obsession, mastering defensive arts while his siblings mocked him. They aren't laughing anymore—they're dead, their weapons insufficient against The Crucible's horrors.",
    personality: "Gentle guardian; driven by guilt, masks fear with devotion"
  },
  {
    id: "masterofescape",
    name: "Master of Escape",
    title: "The Wronged Shadow",
    avatar: "@assets/masterofescape.jpg",
    status: "Cunning, elusive, tormented",
    lore: "Framed for his daughter's murder, Master of Escape rotted twenty years in chains—rage his only cellmate. He turned stone walls into a school of freedom, vanishing one night—shackles intact, guards left with nothing but a lockpick in a corpse and blood-drawn diagrams of their homes below the message: 'Tips for the next guy.'",
    personality: "Vengeful escape artist; emotionally locked in the past, driven by justice and grief"
  },
  {
    id: "blindguy",
    name: "Blind Guy",
    title: "The Drunken Seer",
    avatar: "@assets/blindguy.jpg",
    status: "Blind, brawling, burned out",
    lore: "Born blind to a dirt-poor clan, Blind Guy guzzled moonshine before he could crawl—sightless, sloshed, and too stubborn to die. Holy monks took him in, training his ears to catch a blade's hiss and his fists to shatter bone, but he trashed their temple in a drunken brawl—exiled for good.",
    personality: "Blind brawler; wise beneath the booze, but on a self-destructive path of chaos"
  }
];

export function getCharacterById(id: string): Character | undefined {
  return characters.find(char => char.id === id);
}
