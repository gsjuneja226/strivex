"use client";
import React, { useEffect, useState } from "react";
import { Sparkles, RefreshCw } from "lucide-react";

const QUOTES = [
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "You don't have to be extreme, just consistent.", author: "Strivexis Coach" },
  { text: "Strength does not come from winning. Your struggles develop your strengths.", author: "Arnold Schwarzenegger" },
  { text: "The only bad workout is the one that didn't happen.", author: "Strivexis Coach" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "Your body can stand almost anything. It's your mind that you have to convince.", author: "Strivexis Coach" },
  { text: "Progress, not perfection. One clean rep at a time.", author: "Strivexis Coach" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" },
  { text: "Fall in love with taking care of your body.", author: "Strivexis Coach" },
  { text: "Consistency beats intensity when intensity isn't sustainable.", author: "Strivexis Coach" },
];

export function MotivationQuoteBanner({ seed }: { seed?: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // Pick a fresh random quote every time the component mounts or seed/module changes
    setIndex(Math.floor(Math.random() * QUOTES.length));
  }, [seed]);

  const quote = QUOTES[index];

  const nextQuote = () => {
    setIndex((prev) => {
      let next = Math.floor(Math.random() * QUOTES.length);
      if (next === prev) next = (prev + 1) % QUOTES.length;
      return next;
    });
  };

  return (
    <div className="bg-gradient-to-r from-navy to-navy-light text-white rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3 shadow-sm">
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        <Sparkles size={16} className="text-coral shrink-0 mt-0.5 sm:mt-0" />
        <p className="text-xs sm:text-sm font-medium leading-snug">
          &ldquo;{quote.text}&rdquo;{" "}
          <span className="text-[11px] font-bold uppercase tracking-wider text-coral/90 ml-1 whitespace-nowrap">
            — {quote.author}
          </span>
        </p>
      </div>
      <button
        type="button"
        onClick={nextQuote}
        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors shrink-0"
        title="New motivation quote"
        aria-label="New motivation quote"
      >
        <RefreshCw size={13} />
      </button>
    </div>
  );
}
