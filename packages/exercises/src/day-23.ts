import { dataUrl, getJson } from './data';

export interface ElfComment {
  id: string;
  author: string;
  timestamp: string;
  content: string;
  likes: number;
}

export interface ElfPost extends ElfComment {
  comments: ElfComment[];
}

/** Oldest first. */
export const getPosts = async (signal?: AbortSignal) =>
  (await getJson<ElfPost[]>(dataUrl(23), signal)).toSorted((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  );

/** The feed's day is over, so it is replayed: this many posts are there at the start. */
export const firstPosts = 5;

/** "2023-12-23T15:55:23" is 15:55. */
export const timeOf = ({ timestamp }: { timestamp: string }) => timestamp.slice(11, 16);

/** Local time in the form of the feed, which names no time zone. */
const timestampOf = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);

let posted = 0;

/** Stands in for a server: it takes a moment, and refuses a post that is too long. */
export const sendPost = (content: string, delay = 600) =>
  new Promise<ElfPost>((resolve, reject) => {
    setTimeout(() => {
      if (content.length > 140) return reject(new Error('A post can have 140 characters.'));
      resolve({
        id: `sent-${++posted}`,
        author: 'You',
        timestamp: timestampOf(new Date()),
        content,
        likes: 0,
        comments: [],
      });
    }, delay);
  });
