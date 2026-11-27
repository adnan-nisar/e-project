import React, { forwardRef } from 'react';

export const InputField = forwardRef(
  (
    {
      label,
      error,
      type = 'text',
      placeholder = '',
      leftIcon = null,
      rightIcon = null,
      className = '',
      inputClassName = '',
      required = false,
      helperText,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
            {label} {required && <span className="text-[#49f264]">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-4 pointer-events-none text-gray-400">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            type={type}
            placeholder={placeholder}
            className={`w-full bg-[#141414] text-white placeholder-gray-500 text-sm rounded-2xl border transition-all duration-200 outline-none
              ${leftIcon ? 'pl-11' : 'pl-4'}
              ${rightIcon ? 'pr-11' : 'pr-4'}
              py-3.5
              ${
                error
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-white/10 focus:border-[#49f264] focus:ring-2 focus:ring-[#49f264]/20'
              }
              ${inputClassName}
            `}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-4 text-gray-400">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-rose-400 mt-1.5 font-medium">{error}</p>}
        {helperText && !error && <p className="text-xs text-gray-400 mt-1.5">{helperText}</p>}
      </div>
    );
  }
);

InputField.displayName = 'InputField';

export default InputField;
