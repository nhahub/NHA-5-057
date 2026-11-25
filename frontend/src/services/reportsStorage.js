/**
 * reportsStorage.js
 * Centralized service for traveler reports and feedback management using localStorage.
 * Keeps reports persistent, independent from trip progress and expenses,
 * and handles seed persistence, editing, and photo storage quota safely.
 */

const REPORTS_COLLECTION_KEY = 'echo_reports_collection';
const REPORTS_INIT_KEY = 'echo_reports_initialized';

export const REPORT_CATEGORIES = [
  'Incorrect Information',
  'Safety & Security Concern',
  'Route / Location Inaccuracy',
  'Pricing / Overcharge Discrepancy',
  'Environmental / Conservation Issue',
  'General Feedback & Suggestion'
];

export const REPORT_STATUSES = [
  'Submitted',
  'Under Review',
  'Resolved',
  'Rejected'
];

// Default reports list starts empty without fake seed data
const INITIAL_REPORTS = [];

/**
 * Detect browser local storage quota exceeded errors
 */
function isQuotaExceededError(err) {
  return (
    err instanceof DOMException &&
    (err.code === 22 ||
      err.code === 1014 ||
      err.name === 'QuotaExceededError' ||
      err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}

export const reportsStorage = {
  /**
   * Safely retrieve all reports from localStorage.
   * Ensures seed reports are initialized ONLY ONCE.
   * Deleted seed reports will NEVER reappear upon refresh.
   * @returns {Array} List of all reports
   */
  getAllReports() {
    try {
      if (typeof window === 'undefined') return INITIAL_REPORTS;

      const isInitialized = localStorage.getItem(REPORTS_INIT_KEY) === 'true';

      // First run initialization: set seeds and mark initialized
      if (!isInitialized) {
        const existingRaw = localStorage.getItem(REPORTS_COLLECTION_KEY);
        if (existingRaw) {
          try {
            const parsedExisting = JSON.parse(existingRaw);
            if (Array.isArray(parsedExisting)) {
              localStorage.setItem(REPORTS_INIT_KEY, 'true');
              return parsedExisting;
            }
          } catch (_) {
            // fall through to seed init
          }
        }

        // Initialize with default seeds
        try {
          localStorage.setItem(REPORTS_COLLECTION_KEY, JSON.stringify(INITIAL_REPORTS));
          localStorage.setItem(REPORTS_INIT_KEY, 'true');
        } catch (err) {
          console.warn('[reportsStorage] Could not write initial seed reports:', err);
        }
        return INITIAL_REPORTS;
      }

      // Subsequent runs: read directly. If empty array, keep it empty (do NOT re-seed!)
      const raw = localStorage.getItem(REPORTS_COLLECTION_KEY);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      // Safe normalization against missing attributes and filtering out legacy dummy seeds
      const sanitized = parsed
        .filter((r) => r && typeof r === 'object' && r.id !== 'rep-seed-1' && r.id !== 'rep-seed-2')
        .map((r, idx) => ({
          id: r.id || `rep-${Date.now()}-${idx + 1}`,
          title: r.title || 'Traveler Report',
          category: REPORT_CATEGORIES.includes(r.category) ? r.category : 'General Feedback & Suggestion',
          description: r.description || '',
          relatedTripId: r.relatedTripId || null,
          relatedTripTitle: r.relatedTripTitle || 'General Itinerary',
          relatedPlace: r.relatedPlace || '',
          status: REPORT_STATUSES.includes(r.status) ? r.status : 'Submitted',
          statusNote: r.statusNote || 'Report recorded into local traveler registry.',
          attachmentUrl: r.attachmentUrl || null,
          submittedAt: r.submittedAt || new Date().toISOString(),
          updatedAt: r.updatedAt || r.submittedAt || new Date().toISOString(),
          reporter: r.reporter || 'Traveler Dossier',
          isLocalSubmission: true
        }));

      return sanitized;
    } catch (err) {
      console.warn('[reportsStorage] Failed to read reports from localStorage:', err);
      return [];
    }
  },

  /**
   * Save the entire array of reports safely with quota detection
   * @param {Array} reports 
   * @returns {{ success: boolean, error?: string, message?: string }}
   */
  saveAllReports(reports) {
    try {
      if (typeof window === 'undefined') return { success: true };
      const serialized = JSON.stringify(reports);
      localStorage.setItem(REPORTS_COLLECTION_KEY, serialized);
      return { success: true };
    } catch (err) {
      console.error('[reportsStorage] Failed to write reports to localStorage:', err);
      if (isQuotaExceededError(err)) {
        return {
          success: false,
          error: 'QUOTA_EXCEEDED',
          message: 'Local storage quota exceeded. The image or reports collection is too large for your browser storage. Please remove or compress the photo, or clear older reports.'
        };
      }
      return {
        success: false,
        error: 'STORAGE_ERROR',
        message: 'An unexpected storage error occurred while saving the report.'
      };
    }
  },

  /**
   * Get a single report by ID
   * @param {string} id 
   * @returns {Object|null}
   */
  getReportById(id) {
    const reports = this.getAllReports();
    return reports.find((r) => r.id === id) || null;
  },

  /**
   * Submit a new report
   * @param {Object} reportData 
   * @returns {{ success: boolean, report?: Object, error?: string, message?: string }}
   */
  createReport(reportData = {}) {
    const reports = this.getAllReports();
    const newReport = {
      id: `rep-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: reportData.title || 'Untitled Report',
      category: reportData.category || 'General Feedback & Suggestion',
      description: reportData.description || '',
      relatedTripId: reportData.relatedTripId || null,
      relatedTripTitle: reportData.relatedTripTitle || 'General Experience',
      relatedPlace: reportData.relatedPlace || '',
      status: 'Submitted',
      statusNote: 'Logged to local traveler dossier. In local demonstration mode, status is simulated in-browser.',
      attachmentUrl: reportData.attachmentUrl || null,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reporter: reportData.reporter || 'Active Voyager',
      isLocalSubmission: true
    };

    const nextReports = [newReport, ...reports];
    const saveResult = this.saveAllReports(nextReports);
    if (!saveResult.success) {
      return saveResult;
    }
    return { success: true, report: newReport };
  },

  /**
   * Update an existing report while strictly preserving id and submittedAt
   * @param {string} id 
   * @param {Object} updates 
   * @returns {{ success: boolean, report?: Object, error?: string, message?: string }}
   */
  updateReport(id, updates = {}) {
    const reports = this.getAllReports();
    const idx = reports.findIndex((r) => r.id === id);
    if (idx < 0) {
      return { success: false, error: 'NOT_FOUND', message: 'Report not found.' };
    }

    const existing = reports[idx];
    const updated = {
      ...existing,
      // Editable fields
      title: updates.title !== undefined ? updates.title : existing.title,
      category: updates.category !== undefined ? updates.category : existing.category,
      description: updates.description !== undefined ? updates.description : existing.description,
      relatedTripId: updates.relatedTripId !== undefined ? updates.relatedTripId : existing.relatedTripId,
      relatedTripTitle: updates.relatedTripTitle !== undefined ? updates.relatedTripTitle : existing.relatedTripTitle,
      relatedPlace: updates.relatedPlace !== undefined ? updates.relatedPlace : existing.relatedPlace,
      attachmentUrl: updates.attachmentUrl !== undefined ? updates.attachmentUrl : existing.attachmentUrl,
      // Status management
      status: updates.status !== undefined ? updates.status : existing.status,
      statusNote: updates.statusNote !== undefined ? updates.statusNote : existing.statusNote,
      // Immutable invariants
      id: existing.id,
      submittedAt: existing.submittedAt,
      reporter: existing.reporter,
      // Fresh modified timestamp
      updatedAt: new Date().toISOString()
    };

    const nextReports = [...reports];
    nextReports[idx] = updated;
    const saveResult = this.saveAllReports(nextReports);
    if (!saveResult.success) {
      return saveResult;
    }
    return { success: true, report: updated };
  },

  /**
   * Delete a report from the collection
   * @param {string} id 
   * @returns {boolean}
   */
  deleteReport(id) {
    const reports = this.getAllReports();
    const nextReports = reports.filter((r) => r.id !== id);
    this.saveAllReports(nextReports);
    return true;
  }
};

export default reportsStorage;
