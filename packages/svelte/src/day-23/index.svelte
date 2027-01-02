<script lang="ts">
  import { firstPosts, getPosts, sendPost, timeOf, type ElfPost } from '@repo/exercises/day-23';
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';

  interface Props {
    label?: string;
    interval?: number;
    sendDelay?: number;
  }

  interface Post extends ElfPost {
    liked?: boolean;
    sending?: boolean;
  }

  let { label = 'Svelte', interval = 4000, sendDelay = 600 }: Props = $props();

  let posts = $state<Post[]>([]);
  // Those that the replay has not let in yet, oldest first.
  let later = $state<Post[]>([]);
  let draft = $state('');
  let error = $state<string>();

  const sending = $derived(posts.some((post) => post.sending));
  const replaying = $derived(later.length > 0);

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<void>>(new Promise(() => {}));

  async function load(signal: AbortSignal) {
    const all = await getPosts(signal);
    posts = all.slice(0, firstPosts).reverse();
    later = all.slice(firstPosts);
  }

  onMount(() => {
    const controller = new AbortController();
    loading = load(controller.signal);
    return () => controller.abort();
  });

  $effect(() => {
    if (!replaying) return;
    const timer = setInterval(() => posts.unshift(...later.splice(0, 1)), interval);
    return () => clearInterval(timer);
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const content = draft.trim();
    draft = '';
    error = undefined;
    if (!content) return;

    const post = $state<Post>({
      id: '',
      author: 'You',
      timestamp: '',
      content,
      likes: 0,
      comments: [],
      sending: true,
    });
    posts.unshift(post);

    try {
      Object.assign(post, await sendPost(content, sendDelay), { sending: false });
    } catch (reason) {
      posts.splice(posts.indexOf(post), 1);
      // What was typed in the meantime stays.
      draft = draft ? `${content}\n${draft}` : content;
      error = reason instanceof Error ? reason.message : 'Could not send the post.';
    }
  }

  function like(post: Post) {
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then}
    <form class="space-y-4" onsubmit={submit}>
      <label class="label">
        <span class="label-text">What is new at the workshop?</span>
        <textarea class="textarea" required bind:value={draft}></textarea>
      </label>
      <button class="btn preset-filled-primary-500" disabled={sending}>Post</button>
    </form>
    {#if error}
      <p role="alert">{error}</p>
    {/if}

    <ul class="max-h-96 space-y-4 overflow-y-auto">
      <!-- Keyed by the post itself, because one that is being sent has no id yet. -->
      {#each posts as post (post)}
        <li in:fly={{ y: 16 }}>
          <article class={['card preset-tonal space-y-2 p-4', { 'opacity-50': post.sending }]}>
            <p class="flex justify-between">
              <strong>{post.author}</strong>
              <span>{post.sending ? 'Sending…' : timeOf(post)}</span>
            </p>
            <p class="break-words">{post.content}</p>
            <button
              type="button"
              class={['btn btn-sm', post.liked ? 'preset-filled-primary-500' : 'preset-tonal']}
              aria-label="Like the post by {post.author}"
              aria-pressed={post.liked ?? false}
              disabled={post.sending}
              onclick={() => like(post)}
            >
              ♥ {post.likes}
            </button>
            {#if post.comments.length}
              <details>
                <summary>
                  {post.comments.length}
                  {post.comments.length === 1 ? 'comment' : 'comments'}
                </summary>
                <ul class="space-y-2 pl-4 pt-2">
                  {#each post.comments as comment (comment.id)}
                    <li><strong>{comment.author}</strong> {comment.content}</li>
                  {/each}
                </ul>
              </details>
            {/if}
          </article>
        </li>
      {/each}
    </ul>
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
