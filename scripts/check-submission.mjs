import { readFileSync } from 'node:fs';
import { checkSubmission } from './submission-contract.mjs';
try {
  const file = process.argv[2];
  if (!file) throw new Error('Usage: node scripts/check-submission.mjs submission.json');
  const bytes = readFileSync(file);
  if (bytes.length > 200000) throw new Error('Submission too large.');
  const result = checkSubmission(JSON.parse(bytes.toString('utf8')));
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.status === 'format-pass' ? 0 : 1;
} catch { console.error('Unable to read or parse local submission.'); process.exitCode = 1; }
