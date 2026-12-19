// Career numbers for the About section. Four come from GitHub (last 12 months), served by the
// Cloudflare Pages Function in functions/api/github-stats.js; years are computed from a date.

export const CAREER_START = '2023-01-01'; // EducAZ, first Full Stack role

export function yearsBuilding(now = new Date()) {
  const start = new Date(`${CAREER_START}T00:00:00Z`);
  let years = now.getUTCFullYear() - start.getUTCFullYear();
  const anniversary = Date.UTC(now.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  if (now.getTime() < anniversary) years -= 1;
  return years;
}

export const GITHUB_QUERY = `query($from: DateTime!, $to: DateTime!) {
  viewer {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalRepositoriesWithContributedCommits
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } }
    }
  }
}`;

// The numbers /api/github-stats returns; the page fills the card with the same data-stat.
export const GITHUB_STATS = ['contributions', 'commits', 'pullRequests', 'activeDays', 'repositories'];

export function parseGitHubStats(payload) {
  if (payload?.errors?.length) throw new Error(payload.errors.map((e) => e.message).join('; '));
  const c = payload?.data?.viewer?.contributionsCollection;
  if (!c) throw new Error('Unexpected GitHub response');
  const days = c.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  return {
    // The total GitHub shows above its calendar: commits, PRs, issues, reviews and repositories created.
    contributions: c.contributionCalendar.totalContributions,
    // Private work (e.g. the AlfamaWeb repos) lands in these totals only when the token can read
    // private repos (scope repo). restrictedContributionsCount lumps private commits, PRs, reviews
    // and issues together, so it never counts as commits.
    commits: c.totalCommitContributions,
    pullRequests: c.totalPullRequestContributions,
    activeDays: days.filter((d) => d.contributionCount > 0).length,
    repositories: c.totalRepositoriesWithContributedCommits
  };
}
