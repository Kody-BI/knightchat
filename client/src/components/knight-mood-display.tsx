import { Character, CharacterMood } from '@/lib/characters';

interface KnightMoodDisplayProps {
  character: Character;
  currentMood: CharacterMood | null;
  className?: string;
}

export function KnightMoodDisplay({ character, currentMood, className = "" }: KnightMoodDisplayProps) {
  const displayAvatar = currentMood?.avatar || character.avatar;
  const moodDescription = currentMood?.description || "Default mood";

  return (
    <div className={`knight-mood-display ${className}`}>
      {/* Enhanced Knight Portrait */}
      <div className="relative">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 border-cyan-400/50 shadow-lg shadow-cyan-400/20 transition-all duration-500 hover:border-cyan-300 hover:shadow-cyan-300/30">
          <img 
            src={displayAvatar} 
            alt={`${character.name} - ${currentMood?.name || 'default'}`}
            className="w-full h-full object-cover transition-all duration-500"
          />
        </div>
        
        {/* Mood Indicator Ring */}
        {currentMood && (
          <div className="absolute -inset-1 rounded-full border-2 border-purple-400/60 animate-pulse">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400/20 to-purple-400/20 blur-sm"></div>
          </div>
        )}
      </div>

      {/* Character Info with Mood */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-cyan-100 truncate">{character.name}</h3>
          {currentMood && (
            <span className="px-2 py-1 text-xs bg-purple-500/30 text-purple-200 rounded-full border border-purple-400/40 uppercase tracking-wide">
              {currentMood.name}
            </span>
          )}
        </div>
        <p className="text-sm text-cyan-300/80 truncate">{character.title}</p>
        {currentMood && (
          <p className="text-xs text-cyan-400/60 mt-1 truncate italic">
            {moodDescription}
          </p>
        )}
      </div>
    </div>
  );
}