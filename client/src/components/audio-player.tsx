import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioPlayerProps {
  audioUrl: string;
  characterName?: string;
  className?: string;
  autoPlay?: boolean;
  compact?: boolean;
}

export function AudioPlayer({ 
  audioUrl, 
  characterName = "Knight", 
  className,
  autoPlay = false,
  compact = false 
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const handleCanPlayThrough = () => {
      setIsLoading(false);
      setError(null);
      if (autoPlay) {
        handlePlay();
      }
    };
    
    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };
    
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };
    
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    
    const handleError = () => {
      setError('Failed to load audio');
      setIsLoading(false);
    };
    
    audio.addEventListener('canplaythrough', handleCanPlayThrough);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    
    // Start loading the audio
    audio.load();
    
    return () => {
      audio.removeEventListener('canplaythrough', handleCanPlayThrough);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [audioUrl, autoPlay]);
  
  const handlePlay = async () => {
    const audio = audioRef.current;
    if (!audio || isLoading || error) return;
    
    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch (err) {
      console.error('Audio playback error:', err);
      setError('Failed to play audio');
    }
  };
  
  const handleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };
  
  const handleRestart = () => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.currentTime = 0;
    setCurrentTime(0);
    if (!isPlaying) {
      handlePlay();
    }
  };
  
  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  
  if (error) {
    return (
      <div className={cn("flex items-center gap-2 p-2 text-xs text-red-400", className)}>
        <VolumeX size={14} />
        <span>Audio unavailable</span>
      </div>
    );
  }
  
  if (compact) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <audio ref={audioRef} preload="metadata">
          <source src={audioUrl} type="audio/mpeg" />
        </audio>
        
        <button
          onClick={handlePlay}
          disabled={isLoading}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-cyber-surface-elevated border border-cyber-border hover:bg-cyber-primary hover:text-black transition-all duration-200"
          data-testid="button-play-audio"
          title={`${isPlaying ? 'Pause' : 'Play'} ${characterName}'s voice`}
        >
          {isLoading ? (
            <div className="w-3 h-3 border border-cyber-primary border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={14} />
          ) : (
            <Play size={14} className="ml-0.5" />
          )}
        </button>
        
        {!isLoading && duration > 0 && (
          <span className="text-xs text-cyber-text-secondary min-w-0">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        )}
      </div>
    );
  }
  
  return (
    <div className={cn(
      "bg-cyber-surface-elevated border border-cyber-border rounded-lg p-3 mt-2",
      "shadow-sm hover:shadow-md transition-all duration-200",
      className
    )}>
      <audio ref={audioRef} preload="metadata">
        <source src={audioUrl} type="audio/mpeg" />
      </audio>
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Volume2 size={14} className="text-cyber-primary" />
          <span className="text-sm font-medium text-cyber-text-primary">
            {characterName}'s Voice
          </span>
        </div>
        
        {!isLoading && (
          <span className="text-xs text-cyber-text-secondary">
            {formatTime(duration)}
          </span>
        )}
      </div>
      
      <div className="h-2 bg-cyber-surface rounded-full mb-3 cursor-pointer overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-cyber-primary to-cyber-secondary transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePlay}
            disabled={isLoading}
            className="flex items-center justify-center w-8 h-8 rounded-full bg-cyber-primary text-black hover:bg-cyber-secondary transition-all duration-200 disabled:opacity-50"
            data-testid="button-play-audio-full"
          >
            {isLoading ? (
              <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause size={14} />
            ) : (
              <Play size={14} className="ml-0.5" />
            )}
          </button>
          
          <button
            onClick={handleRestart}
            disabled={isLoading}
            className="flex items-center justify-center w-8 h-8 rounded-full bg-cyber-surface hover:bg-cyber-surface-elevated transition-all duration-200 disabled:opacity-50"
            data-testid="button-restart-audio"
            title="Restart"
          >
            <RotateCcw size={14} />
          </button>
          
          <button
            onClick={handleMute}
            disabled={isLoading}
            className="flex items-center justify-center w-8 h-8 rounded-full bg-cyber-surface hover:bg-cyber-surface-elevated transition-all duration-200 disabled:opacity-50"
            data-testid="button-mute-audio"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>
        
        <div className="text-xs text-cyber-text-secondary">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>
    </div>
  );
}