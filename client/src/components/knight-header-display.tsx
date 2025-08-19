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
      <div className="flex items-center justify-center gap-6 p-4 max-w-4xl mx-auto">
        {/* Large Knight Portrait for Mood Showcase */}
        <div className="relative flex-shrink-0">
          <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden border-3 border-cyan-400/60 shadow-xl shadow-cyan-400/40 transition-all duration-500 hover:border-cyan-300 hover:shadow-cyan-300/50">
            <img 
              src={avatarSrc}
              alt={`${character.name} - ${moodName}`}
              className="w-full h-full object-cover transition-all duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).src = character.avatar.replace('@assets/', '/attached_assets/');
              }}
            />
          </div>
          
          {/* Enhanced mood indicator glow */}
          {character.moods && (
            <div className="absolute -inset-1 rounded-2xl border border-cyan-400/40 bg-gradient-to-r from-cyan-400/10 to-purple-400/10 animate-pulse"></div>
          )}
        </div>

        {/* Knight Info */}
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold text-cyan-100 truncate mb-2">{character.name}</h2>
          <p className="text-cyan-300/90 text-base">{character.title}</p>
        </div>
      </div>
    </div>
  );
}