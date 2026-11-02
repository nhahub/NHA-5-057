import api from './api';

export const mockExperiences = [
  {
    id: 'EXP-038',
    title: 'Dahab Sunset Escape',
    category: 'Relaxation',
    city: 'Dahab',
    price: '2,750 EGP',
    status: 'Active',
    updated: '02 Nov 2026',
    image: '/images/admin/dahab.png',
    description:
      'Watch the Red Sea turn gold from a quiet Dahab cove, then share tea with a local host.',
  },
  {
    id: 'EXP-037',
    title: 'Alexandria Sunset Escape',
    category: 'Photography',
    city: 'Alexandria',
    price: '1,200 EGP',
    status: 'Active',
    updated: '02 Nov 2026',
    image: '/images/admin/alexandria.png',
    description:
      'A golden-hour walk along the Corniche with time for portraits at the citadel.',
  },
  {
    id: 'EXP-036',
    title: 'Siwa Stargazing Sanctuary',
    category: 'Adventure',
    city: 'Siwa',
    price: '1,800 EGP',
    status: 'Active',
    updated: '02 Nov 2026',
    image: '/images/admin/siwa.png',
    description:
      'Overnight in the oasis and read the desert sky with a Siwan guide.',
  },
  {
    id: 'EXP-035',
    title: 'Aswan Nile Felucca Dawn',
    category: 'Culture',
    city: 'Aswan',
    price: '900 EGP',
    status: 'Active',
    updated: '02 Nov 2026',
    image: '/images/admin/aswan.png',
    description:
      'Sail at first light, then visit a Nubian home for breakfast on the river.',
  },
  {
    id: 'EXP-034',
    title: 'Giza Plateau Walk',
    category: 'History',
    city: 'Giza',
    price: '850 EGP',
    status: 'Active',
    updated: '02 Nov 2026',
    image: '/images/admin/giza.png',
    description:
      'A focused morning walk around the plateau with a licensed Egyptologist.',
  },
  {
    id: 'EXP-042',
    title: 'Old Cairo Craft Trail',
    category: 'Culture',
    city: 'Cairo',
    price: '650 EGP',
    status: 'Pending',
    updated: '01 Nov 2026',
    image: '/images/admin/cairo.png',
    description:
      'Meet the craftspeople of Al-Darb Al-Ahmar on a guided walk through historic Cairo.',
  },
];

export const mockBookings = [
  {
    reference: 'EE-1048',
    tourist: 'Mariam Dahab',
    experience: 'Dahab Sunset Escape',
    date: '08 Nov 2026',
    schedule: '08–09 Nov · 2 days',
    guests: '2',
    total: '5,500 EGP',
    status: 'Confirmed',
  },
  {
    reference: 'EE-1047',
    tourist: 'Karim Mansour',
    experience: 'Alexandria Sunset Escape',
    date: '09 Nov 2026',
    schedule: '09:00 EET · 1 day',
    guests: '2',
    total: '2,400 EGP',
    status: 'Confirmed',
  },
  {
    reference: 'EE-1046',
    tourist: 'Yara El-Husseini',
    experience: 'Aswan Nile Felucca Dawn',
    date: '10 Nov 2026',
    schedule: '09:00 EET · 1 day',
    guests: '3',
    total: '2,700 EGP',
    status: 'Pending',
  },
  {
    reference: 'EE-1045',
    tourist: 'Elena Rostova',
    experience: 'Siwa Stargazing Sanctuary',
    date: '12 Nov 2026',
    schedule: '09:00 EET · 1 day',
    guests: '1',
    total: '1,800 EGP',
    status: 'Confirmed',
  },
  {
    reference: 'EE-1044',
    tourist: 'Omar Adel',
    experience: 'Giza Plateau Walk',
    date: '13 Nov 2026',
    schedule: '09:00 EET · 1 day',
    guests: '2',
    total: '1,700 EGP',
    status: 'Cancelled',
  },
  {
    reference: 'EE-1043',
    tourist: 'Salma Nabil',
    experience: 'Dahab Sunset Escape',
    date: '14 Nov 2026',
    schedule: '09:00 EET · 1 day',
    guests: '1',
    total: '2,750 EGP',
    status: 'Confirmed',
  },
];

export const mockCategories = [
  { name: 'History', slug: 'history', experiences: 8 },
  { name: 'Culture', slug: 'culture', experiences: 10 },
  { name: 'Adventure', slug: 'adventure', experiences: 7 },
  { name: 'Relaxation', slug: 'relaxation', experiences: 5 },
  { name: 'Photography', slug: 'photography', experiences: 4 },
  { name: 'Food', slug: 'food', experiences: 3 },
  { name: 'Nature', slug: 'nature', experiences: 3 },
  { name: 'Beach', slug: 'beach', experiences: 2 },
];

