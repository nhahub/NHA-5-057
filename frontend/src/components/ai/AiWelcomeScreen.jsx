import React from 'react';
import { 
  Compass, 
  Feather, 
  Eye, 
  ArrowUpRight, 
  MapPin, 
  Waves, 
  Sunrise, 
  Landmark, 
  Camera,
  BookOpen
} from 'lucide-react';

// Mode configurations with editorial suggestion cards
export const AI_MODES = [
  {
    id: 'curate',
    label: 'Expedition Curator',
    icon: Compass,
    placeholder: 'Ask to plan a slow travel journey (e.g. 4 days in Siwa Oasis with budget & lodges)...',
    cards: [
      {
        title: 'Siwa Oasis Retreat',
        desc: 'Plan a 4-day slow travel retreat with salt springs & ecolodges',
        prompt: 'Plan a 4-day slow travel retreat in Siwa Oasis with budget and lodges',
        icon: Sunrise,
      },
      {
        title: 'Nile Felucca & Temples',
        desc: 'A serene winter week between Luxor & Aswan along the Nile',
        prompt: 'Plan a serene winter week between Luxor and Aswan with traditional felucca sailing',
        icon: Landmark,
      },
      {
        title: 'Sinai Coastal Stillness',
        desc: 'Hidden quiet beaches and diving sanctuaries in South Sinai',
        prompt: 'Recommend hidden quiet beaches and diving sanctuaries in South Sinai for stillness',
        icon: Waves,
      },
      {
        title: 'Historic Cairo Trail',
        desc: 'Heritage architectural & culinary walk through ancient alleys',
        prompt: 'Curate a heritage architectural and culinary walk through Historic Cairo',
        icon: MapPin,
      },
    ],
  },
  {
    id: 'story',
    label: 'Story Crafter',
    icon: Feather,
    placeholder: 'Paste your raw travel notes, thoughts, or feelings to craft into a poetic chronicle...',
    cards: [
      {
        title: 'Elephantine Sunset',
        desc: 'Turn notes on watching sunset over Elephantine Island into a story',
        prompt: 'Turn my notes about watching sunset over Elephantine Island into a story',
        icon: BookOpen,
      },
      {
        title: 'Fayoum Desert Dawn',
        desc: 'Craft an evocative chronicle of waking up to desert stillness',
        prompt: 'Craft a poetic chronicle of waking up to desert stillness in Fayoum',
        icon: Sunrise,
      },
      {
        title: 'Khan el-Khalili Alleys',
        desc: 'Write a poetic reflection on sipping mint tea in old quarters',
        prompt: 'Write a reflective essay about drinking mint tea in Khan el-Khalili alleys',
        icon: Landmark,
      },
      {
        title: 'Blue Hole Stillness',
        desc: 'Transform a Dahab dive and coastal contemplation into an essay',
        prompt: 'Transform my dive at the Blue Hole in Dahab into an evocative slow-travel essay',
        icon: Waves,
      },
    ],
  },
  {
    id: 'visual',
    label: 'Visual Explorer',
    icon: Eye,
    placeholder: 'Upload or ask about an Egyptian landmark, temple relief, craft, or photograph...',
    cards: [
      {
        title: 'Karnak Temple Relief',
        desc: 'Identify ancient hieroglyphic reliefs and reveal their living legacy',
        prompt: 'Identify this temple relief from Karnak and tell its cultural story',
        icon: Landmark,
      },
      {
        title: 'Tunis Village Pottery',
        desc: 'Explore traditional artisan pottery making in Fayoum oasis',
        prompt: 'Explore traditional artisan pottery making in Tunis Village, Fayoum',
        icon: Camera,
      },
      {
        title: 'Nubian Architecture',
        desc: 'Analyze traditional mud-brick domes, vibrant colors and motifs',
        prompt: 'Analyze traditional Nubian mud-brick architecture and motifs in Aswan',
        icon: MapPin,
      },
      {
        title: 'Nile Felucca Craft',
        desc: 'Discover the centuries-old art of wooden boatbuilding on the Nile',
        prompt: 'Tell the story of traditional wooden felucca boatbuilding on the Nile',
        icon: Waves,
      },
    ],
  },
];

