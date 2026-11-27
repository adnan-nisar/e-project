import React, { useState, useRef, useEffect } from 'react';
import { Camera, Trash2, RefreshCw, Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';
import Button from './Button';
import toast from 'react-hot-toast';

export const ProfileImageUpload = ({
  initialUrl = '',
  onFileSelect,
  onRemove,
  isUploading = false,
  compact = false,
  label = 'Profile Picture',
}) => {
  const [previewUrl, setPreviewUrl] = useState(initialUrl);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(initialUrl);
    }
  }, [initialUrl, selectedFile]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate format
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const fileType = (file.type || '').toLowerCase();
    const fileName = (file.name || '').toLowerCase();
    const isValidFormat = validTypes.includes(fileType) || ['jpg', 'jpeg', 'png', 'webp'].some(ext => fileName.endsWith(`.${ext}`));

    if (!isValidFormat) {
      toast.error('Only JPG, JPEG, PNG, and WebP images are allowed.');
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Image must be under 5MB.');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    if (onFileSelect) {
      onFileSelect(file);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onRemove) {
      onRemove();
    }
  };

  const fullPreviewUrl =
    previewUrl && previewUrl.startsWith('/uploads/')
      ? `${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api/v1', '') : 'http://localhost:5000'}${previewUrl}`
      : previewUrl;

  if (compact) {
    // Compact version for Signup form
    return (
      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
          {label} <span className="text-gray-500 font-normal lowercase">(optional)</span>
        </label>
        <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#181818] border border-white/10">
          <div className="relative w-14 h-14 rounded-full overflow-hidden bg-black/40 border border-white/10 flex-shrink-0 flex items-center justify-center">
            {fullPreviewUrl ? (
              <img
                src={fullPreviewUrl}
                alt="Avatar preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <Camera className="w-5 h-5 text-gray-500" />
            )}
          </div>

          <div className="flex-1 min-w-0 flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp,image/jpg"
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs px-3 py-1.5"
            >
              {fullPreviewUrl ? 'Change' : 'Upload Image'}
            </Button>

            {fullPreviewUrl && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 text-gray-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                title="Remove image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full version for Profile Page
  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-3xl bg-[#181818]/60 border border-white/10">
      <div className="relative group">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-black border-2 border-white/20 shadow-xl flex items-center justify-center">
          {fullPreviewUrl ? (
            <img
              src={fullPreviewUrl}
              alt="Avatar preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <Camera className="w-8 h-8 text-gray-500" />
          )}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-semibold gap-1 cursor-pointer"
        >
          <Camera className="w-5 h-5" />
          <span>Change</span>
        </button>
      </div>

      <div className="flex-1 text-center sm:text-left space-y-2">
        <h4 className="text-base font-bold text-white">Profile Photo</h4>
        <p className="text-xs text-gray-400 max-w-sm">
          Upload a high-resolution headshot. Supported formats: JPG, PNG, or WebP. Maximum file size: 5MB.
        </p>

        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp,image/jpg"
            className="hidden"
          />

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            isLoading={isUploading}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
          >
            {fullPreviewUrl ? 'Change Picture' : 'Upload Picture'}
          </Button>

          {fullPreviewUrl && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClear}
              disabled={isUploading}
              className="border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500"
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Remove Picture
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileImageUpload;
