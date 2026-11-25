import React from 'react';
import { RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import useAiChat from '../hooks/useAiChat';
import AiWelcomeScreen, { AI_MODES } from '../components/ai/AiWelcomeScreen';
import AiChatBubble from '../components/ai/AiChatBubble';
import AiInputDock from '../components/ai/AiInputDock';

// AI Curator Main Page
export default function AiCurator() {
  const {
    messages,
    input,
    setInput,
    imageFile,
    imagePreview,
    loading,
    activeMode,
    setActiveMode,
    messagesEndRef,
    fileInputRef,
    handleImageSelect,
    removeImage,
    handleSend,
  } = useAiChat();

  const currentMode = AI_MODES.find((m) => m.id === activeMode) || AI_MODES[0];

  return (
    <div className="h-screen bg-[#FFF9EE] flex flex-col justify-between overflow-hidden font-sans selection:bg-[#ADECFF] selection:text-[#006375]">
      {/* Nile wave animation styles */}
      <style>{`
        @keyframes nileFlow {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-nile {
          animation: nileFlow 14s linear infinite;
        }
      `}</style>

      {/* Header Navigation */}
      <div className="shrink-0">
        <Navbar />
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl xl:max-w-6xl w-full mx-auto px-4 sm:px-8 py-3 flex flex-col justify-between overflow-hidden">
        {/* Welcome Screen or Message Stream */}
        {messages.length === 0 ? (
          <AiWelcomeScreen
            activeMode={activeMode}
            setActiveMode={setActiveMode}
            onSelectPrompt={handleSend}
          />
        ) : (
          <div className="flex-1 overflow-y-auto space-y-5 py-3 pr-1">
            {messages.map((m) => (
              <AiChatBubble key={m.id} message={m} />
            ))}

            {/* Thinking and Analysis State */}
            {loading && (
              <div className="flex gap-3 justify-start items-center">
                <div className="w-8 h-8 rounded-full bg-[#006375] text-[#FFDEA6] flex items-center justify-center shrink-0">
                  <RefreshCw size={14} className="animate-spin" />
                </div>
                <div className="bg-white border border-[#EDE8DD] px-4 py-3 rounded-2xl rounded-bl-xs text-xs text-[#446271] shadow-2xs flex items-center gap-2">
                  <span>Archivist is reflecting on Egypt's living sands...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Floating Input Dock */}
        <AiInputDock
          input={input}
          setInput={setInput}
          imageFile={imageFile}
          imagePreview={imagePreview}
          loading={loading}
          activeMode={activeMode}
          placeholder={currentMode.placeholder}
          fileInputRef={fileInputRef}
          onImageSelect={handleImageSelect}
          onRemoveImage={removeImage}
          onSubmit={handleSend}
        />
      </main>
    </div>
  );
}
