import React, { useState, useRef } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

export const FileUpload = ({
  label = 'Upload File',
  accept = 'image/*',
  maxSizeMB = 5,
  onFileSelect,
  initialPreview = null,
  helperText = 'SVG, PNG, JPG or GIF (max. 5MB)',
  className = '',
}) => {
  const [preview, setPreview] = useState(initialPreview);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = (files) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setPreview(null);
      }
      if (onFileSelect) onFileSelect(file);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setPreview(null);
    if (inputRef.current) inputRef.current.value = '';
    if (onFileSelect) onFileSelect(null);
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          {label}
        </label>
      )}

      <div
        onClick={() => inputRef.current?.click()}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center
          ${
            dragActive
              ? 'border-[#49f264] bg-[#49f264]/10'
              : 'border-white/10 hover:border-white/20 bg-[#141414]/60 hover:bg-[#141414]'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        {preview ? (
          <div className="relative group">
            <img
              src={preview}
              alt="Upload preview"
              className="w-32 h-32 object-cover rounded-2xl border border-white/20 shadow-md"
            />
            <button
              type="button"
              onClick={clearFile}
              className="absolute -top-2 -right-2 p-1.5 bg-rose-600 text-white rounded-full hover:bg-rose-700 shadow-md transition-all"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="p-3.5 rounded-2xl bg-[#49f264]/10 text-[#49f264] mb-3 border border-[#49f264]/20">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-white mb-1">
              Click to upload <span className="text-gray-400 font-normal">or drag and drop</span>
            </p>
            <p className="text-xs text-gray-500">{helperText}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
