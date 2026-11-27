import React from 'react';
import { Link } from 'react-router-dom';

export const Logo = ({ size = 'md', to = '/', className = '', textClassName = '', showText = true }) => {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
    xl: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl',
  };

  const Content = (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Modern Geometric Sphere Icon with Neon Accent */}
      <div className={`relative ${iconSizes[size]} flex-shrink-0 flex items-center justify-center`}>
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Outer circle */}
          <circle cx="16" cy="16" r="14" stroke="#FFFFFF" strokeWidth="2.2" />
          {/* Geometric latitude curve in Fanvue Neon Green */}
          <ellipse cx="16" cy="16" rx="14" ry="6" stroke="#49f264" strokeWidth="2" />
          {/* Core axis */}
          <line x1="16" y1="2" x2="16" y2="30" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="2 2" opacity="0.6" />
          {/* Center focal hub */}
          <circle cx="16" cy="16" r="3.5" fill="#49f264" />
        </svg>
      </div>

      {showText && (
        <span className={`font-bold tracking-tight text-white ${textSizes[size]} ${textClassName}`}>
          Event<span className="text-[#49f264]">Sphere</span>
        </span>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="inline-block transition-opacity hover:opacity-90">
        {Content}
      </Link>
    );
  }

  return Content;
};

export default Logo;
