import { useState, useEffect } from "react";

export default function LoadingDots() {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => {
        switch (prev) {
          case ".":
            return "..";
          case "..":
            return "...";
          case "...":
            return ".";
          default:
            return ".";
        }
      });
    }, 600); // Change every 600ms for a nice rhythm

    return () => clearInterval(interval);
  }, []);

  return <span className="loading-dots animated-dots">{dots}</span>;
}