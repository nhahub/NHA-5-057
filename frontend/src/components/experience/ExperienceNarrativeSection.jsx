import { Sparkles, Check, Quote } from 'lucide-react';
import ExpandableText from './ExpandableText';

/**
 * Sections 02 & 03: Personal Match DNA checklist paired with the editorial story & pull quote.
 */
export default function ExperienceNarrativeSection({ matchDna, matchPercentage, editorialNarrative }) {
  return (
    <section className={`grid grid-cols-1 ${matchDna.length ? 'lg:grid-cols-12' : ''} gap-8 items-start`}>
      {matchDna.length > 0 && (
        <div className="lg:col-span-5 bg-[#f3ede2] rounded-[20px] p-6 sm:p-8 border border-[#ede8dd] shadow-sm flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-[#e7e2d7] pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#765400]" />
              <h2 className="text-[#1d1c15] text-[20px] md:text-[22px] font-semibold">Why This Matches You</h2>
            </div>
            {matchPercentage !== null && (
              <span className="bg-[#ffdea6] text-[#271900] text-[13px] font-bold px-2.5 py-1 rounded-[6px]">
                {matchPercentage}%
              </span>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {matchDna.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-[#c4e4f6] text-[#006375] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <div>
                  <h4 className="[overflow-wrap:anywhere] text-[#1d1c15] font-semibold text-[15px] leading-snug">
                    {item.title}
                  </h4>
                  <p className="[overflow-wrap:anywhere] text-[#3e484c] text-[13px] leading-[19px] mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`${matchDna.length ? 'lg:col-span-7 lg:pl-4' : ''} flex flex-col gap-6`}>
        <div>
          <span className="text-[#765400] text-[12px] font-bold tracking-widest uppercase">
            {editorialNarrative?.chapter || 'CHAPTER 1: THE SETTING'}
          </span>
          <h2 className="[overflow-wrap:anywhere] text-[#1d1c15] text-[30px] md:text-[38px] font-semibold tracking-tight leading-[1.15] mt-1">
            {editorialNarrative?.headline || 'Experience Details'}
          </h2>
        </div>

        <div className="text-[#3e484c] text-[16px] md:text-[17px] leading-[29px] flex flex-col gap-4">
          <ExpandableText text={editorialNarrative?.text1} lines={3} />
          <ExpandableText text={editorialNarrative?.text2} lines={3} />
        </div>

        {editorialNarrative?.quote && (
          <div className="bg-[#f9f3e8] border-l-4 border-[#147d92] rounded-r-[16px] p-5 md:p-6 flex flex-col gap-2 mt-2">
            <Quote className="w-6 h-6 text-[#147d92]/40" />
            <p className="[overflow-wrap:anywhere] text-[#1d1c15] font-serif italic text-[17px] md:text-[18px] leading-[28px]">
              <span>{editorialNarrative.quote}</span>
            </p>
            <span className="[overflow-wrap:anywhere] text-[#765400] text-[12px] font-semibold tracking-wide">
              — {editorialNarrative.quoteAuthor}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
