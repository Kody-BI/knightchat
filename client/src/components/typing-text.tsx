import { useState, useEffect } from "react";

interface TypingTextProps {
  text: string;
  delay?: number;
  speed?: number;
  onComplete?: () => void;
}

export default function TypingText({ text, delay = 500, speed = 30, onComplete }: TypingTextProps) {
  // Calculate dynamic speed based on message length
  const calculateSpeed = (textLength: number) => {
    if (textLength <= 50) return 25;  // Fast for short messages
    if (textLength <= 150) return 20; // Medium for medium messages  
    if (textLength <= 300) return 15; // Faster for long messages
    return 10; // Very fast for very long messages
  };
  
  const dynamicSpeed = speed === 30 ? calculateSpeed(text.length) : speed;
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    setDisplayedText("");
    setIsTyping(false);
    setHasStarted(false);
    
    // Start typing after delay
    const startTimer = setTimeout(() => {
      setHasStarted(true);
      setIsTyping(true);
      let index = 0;
      
      const typeTimer = setInterval(() => {
        setDisplayedText((prev) => {
          if (index < text.length) {
            index++;
            return text.slice(0, index);
          } else {
            clearInterval(typeTimer);
            setIsTyping(false);
            // Use setTimeout to avoid setState during render
            setTimeout(() => onComplete?.(), 0);
            return text;
          }
        });
      }, dynamicSpeed);

      return () => clearInterval(typeTimer);
    }, delay);

    return () => clearTimeout(startTimer);
  }, [text, delay, dynamicSpeed]);

  return (
    <span>
      {hasStarted ? displayedText : ""}
      {isTyping && <span className="typing-cursor">|</span>}
    </span>
  );
}