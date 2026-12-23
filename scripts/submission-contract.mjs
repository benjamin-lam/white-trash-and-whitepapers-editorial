// Versioned transport-neutral contract. No I/O or submission side effects.
export const rulebookVersion = '2026-12-22-v1';
export const submissionOptionIds = ['own-topic', 'been-there', 'radar', 'fundstuecke', 'agenda', 'evergreen', 'dossier', 'essay', 'correction'];
const short = (maxLength, minLength = 1) => ({ type: 'string', minLength, maxLength });
export const submissionSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'WHITE TRASH & WHITEPAPERS – Einreichung v1',
  type: 'object',
  additionalProperties: false,
  required: ['schemaVersion', 'rulebookVersion', 'optionId', 'kind', 'title', 'question', 'readerValue', 'authorship', 'tools', 'sourceStatus', 'sources', 'novelty', 'limitations', 'rights', 'reviewAfter', 'content'],
  properties: {
    schemaVersion: { const: 1 },
    rulebookVersion: { const: rulebookVersion },
    optionId: { enum: submissionOptionIds },
    kind: { enum: ['proposal', 'research-note', 'draft', 'correction'] },
    title: short(180),
    question: short(1500),
    readerValue: short(1500),
    authorship: { enum: ['KI', 'HUMAN + KI', 'HUMAN'] },
    tools: short(1000, 0),
    sourceStatus: { enum: ['not-researched', 'preliminary', 'checked', 'not-applicable'] },
    sources: {
      type: 'array', maxItems: 30,
      items: {
        type: 'object', additionalProperties: false, required: ['url', 'title', 'status'],
        properties: { url: { type: 'string', pattern: '^https?://', maxLength: 2048 }, title: short(300), status: { enum: ['not-read', 'read', 'verified'] } },
      },
    },
    novelty: short(2500, 0),
    limitations: short(2500, 0),
    rights: { enum: ['not-cleared', 'own-work', 'permission-confirmed', 'mixed-see-limitations'] },
    reviewAfter: { anyOf: [{ type: 'null' }, { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }] },
    content: short(24000, 0),
  },
  allOf: [
    { if: { properties: { kind: { enum: ['research-note', 'draft', 'correction'] } } }, then: { properties: { content: { minLength: 1 }, limitations: { minLength: 1 } } } },
    { if: { properties: { sourceStatus: { const: 'checked' } } }, then: { properties: { sources: { minItems: 1, items: { properties: { status: { enum: ['read', 'verified'] } } } } } } },
    { if: { properties: { authorship: { enum: ['KI', 'HUMAN + KI'] } } }, then: { properties: { tools: { minLength: 1 } } } },
    { if: { properties: { kind: { const: 'correction' } } }, then: { properties: { optionId: { const: 'correction' }, sources: { minItems: 1 } } } },
  ],
};

// A small offline preflight for this fixed v1 schema, not a general JSON Schema engine.
// The published schema and this check share their field definitions.
export function checkSubmission(input) {
  const errors = [];
  const warnings = [];
  const add = (path, message) => errors.push({ path, message });
  function check(value, schema, path) {
    if ('const' in schema && value !== schema.const) add(path, 'Wrong version or constant.');
    if (schema.enum && !schema.enum.includes(value)) add(path, 'Value not allowed.');
    if (schema.anyOf && !schema.anyOf.some(s => s.type === 'null' ? value === null : typeof value === 'string' && new RegExp(s.pattern).test(value))) add(path, 'Expected null or ISO date.');
    if (schema.type === 'object') {
      if (!value || typeof value !== 'object' || Array.isArray(value)) { add(path, 'Expected object.'); return; }
      for (const key of schema.required ?? []) if (!Object.hasOwn(value, key)) add(path + '.' + key, 'Required field.');
      for (const key of Object.keys(value)) {
        if (!Object.hasOwn(schema.properties, key)) { if (schema.additionalProperties === false) add(path + '.' + key, 'Unexpected field.'); }
        else check(value[key], schema.properties[key], path + '.' + key);
      }
    }
    if (schema.type === 'string') {
      if (typeof value !== 'string') { add(path, 'Expected string.'); return; }
      if (schema.minLength !== undefined && value.trim().length < schema.minLength) add(path, 'Field is empty or too short.');
      if (schema.maxLength !== undefined && value.length > schema.maxLength) add(path, 'Field is too long.');
      if (schema.pattern && !new RegExp(schema.pattern).test(value)) add(path, 'Invalid format.');
      if (schema.pattern === '^https?://') {
        try { const url = new URL(value); if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw Error(); } catch { add(path, 'Expected public HTTP(S) source URL without credentials.'); }
      }
    }
    if (schema.type === 'array') {
      if (!Array.isArray(value)) { add(path, 'Expected array.'); return; }
      if (value.length > schema.maxItems) add(path, 'Too many items.');
      for (const [index, item] of value.slice(0, schema.maxItems).entries()) check(item, schema.items, path + '[' + index + ']');
    }
  }
  check(input, submissionSchema, '$');
  if (errors.length) return { status: 'invalid', errors, warnings };
  if (['research-note', 'draft', 'correction'].includes(input.kind)) {
    if (!input.content.trim()) add('$.content', 'Completed contribution requires content.');
    if (!input.limitations.trim()) add('$.limitations', 'Describe limitations.');
  }
  if (input.sourceStatus === 'checked' && (!input.sources.length || input.sources.some(s => s.status === 'not-read'))) add('$.sources', 'Checked sources require actual reading.');
  if (input.authorship !== 'HUMAN' && !input.tools.trim()) add('$.tools', 'Identify the tools used, or state what is unknown.');
  if (input.reviewAfter !== null) {
    const date = new Date(input.reviewAfter + 'T00:00:00Z');
    if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== input.reviewAfter) add('$.reviewAfter', 'Invalid calendar date.');
  }
  if (input.kind === 'correction' && (input.optionId !== 'correction' || !input.sources.length)) add('$.optionId', 'Corrections require the correction option and a linked source.');
  if (input.rights === 'not-cleared') warnings.push('Rights not cleared; no publication.');
  if (input.sourceStatus !== 'checked') warnings.push('Source review incomplete or not applicable; editor must assess.');
  warnings.push('Structural checks do not verify truth, originality, copyright, consent, risks or editorial quality.');
  return { status: errors.length ? 'invalid' : 'format-pass', errors, warnings };
}
