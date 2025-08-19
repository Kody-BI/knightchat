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
    if (currentMood) {
      setDisplayMood(currentMood);
      
      // Auto-revert to default portrait after 10 seconds
      const timer = setTimeout(() => {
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
      style={{
        position: 'sticky',
        top: 0,
        left: 0,
        right: 0,
        width: '100%',
        zIndex: 9999,
        background: 'rgba(255, 0, 0, 0.3)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(6, 182, 212, 0.2)',
        // Alternative fallbacks for backdrop-filter
        filter: window.CSS && CSS.supports('backdrop-filter', 'blur(1px)') ? undefined : 'blur(2px)',
        // Force hardware acceleration
        willChange: 'backdrop-filter',
        transform: 'translateZ(0)'
      }}
    >
      <div className="flex flex-col items-center justify-center gap-4 p-6 w-full">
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