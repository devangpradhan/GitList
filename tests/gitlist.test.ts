import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { parseGitHubRepo } from '../src/services/githubApi';
import {
  encodeBase64Utf8,
  decodeBase64Utf8,
  isValidGitListData,
  resolveRepoConfig,
  GitStorageService,
} from '../src/services/gitStorage';
import { generateAwesomeMarkdown } from '../src/services/markdownExport';
import type { GitListData } from '../src/types';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

test('parseGitHubRepo handles owner/repo and full URLs', () => {
  assert.deepEqual(parseGitHubRepo('facebook/react'), { owner: 'facebook', repo: 'react' });
  assert.deepEqual(parseGitHubRepo('  https://github.com/astral-sh/uv.git  '), {
    owner: 'astral-sh',
    repo: 'uv',
  });
  assert.deepEqual(parseGitHubRepo('github.com/ollama/ollama/issues'), {
    owner: 'ollama',
    repo: 'ollama',
  });
  assert.equal(parseGitHubRepo('not-a-repo'), null);
  assert.equal(parseGitHubRepo('https://gitlab.com/foo/bar'), null);
  assert.equal(parseGitHubRepo('   '), null);
});

test('UTF-8 base64 round-trip preserves Unicode characters', () => {
  const original = JSON.stringify({ note: 'Namaste 🙏 — GitList 🚀', tags: ['café', '日本語'] });
  const encoded = encodeBase64Utf8(original);
  const withNewlines = encoded.replace(/(.{16})/g, '$1\n');
  assert.equal(decodeBase64Utf8(withNewlines), original);
});

test('data/gitlist.json passes schema validation', () => {
  const raw = JSON.parse(readFileSync(resolve(process.cwd(), 'data/gitlist.json'), 'utf8'));
  assert.equal(isValidGitListData(raw), true);
  assert.equal(isValidGitListData({ repos: [] }), false);
  assert.equal(isValidGitListData(null), false);
});

test('resolveRepoConfig infers owner/repo on GitHub Pages when placeholder is used', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  try {
    (globalThis as Record<string, unknown>).window = {
      location: {
        hostname: 'devangpradhan.github.io',
        pathname: '/GitList/',
      },
    };

    const inferred = resolveRepoConfig({
      siteTitle: 'GitList',
      siteDescription: 'Test',
      authorName: 'Dev',
      authorGithub: 'github',
      githubRepo: 'username/gitlist',
      githubBranch: 'main',
      dataFile: 'data/gitlist.json',
      autoSyncWithStars: false,
      theme: 'dark',
    });

    assert.equal(inferred.githubRepo, 'devangpradhan/GitList');
    assert.equal(inferred.authorGithub, 'devangpradhan');

    const explicit = resolveRepoConfig({
      ...inferred,
      githubRepo: 'custom-org/custom-repo',
    });
    assert.equal(explicit.githubRepo, 'custom-org/custom-repo');
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
  }
});

test('GitStorageService preserves dirty local drafts and discards cleanly', () => {
  const prevStorage = (globalThis as Record<string, unknown>).localStorage;
  try {
    const storage = createMemoryStorage();
    (globalThis as Record<string, unknown>).localStorage = storage;

    const initial = GitStorageService.loadData();
    assert.ok(initial.repos.length > 0);
    assert.equal(GitStorageService.hasUncommittedChanges(), false);

    const modified: GitListData = {
      ...initial,
      config: { ...initial.config, siteTitle: 'Custom Local Title' },
    };
    GitStorageService.saveDataLocally(modified, true);
    assert.equal(GitStorageService.hasUncommittedChanges(), true);
    assert.equal(GitStorageService.loadData().config.siteTitle, 'Custom Local Title');

    const discarded = GitStorageService.discardLocalChanges();
    assert.equal(GitStorageService.hasUncommittedChanges(), false);
    assert.equal(discarded.config.siteTitle, initial.config.siteTitle);
  } finally {
    (globalThis as Record<string, unknown>).localStorage = prevStorage;
  }
});

test('generateAwesomeMarkdown renders directories and ungrouped category repos', () => {
  const sample: GitListData = {
    version: '1.0.0',
    lastUpdated: '2026-01-01T00:00:00.000Z',
    config: {
      siteTitle: 'My Index',
      siteDescription: 'Curated tools',
      authorName: 'Tester',
      authorGithub: 'tester',
      githubRepo: 'tester/gitlist',
      githubBranch: 'main',
      dataFile: 'data/gitlist.json',
      autoSyncWithStars: false,
      theme: 'dark',
    },
    categories: [
      { id: 'cat-1', name: 'CLI', slug: 'cli', icon: 'Terminal', color: '#3b82f6', order: 1 },
    ],
    directories: [
      { id: 'dir-1', name: 'Shell', slug: 'shell', categoryId: 'cat-1', order: 1 },
    ],
    tags: [{ id: 'cli', name: 'cli', color: '#10b981' }],
    repos: [
      {
        id: 'a-b',
        owner: 'a',
        name: 'b',
        fullName: 'a/b',
        url: 'https://github.com/a/b',
        description: 'Grouped tool',
        stars: 1500,
        forks: 100,
        language: 'Rust',
        topics: ['cli'],
        avatarUrl: 'https://example.com/a.png',
        defaultBranch: 'main',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        categoryId: 'cat-1',
        directoryId: 'dir-1',
        tags: ['cli'],
        rating: 5,
        status: 'production',
        addedAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'c-d',
        owner: 'c',
        name: 'd',
        fullName: 'c/d',
        url: 'https://github.com/c/d',
        description: 'Ungrouped tool',
        stars: 500,
        forks: 20,
        language: 'Go',
        topics: [],
        avatarUrl: 'https://example.com/c.png',
        defaultBranch: 'main',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        categoryId: 'cat-1',
        directoryId: '',
        tags: [],
        rating: 4,
        status: 'bookmarked',
        addedAt: '2026-01-01T00:00:00Z',
      },
    ],
  };

  const md = generateAwesomeMarkdown(sample);
  assert.match(md, /# My Index/);
  assert.match(md, /### Shell/);
  assert.match(md, /\[a\/b\]/);
  assert.match(md, /### General/);
  assert.match(md, /\[c\/d\]/);
});
