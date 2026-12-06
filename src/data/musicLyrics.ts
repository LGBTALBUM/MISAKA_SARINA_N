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
export const lyricAlbums: Record<string, { title: string; year: number; reference: string; trackIds?: string[] }> = managerAlbums;
export const lyricsPath = (id: string) => `/music/lyrics/${id}/`;
