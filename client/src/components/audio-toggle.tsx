import { useState, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioToggleProps {
  onToggle: (enabled: boolean) => void;
  className?: string;
}

export function AudioToggle({ onToggle, className }: AudioToggleProps) {
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);

  // Load audio preference from localStorage
  useEffect(() => {
    const savedPreference = localStorage.getItem('brutal-knights-audio-enabled');
    const enabled = savedPreference !== null ? savedPreference === 'true' : true; // Default to true if no preference saved
    setIsAudioEnabled(enabled);
    onToggle(enabled);
  }, [onToggle]);

  const handleToggle = () => {
    const newState = !isAudioEnabled;
    setIsAudioEnabled(newState);
    localStorage.setItem('brutal-knights-audio-enabled', newState.toString());
    onToggle(newState);
  };

  return (
    <button
      onClick={handleToggle}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200",
        "border border-cyber-border bg-cyber-surface hover:bg-cyber-surface-elevated",
        "text-cyber-text-secondary hover:text-cyber-text-primary",
        isAudioEnabled && "bg-cyber-primary/10 border-cyber-primary text-cyber-primary",
        className
      )}
      data-testid="button-audio-toggle"
      title={`${isAudioEnabled ? 'Disable' : 'Enable'} Knight audio greetings`}
    >
      {isAudioEnabled ? (
        <Volume2 size={16} className="text-cyber-primary" />
      ) : (
        <VolumeX size={16} />
      )}
      <span className="text-sm font-medium">
        Audio {isAudioEnabled ? 'ON' : 'OFF'}
      </span>
    </button>
  );
}