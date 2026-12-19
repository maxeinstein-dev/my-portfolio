// Cloudflare Pages Function: GET /api/github-stats
// Reads the owner's GitHub contributions for the last 12 months with the GITHUB_TOKEN secret
// (classic token, scopes read:user and repo, so private commits and PRs land in their own totals)
// and caches the answer for a day. The token never leaves here.
import { GITHUB_QUERY, parseGitHubStats } from '../../js/stats.js';

const DAY = 86400;
const json = (body, status, cache) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': cache ? `public, max-age=${DAY}, s-maxage=${DAY}` : 'no-store'
  }
});

export async function onRequestGet({ env, fetch: fetchImpl = fetch, now = new Date() }) {
  if (!env?.GITHUB_TOKEN) return json({ error: 'GITHUB_TOKEN is not configured' }, 503, false);
  const from = new Date(now);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  try {
    const res = await fetchImpl('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        authorization: `bearer ${env.GITHUB_TOKEN}`,
        'content-type': 'application/json',
        'user-agent': 'portfolio-stats'
      },
      body: JSON.stringify({ query: GITHUB_QUERY, variables: { from: from.toISOString(), to: now.toISOString() } })
    });
    const stats = parseGitHubStats(await res.json());
    return json({ ...stats, from: from.toISOString(), to: now.toISOString() }, 200, true);
  } catch (error) {
    return json({ error: String(error.message || error) }, 502, false);
  }
}
