"use client";

export function LoadingSpinner({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="25" cy="25" r="20" stroke="rgba(0,0,0,0.1)" strokeWidth="6" />
      <path d="M45 25a20 20 0 0 1-20 20" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
