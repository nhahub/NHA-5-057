import { ArrowUpRight } from 'lucide-react';
import { AI_MODES } from '../../data/aiModes';
import AiHeroIllustration from './AiHeroIllustration';

export { AI_MODES };

/**
 * Welcome screen shown before starting an AI Archivist conversation.
 */
export default function AiWelcomeScreen({ activeMode, setActiveMode, onSelectPrompt }) {
  const currentMode = AI_MODES.find((m) => m.id === activeMode) || AI_MODES[0];

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center py-2 my-auto space-y-4 overflow-y-auto">
      <AiHeroIllustration />

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] tracking-tight">
          ECHO <span className="text-[#B47B10]">AI</span> ARCHIVIST
        </h1>
        <p className="text-xs sm:text-[13px] text-[#446271] max-w-lg mx-auto leading-relaxed">
          Your thoughtful companion for Egyptian slow travel, landmark discovery, and heritage chronicles.
        </p>
      </div>

      <div className="inline-flex items-center p-1 bg-[#F5ECE0] border border-[#E2D5C1] rounded-2xl shadow-2xs gap-1">
        {AI_MODES.map((mode) => {
          const IconComponent = mode.icon;
          const isActive = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setActiveMode(mode.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs transition-all cursor-pointer ${
                isActive
                  ? 'bg-white text-[#006375] shadow-xs font-semibold border border-[#E3D8C6]'
                  : 'text-[#626053] hover:text-[#1D1C15] hover:bg-white/50 font-medium'
              }`}
            >
              <IconComponent size={14} className={isActive ? 'text-[#B47B10]' : 'text-[#626053]'} />
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl w-full px-2 pt-1">
        {currentMode.cards.map((card, idx) => {
          const CardIcon = card.icon;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectPrompt(card.prompt)}
              className="bg-white/90 hover:bg-white border border-[#EDE4D5] hover:border-[#006375] rounded-2xl p-3 text-left transition-all duration-150 shadow-2xs hover:shadow-xs group cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#FAF6EE] text-[#B47B10] group-hover:bg-[#E7F4F7] group-hover:text-[#006375] flex items-center justify-center shrink-0 transition-colors">
                  <CardIcon size={15} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1D1C15] group-hover:text-[#006375] truncate transition-colors">
                    {card.title}
                  </div>
                  <div className="text-[11px] text-[#626053] truncate mt-0.5">{card.desc}</div>
                </div>
              </div>
              <ArrowUpRight size={14} className="text-[#A49F8F] group-hover:text-[#006375] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
