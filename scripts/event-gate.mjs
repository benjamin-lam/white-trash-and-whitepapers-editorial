import { readFileSync } from 'node:fs';
import { allowedContribution, hasConsent, checkIssueBody, checkJsonText } from './intake-gate.mjs';

// Trusted main/base checkout only. Never execute submitted code, interpolate event content into shell,
// fetch linked source URLs, write back to GitHub or print submitted text/filenames.
const manifest = JSON.parse(readFileSync(new URL('../agent.json', import.meta.url), 'utf8'));
const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const repo = 'benjamin-lam/white-trash-and-whitepapers-editorial';
const validRepo = name => typeof name === 'string' && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(name);
const safeResult = (status, reason) => ({ status, reason });
async function api(path) {
  // Fixed GitHub API origin, bounded requests, no redirects.
  const response = await fetch('https://api.github.com' + path, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: 'Bearer ' + process.env.GH_READ_TOKEN,
    },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error('GitHub API read failed');
  const text = await response.text();
  if (Buffer.byteLength(text) > 2000000) throw Error('GitHub API response too large');
  return JSON.parse(text);
}
async function run() {
  if (!manifest.intakeEnabled || manifest.status !== 'accepting-voluntary-submissions') {
    // Successful execution of a closed-state check is not an intake pass.
    return safeResult('not-accepted','intake-closed');
  }
  if (event.repository?.full_name !== repo) return safeResult('invalid','unexpected-repository');
  if (process.env.GITHUB_EVENT_NAME === 'issues') {
    if (!manifest.channels.preferred.enabled) return safeResult('not-accepted','channel-closed');
    return checkIssueBody(event.issue?.body);
  }
  if (process.env.GITHUB_EVENT_NAME !== 'pull_request') return safeResult('invalid','unsupported-event');
  if (!manifest.channels.pullRequest.enabled) return safeResult('not-accepted','channel-closed');
  const pr = event.pull_request;
  if (!pr || !hasConsent(pr.body) || pr.changed_files !== 1 || !Number.isSafeInteger(pr.number) || pr.number < 1 ||
      !validRepo(pr.head?.repo?.full_name) || !/^[0-9a-f]{40}$/i.test(pr.head?.sha ?? '')) {
    return safeResult('invalid','request-metadata-or-consent');
  }
  const files = await api('/repos/' + repo + '/pulls/' + pr.number + '/files?per_page=2');
  if (!Array.isArray(files) || files.length !== 1 || files[0].status !== 'added' || !allowedContribution(files[0].filename)) {
    return safeResult('invalid','one-new-submission-json-required');
  }
  const path = files[0].filename.split('/').map(encodeURIComponent).join('/');
  const headRepo = pr.head.repo.full_name.split('/').map(encodeURIComponent).join('/');
  const file = await api('/repos/' + headRepo + '/contents/' + path + '?ref=' + pr.head.sha);
  if (!file || file.type !== 'file' || file.encoding !== 'base64' || typeof file.content !== 'string' ||
      !Number.isSafeInteger(file.size) || file.size > 200000 || file.size < 1 || file.content.length > 285000) {
    return safeResult('invalid','invalid-or-oversize-file');
  }
  const bytes = Buffer.from(file.content, 'base64');
  if (bytes.length !== file.size) return safeResult('invalid','size-mismatch');
  return checkJsonText(bytes.toString('utf8'));
}
try {
  const result = await run();
  console.log(JSON.stringify(result)); // Fixed reason codes/counts only. None of the submission text.
  if (!['format-pass','needs-normalization','not-accepted'].includes(result.status)) process.exitCode = 1;
} catch {
  console.error('Unable to verify event or retrieve submission safely. Manual review required; no acceptance.');
  process.exitCode = 1;
}
