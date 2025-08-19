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
      <div className="flex flex-col items-center justify-center gap-4 p-6 max-w-4xl mx-auto">
        {/* Centered Large Knight Portrait for Mood Showcase */}
        <div className="relative flex-shrink-0">
          <div className="w-32 h-32 md:w-36 md:h-36 rounded-2xl overflow-hidden border-3 border-cyan-400/60 shadow-xl shadow-cyan-400/40 transition-all duration-500 hover:border-cyan-300 hover:shadow-cyan-300/50">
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

        {/* Centered Knight Info */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-cyan-100 mb-1">{character.name}</h2>
          <p className="text-cyan-300/90 text-base">{character.title}</p>
        </div>
      </div>
    </div>
  );
}