import { BookOpen, Camera, Compass, Eye, Feather, Landmark, MapPin, Sunrise, Waves } from 'lucide-react';

export const AI_MODES = [
  {
    id: 'curate',
    label: 'Expedition Curator',
    icon: Compass,
    placeholder: 'Ask to plan a slow travel journey (e.g. 4 days in Siwa Oasis with budget & lodges)...',
    cards: [
      { title: 'Siwa Oasis Retreat', desc: 'Plan a 4-day slow travel retreat with salt springs & ecolodges', prompt: 'Plan a 4-day slow travel retreat in Siwa Oasis with budget and lodges', icon: Sunrise },
      { title: 'Nile Felucca & Temples', desc: 'A serene winter week between Luxor & Aswan along the Nile', prompt: 'Plan a serene winter week between Luxor and Aswan with traditional felucca sailing', icon: Landmark },
      { title: 'Sinai Coastal Stillness', desc: 'Hidden quiet beaches and diving sanctuaries in South Sinai', prompt: 'Recommend hidden quiet beaches and diving sanctuaries in South Sinai for stillness', icon: Waves },
      { title: 'Historic Cairo Trail', desc: 'Heritage architectural & culinary walk through ancient alleys', prompt: 'Curate a heritage architectural and culinary walk through Historic Cairo', icon: MapPin },
    ],
  },
  {
    id: 'story',
    label: 'Story Crafter',
    icon: Feather,
    placeholder: 'Paste your raw travel notes, thoughts, or feelings to craft into a poetic chronicle...',
    cards: [
      { title: 'Elephantine Sunset', desc: 'Turn notes on watching sunset over Elephantine Island into a story', prompt: 'Turn my notes about watching sunset over Elephantine Island into a story', icon: BookOpen },
      { title: 'Fayoum Desert Dawn', desc: 'Craft an evocative chronicle of waking up to desert stillness', prompt: 'Craft a poetic chronicle of waking up to desert stillness in Fayoum', icon: Sunrise },
      { title: 'Khan el-Khalili Alleys', desc: 'Write a poetic reflection on sipping mint tea in old quarters', prompt: 'Write a reflective essay about drinking mint tea in Khan el-Khalili alleys', icon: Landmark },
      { title: 'Blue Hole Stillness', desc: 'Transform a Dahab dive and coastal contemplation into an essay', prompt: 'Transform my dive at the Blue Hole in Dahab into an evocative slow-travel essay', icon: Waves },
    ],
  },
  {
    id: 'visual',
    label: 'Visual Explorer',
    icon: Eye,
    placeholder: 'Upload or ask about an Egyptian landmark, temple relief, craft, or photograph...',
    cards: [
      { title: 'Karnak Temple Relief', desc: 'Identify ancient hieroglyphic reliefs and reveal their living legacy', prompt: 'Identify this temple relief from Karnak and tell its cultural story', icon: Landmark },
      { title: 'Tunis Village Pottery', desc: 'Explore traditional artisan pottery making in Fayoum oasis', prompt: 'Explore traditional artisan pottery making in Tunis Village, Fayoum', icon: Camera },
      { title: 'Nubian Architecture', desc: 'Analyze traditional mud-brick domes, vibrant colors and motifs', prompt: 'Analyze traditional Nubian mud-brick architecture and motifs in Aswan', icon: MapPin },
      { title: 'Nile Felucca Craft', desc: 'Discover the centuries-old art of wooden boatbuilding on the Nile', prompt: 'Tell the story of traditional wooden felucca boatbuilding on the Nile', icon: Waves },
    ],
  },
];