export const mockReports = [
  {
    subject: 'RP-031 · Harassment in comments',
    detail: 'User: Omar Adel · Memory MM-1834',
    reportedBy: 'Mariam Dahab',
    severity: 'High',
    status: 'Pending',
    submitted: '02 Nov 2026',
    actions: ['Review', 'Suspend', 'Dismiss'],
  },
  {
    subject: 'RP-030 · Inaccurate meeting point',
    detail: 'Experience: Giza Plateau Walk',
    reportedBy: 'Elena Rostova',
    severity: 'Medium',
    status: 'In review',
    submitted: '01 Nov 2026',
    actions: ['Review', 'Resolve', 'Dismiss'],
  },
  {
    subject: 'RP-029 · Promotional spam',
    detail: 'Comment on MM-1821',
    reportedBy: 'Yara El-Husseini',
    severity: 'Low',
    status: 'Pending',
    submitted: '01 Nov 2026',
    actions: ['Review', 'Remove', 'Dismiss'],
  },
];

export const mockMemories = [
  {
    id: 'MM-1834',
    author: 'Omar Adel',
    title: 'Golden hour above Dahab',
    experience: 'Dahab Sunset Escape',
    submitted: '02 Nov 2026',
    status: 'Pending',
    image: '/images/admin/dahab.png',
  },
  {
    id: 'MM-1833',
    author: 'Elena Rostova',
    title: 'A night under Siwa stars',
    experience: 'Siwa Stargazing Sanctuary',
    submitted: '02 Nov 2026',
    status: 'Pending',
    image: '/images/admin/siwa.png',
  },
  {
    id: 'MM-1832',
    author: 'Yara El-Husseini',
    title: 'First light on the Nile',
    experience: 'Aswan Nile Felucca Dawn',
    submitted: '01 Nov 2026',
    status: 'Approved',
    image: '/images/admin/aswan.png',
  },
  {
    id: 'MM-1831',
    author: 'Karim Mansour',
    title: 'Alexandria after sunset',
    experience: 'Alexandria Sunset Escape',
    submitted: '01 Nov 2026',
    status: 'Pending',
    image: '/images/admin/alexandria.png',
  },
];

export const mockUsers = [
  {
    name: 'Mariam Dahab',
    email: 'mariam.dahab@example.com',
    joined: '12 May 2026',
    bookings: 8,
    status: 'Active',
    enabled: true,
  },
  {
    name: 'Karim Mansour',
    email: 'karim.mansour@example.com',
    joined: '04 Jun 2026',
    bookings: 5,
    status: 'Active',
    enabled: true,
  },
  {
    name: 'Yara El-Husseini',
    email: 'yara.husseini@example.com',
    joined: '18 Jul 2026',
    bookings: 3,
    status: 'Active',
    enabled: true,
  },
  {
    name: 'Elena Rostova',
    email: 'elena.rostova@example.com',
    joined: '21 Aug 2026',
    bookings: 4,
    status: 'Active',
    enabled: true,
  },
  {
    name: 'Omar Adel',
    email: 'omar.adel@example.com',
    joined: '03 Sep 2026',
    bookings: 2,
    status: 'Suspended',
    enabled: false,
  },
  {
    name: 'Salma Nabil',
    email: 'salma.nabil@example.com',
    joined: '15 Sep 2026',
    bookings: 2,
    status: 'Active',
    enabled: true,
  },
];

export const mockStats = {
  totalUsers: '1,248',
  activeExperiences: '38',
  totalBookings: '864',
  pendingMemories: '24',
};

const EXPERIENCE_KEY = 'echo-admin-experiences';
export function getMockExperiences() {
  try {
    const stored = localStorage.getItem(EXPERIENCE_KEY);
    return stored ? JSON.parse(stored) : mockExperiences;
  } catch {
    return mockExperiences;
  }
}
export function saveMockExperiences(items) {
  localStorage.setItem(EXPERIENCE_KEY, JSON.stringify(items));
  return items;
}
export function createMockExperience(data) {
  const record = {
    ...data,
    id: `EXP-${Date.now()}`,
    updated: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    status: data.status || 'Pending',
  };
  saveMockExperiences([record, ...getMockExperiences()]);
  return record;
}
export function updateMockExperience(id, data) {
  const items = getMockExperiences().map((item) => item.id === id ? { ...item, ...data, id } : item);
  saveMockExperiences(items);
  return items.find((item) => item.id === id) || null;
}
export function deleteMockExperience(id) {
  saveMockExperiences(getMockExperiences().filter((item) => item.id !== id));
}
const adminService = {
  getStats: async () => mockStats,
  getExperiences: async () => getMockExperiences(),
  getExperienceById: async (id) =>
    getMockExperiences().find((item) => item.id === id) || null,
  createExperience: async (data) => createMockExperience(data),
  updateExperience: async (id, data) => updateMockExperience(id, data),
  deleteExperience: async (id) => { deleteMockExperience(id); return { id }; },
  getMemories: async () => mockMemories,
  getUsers: async () => mockUsers,
  getTrips: async () => mockBookings,
  getCategories: async () => mockCategories,
  getReports: async () => mockReports,
  getAdminStats: () => api.get('/admin/stats'),
};

export default adminService;
