import managerLyrics from './manager/lyrics.json';
import managerAlbums from './manager/lyricAlbums.json';

export type LyricsStatus = 'complete' | 'partial' | 'pending' | 'instrumental';

export type LyricsEntry = {
  id: string;
  title: string;
  status: LyricsStatus;
  language?: string;
  album?: string;
  track?: number;
  aliases?: string[];
  releaseSlugs?: string[];
  releaseSlugsOnly?: boolean;
  related?: string[];
  provisionalTitle?: boolean;
  lines?: string[];
  excerpt?: string[];
  variants?: { label: string; lines: string[] }[];
  notes?: string[];
};

export const lyricsByTitle = managerLyrics as LyricsEntry[];
type AlbumSlot = { title?: string; lyricId?: string; instrumental?: boolean; sharedLyrics?: boolean };
type AlbumTrack = string | (AlbumSlot & { title: string });
type LyricAlbum = { title: string; year: number; reference: string; trackIds?: string[]; tracks?: AlbumTrack[] };
export const lyricAlbums: Record<string, LyricAlbum> = managerAlbums;

export const albumSlots = (album: LyricAlbum): AlbumSlot[] => (album.tracks ?? album.trackIds ?? [])
  .map((track) => typeof track === 'string' ? { lyricId: track } : track);

export const findLyricAlbum = (entry: LyricsEntry) => {
  if (entry.album) return { id: entry.album, track: entry.track };
  for (const [id, album] of Object.entries(lyricAlbums)) {
    const index = albumSlots(album).findIndex((slot) => slot.lyricId === entry.id);
    if (index >= 0) return { id, track: index + 1 };
  }
  return undefined;
};
export const lyricsPath = (id: string) => `/music/lyrics/${id}/`;
