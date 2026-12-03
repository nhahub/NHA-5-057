import React, { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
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

  const [searchParams, setSearchParams] = useSearchParams();
  const autoSentRef = useRef(false);

  useEffect(() => {
    const qPrompt = searchParams.get('prompt');
    if (qPrompt && !autoSentRef.current) {
      autoSentRef.current = true;
      setSearchParams({}, { replace: true });
      handleSend(qPrompt);
    }
  }, [searchParams, setSearchParams, handleSend]);

  const currentMode = AI_MODES.find((m) => m.id === activeMode) || AI_MODES[0];

  return (
    <div className="h-screen bg-[#FFF9EE] flex flex-col justify-between overflow-hidden font-sans selection:bg-[#ADECFF] selection:text-[#006375]">
      {/* Nile wave animation and sleek custom scrollbar styles */}
      <style>{`
        /* Dynamic and clearly visible Nile water wave flow */
        @keyframes nileFlow {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-nile {
          animation: nileFlow 5.5s linear infinite;
        }
        .animate-nile-delayed {
          animation: nileFlow 4.2s linear infinite reverse;
        }

        /* Celestial floating & bobbing motion for the artwork */
        @keyframes artFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-art-float {
          animation: artFloat 4s ease-in-out infinite;
        }

        /* Professional Sleek Echo Scrollbar on far right edge */
        .custom-chat-scrollbar::-webkit-scrollbar {
          width: 7px;
        }
        .custom-chat-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-chat-scrollbar::-webkit-scrollbar-thumb {
          background: #D4C7B4;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.4);
          transition: background-color 0.2s ease;
        }
        .custom-chat-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #006375;
        }
        .custom-chat-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #D4C7B4 transparent;
        }
      `}</style>

      {/* Header Navigation */}
      <div className="shrink-0">
        <Navbar />
      </div>

      {/* Main Full-Width Container */}
      <main className="flex-1 w-full flex flex-col justify-between overflow-hidden">
        {/* Full-width scroll container with far-right custom scrollbar */}
        <div className="flex-1 w-full overflow-y-auto custom-chat-scrollbar">
          <div className="max-w-5xl xl:max-w-6xl w-full mx-auto px-4 sm:px-8 py-4 min-h-full flex flex-col justify-between">
            {/* Welcome Screen or Message Stream */}
            {messages.length === 0 ? (
              <div className="my-auto py-4">
                <AiWelcomeScreen
                  activeMode={activeMode}
                  setActiveMode={setActiveMode}
                  onSelectPrompt={handleSend}
                />
              </div>
            ) : (
              <div className="space-y-5 py-2">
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
          </div>
        </div>

        {/* Floating Input Dock Pinned at Bottom */}
        <div className="w-full shrink-0 bg-[#FFF9EE]/80 backdrop-blur-xs border-t border-[#EDE8DD]/60">
          <div className="max-w-5xl xl:max-w-6xl w-full mx-auto px-4 sm:px-8">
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
          </div>
        </div>
      </main>
    </div>
  );
}
