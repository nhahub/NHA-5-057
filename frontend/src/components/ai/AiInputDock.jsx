import React from 'react';
import { Send, Image as ImageIcon, X } from 'lucide-react';

// Floating input dock for user chat prompts and photo uploads
export default function AiInputDock({
  input,
  setInput,
  imageFile,
  imagePreview,
  loading,
  activeMode,
  placeholder,
  fileInputRef,
  onImageSelect,
  onRemoveImage,
  onSubmit,
}) {
  return (
    <div className="pt-2 pb-3 shrink-0">
      {/* Selected Photo Floating Thumbnail */}
      {imagePreview && (
        <div className="relative inline-flex items-center gap-2 mb-2 p-1.5 pr-3 bg-white rounded-xl border border-[#EDE8DD] shadow-xs">
          <img src={imagePreview} alt="Selected preview" className="w-12 h-12 rounded-lg object-cover" />
          <span className="text-[11px] text-[#446271] font-medium max-w-xs truncate">
            {imageFile?.name || 'Attached Photo'}
          </span>
          <button
            type="button"
            onClick={onRemoveImage}
            className="p-1 text-[#446271] hover:text-red-500 rounded-full transition-colors cursor-pointer"
            title="Remove photo"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="flex items-center gap-2 bg-white border border-[#EDE8DD] focus-within:border-[#006375] rounded-2xl p-2 sm:p-2.5 shadow-sm transition-all"
      >
        {/* Hidden Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onImageSelect}
          className="hidden"
          id="chat-photo-upload"
        />

        {/* Photo Attachment Button */}
        <label
          htmlFor="chat-photo-upload"
          className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
            activeMode === 'visual' || imageFile
              ? 'text-[#006375] bg-[#E7F4F7]'
              : 'text-[#446271] hover:text-[#006375] hover:bg-[#F3EDE2]'
          }`}
          title="Attach an Egyptian photo or landmark"
        >
          <ImageIcon size={18} />
        </label>

        {/* Text Input */}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-2 text-xs sm:text-sm text-[#1D1C15] focus:outline-none"
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || (!input.trim() && !imageFile)}
          className="p-2.5 bg-[#006375] hover:bg-[#004f5e] text-white rounded-xl transition-all disabled:opacity-40 cursor-pointer shadow-xs active:scale-95"
          title="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
