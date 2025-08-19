import { Character, CharacterMood } from '@/lib/characters';
import { useState, useEffect } from 'react';

interface KnightHeaderDisplayProps {
  character: Character;
  currentMood: CharacterMood | null;
  className?: string;
  showDescription?: boolean;
}

export function KnightHeaderDisplay({ character, currentMood, className = "", showDescription = false }: KnightHeaderDisplayProps) {
  const [displayMood, setDisplayMood] = useState<CharacterMood | null>(currentMood);

  // Update display mood when current mood changes and auto-revert after 10 seconds
  useEffect(() => {
    console.log(`Header received mood update: ${currentMood?.name || 'null'}`);
    if (currentMood) {
      setDisplayMood(currentMood);
      
      // Auto-revert to default portrait after 10 seconds
      const timer = setTimeout(() => {
        console.log(`Header reverting mood from ${currentMood.name} to default`);
        setDisplayMood(null); // Revert to default character portrait
      }, 10000); // 10 seconds

      return () => clearTimeout(timer);
    } else {
      setDisplayMood(null); // Use default portrait
    }
  }, [currentMood]);

  // Use default character portrait when displayMood is null (after timeout or no mood)
  const avatarSrc = displayMood ? 
    displayMood.avatar.replace('@assets/', '/attached_assets/') : 
    character.avatar.replace('@assets/', '/attached_assets/');

  const moodName = displayMood?.name || 'default';

  return (
    <div 
      className="fixed top-0 left-0 md:left-[280px] right-0 z-[9999] w-full md:w-[calc(100vw-280px)]"
      style={{
        backgroundColor: 'rgba(17, 24, 39, 0.6)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderBottom: '1px solid rgba(6, 182, 212, 0.2)'
      }}
    >
      <div className="flex flex-col items-center justify-center gap-3 pt-8 pb-4 px-8 w-full">
        {/* Centered Large Knight Portrait for Mood Showcase */}
        <div className="relative flex-shrink-0">
          <div className="w-36 h-36 md:w-40 md:h-40 rounded-2xl overflow-hidden border-3 border-cyan-400/60 shadow-xl shadow-cyan-400/40 transition-all duration-500 hover:border-cyan-300 hover:shadow-cyan-300/50">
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

        {/* Centered Knight Info with Conditional Description */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-cyan-100 mb-1">{character.name}</h2>
          <p className="text-cyan-300/90 text-base mb-2">{character.title}</p>
          {showDescription && (
            <p className="text-cyan-200/80 text-sm leading-relaxed">{character.lore}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default KnightHeaderDisplay;