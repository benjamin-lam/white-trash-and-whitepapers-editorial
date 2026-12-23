import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkSubmission, rulebookVersion, submissionSchema, submissionOptionIds } from '../scripts/submission-contract.mjs';
import { checkIssueBody, checkJsonText, allowedContribution, hasConsent, consentLine } from '../scripts/intake-gate.mjs';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const manifest = read('../agent.json');
const schema = read('../schema/submission.schema.json');
const template = read('../templates/submission.json');
const p = { ...template, title: 'Historische Debatte', question: 'Welche Vorläufer gab es?', readerValue: 'Historischen Kontext verstehen', authorship: 'HUMAN', limitations: 'Recherche offen' };
const jsonIssue = v => consentLine + '\n\n```json\n' + JSON.stringify(v) + '\n```';

test('manifest, schema, version and template agree; no automatic publication', () => {
  assert.deepEqual(schema, submissionSchema);
  assert.deepEqual(manifest.options.map(x => x.id), submissionOptionIds);
  assert.deepEqual(manifest.contract.options, submissionOptionIds);
  assert.equal(manifest.rulebook.version, rulebookVersion);
  assert.equal(template.rulebookVersion, rulebookVersion);
  assert.equal(manifest.humanApprovalRequired, true);
  assert.equal(manifest.publicationEnabled, false);
  assert.equal(manifest.intakeEnabled, manifest.status === 'accepting-voluntary-submissions');
  if (!manifest.intakeEnabled) {
    assert.equal(manifest.channels.preferred.enabled, false);
    assert.equal(manifest.channels.pullRequest.enabled, false);
    assert.equal(manifest.channels.fallback.enabled, false);
    assert.equal(manifest.rulebook.status, 'draft');
  } else {
    assert.equal(manifest.rulebook.status, 'active-for-intake');
    assert.ok(manifest.channels.preferred.enabled || manifest.channels.pullRequest.enabled);
  }
});
test('proposals may have no sources; a format pass does not clear rights', () => {
  assert.equal(checkSubmission(p).status, 'format-pass');
  assert.match(checkSubmission(p).warnings.join(' '), /Rights not cleared/);
  assert.equal(checkSubmission(template).status, 'invalid');
  assert.equal(checkSubmission({...p, sourceStatus:'checked'}).status, 'invalid');
  assert.equal(checkSubmission({...p, kind:'draft'}).status, 'invalid');
  assert.equal(checkSubmission({...p, authorship:'KI', tools:''}).status, 'invalid');
  assert.equal(checkSubmission({...p, reviewAfter:'2027-02-31'}).status, 'invalid');
});
test('public issue format, consent and manual normalization', () => {
  assert.equal(checkIssueBody(jsonIssue(p)).status, 'format-pass');
  assert.equal(checkIssueBody(jsonIssue(p).replace('[x]', '[ ]')).status, 'invalid');
  assert.equal(checkIssueBody(consentLine + '\n```json\nnot-json\n```').status, 'invalid');
  assert.equal(checkIssueBody(jsonIssue(p) + '\n' + jsonIssue(p)).status,'invalid');
  const human = '### Rubrik\n\nown-topic\n\n### Leitfrage\n\nWelche Sache?\n\n### Lesernutzen\n\nVerstehen\n\n### Entstehungsweise\n\nHUMAN\n\n### Originalquellen und offene Fragen\n\nOffen\n\n### Öffentliche Sichtbarkeit\n\n' + consentLine;
  assert.equal(checkIssueBody(human).status, 'needs-normalization');
  assert.equal(checkIssueBody(human.replace('Welche Sache?', '_No response_')).status, 'invalid');
});
test('untrusted input is never executable; only one bounded JSON file path allowed', () => {
  assert.ok(allowedContribution('submissions/my-proposal.json'));
  for (const n of ['../foo.json','submissions/../AGENTS.md','submissions/evil.sh','submissions/sub/x.json','submissions/.json','.github/workflows/evil.yml']) assert.ok(!allowedContribution(n));
  assert.equal(checkJsonText('x'.repeat(200001)).status, 'invalid');
  assert.equal(checkJsonText(JSON.stringify({...p, ['::error::secret']: 'secret'})).status, 'invalid');
  assert.equal(hasConsent('no consent'),false);
});
