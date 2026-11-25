import React from 'react';
import { Sparkles, Compass, ArrowUpRight } from 'lucide-react';
import FormattedMessage, { isArabic } from './AiMessageFormatter';

// Chat message bubble for both user and AI curator
export default function AiChatBubble({ message }) {
  const isUser = message.sender === 'user';

  return (
    <div className={`flex gap-3 sm:gap-4 w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Bot Avatar */}
      {!isUser && (
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#006375] text-[#FFDEA6] flex items-center justify-center shrink-0 shadow-xs mt-1">
          <Sparkles size={16} />
        </div>
      )}

      {/* Message Bubble Container */}
      <div
        className={`rounded-2xl space-y-3.5 ${
          isUser
            ? 'max-w-[85%] sm:max-w-[70%] ml-auto bg-[#006375] text-white p-4 sm:p-5 rounded-br-xs shadow-xs'
            : 'w-full flex-1 bg-white border border-[#EDE8DD] text-[#1D1C15] p-5 sm:p-6 rounded-bl-xs shadow-xs'
        }`}
      >
        {/* Uploaded User Photo with Natural Aspect Ratio */}
        {message.image && (
          <div className="rounded-xl overflow-hidden max-h-80 sm:max-h-96 max-w-full inline-block bg-black/10 border border-white/20">
            <img
              src={message.image}
              alt="Uploaded View"
              className="max-h-80 sm:max-h-96 w-auto max-w-full object-contain rounded-xl"
            />
          </div>
        )}

        {/* Message Content */}
        {isUser ? (
          <div
            dir={isArabic(message.text) ? 'rtl' : 'ltr'}
            className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line font-sans ${isArabic(message.text) ? 'text-right' : 'text-left'}`}
          >
            {message.text}
          </div>
        ) : (
          <FormattedMessage text={message.text} />
        )}

        {/* Recommended Sanctuaries */}
        {message.experiences?.length > 0 && (
          <div className="pt-3 border-t border-[#F3EDE2] space-y-2.5 mt-3">
            <div className="flex items-center gap-1.5">
              <Compass size={13} className="text-[#936C17]" />
              <span className="text-[10px] font-bold text-[#936C17] uppercase tracking-wider">
                Matching Living Sanctuaries
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {message.experiences.map((exp) => (
                <a
                  key={exp._id}
                  href={`/experiences/${exp._id}`}
                  className="p-2.5 bg-[#FAF7F0] hover:bg-[#F3EDE2] rounded-xl border border-[#EDE8DD] flex items-center justify-between text-xs transition-colors group"
                >
                  <span className="font-semibold text-[#1D1C15] truncate mr-2">
                    {exp.name || exp.title}
                  </span>
                  <span className="text-[#006375] font-bold shrink-0 flex items-center gap-0.5">
                    <span>{exp.price?.toLocaleString()} EGP</span>
                    <ArrowUpRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
