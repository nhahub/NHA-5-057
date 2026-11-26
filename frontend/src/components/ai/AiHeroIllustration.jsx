/**
 * Animated Pyramids & Nile SVG artwork shown on the AI Archivist welcome screen.
 */
export default function AiHeroIllustration() {
  return (
    <div className="relative w-[340px] h-[190px] sm:w-[460px] sm:h-[240px] md:w-[500px] md:h-[260px] flex items-center justify-center overflow-hidden rounded-3xl border border-[#DBC196] shadow-lg bg-gradient-to-b from-[#FDF9F0] via-[#F6ECDB] to-[#E5CFAB] shrink-0 animate-art-float">
      <svg className="w-full h-full" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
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
          <linearGradient id="skyWash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDFBF7" />
            <stop offset="55%" stopColor="#F8EEDB" />
            <stop offset="100%" stopColor="#EED9B6" />
          </linearGradient>
          <linearGradient id="duneGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E2C18C" />
            <stop offset="100%" stopColor="#BA9054" />
          </linearGradient>
        </defs>

        <rect width="400" height="220" fill="url(#skyWash)" />
        <circle cx="215" cy="62" r="58" fill="url(#sunHalo)" />
        <circle cx="215" cy="62" r="24" fill="url(#sunCore)" />

        <path d="M72,42 Q78,37 84,42 Q90,37 96,42 Q90,39 84,40 Q78,39 72,42 Z" fill="#9F7948" opacity="0.45" />
        <path d="M102,52 Q106,48 111,52 Q116,48 121,52 Q116,49 111,50 Q106,49 102,52 Z" fill="#9F7948" opacity="0.35" />
        <path d="M60,60 Q63,57 67,60 Q71,57 74,60 Q71,58 67,59 Q63,58 60,60 Z" fill="#9F7948" opacity="0.3" />
        <path d="M0,138 Q120,122 240,135 T400,130 L400,175 L0,175 Z" fill="#E8CDA1" />

        <polygon points="38,154 82,98 94,156" fill="#D4A03C" />
        <polygon points="82,98 132,152 94,156" fill="#784A09" />
        <polygon points="90,154 176,50 194,158" fill="#E5B048" />
        <polygon points="176,50 258,150 194,158" fill="#8C5C10" />
        <polygon points="176,50 180,60 172,60" fill="#FFF2BD" opacity="0.8" />
        <polygon points="208,156 270,64 286,158" fill="#D99F34" />
        <polygon points="270,64 342,152 286,158" fill="#754807" />
        <polygon points="270,64 276,80 264,80" fill="#ECC36B" />

        <path d="M0,146 Q80,132 180,148 Q280,160 400,144 L400,178 L0,178 Z" fill="#DDBB84" />
        <path d="M0,158 Q110,142 230,158 Q330,170 400,154 L400,188 L0,188 Z" fill="url(#duneGrad)" />

        <path d="M42,165 Q45,148 48,136 Q52,148 54,165 Z" fill="#4B3F23" opacity="0.8" />
        <path d="M48,136 Q38,130 30,136 Q40,134 48,136 Z" fill="#3D4B26" opacity="0.9" />
        <path d="M48,136 Q42,125 40,118 Q46,128 48,136 Z" fill="#3D4B26" opacity="0.9" />
        <path d="M48,136 Q56,124 64,124 Q56,131 48,136 Z" fill="#3D4B26" opacity="0.9" />
        <path d="M48,136 Q60,132 66,138 Q56,135 48,136 Z" fill="#3D4B26" opacity="0.9" />
        <path d="M58,168 Q60,154 62,144 Q65,154 66,168 Z" fill="#4B3F23" opacity="0.8" />
        <path d="M62,144 Q54,138 48,142 Q56,141 62,144 Z" fill="#47572E" opacity="0.85" />
        <path d="M62,144 Q70,136 76,140 Q68,141 62,144 Z" fill="#47572E" opacity="0.85" />
        <path d="M0,172 Q100,166 210,173 T400,170 L400,220 L0,220 Z" fill="#004D5C" />
      </svg>

      <div className="absolute bottom-0 w-[200%] h-14 overflow-hidden pointer-events-none">
        <svg className="w-[200%] h-full animate-nile" viewBox="0 0 800 60" preserveAspectRatio="none">
          <path d="M0,18 C140,4 260,34 400,18 C540,4 660,34 800,18 L800,60 L0,60 Z" fill="#006375" opacity="0.5" />
          <path d="M0,28 C110,14 290,38 400,24 C510,10 690,38 800,24 L800,60 L0,60 Z" fill="#005767" opacity="0.7" />
          <path d="M0,38 C170,24 230,48 400,34 C570,20 630,48 800,34 L800,60 L0,60 Z" fill="#004350" opacity="0.95" />
        </svg>
      </div>
    </div>
  );
}
