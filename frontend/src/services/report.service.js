import api, { reportsApi, uploadApi } from './api';

const UI_CATEGORY_TO_API = {
  'Incorrect Information': { category: 'other', reason: 'misinformation' },
  'Safety & Security Concern': { category: 'safety', reason: 'other' },
  'Route / Location Inaccuracy': { category: 'road', reason: 'misinformation' },
  'Pricing / Overcharge Discrepancy': { category: 'other', reason: 'other' },
  'Environmental / Conservation Issue': { category: 'other', reason: 'other' },
  'General Feedback & Suggestion': { category: 'other', reason: 'other' },
};

const STATUS_LABELS = {
  pending: 'Received',
  under_review: 'Under Review',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  dismissed: 'Dismissed',
};

export function formatReportDescription({ title, category, relatedTripTitle, description }) {
  const formatted = [
    `Title: ${title.trim()}`,
    `Traveler category: ${category}`,
    relatedTripTitle && relatedTripTitle !== 'General Experience'
      ? `Related trip: ${relatedTripTitle}`
      : null,
    'Description:',
    description.trim(),
  ].filter(Boolean).join('\n');
  if (formatted.length > 1000) {
    throw new Error('Shorten the title or description so the full report is under 1000 characters.');
  }
  return formatted;
}

function parseReportDescription(value = '') {
  const match = value.match(/^Title: ([^\n]*)\nTraveler category: ([^\n]*)\n(?:Related trip: ([^\n]*)\n)?Description:\n([\s\S]*)$/);
  if (!match) return { title: 'Traveler Report', category: '', relatedTripTitle: '', description: value };
  return {
    title: match[1],
    category: match[2],
    relatedTripTitle: match[3] || '',
    description: match[4],
  };
}

export function toUserReport(report) {
  const parsed = parseReportDescription(report.description);
  return {
    ...parsed,
    id: report._id,
    reportCode: report.reportCode,
    category: parsed.category || report.category || 'General Feedback & Suggestion',
    status: STATUS_LABELS[report.status] || report.displayStatus || report.status,
    statusValue: report.status,
    relatedPlace: report.place?.name || '',
    attachmentUrl: report.photo?.url || '',
    submittedAt: report.createdAt,
    updatedAt: report.updatedAt,
    publicReply: report.publicReply || '',
    timeline: report.timeline || [],
  };
}

export const reportService = {
  create: (data) => reportsApi.create(data),
  listMine: (params = {}) => api.get('/reports/my-reports', { params }),
  uploadPhoto: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', 'echo-egypt/reports');
    const response = await uploadApi.uploadSingle(formData);
    const uploaded = response?.data || {};
    const url = uploaded.secureUrl || uploaded.url;
    if (!url || !uploaded.publicId) {
      throw new Error('Image upload did not return a Cloudinary URL and public ID.');
    }
    return { url, publicId: uploaded.publicId };
  },
  categoryToApi: (category) => UI_CATEGORY_TO_API[category] || UI_CATEGORY_TO_API['General Feedback & Suggestion'],
};
