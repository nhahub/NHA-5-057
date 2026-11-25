# AI Curator System Documentation — Echo Egypt (متحف الذاكرة وأمين السفر الهادئ)

Comprehensive technical documentation for the **AI Curator (Echo AI)** module of Echo Egypt, covering frontend UI components, responsive layout, CSS wave animations, multimodal visual exploration, custom hooks, backend Gemini API integration, strict bilingual language detection, and Day Itinerary card rendering.

---

## 1. System Overview & Persona

The **AI Curator** in Echo Egypt is designed not merely as a generic chatbot, but as an evocative, knowledgeable digital archivist and slow travel guide:
- **Title / Persona:** *Memory Museum Curator & Slow Travel Guide (أمين متحف الذاكرة والسفر الهادئ).*
- **Philosophy:** Encourages contemplation, unhurried exploration, connection with local communities, respect for ancient heritage, and serene natural sanctuaries.
- **Multimodal Capabilities:** Accepts text prompts, destination preferences, and photographic uploads (analyzing monuments, textures, and landscapes to suggest matching sanctuaries in Egypt).
- **Strict Bilingual Behavior:** Dynamically detects user input language:
  - When the traveler writes in **English**, the response, tone, and itinerary are **100% English**.
  - When the traveler writes in **Arabic**, the response, tone, and itinerary are **100% Arabic** with classical literary elegance.

---

## 2. Directory Tree & Architecture

```
frontend/src/
├── pages/
│   └── AiCurator.jsx                   # Main chat container with custom scrollbar & animations
├── components/
│   ├── ai/
│   │   ├── AiWelcomeScreen.jsx         # Hero canvas, animated Nile SVG, mode picker & starters
│   │   ├── AiChatBubble.jsx            # Message bubbles, bot avatar, sanctuary recommendation cards
│   │   ├── AiInputDock.jsx             # Floating pill input dock, image attachment preview
│   │   └── AiMessageFormatter.jsx      # Day itinerary card parser, asterisk cleaner, typography
├── hooks/
│   └── useAiChat.js                    # Chat state management, multimodal dispatch & auto-scroll
└── services/
    └── api.js                          # Axios client calling backend ai endpoints

backend/src/
├── routes/
│   └── ai.routes.js                    # Express router (/curate, /story, /visual, /recommend)
└── controllers/
    └── ai.controller.js                # Google Gemini API integration, catalog injection, prompt logic
```

---

## 3. Frontend Components & User Interface

### 3.1 `AiCurator.jsx` (`frontend/src/pages/AiCurator.jsx`)
The main full-viewport view (`h-screen overflow-hidden bg-[#FFF9EE]`).
- **Custom CSS Wave Animations:**
  ```css
  @keyframes nileFlow {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }
  .animate-nile { animation: nileFlow 5.5s linear infinite; }
  .animate-nile-delayed { animation: nileFlow 4.2s linear infinite reverse; }

  @keyframes artFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  .animate-art-float { animation: artFloat 4s ease-in-out infinite; }
  ```
- **Far-Right Sleek Custom Scrollbar:**
  Styled using `.custom-chat-scrollbar` pinned to the outer chat edge with warm sand tones (`#D4C7B4`), hover highlighting (`#006375`), and zero horizontal overflow.
- **Navigation Header:** Includes quick mode indicators, breadcrumb back navigation, and new chat reset trigger.

---

### 3.2 `AiWelcomeScreen.jsx` (`frontend/src/components/ai/AiWelcomeScreen.jsx`)
Displayed when the conversation history is empty (`messages.length === 0`).
- **Celestial Floating Artwork Canvas:**
  - Animated Nile SVG river flowing continuously across the landscape.
  - Golden desert dunes and sacred pyramids silhouette.
  - Smooth floating animation via `.animate-art-float`.
- **Mode Selector Strip:**
  Provides quick switching between the 3 primary AI modes:
  1. `Expedition Curator` (`curate`) — Detailed day-by-day slow travel itineraries.
  2. `Story Crafter` (`story`) — Transforms raw impressions into poetic travel reflections.
  3. `Visual Explorer` (`visual`) — Photo-based landmark identification and sanctuary matching.
- **2x2 Suggestion Starters:**
  Clickable prompt cards (e.g., *"Plan a serene winter week between Luxor and Aswan with traditional felucca sailing"* or *"رحلة تأملية لمدة 4 أيام بين واحات الوادي الجديد"*).

---

### 3.3 `AiChatBubble.jsx` (`frontend/src/components/ai/AiChatBubble.jsx`)
Renders individual message items from user and curator.
- **User Messages:**
  - Displayed in deep petrol teal (`bg-[#006375] text-white`) aligned to the right.
  - Displays thumbnail previews of attached photos if an image was uploaded.
- **Curator Messages:**
  - Displayed in soft sand white (`bg-white/95 text-[#1D1C15]`) with emerald/teal avatar icon.
  - Formatted through `AiMessageFormatter` for structured typography.
- **Matching Living Sanctuaries Cards:**
  When Gemini identifies relevant live database sanctuaries, `AiChatBubble` renders sleek interactive recommendation pills:
  - Displays experience title.
  - Displays localized live price in Egyptian Pounds (`e.g., 2,450 EGP ↗`).
  - Clickable link redirecting straight to `/experiences/:id`.

