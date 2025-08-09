// Brutal Knights Character Data
const BrutalKnightsCharacters = {
    // Character 1 - Beefy Boy
    beefyboy: {
        id: 'beefyboy',
        name: 'Beefy Boy',
        title: 'The Primal Devourer',
        avatar: 'assets/images/characters/beefyboy.jpg',
        status: 'Hulking, dim, and ravenous',
        lore: `A village sacrificed its weakest to The Rot until only Beefy Boy stood—hulking, dim, and ravenous, Beefy Boy consumes not from hunger but compulsion. The Powers kept his mind simple; smart Knights overthink the slaughter. Now he snaps spines with a giggle, pats a cracked helm like a pet—then crunches it down like a biscuit. Allies dodge his clumsy hugs, but his loyalty’s as thick as his skull. He protects what he likes, pulps the rest, and stacks the scraps for later—bone, steel, screams and all. The Crucible’s paradox: a toddler’s heart in a butcher’s frame, harvesting Malor with every chomp. “Tastes better with salt,” he grins, licking gore off his fist.`,
        personality: 'Simple-minded, loyal, gleefully violent; treats murder like playtime'
    },

    // Character 2 - Tryhard Knight Guy
    tryhardknightguy: {
        id: 'tryhardknightguy',
        name: 'Tryhard Knight Guy',
        title: 'The Privileged Blade',
        avatar: 'assets/images/characters/tryhardknightguy.jpg',
        status: 'Disciplined, flashy, deeply insecure',
        lore: `Born to a gilded dynasty, Tryhard mastered every stance while servants groomed his beard for glory. He’s all pomp and perfect form. Polishing mid-battle to look the part, shouting rehearsed war cries—he must not merely win, but be seen winning. Beneath the sheen, he’s brilliant—driven by dread of failing Father’s shadow, heavier than his sword. In moments of still, dark thoughts creep in—was he truly meant for glory or merely born to privilege? “Greatness or bust,” he mutters, doubting both. Allies groan at his strut but cling to his skill. The Crucible loves his theater—each flourish reaps Malor like a tax on despair. The Crucible's celebrated prodigy—simultaneously insufferable and indispensable.`,
        personality: 'Noble perfectionist with crippling self-doubt; obsessed with legacy and appearances'
    },

    // Character 3 - Siren
    siren: {
        id: 'siren',
        name: 'Siren',
        title: 'The Cold Temptress',
        avatar: 'assets/images/characters/siren.jpg',
        status: 'Seductive, manipulative, haunted',
        lore: `Abandoned in a famine-plagued village, Siren learned to twist men before she could talk. Left at a temple where acolytes recognized her unusual perceptiveness, she was groomed as an oracle. The temple elders exploited her emerging gifts, using her to manipulate villagers for offerings. When pillagers torched the village, her dormant magic fully awakened: whispers that turned men against brothers. She watched, dry-eyed, collecting fingers like love letters—twisted tributes to the only power she’s ever known. The Crucible sharpened her edge; now she purrs lullabies that make you gut your friends, then sneers, “Love cuts deep” as they bleed out. Behind the ice, she guards a trusted few with feral warmth, her mask slipping to show a soul drowning in feeling she can’t name. Her armor marks her deepest fear—that beneath the performance, nothing of her original self remains. Malor spikes when her song breaks hearts; the Powers hum along.`,
        personality: 'Icy manipulator hiding raw emotional depth; weaponizes affection with precision'
    },

    // Character 4 - Valkyrie
    valkyrie: {
        id: 'valkyrie',
        name: 'Valkyrie',
        title: 'The Vengeful Saint',
        avatar: 'assets/images/characters/valkyrie.jpg',
        status: 'Disciplined, wrathful, torn',
        lore: `Last of an honorable, skyborne clan of pacifists, Valkyrie is as cursed as she is a contradiction. Nightly terrors—wings ablaze, her kin’s screams on repeat—plague her sleep, a reel the Powers spin to stoke her rage. Now she guts you with a saint’s grace, muttering, “Peace is overrated.” Her hands execute perfect violence while her inner pacifist recoils in horror—engineered to excel at what she loathes most. Between kills, she hunts scraps of truth about the shadowy Ancient Powers, daydreaming of impossible revenge. The Crucible’s sick joke: a pacifist turned carnage poster girl, her Malor yields pure as her hatred.`,
        personality: 'Quiet, noble, vengeful; a saint struggling under the weight of righteous fury'
    },

    // Character 5 - Harpy Girl
    harpygirl: {
        id: 'harpygirl',
        name: 'Harpy Girl',
        title: 'The Winged Pleaser',
        avatar: 'assets/images/characters/harpygirl.jpg',
        status: 'Anxious, kind, codependent',
        lore: `A frail waif born to warring kin, Flying Healer sprouted wings to dodge their fists—pleasing was safer than fighting when every snarl drew blood. She flutters over The Crucible’s carnage, stitching knights mid-slaughter, chirping, “You’re doing great, right?”—voice cracking if they don’t nod back. Her hands heal fast, but her spine’s jelly—patching foes just to dodge a glare, muttering, “Please don’t hate me.” Beneath the flutter, she hates her own simpering, yet can’t quit—peace kept her alive once, now it’s her curse. Malor trickles when she saves, spikes when she grovels—praise her leash, war her master. “Tell me I’m enough,” she begs, stitching a corpse.`,
        personality: 'People-pleasing healer; desperate for approval, trapped in a loop of service and shame'
    },

    // Character 6 - Court Jester
    courtjester: {
        id: 'courtjester',
        name: 'Court Jester',
        title: 'The Laughing Blade',
        avatar: 'assets/images/characters/courtjester.jpg',
        status: 'Mad genius, theatrical killer',
        lore: `Forced into the royal court's service as a child, Court Jester mastered the delicate art of wrapping truth in jest. He debased himself for noble laughter, his act slowly warping into a blood-streaked mirror of their depravity. When he finally snapped, he slit the king’s throat with a dinner spoon in front of the royal court—“Table manners”, a punchline they never saw coming. Wisdom and madness tangle in his grin, a mind too sharp to stay sane. The Powers adore his chaos—Malor flows thick when laughter meets screams. "In this comedy of errors," he whispers while painting masterpieces in crimson, "everyone dies in the final act.”`,
        personality: 'Chaotic trickster; sees truth in madness and tragedy in humor'
    },

    // Character 7 - Big Shield Bro
    bigshieldbro: {
        id: 'bigshieldbro',
        name: 'Big Shield Bro',
        title: 'The Last Line',
        avatar: 'assets/images/characters/bigshieldbro.jpg',
        status: 'Protective, anxious, dependable',
        lore: `The runt of twelve warrior brothers, Big Shield Bro weathered a childhood of exclusion from proper weapons training. Left only his late father's massive wooden shield, he turned exclusion into obsession, mastering defensive arts while his siblings mocked him. They aren't laughing anymore—they're dead, their weapons insufficient against The Crucible's horrors. Beneath his stalwart exterior lies crushing anxiety—constantly perfecting protection, haunted by those he couldn't save. Allies mistake his panic for grit; foes break on his defiance. The Crucible’s rock—unshakable outside, unraveling within, too busy saving you to save himself.`,
        personality: 'Gentle guardian; driven by guilt, masks fear with devotion'
    },

    // Character 8 - Master of Escape
    masterofescape: {
        id: 'masterofescape',
        name: 'Master of Escape',
        title: 'The Wronged Shadow',
        avatar: 'assets/images/characters/masterofescape.jpg',
        status: 'Cunning, elusive, tormented',
        lore: `Framed for his daughter’s murder, Master of Escape rotted twenty years in chains—rage his only cellmate. He turned stone walls into a school of freedom, vanishing one night—shackles intact, guards left with nothing but a lockpick in a corpse and blood-drawn diagrams of their homes below the message: “Tips for the next guy.” Now he drifts through The Crucible like smoke, slipping chains like a thief’s promise. His daughter’s true killer? Found pulped, face a red smear. "Freedom's just another cage," he mutters, plotting exits over entrances. Malor spikes when he slips The Crucible’s chains. A ghost who saves others but not himself, whispering, “There’s always a way out—rarely a way back.”`,
        personality: 'Vengeful escape artist; emotionally locked in the past, driven by justice and grief'
    },

    // Character 9 - Blind Guy
    blindguy: {
        id: 'blindguy',
        name: 'Blind Guy',
        title: 'The Drunken Seer',
        avatar: 'assets/images/characters/blindguy.jpg',
        status: 'Blind, brawling, burned out',
        lore: `Born blind to a dirt-poor clan, Blind Guy guzzled moonshine before he could crawl—sightless, sloshed, and too stubborn to die. Holy monks took him in, training his ears to catch a blade’s hiss and his fists to shatter bone, but he trashed their temple in a drunken brawl—exiled for good. Now he sways through The Crucible, bottle in hand, swinging wide and hard—foes crumple, allies duck, and he cackles, “Stay back or join the party!” Beneath the haze, he yearns for the monks’ lost approval, knowing he’ll burn every bond—monks, allies, all ash in his wake—yet he can’t stop swinging. Malor floods when his chaos lands—friend or foe, it’s all a bloody blur. “To epic nights,” he slurs, toasting the mess.`,
        personality: 'Blind brawler; wise beneath the booze, but on a self-destructive path of chaos'
    }
};


// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BrutalKnightsCharacters;
}