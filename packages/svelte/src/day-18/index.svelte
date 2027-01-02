<script lang="ts">
  import { getQuestions, type Answer, type Question } from '@repo/exercises/day-18';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let index = $state(0);
  let score = $state(0);
  // Raw, so that it can be compared with the answers, which are not proxies.
  let chosen = $state.raw<Answer>();

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<Question[]>>(new Promise(() => {}));

  const controller = new AbortController();

  onMount(() => {
    play();
    return () => controller.abort();
  });

  function play() {
    index = 0;
    score = 0;
    loading = getQuestions(controller.signal);
  }

  function choose(answer: Answer) {
    chosen = answer;
    if (answer.correct) score++;
  }

  function next() {
    chosen = undefined;
    index++;
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then questions}
    {@const question = questions[index]}
    {#if question}
      <div class="flex justify-between">
        <p>Question {index + 1} of {questions.length}</p>
        <p>Score: {score}</p>
      </div>
      <h3 class="h5">{question.question}</h3>
      <div class="grid gap-2">
        {#each question.answers as answer (answer)}
          <button
            type="button"
            class={[
              'btn whitespace-normal',
              chosen && answer.correct
                ? 'preset-filled-success-500'
                : answer === chosen
                  ? 'preset-filled-error-500'
                  : 'preset-tonal',
            ]}
            disabled={chosen !== undefined}
            onclick={() => choose(answer)}
          >
            {answer.text}
          </button>
        {/each}
      </div>
      {#if chosen}
        <p role="status">
          {#if chosen.correct}
            Right!
          {:else}
            Wrong: it is {question.answers.find((answer) => answer.correct)?.text}.
          {/if}
        </p>
        <button type="button" class="btn preset-filled-primary-500" onclick={next}>
          {index + 1 < questions.length ? 'Next question' : 'See the result'}
        </button>
      {/if}
    {:else}
      <p>You got {score} of {questions.length}.</p>
      <button type="button" class="btn preset-filled-primary-500" onclick={play}>Play again</button>
    {/if}
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
