'use client';

import {
  firstPosts,
  getPosts,
  sendPost,
  timeOf,
  type ElfComment,
  type ElfPost,
} from '@repo/exercises/day-23';
import {
  startTransition,
  useEffect,
  useOptimistic,
  useState,
  useTransition,
  type FormEvent,
} from 'react';

export interface Day23Props {
  label?: string;
  interval?: number;
  sendDelay?: number;
}

export function Day23({ label = 'React', interval = 4000, sendDelay = 600 }: Day23Props) {
  const [posts, setPosts] = useState<ElfPost[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getPosts(controller.signal)
      .then(setPosts)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {!posts && !failed && <p role="status">Loading…</p>}
      {failed && <p role="alert">Could not load the data.</p>}
      {posts && <Network dayOfPosts={posts} interval={interval} sendDelay={sendDelay} />}
    </section>
  );
}

interface Feed {
  /** Newest first. */
  posts: ElfPost[];
  /** What the day still has to bring, oldest first. */
  waiting: ElfPost[];
}

function letNextIn(feed: Feed): Feed {
  const [next, ...waiting] = feed.waiting;
  return next ? { posts: [next, ...feed.posts], waiting } : feed;
}

interface ShownPost extends ElfPost {
  isSending?: boolean;
}

interface NetworkProps {
  /** Oldest first. */
  dayOfPosts: ElfPost[];
  interval: number;
  sendDelay: number;
}

function Network({ dayOfPosts, interval, sendDelay }: NetworkProps) {
  const [feed, setFeed] = useState<Feed>({
    posts: dayOfPosts.slice(0, firstPosts).reverse(),
    waiting: dayOfPosts.slice(firstPosts),
  });
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const [isSending, startSending] = useTransition();
  // The draft lies on top of the feed until the transition ends, whatever comes into the feed.
  const [posts, showDraft] = useOptimistic<ShownPost[], ElfPost>(feed.posts, (current, draft) => [
    { ...draft, isSending: true },
    ...current,
  ]);
  const hasMore = feed.waiting.length > 0;

  useEffect(() => {
    if (!hasMore) return;
    const timer = setInterval(() => setFeed(letNextIn), interval);
    return () => clearInterval(timer);
  }, [hasMore, interval]);

  // Not a form action, because React would empty the form once more when that is done, and with it
  // a text that came back or the next one that is being typed.
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setText('');
    setError(undefined);
    const content = text.trim();
    if (!content) return;

    startSending(async () => {
      const id = `draft-${Date.now()}`;
      showDraft({ id, author: 'You', timestamp: '', content, likes: 0, comments: [] });
      try {
        const sent = await sendPost(content, sendDelay);
        // With the draft's id it stays the same item of the list, and does not rise in again.
        const post = { ...sent, id };
        startTransition(() => {
          setFeed((current) => ({ ...current, posts: [post, ...current.posts] }));
        });
      } catch (reason) {
        startTransition(() => {
          setError((reason as Error).message);
          setText((typed) => (typed ? `${content}\n${typed}` : content));
        });
      }
    });
  }

  return (
    <>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="label">
          <span className="label-text">What is new at the workshop?</span>
          <textarea
            className="textarea"
            value={text}
            onChange={(event) => setText(event.target.value)}
            required
          />
        </label>
        <button className="btn preset-filled-primary-500" disabled={isSending}>
          Post
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <ul className="max-h-96 space-y-4 overflow-y-auto">
        {posts.map((post) => (
          <li key={post.id} className="animate-rise-in">
            <Post post={post} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Post({ post }: { post: ShownPost }) {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <article className={`card preset-tonal space-y-2 p-4 ${post.isSending ? 'opacity-50' : ''}`}>
      <p className="flex justify-between">
        <strong>{post.author}</strong>
        <span>{post.isSending ? 'Sending…' : timeOf(post)}</span>
      </p>
      <p className="break-words">{post.content}</p>
      <button
        type="button"
        className={`btn btn-sm ${isLiked ? 'preset-filled-primary-500' : 'preset-tonal'}`}
        aria-label={`Like the post by ${post.author}`}
        aria-pressed={isLiked}
        disabled={post.isSending}
        onClick={() => setIsLiked(!isLiked)}
      >
        ♥ {post.likes + (isLiked ? 1 : 0)}
      </button>
      {post.comments.length > 0 && <Comments comments={post.comments} />}
    </article>
  );
}

function Comments({ comments }: { comments: ElfComment[] }) {
  return (
    <details>
      <summary>
        {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
      </summary>
      <ul className="space-y-2 pl-4 pt-2">
        {comments.map((comment) => (
          <li key={comment.id}>
            <strong>{comment.author}</strong> {comment.content}
          </li>
        ))}
      </ul>
    </details>
  );
}
