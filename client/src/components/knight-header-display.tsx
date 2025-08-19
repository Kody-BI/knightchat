import { Character, CharacterMood } from '@/lib/characters';
import { useState, useEffect } from 'react';

interface KnightHeaderDisplayProps {
  character: Character;
  currentMood: CharacterMood | null;
  className?: string;
}

export function KnightHeaderDisplay({ character, currentMood, className = "" }: KnightHeaderDisplayProps) {
  const [displayMood, setDisplayMood] = useState<CharacterMood | null>(currentMood);

  // Update display mood when current mood changes
  useEffect(() => {
    if (currentMood) {
      setDisplayMood(currentMood);
    } else if (character.moods && character.moods.length > 0) {
      setDisplayMood(character.moods[0]); // Default to first mood
    }
  }, [currentMood, character.moods]);

  const avatarSrc = displayMood ? 
    displayMood.avatar.replace('@assets/', '/attached_assets/') : 
    character.avatar.replace('@assets/', '/attached_assets/');

  const moodName = displayMood?.name || 'default';

  return (
    <div className={`knight-header-display sticky top-0 z-10 bg-gradient-to-b from-gray-900/95 to-gray-900/80 backdrop-blur-sm border-b border-cyan-400/20 ${className}`}>
      <div className="flex items-center gap-4 p-4">
        {/* Large Knight Portrait */}
        <div className="relative flex-shrink-0">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-2 border-cyan-400/60 shadow-xl shadow-cyan-400/30 transition-all duration-500 hover:border-cyan-300 hover:shadow-cyan-300/40">
            <img 
              src={avatarSrc}
              alt={`${character.name} - ${moodName}`}
              className="w-full h-full object-cover transition-all duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).src = character.avatar.replace('@assets/', '/attached_assets/');
              }}
            />
          </div>
          
          {/* Subtle mood indicator glow */}
          {character.moods && (
            <div className="absolute -inset-1 rounded-full border border-cyan-400/30 bg-gradient-to-r from-cyan-400/5 to-purple-400/5"></div>
          )}
        </div>

        {/* Knight Info */}
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-cyan-100 truncate mb-2">{character.name}</h2>
          <p className="text-cyan-300/90 text-sm">{character.title}</p>
        </div>
      </div>
    </div>
  );
}