---

### 3.4 `AiInputDock.jsx` (`frontend/src/components/ai/AiInputDock.jsx`)
The floating interactive interaction dock at the bottom of the screen.
- **Pill Container:** Modern rounded dock with backdrop blur (`backdrop-blur-xl bg-white/85 shadow-2xl border border-[#E7E2D7]`).
- **Photo Uploader:** Attachment button triggering hidden `<input type="file" accept="image/*" />`.
- **Selected Thumbnail Preview:** Shows a floating preview chip above the dock with a quick delete `(X)` button before sending.
- **Multimodal Textarea / Input:** Supports typing, Enter to send, and Shift+Enter for line breaks.

---

### 3.5 `AiMessageFormatter.jsx` (`frontend/src/components/ai/AiMessageFormatter.jsx`)
High-fidelity formatting engine tailored for travel itineraries.
- **Asterisk Cleaner:** Removes raw double asterisks (`**`) from headings and text bodies so travelers never see unparsed markdown symbols.
- **Day Header Preprocessor:**
  Identifies patterns such as `Day 1:`, `Day 2:`, `اليوم الأول:`, `اليوم الثاني:` and ensures they start on new paragraphs with dedicated spacing.
- **Daily Period Splitter:**
  Automatically splits `Morning:`, `Afternoon:`, `Evening:`, `صباحاً:`, `ظهراً:`, `مساءً:` into distinct lines rather than crammed run-on sentences.
- **Day Itinerary Cards:**
  Renders day sections into highlighted, rounded sand cards with golden calendar icons (`Calendar` / `Sparkles`), providing clear visual hierarchy for multi-day plans.

---

## 4. State Management Hook (`useAiChat.js`)

Located at `frontend/src/hooks/useAiChat.js`:
- **State Store:**
  - `messages`: Array of chat objects (`{ id, sender, text, image, mode, matchedExperiences }`).
  - `input`: Current input string.
  - `imageFile`: Attached raw `File` object.
  - `imagePreview`: Object URL for immediate thumbnail rendering.
  - `loading`: Boolean state indicating pending Gemini API request.
  - `activeMode`: Currently active AI mode (`curate`, `story`, `visual`).
- **Multimodal Dispatch:**
  - Automatically routes to `aiApi.exploreVisual(formData)` when an image is present.
  - Routes to `aiApi.craftStory({ notes })` for story generation.
  - Routes to `aiApi.curateTrip({ prompt })` for comprehensive expedition curation.
- **Auto-Scroll Behavior:**
  Smoothly scrolls `messagesEndRef` into view upon message arrival and loading state changes.

---

## 5. Backend Architecture & Controller (`ai.controller.js`)

### 5.1 Fast Gemini Model Fallback Priority
The backend utilizes direct HTTPS communication with Google Gemini's REST API, prioritizing low latency and reliability:
```javascript
const candidateModels = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"];
```
- First attempts `gemini-3.5-flash-lite` for instantaneous sub-second responses.
- Automatically falls back to `gemini-flash-lite-latest` and `gemini-3.5-flash` if quota or rate limits occur.

### 5.2 Strict Bilingual Language Detection
To avoid mixed language responses (e.g., Arabic responses to English prompts), `ai.controller.js` checks the prompt using Arabic regex range `[\u0600-\u06FF]`:
- **If English:** Supplies **100% English system instructions**, English formatting guidelines, and returns pure English text.
- **If Arabic:** Supplies **100% Arabic system instructions**, classical slow travel terminology, and returns pure Arabic text.

### 5.3 Database Catalog Context Injection
Before calling Gemini, the controller queries active sanctuaries from MongoDB:
```javascript
const experiences = await Experience.find({ isActive: true })
  .select("name title location category price duration description")
  .limit(8)
  .lean();
```
The sanitized catalog context is injected into the prompt, allowing Gemini to reference authentic sanctuaries in its recommendations and return matching database IDs for interactive cards.

---

## 6. Supported AI Modes & Endpoints

| Endpoint | Method | Mode | Purpose |
|---|---|---|---|
| `/api/ai/curate` | `POST` | `curate` | Curates bespoke multi-day itineraries with day cards and timing |
| `/api/ai/story` | `POST` | `story` | Crafts poetic slow-travel memories from traveler notes |
| `/api/ai/visual` | `POST` | `visual` | Multimodal analysis of landmark/nature photos + matching sanctuaries |
| `/api/ai/recommend` | `POST` | General | Context-aware sanctuary recommendations based on mood or location |

---

## 7. Quality & Verification Standards

1. **No Markdown Artifacts:** Headings and day titles are parsed into clean UI cards; no raw `**` or unformatted hashtags appear in chat bubbles.
2. **Pricing Integrity:** Live prices are always formatted in **EGP** with comma separators (e.g., `2,450 EGP`).
3. **Responsive Visuals:** SVG Nile waves and pyramids scale gracefully across mobile, tablet, and desktop viewports.
4. **Error Handling:** Graceful error messages returned if the Gemini API key is missing or external rate limits are reached.
