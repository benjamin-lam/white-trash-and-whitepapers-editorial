import { checkSubmission } from './submission-contract.mjs';

export const consentLine = '- [x] Ich bestätige die öffentliche Einreichung des gezeigten Inhalts.';
const consentPattern = /^(?:- )?\[x\] Ich bestätige die öffentliche Einreichung des gezeigten Inhalts\.$/im;
export const hasConsent = body => typeof body === 'string' && consentPattern.test(body);
export const allowedContribution = name => typeof name === 'string' && /^submissions\/[a-z0-9][a-z0-9-]{0,80}\.json$/.test(name);
const result = (status, reason, errorCount = 0, warningCount = 0) => ({ status, reason, errorCount, warningCount });
export function checkJsonText(text) {
  if (typeof text !== 'string' || Buffer.byteLength(text, 'utf8') > 200000) return result('invalid', 'payload-too-large-or-missing');
  let parsed;
  try { parsed = JSON.parse(text); } catch { return result('invalid', 'invalid-json'); }
  const validity = checkSubmission(parsed);
  return result(validity.status, 'structure-only', validity.errors.length, validity.warnings.length);
}
export function checkIssueBody(body) {
  if (typeof body !== 'string' || Buffer.byteLength(body, 'utf8') > 200000) return result('invalid','body-too-large-or-missing');
  if (!hasConsent(body)) return result('invalid','missing-public-consent-marker');
  const blocks = [...body.matchAll(/^\s*```json[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```[ \t]*$/gim)];
  if (blocks.length === 1) return checkJsonText(blocks[0][1]);
  if (blocks.length > 1 || /\x60\x60\x60json/i.test(body)) return result('invalid','ambiguous-or-invalid-json-block');
  const requiredHeadings = ['Rubrik', 'Leitfrage', 'Lesernutzen', 'Entstehungsweise', 'Originalquellen und offene Fragen'];
  const sections = new Map();
  const parts = body.split(/^### ([^\r\n]+)\r?\n/gm);
  for (let i = 1; i + 1 < parts.length; i += 2) sections.set(parts[i].trim(), parts[i + 1].trim());
  if (!requiredHeadings.every(h => sections.get(h) && sections.get(h) !== '_No response_')) return result('invalid','missing-proposal-fields');
  return result('needs-normalization','human-proposal-needs-editorial-formatting');
}
