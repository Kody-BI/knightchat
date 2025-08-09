import { useState, useEffect } from "react";

interface TypingTextProps {
  text: string;
  delay?: number;
  speed?: number;
}

export default function TypingText({ text, delay = 500, speed = 30 }: TypingTextProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setDisplayedText("");
    setIsTyping(false);
    
    // Start typing after delay
    const startTimer = setTimeout(() => {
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
            return text;
          }
        });
      }, speed);

      return () => clearInterval(typeTimer);
    }, delay);

    return () => clearTimeout(startTimer);
  }, [text, delay, speed]);

  return (
    <span>
      {displayedText}
      {isTyping && <span className="typing-cursor">|</span>}
    </span>
  );
}