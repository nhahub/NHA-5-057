import { Sparkles, MapPin, Clock, DollarSign } from 'lucide-react';

/**
 * Section 01: Full-width cinematic hero banner with title, match badge, moods, and key metadata.
 */
export default function ExperienceHeroSection({
  title,
  heroImage,
  matchPercentage,
  category,
  moodTags,
  location,
  duration,
  price,
}) {
  return (
    <section className="relative w-full rounded-[24px] overflow-hidden shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] border border-[#ede8dd]">
      <div className="relative h-[480px] md:h-[540px] w-full flex flex-col justify-end p-6 sm:p-10 md:p-12">
        <img src={heroImage} alt={title} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(50,48,41,0.95)] via-[rgba(50,48,41,0.5)] to-transparent pointer-events-none" />

        <div className="relative z-10 flex min-w-0 max-w-full flex-col gap-4 sm:max-w-[900px] text-white">
          <div className="flex flex-wrap items-center gap-2.5">
            {matchPercentage !== null && (
              <div className="bg-[#fff9ee]/95 backdrop-blur-[6px] text-[#1d1c15] text-[13px] font-bold px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#765400]" />
                <span>{matchPercentage}% Match For You</span>
              </div>
            )}

            {category && (
              <span className="[overflow-wrap:anywhere] backdrop-blur-[6px] bg-[#fff9ee]/20 text-[#fff9ee] text-[12px] font-semibold px-3 py-1 rounded-full border border-white/10">
                {category}
              </span>
            )}

            {moodTags.map((tag) => (
              <span
                key={tag}
                className="backdrop-blur-[6px] bg-[#fff9ee]/20 text-[#fff9ee] text-[12px] font-semibold px-3 py-1 rounded-full border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="[overflow-wrap:anywhere] text-[38px] sm:text-[52px] md:text-[64px] font-extrabold tracking-tight leading-[1.05] drop-shadow-md text-white">
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[#ede8dd] text-[14px] font-semibold pt-1">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#ffdea6]" />
              <span className="[overflow-wrap:anywhere]">{location}</span>
            </div>
            <span className="text-[#bec8cc]/60">•</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#ffdea6]" />
              <span>{duration}</span>
            </div>
            <span className="text-[#bec8cc]/60">•</span>
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-[#ffdea6]" />
              <span>From {price.toLocaleString()} EGP / traveler</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
