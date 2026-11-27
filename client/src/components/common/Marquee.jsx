import React, { useState } from 'react';
import { Play, Pause } from 'lucide-react';

export const Marquee = ({
  children,
  speed = 28, // seconds per full loop
  reverse = false,
  pauseOnHover = true,
  showControls = true,
  className = '',
  ariaLabel = 'Interactive Marquee Carousel',
}) => {
  const [isPlaying, setIsPlaying] = useState(true);

  return (
    <div
      className={`relative w-full overflow-hidden select-none ${className}`}
      role="region"
      aria-label={ariaLabel}
    >
      {/* Edge gradient fade masks */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-r from-[#0A0A0A] to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-l from-[#0A0A0A] to-transparent" />

      {/* Marquee Track Container */}
      <div
        className="flex w-max items-center"
        style={{
          animation: `marquee ${speed}s linear infinite ${reverse ? 'reverse' : 'normal'}`,
          animationPlayState: isPlaying ? 'running' : 'paused',
        }}
        onMouseEnter={() => pauseOnHover && setIsPlaying(false)}
        onMouseLeave={() => pauseOnHover && setIsPlaying(true)}
      >
        <div className="flex shrink-0 items-center gap-10 pr-10">{children}</div>
        <div className="flex shrink-0 items-center gap-10 pr-10" aria-hidden="true">
          {children}
        </div>
      </div>

      {showControls && (
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          aria-label={isPlaying ? 'Pause marquee animation' : 'Play marquee animation'}
          className="absolute right-4 bottom-2 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all text-xs"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
      )}
    </div>
  );
};

export default Marquee;
