import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const SelectField = forwardRef(
  (
    {
      label,
      error,
      options = [],
      placeholder = 'Select an option',
      className = '',
      selectClassName = '',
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
          <select
            ref={ref}
            className={`w-full appearance-none bg-[#141414] text-white placeholder-gray-500 text-sm rounded-2xl border px-4 py-3.5 pr-10 transition-all duration-200 outline-none
              ${
                error
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-white/10 focus:border-[#49f264] focus:ring-2 focus:ring-[#49f264]/20'
              }
              ${selectClassName}
            `}
            {...props}
          >
            {placeholder && (
              <option value="" disabled className="bg-[#121212] text-gray-400">
                {placeholder}
              </option>
            )}
            {options.map((opt) => {
              const value = typeof opt === 'string' ? opt : opt.value;
              const labelText = typeof opt === 'string' ? opt : opt.label;
              return (
                <option key={value} value={value} className="bg-[#121212] text-white">
                  {labelText}
                </option>
              );
            })}
          </select>
          <div className="absolute right-4 pointer-events-none text-gray-400">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error && <p className="text-xs text-rose-400 mt-1.5 font-medium">{error}</p>}
        {helperText && !error && <p className="text-xs text-gray-400 mt-1.5">{helperText}</p>}
      </div>
    );
  }
);

SelectField.displayName = 'SelectField';

export default SelectField;
