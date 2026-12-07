"use client";
import React, { useState, useRef, useEffect } from "react";
import { HelpCircle } from "lucide-react";

export function InfoTip({ text, label }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex items-center align-middle ml-1">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="text-slate-400 hover:text-navy transition-colors inline-flex items-center justify-center rounded-full focus:outline-none"
        aria-label={label ? `Explain ${label}` : "More information"}
        aria-expanded={open}
      >
        <HelpCircle size={13} />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 sm:w-64 p-2.5 rounded-xl bg-navy text-white text-[11px] font-medium leading-snug shadow-lg z-50 text-left normal-case tracking-normal"
        >
          {text}
        </span>
      )}
    </span>
  );
}
