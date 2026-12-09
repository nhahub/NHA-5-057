import { Compass, Heart, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import PageEyebrow from '../components/layout/PageEyebrow';
import TeamLeaderboardSection from '../components/home/TeamLeaderboardSection';

const PILLARS = [
  {
    icon: Compass,
    title: 'Curated Local Experiences',
    description:
      'Every sanctuary, residency, and heritage walk across Egypt’s 27 governorates is mapped with verified coordinates and real stops.',
  },
  {
    icon: Heart,
    title: 'Living Traveler Memories',
    description:
      'Real stories, reflections, and photography shared by travelers who lived the journey—moderated for trust and authenticity.',
  },
  {
    icon: Sparkles,
    title: 'AI & Map-First Planning',
    description:
      'Combine interactive Google Places discovery, live weather, and our Gemini-powered AI Curator to plan effortless trips.',
  },
];

export default function About() {
  return (
    <MainLayout>
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-6 space-y-6">
        <PageEyebrow label="About ECHO Egypt" sublabel="Our Story & Builders" icon={MapPin} />

        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#1D1C15] tracking-tight leading-tight">
            Experience Egypt Through{' '}
            <span className="italic font-normal text-[#006375]">Real Memories</span>
          </h1>
          <p className="text-sm sm:text-base text-[#3E484C] leading-relaxed">
            ECHO Egypt is an interactive tourism and cultural discovery platform built to connect travelers with
            Egypt’s authentic sanctuaries, local hosts, and living oral histories—beyond generic checklists.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-[#E7E2D7] p-6 shadow-2xs space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#006375] flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <h2 className="text-base font-serif font-bold text-[#1D1C15]">{item.title}</h2>
                <p className="text-xs sm:text-sm text-[#5E6B6E] leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/experiences"
            className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-colors"
          >
            Explore Experiences
          </Link>
          <Link
            to="/support"
            className="px-5 py-2.5 bg-white hover:bg-[#F5EFE6] text-[#1D1C15] border border-[#E7E2D7] text-xs sm:text-sm font-semibold rounded-full shadow-2xs transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </section>

      <TeamLeaderboardSection />
    </MainLayout>
  );
}
