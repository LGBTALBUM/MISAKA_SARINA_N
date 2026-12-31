import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));
const entries = JSON.parse(read('src/data/manager/lyrics.json'));
const albums = JSON.parse(read('src/data/manager/lyricAlbums.json'));
const ids = new Set(entries.map(({ id }) => id));
const normalize = (value) => value.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]+/gu, '');

test('stable IDs, unambiguous aliases, valid statuses and related entries', () => {
  assert.equal(ids.size, entries.length);
  const titleOwners = new Map();
  for (const entry of entries) {
    assert.match(entry.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(entry.title.trim());
    if (entry.status === 'complete') {
      assert.ok(entry.lines?.some((line) => line.trim()), entry.id);
      assert.equal(entry.excerpt, undefined);
    } else if (entry.status === 'partial') {
      assert.ok(entry.excerpt?.some((line) => line.trim()), entry.id);
      assert.equal(entry.lines, undefined);
    } else {
      assert.ok(['pending', 'instrumental'].includes(entry.status));
      assert.ok(!entry.lines && !entry.excerpt && !entry.variants);
    }
    for (const name of entry.provisionalTitle ? [] : [entry.title, ...(entry.aliases ?? [])]) {
      const key = normalize(name);
      assert.ok(key);
      assert.ok(!titleOwners.has(key) || titleOwners.get(key) === entry.id, name);
      titleOwners.set(key, entry.id);
    }
    for (const related of entry.related ?? []) {
      assert.ok(related !== entry.id && ids.has(related), entry.id);
    }
    for (const line of [...(entry.lines ?? entry.excerpt ?? []), ...(entry.variants ?? []).flatMap((v) => v.lines)]) {
      assert.doesNotMatch(line, /^\[\d+:\d+/);
    }
    assert.equal(Boolean(entry.album), Boolean(entry.track), entry.id);
    if (entry.album) assert.ok(albums[entry.album], entry.id);
  }
});

test('four imported albums have contiguous vocal-track positions', () => {
  const expected = { 'starry-sky': 4, 'starlit-path': 4, 'little-ying': 18, 'mare-of-sinus-iridum': 9 };
  for (const [album, count] of Object.entries(expected)) {
    const tracks = entries.filter((entry) => entry.album === album).map((entry) => entry.track).sort((a, b) => a - b);
    assert.deepEqual(tracks, Array.from({ length: count }, (_, index) => index + 1));
  }
});

test('generated site links the index, song pages, release pages and sitemap', () => {
  const index = read('dist/music/lyrics/index.html');
  const sitemap = read('dist/sitemap.xml');
  for (const entry of entries.filter((entry) => entry.lines?.length || entry.excerpt?.length)) {
    const path = `/music/lyrics/${entry.id}/`;
    const song = read(`dist${path}index.html`);
    assert.ok(index.includes(`href="${path}"`), entry.id);
    assert.ok(sitemap.includes(path), entry.id);
    assert.ok(song.includes('class="lyric-text"'), entry.id);
    const release = song.match(/href="(\/music\/[^/]+\/)".{0,80}data-lyrics-label="release"/)?.[1];
    if (release) assert.ok(read(`dist${release}index.html`).includes(`href="${path}"`), entry.id);
  }
  assert.ok(read('dist/music/小房間/index.html').includes('/music/lyrics/tiny-room/'));
  const instrumental = 'dist/music/我的小貓-instrumental-version/index.html';
  assert.ok(exists(instrumental));
  assert.doesNotMatch(read(instrumental), /\/music\/lyrics\/my-kitten\//);
  assert.match(read('dist/music/lyrics/fireworks-in-the-sky/index.html'), /\/music\/lyrics\/it-wont-be-me\//);
  assert.ok(/<details(?:\s|>)/.test(read('dist/music/lyrics/after-the-rain/index.html')));
});

test('self-titled album links twelve stable lyrics in release order', () => {
  const ordered = ['i-wanna', 'songs-from-the-past', 'tiny-room', 'whispers-in-the-midnight',
    'moonlit-night', 'keep-going-anyway', 'so-sleepy-qaq', 'promise-under-the-blue-sky',
    'paint', 'little-woods', 'kapok', 'my-sweetie-rotating-one'];
  assert.deepEqual(albums['misaka-sarina'].trackIds, ordered);
  assert.ok(ordered.every((id) => entries.find((entry) => entry.id === id)?.status === 'complete'));
  const index = read('dist/music/lyrics/index.html');
  const album = index.match(/<section[^>]*id="misaka-sarina"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.deepEqual(Array.from(album.matchAll(/<li\b[^>]*\bvalue="(\d+)"[^>]*>\s*<a\b[^>]*\bhref="\/music\/lyrics\/([^/]+)\//g),
    ([, n, id]) => [Number(n), id]), ordered.map((id, i) => [i + 1, id]));
  const littleYing = index.match(/<section[^>]*id="little-ying"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(littleYing, /\/music\/lyrics\/little-woods\//);
  assert.match(read('dist/music/my-tiny-room/index.html'), /\/music\/lyrics\/tiny-room\//);
  assert.match(read('dist/music/whispers-in-the-midnight-2/index.html'), /\/music\/lyrics\/whispers-in-the-midnight\//);
  assert.doesNotMatch(read('dist/music/whispers-in-the-midnight/index.html'), /\/music\/lyrics\/whispers-in-the-midnight\//);
  assert.match(read('dist/music/寫給妳的話-2/index.html'), /\/music\/lyrics\/words-for-you\//);
  assert.doesNotMatch(read('dist/music/寫給妳的話/index.html'), /\/music\/lyrics\/words-for-you\//);
});

test('Hey EP and MS:24-25 preserve released numbering without dead lyrics links', () => {
  const index = read('dist/music/lyrics/index.html');
  const section = (id) => index.match(new RegExp('<section[^>]*id="' + id + '"[^>]*>[\\s\\S]*?</section>'))?.[0] ?? '';
  const slots = (id) => Array.from(section(id).matchAll(/<li\b[^>]*\bvalue="(\d+)"[^>]*>\s*(?:<a\b[^>]*href="\/music\/lyrics\/([^/]+)\/|<span\b[^>]*>)/g),
    ([, n, lyricId]) => [Number(n), lyricId ?? null]);
  const hey = ['moonlit-night', 'lost-and-confused', 'hey-i-am-back', null, null, null];
  const ms = ['mango-by-my-feet', 'so-envious', 'sleepless-night', 'hello-across-the-screen',
    'feeling-lost', 'let-us-build-a-dream', 'ste', 'why-i-hate-this-song', 'i-broke-my-lipstick-again',
    'days-of-despair', 'the-long-road', 'kapok', 'night-dance-dream', 'kite-bridge', 'is-that-it',
    'can-you-see-a-tree', 'spinning-in-circles', null];
  for (const [id, expected] of [['hey-im-back', hey], ['ms24-25', ms]]) {
    assert.ok(index.includes('href="#' + id + '"'));
    assert.deepEqual(slots(id), expected.map((lyricId, i) => [i + 1, lyricId]));
    assert.ok(expected.filter(Boolean).every((lyricId) => ids.has(lyricId)));
  }
  assert.equal((section('hey-im-back').match(/data-lyrics-label="instrumental"/g) ?? []).length, 3);
  assert.equal((section('ms24-25').match(/data-lyrics-label="shared"/g) ?? []).length, 6);
  assert.match(section('ms24-25'), /我的奇幻世界<\/span>\s*<small data-lyrics-label="pending"/);
  assert.match(section('misaka-sarina'), /\/music\/lyrics\/moonlit-night\//);
  assert.match(section('misaka-sarina'), /\/music\/lyrics\/kapok\//);
  assert.match(read('dist/music/lyrics/hey-i-am-back/index.html'), /\/music\/lyrics\/#hey-im-back/);
  assert.match(read('dist/music/lyrics/mango-by-my-feet/index.html'), /\/music\/lyrics\/#ms24-25/);
});

test('recent releases share their author-provided lyrics without changing the archived IDs', () => {
  const mappings = {
    'cutest-duck': ['cutest-duck', 'cutest-duck-miku', 'cutest-duck-xin-hua'],
    'we-meet-tonight': ['we-meet-tonight', 'we-meet-tonight-miku', 'we-meet-tonight-xin-hua'],
    'chocolate-house': ['chocolate-house-miku'],
    'rain': ['rain-2026-miku', 'rain-2026-xin-hua']
  };
  for (const [id, slugs] of Object.entries(mappings)) {
    for (const slug of slugs) {
      assert.ok(read(`dist/music/${slug}/index.html`).includes(`href="/music/lyrics/${id}/"`), slug);
    }
  }
  const meet = entries.find((entry) => entry.id === 'we-meet-tonight');
  assert.equal(meet.title, '今夜我們相聚');
  assert.ok(meet.aliases.includes('今夜我們相遇'));
  const cantonese = entries.find((entry) => entry.id === 'midnight-whispers-cantonese');
  assert.equal(cantonese.language, 'yue-Hant');
  assert.ok(cantonese.releaseSlugsOnly);
  assert.ok(cantonese.related.includes('whispers-in-the-midnight'));
  assert.equal(entries.find((entry) => entry.id === 'a-world-that-likes-children').status, 'complete');
  assert.doesNotMatch(read('dist/music/whispers-in-the-midnight-2/index.html'), /\/music\/lyrics\/midnight-whispers-cantonese\//);
});
