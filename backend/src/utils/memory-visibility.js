const STAFF_ROLES = Object.freeze(["admin", "reports_manager"]);

function isMemoryStaff(role) {
  return STAFF_ROLES.includes(role);
}

/** Every public listing requires an active memory; only staff may see hidden ones. */
function buildMemoryListFilter(role, staffModerationView = false, includeInactive = false) {
  const canIncludeInactive = staffModerationView && includeInactive && isMemoryStaff(role);
  const filter = canIncludeInactive ? {} : { isActive: true };
  if (!staffModerationView || !isMemoryStaff(role)) {
    filter.moderationStatus = { $ne: "hidden" };
  }
  return filter;
}

function canViewMemory(memory, role) {
  if (!memory) return false;
  if (memory.isActive === false) return false;
  return isMemoryStaff(role) || memory.moderationStatus !== "hidden";
}

module.exports = {
  STAFF_ROLES,
  isMemoryStaff,
  buildMemoryListFilter,
  canViewMemory,
};
