/* GitHub stats in one request: /users/nalbe/repos. Cached in
   localStorage for 10 minutes; failures are surfaced, not faked. */

import { read, write } from './prefs.js';

const KEY = 'repos-v2';
const TTL = 10 * 60 * 1000;
const USER = 'nalbe';
const EXCLUDE = [USER + '/' + USER.toLowerCase() + '.github.io'];

function summarize(list) {
    const stars = list.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const languages = new Set(list.map((repo) => repo.language).filter(Boolean));
    const latest = list.reduce((a, b) => (a.pushed_at > b.pushed_at ? a : b));
    return {
        repos: list.length,
        stars,
        languages: languages.size,
        topics: new Set(list.flatMap((repo) => repo.topics || [])).size,
        updatedAt: latest.pushed_at,
    };
}

function shape(list) {
    const byName = new Map();
    for (const repo of list) {
        byName.set(repo.name, {
            stars: repo.stargazers_count,
            pushedAt: repo.pushed_at,
            language: repo.language,
        });
    }
    return { byName, summary: summarize(list) };
}

function trim(list) {
    return list.map((repo) => ({
        name: repo.name,
        url: repo.html_url,
        description: repo.description || '',
        stargazers_count: repo.stargazers_count,
        pushed_at: repo.pushed_at,
        language: repo.language,
        topics: repo.topics || [],
    }));
}

export async function loadRepoStats() {
    const cached = read(KEY, null);
    if (cached && Date.now() - cached.at < TTL) {
        return { ...shape(cached.list), repos: cached.list, cached: true };
    }
    const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, {
        headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error('github api ' + res.status);
    const list = trim((await res.json()).filter((repo) => !repo.fork && !EXCLUDE.includes(repo.full_name)));
    write(KEY, { at: Date.now(), list });
    return { ...shape(list), repos: list, cached: false };
}
