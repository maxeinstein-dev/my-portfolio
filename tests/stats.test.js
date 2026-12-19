import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseGitHubStats, yearsBuilding, CAREER_START, GITHUB_QUERY, GITHUB_STATS } from '../js/stats.js';
import { onRequestGet } from '../functions/api/github-stats.js';

const day = (n) => ({ contributionCount: n });
const graphql = {
  data: {
    viewer: {
      contributionsCollection: {
        totalCommitContributions: 1200,
        restrictedContributionsCount: 300,
        totalPullRequestContributions: 85,
        totalRepositoriesWithContributedCommits: 14,
        contributionCalendar: { totalContributions: 1600, weeks: [{ contributionDays: [day(0), day(3), day(1)] }, { contributionDays: [day(0), day(7)] }] }
      }
    }
  }
};

test('GitHub stats count contributions, commits, PRs, active days and repositories', () => {
  assert.deepEqual(parseGitHubStats(graphql), { contributions: 1600, commits: 1200, pullRequests: 85, activeDays: 3, repositories: 14 });
});

// The total GitHub shows above its calendar ("11,789 contributions in the last year"): commits, PRs,
// issues, reviews and repositories created, private ones included.
test('total contributions come from the calendar total GitHub shows on the profile', () => {
  assert.match(GITHUB_QUERY, /contributionCalendar \{ totalContributions /);
});

test('the page loads every number the API returns, contributions included', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.deepEqual([...GITHUB_STATS].sort(), Object.keys(parseGitHubStats(graphql)).sort());
  assert.match(main, /GITHUB_STATS\.forEach\(\(k\) => setStat\(k, stats\[k\]\)\)/);
});

test('the laptop card with the GitHub contributions gets the live number and follows the language', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /querySelectorAll\('\.device-card b\[data-value\]'\)/, 'every laptop card number is formatted by the page');
  assert.match(main, /innerHTML = formatMetricHtml\(/, 'with the "mil" unit in its smaller tag');
  assert.match(main, /langListeners\.push\(\(\) => deviceValues\.forEach\(renderDeviceValue\)\)/);
});

// restrictedContributionsCount mixes private commits, PRs, reviews and issues in one number. Adding it to
// commits inflated the commits card (8,911) with private PRs and reviews while the PR card missed them.
// With a token that can read private repos (scope repo) GitHub already puts them in the right totals.
test('private (restricted) contributions are not counted as commits', () => {
  const onlyPrivate = structuredClone(graphql);
  onlyPrivate.data.viewer.contributionsCollection.restrictedContributionsCount = 999;
  assert.equal(parseGitHubStats(onlyPrivate).commits, 1200);
});

test('a GitHub error response is rejected instead of shown as zeros', () => {
  assert.throws(() => parseGitHubStats({ errors: [{ message: 'Bad credentials' }] }), /Bad credentials/);
});

test('years building software come from the career start date', () => {
  assert.equal(CAREER_START, '2023-01-01');
  assert.equal(yearsBuilding(new Date('2026-12-15')), 3);
  assert.equal(yearsBuilding(new Date('2027-01-02')), 4);
});

function fakeFetch(body, status = 200) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  };
  fn.calls = calls;
  return fn;
}

test('the Cloudflare function asks GitHub for the last 12 months with the secret token and caches for a day', async () => {
  const fetch = fakeFetch(graphql);
  const res = await onRequestGet({ env: { GITHUB_TOKEN: 'secret-token' }, fetch, now: new Date('2026-12-15T10:00:00Z') });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /max-age=86400/);
  const body = await res.json();
  assert.equal(body.commits, 1200);
  assert.equal(body.from, '2025-12-15T10:00:00.000Z');
  const call = fetch.calls[0];
  assert.equal(call.url, 'https://api.github.com/graphql');
  assert.equal(call.init.headers.authorization, 'bearer secret-token');
  assert.match(JSON.parse(call.init.body).query, /contributionsCollection/);
  assert.doesNotMatch(JSON.stringify(body), /secret-token/, 'the token never reaches the browser');
});

test('without the token the function answers 503 so the page keeps its fallback numbers', async () => {
  const res = await onRequestGet({ env: {}, fetch: fakeFetch(graphql) });
  assert.equal(res.status, 503);
});

test('a GitHub failure becomes a 502, never a page with zeros', async () => {
  const res = await onRequestGet({ env: { GITHUB_TOKEN: 't' }, fetch: fakeFetch({ errors: [{ message: 'rate limited' }] }) });
  assert.equal(res.status, 502);
});
