import { lyricsByTitle, type LyricsEntry } from '../data/musicLyrics';
import type { ResolvedMusicRelease } from './musicCatalogue';

const normalize = (value: string) =>
  value.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]+/gu, '');

// Require an explicit match. Substring matching mixes similarly named songs
// and leaks vocal lyrics into instrumental releases.
export const getLyricsForRelease = (release: Pick<ResolvedMusicRelease, 'slug' | 'title' | 'type'>): LyricsEntry | undefined => {
  if (release.type === 'profile' || release.type === 'album' || release.type === 'ep') return undefined;
  if (/\b(?:instrumental|karaoke)\b|伴奏|純音樂|纯音乐/i.test(`${release.title} ${release.slug}`)) return undefined;
  const explicit = lyricsByTitle.find((entry) => entry.releaseSlugs?.includes(release.slug));
  if (explicit) return explicit;
  const title = normalize(release.title);
  if (!title) return undefined;
  return lyricsByTitle.find((entry) =>
    !entry.provisionalTitle && !entry.releaseSlugsOnly && [entry.title, ...(entry.aliases ?? [])].some((name) => normalize(name) === title));
};

export const getLyricsStats = (releases: ResolvedMusicRelease[]) => {
  const matched = releases.filter((release) => getLyricsForRelease(release));
  return {
    seeded: lyricsByTitle.length,
    matched: matched.length,
    pending: Math.max(0, releases.length - matched.length)
  };
};
