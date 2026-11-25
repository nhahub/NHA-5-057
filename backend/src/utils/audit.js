const AuditLog = require("../models/audit-log.model");
const { diffObjects, buildAuditEntry } = require("./audit-helpers");

/**
 * Best-effort audit logger.
 * Never throws, never interrupts or delays the HTTP response path.
 *
 * @param {Object} req - Express request
 * @param {Object} params
 * @param {string} params.action - Dotted action code (e.g., 'experience.create')
 * @param {string} params.resourceType - Type of resource ('experience', 'user', etc.)
 * @param {string} [params.resourceId] - ID of the resource
 * @param {string} [params.resourceLabel] - Human-readable label (e.g. title or name)
 * @param {string} params.summary - Brief human-readable description
 * @param {Object} [params.before] - State before mutation
 * @param {Object} [params.after] - State after mutation
 * @param {string[]} [params.fields] - Fields to inspect for diffing
 * @param {Array} [params.changes] - Pre-computed change records
 * @param {Function} [params.customWriter] - Optional injected writer for tests
 */
function logAudit(
  req,
  {
    action,
    resourceType,
    resourceId = null,
    resourceLabel = "",
    summary,
    before = null,
    after = null,
    fields = null,
    changes = null,
    customWriter = null,
  } = {}
) {
  try {
    const computedChanges = Array.isArray(changes)
      ? changes
      : before && after
      ? diffObjects(before, after, { fields })
      : [];

    const entryData = buildAuditEntry({
      req,
      action,
      resourceType,
      resourceId,
      resourceLabel,
      summary,
      changes: computedChanges,
    });

    const writerPromise = customWriter
      ? customWriter(entryData)
      : AuditLog.create(entryData);

    // Unawaited catch ensures async DB write errors are logged without unhandled rejection
    if (writerPromise && typeof writerPromise.catch === "function") {
      writerPromise.catch((err) => {
        console.warn(`[AuditLog Failure] Could not persist audit entry: ${err.message}`);
      });
    }

    return entryData;
  } catch (err) {
    console.warn(`[AuditLog Failure] Error constructing audit entry: ${err.message}`);
    return null;
  }
}

module.exports = {
  logAudit,
};
