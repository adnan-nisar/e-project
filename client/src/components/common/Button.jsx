import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  onClick,
  type = 'button',
  ...props
}) => {
  const baseStyles =
    'relative inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 outline-none select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none tracking-[-0.1px]';

  const sizeStyles = {
    sm: 'text-xs px-4 py-2 gap-1.5',
    md: 'text-sm px-6 py-2.5 gap-2',
    lg: 'text-base px-8 py-3.5 gap-2.5',
    xl: 'text-lg px-10 py-4 gap-3',
  };

  const variantStyles = {
    primary:
      'bg-[#49f264] hover:bg-[#3ee058] text-black shadow-sm active:scale-[0.98]',
    lime:
      'bg-[#49f264] hover:bg-[#3ee058] text-black shadow-sm active:scale-[0.98]',
    secondary:
      'bg-transparent hover:bg-white/10 text-white border border-white/30 active:scale-[0.98]',
    outline:
      'bg-transparent hover:bg-white/10 text-white border border-white/30 active:scale-[0.98]',
    invertOutline:
      'bg-transparent hover:bg-black/5 text-[#111111] border border-black/30 active:scale-[0.98]',
    dark:
      'bg-[#121212] hover:bg-[#1f1f1f] text-white border border-white/15 active:scale-[0.98]',
    olive:
      'bg-[#354130] hover:bg-[#3f4f39] text-white border border-white/15 active:scale-[0.98]',
    ghost:
      'bg-transparent text-white/80 hover:text-white hover:bg-white/5',
    white:
      'bg-white text-black hover:bg-gray-100 font-bold active:scale-[0.98]',
    danger:
      'bg-rose-600 hover:bg-rose-700 text-white shadow-sm active:scale-[0.98]',
  };

  return (
    <motion.button
      type={type}
      whileHover={disabled || isLoading ? {} : { y: -1 }}
      whileTap={disabled || isLoading ? {} : { scale: 0.98 }}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant] || variantStyles.primary} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-current" />
          <span>Loading...</span>
        </>
      ) : (
        <>
          {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
        </>
      )}
    </motion.button>
  );
};

export default Button;
