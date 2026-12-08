export const CEFR_LEVELS = Object.freeze(['A1', 'A2', 'B1', 'B2', 'C1']);
const CEFR_SET = new Set(CEFR_LEVELS);

export function normalizeCefrLevel(value, { required = false, context = 'CEFR' } = {}) {
  const normalized = String(value ?? '').trim().toUpperCase();
  if (!normalized) {
    if (required) throw new Error(\`\${context}: thiếu CEFR.\`);
    return '';
  }
  if (!CEFR_SET.has(normalized)) {
    throw new Error(\`\${context}: CEFR không hợp lệ "\${normalized}". Chỉ chấp nhận A1, A2, B1, B2 hoặc C1.\`);
  }
  return normalized;
}

export function normalizeSenseCefr(sense, options = {}) {
  return normalizeCefrLevel(sense && typeof sense === 'object' ? sense.cefr_level : undefined, options);
}

export function matchesCefrFilter(record, level) {
  const target = String(level ?? '').trim().toUpperCase();
  if (!target) return true;
  if (!CEFR_SET.has(target)) return false;
  const matches = value => String(value ?? '').trim().toUpperCase() === target;
  return matches(record?.cefr_level)
    || (Array.isArray(record?.senses) && record.senses.some(sense => matches(sense?.cefr_level)));
}
