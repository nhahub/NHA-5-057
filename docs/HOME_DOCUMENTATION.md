# Home Page Architecture & Documentation — Echo Egypt (إيكو إيجبت)

Comprehensive documentation for the **Home Page (Landing Page)** of Echo Egypt, detailing its component hierarchy, custom hooks, state management, UI/UX philosophy, and backend API integrations.

---

## 1. Overview & Philosophy

The Home page of **Echo Egypt** serves as the digital gateway to mindful exploration and slow travel across Egypt. Unlike generic tourism platforms that bombard users with commercial packages, Echo Egypt emphasizes:
- **Mindful Discovery:** Highlighting quiet corners, living sanctuaries, and unhurried itineraries.
- **Story-Driven Engagement:** Centering the authentic lived experiences and memories of fellow travelers.
- **Atmospheric Visuals:** Earthy desert sand palettes (`#FFF9EE`, `#F6F0E2`, `#006375`, `#FFDEA6`), subtle typography, and smooth micro-animations.

---

## 2. Directory Tree & Component Hierarchy

```
frontend/src/
├── pages/
│   └── Home.jsx                        # Main Home page container
├── components/
│   ├── home/
│   │   ├── HomeHero.jsx                # Search, tagline, destination counters, quick filters
│   │   ├── HomeStoryEngine.jsx         # Interactive living memories, story modal & audio
│   │   ├── ExperienceCard.jsx          # Individual sanctuary / experience presentation card
│   │   ├── TravelerStoryCard.jsx       # Real traveler narrative and photo card
│   │   └── HomeCtaBanner.jsx           # Inspiring call-to-action banner
│   ├── MoodSelector.jsx                # 11 Curated mood chips with responsive flex-wrap
│   ├── Navbar.jsx                      # Universal responsive navigation bar
│   └── Footer.jsx                      # Universal website footer
├── hooks/
│   └── useHomeData.js                  # Data fetching, search, filtering & toast state hook
└── services/
    ├── api.js                          # Axios API clients (experiencesApi, memoriesApi)
    └── tripManager.js                  # Expedition logbook (add to trip) controller
```

---

## 3. Deep Dive into Home Components

### 3.1 `Home.jsx` (`frontend/src/pages/Home.jsx`)
The core orchestrator of the home experience.
- **Layout Wrap:** Enclosed within `MainLayout` which injects the `Navbar` and `Footer`.
- **State Integration:** Consumes all operational state from `useHomeData()`.
- **Toast Notifications:** Fixed bottom-right toast pill with subtle slide/fade animations (`toast.show`) for trip additions and link sharing.
- **Section Flow:**
  1. `HomeHero`: Destination search & dynamic stats.
  2. `HomeStoryEngine`: Conditionally displayed on pristine landing state (`isAll && !searchQuery.trim()`).
  3. `MoodSelector`: Filter chip strip embedded in an elevated frosted glass card (`bg-white/90 backdrop-blur-md`).
  4. `Curated Experiences Grid`: 3-column responsive grid rendering `ExperienceCard` items.
  5. `Traveler Memories Grid`: Real stories and captured memories from travelers (`TravelerStoryCard`).
  6. `HomeCtaBanner`: Invitation to curate expeditions or explore sanctuaries.

---

### 3.2 `HomeHero.jsx` (`frontend/src/components/home/HomeHero.jsx`)
The primary hero section that captures traveler intent.
- **Tagline & Heading:** "Egypt Beyond the Postcard" / "Slow Down and Listen".
- **Omnipresent Search Dock:**
  - Real-time text search input filtering title, description, location, and tags.
  - Quick action to clear search query.
- **Destination Counter Badges:**
  - Dynamic count of sanctuaries in Sinai, Nile Valley, Western Desert, and Red Sea.
- **Scroll Triggers:**
  - Smooth scroll buttons (`onScrollToSection('curated-experiences')`) with smooth easing.
- **Atmospheric Visuals:** Hero image with soft warm gradient overlays to maintain high contrast with text.

---

### 3.3 `HomeStoryEngine.jsx` (`frontend/src/components/home/HomeStoryEngine.jsx`)
An interactive memory showcase connecting travelers with authentic moments.
- **Living Memory Presentation:**
  - Displays featured memory photo, title, traveler reflection, and linked experience.
- **Audio Ambience Integration:**
  - Optional ambient audio player (e.g., desert wind, Nile water laps) enhancing emotional depth.
- **Action Buttons:**
  - **Read Full Reflection:** Opens modal narrative viewer.
  - **Share Story:** Copies URL directly to clipboard via `handleShare()` with instant toast feedback.
  - **Explore Sanctuary:** Directly navigates to the associated experience details page.

---

### 3.4 `ExperienceCard.jsx` (`frontend/src/components/home/ExperienceCard.jsx`)
The card component representing each slow travel sanctuary.
- **Visuals:** High-resolution cover photo with smooth hover zoom effect (`group-hover:scale-105`).
- **Metadata Badges:**
  - Category pill (e.g., `Eco-Lodge`, `Heritage Walk`, `Desert Camp`).
  - Location badge with map pin icon.
  - Duration (e.g., `3 Days`, `Half Day`).
- **Pricing:** Expressed clearly in **EGP** (Egyptian Pounds) with localized formatting.
- **Logbook Action:** Quick "+" or "Bookmark" button triggering `handleAddToTrip(experience)`.

---

