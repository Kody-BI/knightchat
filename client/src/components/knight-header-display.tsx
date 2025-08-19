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
          
          {/* Mood System Active Indicator */}
          {character.moods && (
            <>
              <div className="absolute -inset-2 rounded-full border border-purple-400/50 animate-pulse bg-gradient-to-r from-cyan-400/10 to-purple-400/10"></div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-green-300 shadow-lg shadow-green-400/60 animate-pulse flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </>
          )}
        </div>

        {/* Knight Info and Mood Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-bold text-cyan-100 truncate">{character.name}</h2>
            {displayMood && (
              <span className="px-3 py-1 text-sm bg-purple-500/40 text-purple-100 rounded-full border border-purple-400/50 uppercase tracking-wide font-medium shadow-lg">
                {displayMood.name}
              </span>
            )}
          </div>
          
          <p className="text-cyan-300/90 text-sm mb-1">{character.title}</p>
          
          {displayMood && (
            <p className="text-cyan-400/70 text-xs italic">
              {displayMood.description}
            </p>
          )}
          
          {character.moods && (
            <div className="flex gap-1 mt-2">
              {character.moods.map((mood, index) => (
                <div
                  key={mood.name}
                  className={`w-2 h-2 rounded-full border transition-all duration-300 ${
                    displayMood?.name === mood.name
                      ? 'bg-cyan-400 border-cyan-300 shadow-lg shadow-cyan-400/50'
                      : 'bg-gray-600 border-gray-500 hover:bg-gray-500'
                  }`}
                  title={mood.name}
                />
              ))}
            </div>
          )}
        </div>

        {/* Mood Status */}
        {character.moods && (
          <div className="text-right">
            <div className="text-xs text-cyan-400/60 uppercase tracking-wide mb-1">Mood System</div>
            <div className="text-sm text-green-400 font-medium">Active</div>
          </div>
        )}
      </div>
    </div>
  );
}