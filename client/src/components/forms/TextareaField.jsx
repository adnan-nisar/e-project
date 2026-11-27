import React, { forwardRef } from 'react';

export const TextareaField = forwardRef(
  (
    {
      label,
      error,
      rows = 4,
      placeholder = '',
      className = '',
      textareaClassName = '',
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
        <textarea
          ref={ref}
          rows={rows}
          placeholder={placeholder}
          className={`w-full bg-[#141414] text-white placeholder-gray-500 text-sm rounded-2xl border px-4 py-3.5 transition-all duration-200 outline-none resize-none
            ${
              error
                ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                : 'border-white/10 focus:border-[#49f264] focus:ring-2 focus:ring-[#49f264]/20'
            }
            ${textareaClassName}
          `}
          {...props}
        />
        {error && <p className="text-xs text-rose-400 mt-1.5 font-medium">{error}</p>}
        {helperText && !error && <p className="text-xs text-gray-400 mt-1.5">{helperText}</p>}
      </div>
    );
  }
);

TextareaField.displayName = 'TextareaField';

export default TextareaField;
