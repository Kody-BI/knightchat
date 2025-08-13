import { useState, useEffect } from "react";
import { getCreditData, getTimeUntilReset, DAILY_CREDIT_LIMIT } from "@/lib/credits";
import { Clock, Zap } from "lucide-react";

export default function CreditsDisplay() {
  const [credits, setCredits] = useState(DAILY_CREDIT_LIMIT);
  const [timeUntilReset, setTimeUntilReset] = useState("");

  const updateCredits = () => {
    const data = getCreditData();
    setCredits(data.credits);
    setTimeUntilReset(getTimeUntilReset());
  };

  useEffect(() => {
    updateCredits();
    
    // Update every minute to keep the countdown accurate
    const interval = setInterval(updateCredits, 60000);
    
    // Also listen for storage changes to update immediately when credits are used
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'brutal-knights-credits') {
        updateCredits();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Re-check credits when component re-renders (after messages)
  useEffect(() => {
    const checkCredits = () => updateCredits();
    const timer = setTimeout(checkCredits, 100);
    return () => clearTimeout(timer);
  });

  const isLowCredits = credits <= 10;
  const isOutOfCredits = credits <= 0;

  return (
    <div className={`credits-display ${isLowCredits ? 'low-credits' : ''} ${isOutOfCredits ? 'no-credits' : ''}`}>
      <div className="credits-info">
        <div className="credits-count">
          <Zap size={14} />
          <span className="credits-number">{credits}</span>
          <span className="credits-total">/{DAILY_CREDIT_LIMIT}</span>
        </div>
        <div className="credits-reset">
          <Clock size={12} />
          <span className="reset-time">Resets in {timeUntilReset}</span>
        </div>
      </div>
    </div>
  );
}