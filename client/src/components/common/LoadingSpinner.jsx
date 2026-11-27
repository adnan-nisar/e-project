import React from 'react';

export const LoadingSpinner = ({ size = 'md', text = '', fullScreen = false }) => {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative">
        {/* Subtle glow backdrop */}
        <div className="absolute inset-0 rounded-full bg-[#49f264]/20 blur-md" />
        {/* Spinning Ring */}
        <div
          className={`${sizes[size]} rounded-full border-t-[#49f264] border-r-[#49f264]/40 border-b-transparent border-l-transparent animate-spin`}
        />
      </div>
      {text && <p className="text-xs text-white/70 font-mono tracking-wider">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