// Welcome screen shown prior to starting conversation
export default function AiWelcomeScreen({ activeMode, setActiveMode, onSelectPrompt }) {
  const currentMode = AI_MODES.find((m) => m.id === activeMode) || AI_MODES[0];

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center py-2 my-auto space-y-4 overflow-y-auto">
      {/* Majestic Pyramids and Nile Visual Canvas with Floating Motion */}
      <div className="relative w-[340px] h-[190px] sm:w-[460px] sm:h-[240px] md:w-[500px] md:h-[260px] flex items-center justify-center overflow-hidden rounded-3xl border border-[#DBC196] shadow-lg bg-gradient-to-b from-[#FDF9F0] via-[#F6ECDB] to-[#E5CFAB] shrink-0 animate-art-float">
        <svg className="w-full h-full" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" fill="none">
          <defs>
            {/* Sun gradients */}
            <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE099" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#F9C35C" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#F9C35C" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sunCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7E0" />
              <stop offset="65%" stopColor="#F8C764" />
              <stop offset="100%" stopColor="#EDA932" />
            </radialGradient>
            {/* Sky gradient */}
            <linearGradient id="skyWash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDFBF7" />
              <stop offset="55%" stopColor="#F8EEDB" />
              <stop offset="100%" stopColor="#EED9B6" />
            </linearGradient>
            {/* Dune gradient */}
            <linearGradient id="duneGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2C18C" />
              <stop offset="100%" stopColor="#BA9054" />
            </linearGradient>
          </defs>

          {/* Sky background */}
          <rect width="400" height="220" fill="url(#skyWash)" />

          {/* Golden Sun & Radiant Atmospheric Halo */}
          <circle cx="215" cy="62" r="58" fill="url(#sunHalo)" />
          <circle cx="215" cy="62" r="24" fill="url(#sunCore)" />

          {/* Distant Migrating Birds */}
          <path d="M72,42 Q78,37 84,42 Q90,37 96,42 Q90,39 84,40 Q78,39 72,42 Z" fill="#9F7948" opacity="0.45" />
          <path d="M102,52 Q106,48 111,52 Q116,48 121,52 Q116,49 111,50 Q106,49 102,52 Z" fill="#9F7948" opacity="0.35" />
          <path d="M60,60 Q63,57 67,60 Q71,57 74,60 Q71,58 67,59 Q63,58 60,60 Z" fill="#9F7948" opacity="0.3" />

          {/* Distant Horizon Dune Ridge */}
          <path d="M0,138 Q120,122 240,135 T400,130 L400,175 L0,175 Z" fill="#E8CDA1" />

          {/* Pyramid 3: Menkaure (Far Left, Small Scale) */}
          <polygon points="38,154 82,98 94,156" fill="#D4A03C" />
          <polygon points="82,98 132,152 94,156" fill="#784A09" />

          {/* Pyramid 1: Great Pyramid of Khufu (Center Majestic) */}
          <polygon points="90,154 176,50 194,158" fill="#E5B048" />
          <polygon points="176,50 258,150 194,158" fill="#8C5C10" />
          {/* Khufu Pyramidion Highlight */}
          <polygon points="176,50 180,60 172,60" fill="#FFF2BD" opacity="0.8" />

          {/* Pyramid 2: Pyramid of Khafre (Center-Right with Casing Cap) */}
          <polygon points="208,156 270,64 286,158" fill="#D99F34" />
          <polygon points="270,64 342,152 286,158" fill="#754807" />
          {/* Khafre Casing Stone Cap */}
          <polygon points="270,64 276,80 264,80" fill="#ECC36B" />

          {/* Grounding Rolling Fore-Dunes connecting bases to Nile */}
          <path d="M0,146 Q80,132 180,148 Q280,160 400,144 L400,178 L0,178 Z" fill="#DDBB84" />
          <path d="M0,158 Q110,142 230,158 Q330,170 400,154 L400,188 L0,188 Z" fill="url(#duneGrad)" />

          {/* Oasis Palm Grove Silhouettes */}
          <path d="M42,165 Q45,148 48,136 Q52,148 54,165 Z" fill="#4B3F23" opacity="0.8" />
          {/* Palm Fronds */}
          <path d="M48,136 Q38,130 30,136 Q40,134 48,136 Z" fill="#3D4B26" opacity="0.9" />
          <path d="M48,136 Q42,125 40,118 Q46,128 48,136 Z" fill="#3D4B26" opacity="0.9" />
          <path d="M48,136 Q56,124 64,124 Q56,131 48,136 Z" fill="#3D4B26" opacity="0.9" />
          <path d="M48,136 Q60,132 66,138 Q56,135 48,136 Z" fill="#3D4B26" opacity="0.9" />
          {/* Second Small Palm */}
          <path d="M58,168 Q60,154 62,144 Q65,154 66,168 Z" fill="#4B3F23" opacity="0.8" />
          <path d="M62,144 Q54,138 48,142 Q56,141 62,144 Z" fill="#47572E" opacity="0.85" />
          <path d="M62,144 Q70,136 76,140 Q68,141 62,144 Z" fill="#47572E" opacity="0.85" />

          {/* Riverbank shoreline */}
          <path d="M0,172 Q100,166 210,173 T400,170 L400,220 L0,220 Z" fill="#004D5C" />

          {/* Egyptian Wooden Felucca Sailing on the Nile with Rocking Animation */}
          <g transform="translate(290, 154)" className="animate-boat-rock">
            {/* White Lateen Sail catching desert sun */}
            <polygon points="16,0 18,30 36,28" fill="#FFFBF2" opacity="0.95" />
            <polygon points="16,0 18,30 20,29" fill="#E8DBC3" opacity="0.8" />
            <line x1="4" y1="28" x2="16" y2="0" stroke="#714C23" strokeWidth="1.4" />
            {/* Wooden Hull */}
            <path d="M0,29 Q18,36 38,29 Q18,31 0,29 Z" fill="#4A2F11" />
            {/* Water Reflection */}
            <ellipse cx="20" cy="35" rx="16" ry="1.5" fill="#2E8B9E" opacity="0.5" />
          </g>
        </svg>

        {/* Dynamic & Multi-layered Animated Flowing Nile River Waves */}
        <div className="absolute bottom-0 w-[200%] h-14 overflow-hidden pointer-events-none">
          <svg className="w-[200%] h-full animate-nile" viewBox="0 0 800 60" preserveAspectRatio="none">
            <path
              d="M0,18 C140,4 260,34 400,18 C540,4 660,34 800,18 L800,60 L0,60 Z"
              fill="#006375"
              opacity="0.5"
            />
            <path
              d="M0,28 C110,14 290,38 400,24 C510,10 690,38 800,24 L800,60 L0,60 Z"
              fill="#005767"
              opacity="0.7"
            />
            <path
              d="M0,38 C170,24 230,48 400,34 C570,20 630,48 800,34 L800,60 L0,60 Z"
              fill="#004350"
              opacity="0.95"
            />
          </svg>
        </div>
      </div>

      {/* Headline and Subtext */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] tracking-tight">
          ECHO <span className="text-[#B47B10]">AI</span> ARCHIVIST
        </h1>
        <p className="text-xs sm:text-[13px] text-[#446271] max-w-lg mx-auto leading-relaxed">
          Your thoughtful companion for Egyptian slow travel, landmark discovery, and heritage chronicles.
        </p>
      </div>

      {/* Premium Segmented Mode Selector Bar */}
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

      {/* Modern 2x2 Editorial Starter Cards Grid */}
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
                  <div className="text-[11px] text-[#626053] truncate mt-0.5">
                    {card.desc}
                  </div>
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
