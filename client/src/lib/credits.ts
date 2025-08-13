export const DAILY_CREDIT_LIMIT = 50; // Daily message limit
export const CREDIT_RESET_HOUR = 0; // Reset at midnight local time

export interface CreditData {
  credits: number;
  lastResetDate: string;
}

export function getCreditData(): CreditData {
  const stored = localStorage.getItem('brutal-knights-credits');
  const today = new Date().toDateString();
  
  if (!stored) {
    const newData = { credits: DAILY_CREDIT_LIMIT, lastResetDate: today };
    localStorage.setItem('brutal-knights-credits', JSON.stringify(newData));
    return newData;
  }
  
  const data: CreditData = JSON.parse(stored);
  
  // Check if we need to reset credits (new day)
  if (data.lastResetDate !== today) {
    const resetData = { credits: DAILY_CREDIT_LIMIT, lastResetDate: today };
    localStorage.setItem('brutal-knights-credits', JSON.stringify(resetData));
    return resetData;
  }
  
  return data;
}

export function useCredit(): boolean {
  const data = getCreditData();
  
  if (data.credits <= 0) {
    return false; // No credits remaining
  }
  
  const updatedData = {
    ...data,
    credits: data.credits - 1
  };
  
  localStorage.setItem('brutal-knights-credits', JSON.stringify(updatedData));
  return true;
}

export function getTimeUntilReset(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(CREDIT_RESET_HOUR, 0, 0, 0);
  
  const diff = tomorrow.getTime() - now.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours === 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}