### 3.5 `MoodSelector.jsx` (`frontend/src/components/MoodSelector.jsx`)
A curated mood selection bar allowing travelers to discover places based on feelings rather than rigid categories.
- **11 Curated Mood Chips:**
  1. `Sunset` (غروب)
  2. `Beach` (شواطئ هادئة)
  3. `Photography` (فوتوغرافيا وتوثيق)
  4. `Adventure` (مغامرة في الطبيعة)
  5. `Nature` (طبيعة بكر)
  6. `Relaxation` (استرخاء وسكينة)
  7. `History` (تاريخ وحضارة)
  8. `Golden Hour` (الساعة الذهبية)
  9. `Quiet Corners` (زوايا خفية)
  10. `Slow Travel` (سفر بطيء)
  11. `Food` (تجارب طعام أصيلة)
- **Responsive Architecture:** Built with `flex flex-wrap gap-2 sm:gap-2.5 items-center` ensuring all 11 chips fit cleanly on all screen sizes without getting cut off or clipped.
- **Active State:** Highlights active selection in dark obsidian (`#1D1C15`) with warm golden accents (`#FFDEA6`), while inactive chips feature soft desert sand backgrounds (`#F6F0E2`).

---

### 3.6 `TravelerStoryCard.jsx` (`frontend/src/components/home/TravelerStoryCard.jsx`)
Showcases community-contributed moments from the Echo Egypt community.
- **Traveler Profile:** Displays contributor avatar, name, and publication date.
- **Quote Reflection:** Pulls poetic traveler reflections on silence, stars, and local hospitality.
- **Memory Image:** Authentic photography taken during expeditions.

---

### 3.7 `HomeCtaBanner.jsx` (`frontend/src/components/home/HomeCtaBanner.jsx`)
Bottom call-to-action banner.
- Inspires travelers to start their bespoke itinerary using the **AI Curator** or join as storytellers.
- Links directly to `/ai-curator` and `/experiences`.

---

## 4. State Management & Hooks (`useHomeData.js`)

Located at `frontend/src/hooks/useHomeData.js`, this hook encapsulates all business logic for the Home page:

```javascript
// Key State & Returns in useHomeData
const {
  activeCategory,        // Currently active mood or category ('All', 'Sunset', etc.)
  setActiveCategory,     // Setter for active category
  searchQuery,           // User's current search input text
  setSearchQuery,        // Setter for search query
  experiences,           // Raw list of experiences from backend
  memories,              // Raw list of memories from backend
  showAllExps,           // Boolean toggle to expand all experiences
  setShowAllExps,        // Setter for expanding experiences
  showAllMems,           // Boolean toggle to expand all memories
  setShowAllMems,        // Setter for expanding memories
  toast,                 // Toast state object: { show: boolean, msg: string, type: string }
  triggerToast,          // Function to trigger a toast with auto-hide timeout
  handleAddToTrip,       // Adds an experience to user trip logbook via tripManager
  handleShare,           // Copies current URL to clipboard
  isAll,                 // Boolean indicating if activeCategory is 'All'
  filteredExperiences,   // Memoized list filtered by searchQuery and activeCategory
  storyMemory,           // Primary featured memory for HomeStoryEngine
  storyExp,              // Matched experience for the featured story
  scrollTo,              // Smooth scroll helper (e.g., scrollTo('curated-experiences'))
  categories             // Array of supported categories
} = useHomeData();
```

### Filtering Logic
Filtering runs through a memoized hook (`useMemo`):
```javascript
const filteredExperiences = useMemo(() => {
  const q = searchQuery.toLowerCase().trim();
  const cat = isAll ? '' : activeCategory.toLowerCase();
  return experiences.filter((exp) => {
    const text = `${exp.name || exp.title || ''} ${exp.description || ''} ${exp.location || ''} ${exp.category || ''} ${(exp.moods || exp.moodTags || []).join(' ')}`.toLowerCase();
    return (!q || text.includes(q)) && (!cat || text.includes(cat));
  });
}, [experiences, searchQuery, activeCategory, isAll]);
```

---

## 5. Backend Data Flow & APIs

The Home page interacts with the following backend REST endpoints:

| Endpoint | Method | Purpose | Response Data |
|---|---|---|---|
| `/api/experiences?limit=50` | `GET` | Fetches active sanctuaries and slow travel experiences | Array of Experience documents with title, pricing, location, photos |
| `/api/memories?limit=50` | `GET` | Fetches community memories and photo reflections | Array of Memory documents with story text, media, author info |
| `/api/settings/public` | `GET` | Site-wide metadata, banner announcements, currencies | System configuration object |
| `/api/trips` | `POST` | (Authenticated) Adds experience to active trip logbook | Updated Trip document |

---

## 6. User Journeys on the Home Page

1. **Discovery by Mood:**
   - Traveler lands on Home -> Sees Hero section -> Scrolls to `MoodSelector` -> Clicks "Sunset" -> Experiences grid instantly filters to sunset felucca trips, Dahab viewpoints, and Fayoum desert camps.
2. **Omnipresent Search:**
   - Traveler types "Siwa" in Hero search bar -> Page scrolls smoothly to curated grid -> Shows all Siwa eco-lodges and salt lake sanctuaries.
3. **Trip Planning:**
   - Traveler spots a sanctuary card -> Clicks the bookmark button -> If logged in, receives instant confirmation toast "Sanctuary added to your expedition logbook!"; if not logged in, guided seamlessly to login.
4. **Story Reading:**
   - Traveler interacts with `HomeStoryEngine` -> Reads emotional story of a night in Saint Catherine -> Clicks "Explore Sanctuary" to view full booking and location details.
