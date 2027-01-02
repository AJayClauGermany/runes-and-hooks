# What each exercise is

The React and the Svelte version of a day are written from this file, not from each other. It fixes what
a visitor sees and can do; how the state, effects and events are written is up to each framework. The
ideas are Svelte Society's [challenges](https://advent.sveltesociety.dev/2023), described here in our
own words.

## Rules for every day

- One component, `DayNN`, in `day-NN/index.tsx` or `day-NN/index.svelte`. A part that the day names as
  a component of its own goes in a file beside it.
- Import the day's types, data and plain functions from `@repo/exercises/day-NN` (and
  `@repo/exercises/data`). Do not write them again. They know nothing of either framework.
- Every prop is optional. `label` is always a prop, and is `'React'` or `'Svelte'` by default. Props
  that are times exist so that tests can be quick.
- The outline is always this, and everything below goes after the `h2`:

  ```html
  <section class="card preset-filled-surface-100-900 space-y-4 p-6">
    <h2 class="h4">{label}</h2>
  </section>
  ```

- Use the elements, classes, text and accessible names given. Where nothing is given, use Tailwind
  sparingly. `btn` buttons are `btn preset-filled-primary-500` if they are the main action and
  `btn preset-tonal` if not. Every `button` that does not submit a form has `type="button"`.
- Two versions are on one page, so no fixed `id`. Put an input inside its `label`:
  `<label class="label"><span class="label-text">Name</span><input class="input" /></label>`.
- A day that loads data shows `<p role="status">Loading…</p>` first, and
  `<p role="alert">Could not load the data.</p>` if it fails. Load on mount, in the browser, and abort
  when the component goes away. Either message stands in place of everything below the heading.
- Say "1 present", not "1 presents".
- A row of three or more buttons wraps (`flex flex-wrap gap-2`), so that it fits a phone.
- The component is rendered on a server first. The first render must not read the clock, `Math.random`,
  `localStorage` or any other browser API, and must be the same in both places.
- Stop every timer, request, sound, object URL and listener when the component goes away.
- Lists scroll inside `max-h-64 overflow-y-auto` where the day says "scrolling".

## Day 1: a list of who is naughty or nice

Loads `getChildren`. Props: `label`.

- A form, `flex flex-wrap items-end gap-2`, its labels `label flex-1`: text input "Name" (required), number input "Tally"
  (required, starts at 0), submit button "Add". Adding puts the child at the top, trims the name,
  ignores a blank one, and clears the form in either case.
- `Show`: a `<select class="select">` in a label, with the options All, Naughty and Nice.
- `<p>{n} nice, {m} naughty</p>`, which counts everybody, not only who is shown.
- A scrolling `<ul class="divide-y divide-surface-500/30">`. Each `li` (`flex items-center gap-2 py-2`)
  has the name (`flex-1`), the tally, a badge (`badge preset-filled-success-500` "nice" or
  `badge preset-filled-error-500` "naughty"), and two `btn btn-sm preset-tonal` buttons, "−" and "+",
  named "Bad deed by {name}" and "Good deed by {name}", which change the tally by 1.

## Day 2: a cookie counter

Props: `label`.

- Santa's mood: `<p class="text-center"><span class="inline-block text-6xl" role="img" aria-label={text}>{emoji}</span></p>`.
  When the mood changes, the new emoji pops in.
- The count, `<output class="block text-center text-4xl">`. It counts smoothly to its new value, in
  about 300 ms, by whatever the framework or the platform offers. The text settles on the exact count.
- Buttons, centred in a row: "Remove" (disabled at 0), "Eat a cookie" (main), "Reset" (disabled at 0).
- `<p class="min-h-8 text-center text-2xl" aria-hidden="true">`: one 🍪 for each cookie, at most 20.
  Each appears, and goes, with a short transition where that is idiomatic.

## Day 3: loading the sleigh

Loads `getPresents`. Props: `label`.

- `<p>` "{total} of 100.00 kg, {n} presents", with `formatWeight` for both weights; then a `Progress`
  from Skeleton, as in day 0, with the percentage (rounded, at most 100) inside.
- Over `capacity`: `<p role="alert" class="text-error-500">Too heavy by {weight}</p>`.
- Button "Unload everything", disabled when nothing is loaded.
- A scrolling `<ul>`. Each `li` has a label (`flex items-center gap-2 py-1`) with
  `<input type="checkbox" class="checkbox">`, the name (`flex-1`) and the weight.

## Day 4: a heart rate monitor

Calls `getHeartRate` at once and then every `interval` ms (prop, 1000 by default). A request must not
start while the one before is still under way. One that fails is skipped: say so with the usual alert,
and go on; the next that works clears it. Props: `label`, `interval`.

- `<p class="text-4xl"><span aria-hidden="true">❤️</span> <output>{rate}</output> bpm</p>`. Before the
  first reading, the usual loading text instead of everything below the heading.
- "Average over": a select with each of `periods` ("10 seconds" and so on), and `<p>Average: {n} bpm</p>`.
- The chart: `<svg viewBox="0 0 300 100" role="img" aria-label="Heart rate over the last minute" class="w-full text-error-500">`
  with one `<polyline fill="none" stroke="currentColor" stroke-width="2">`. Keep `historyLength` readings.

## Day 5: the elves' dashboard

Loads `getTasks`, then replays the day: a clock starts at `firstMinute` and moves on one minute every
`interval` ms (prop, 100 by default) until `lastMinute`. Props: `label`, `interval`.

- A row (`flex items-center justify-between`) with the clock, `<output class="text-2xl">{formatMinute}</output>`, and a button, "Pause" or
  "Play". At the end of the day the button is "Replay" and goes back to `firstMinute`.
- "Time": `<input type="range" class="w-full">` from 0 to `lastMinute`, which moves the clock.
- "Elf": a select with "Everyone" (value `''`) and each elf.
- A grid (`grid grid-cols-2 gap-4`) of two parts, "Toys made" and "Presents wrapped": an `h3.h6`, the
  count (`text-3xl`), then "{perHour} an hour" and "{averageMinutes} minutes each".
- A bar chart of the tasks in each hour: a `flex h-24 items-end gap-px` `div` with `role="img"` and
  `aria-label="Tasks done in each hour"`, holding 24 `flex-1 bg-primary-500` bars, their heights a
  percentage of the highest.

## Day 6: a metronome to tap

Props: `label`.

- `<p class="text-center text-5xl"><output>{bpm}</output></p>`, "–" until there are two taps, and a
  line below: "Close to {title} ({bpm})" from `closestSong`, or "Tap along to a song".
- Buttons, centred: "Tap" (main, `btn-lg touch-manipulation`), which registers on `pointerdown` so as not to lag, and by
  keyboard too, but never twice for one press; "Reset", disabled with no taps.
- `songs` as a `ul` of title and bpm.

## Day 7: Morse code

Props: `label`, `initialText` (`'Hello World'`).

- Text input "Message". `<output class="block min-h-8 break-words font-mono text-xl">{morse}</output>`.
- Button "Play", disabled with no code, which becomes "Stop" while it plays (`playMorse`). Changing the
  message stops the sound.

## Day 8: a memory game

Props: `label`, `pairs` (24).

- A row of paragraphs, `flex flex-wrap gap-4`: "Moves: {n}", "Time: {formatSeconds}", and "Best: {moves} moves in {time}" or "Best: –".
- Button "New game" (`btn preset-tonal`). The first game is dealt on mount, since dealing is random; before that the grid
  has the same number of closed, disabled cards.
- A grid, `grid grid-cols-6 gap-2 sm:grid-cols-8`, of `button`s, `aspect-square rounded
bg-primary-500`, `overflow-hidden`. A closed card is named "Card {position}" and shows nothing; an
  open or matched one holds `<img alt="Picture {picture}" class="size-full object-cover">` and its button is disabled. A matched one
  also has `opacity-50`.
- Opening two cards is one move. If they differ, both close after `openFor`, and no card opens until
  then. The clock starts with the first card and stops at the last pair.
- At the end: `<p role="status">All {pairs} pairs found!</p>`, and the best score (`loadBest`,
  `saveBest`, with `label` as the player) is updated if it is beaten.

## Day 9: the countdown

Props: `label`, `target` (a `Date`, `nextChristmas` by default).

- `<div role="timer" class="grid grid-cols-4 gap-2 text-center">`. Each part of `timeUntil`:
  `<div class="card preset-tonal py-2"><div class="text-2xl tabular-nums sm:text-3xl">{value}</div><div class="text-xs sm:text-base">{unit}</div></div>`.
  Until mounted, each value is "–".
- It follows the clock, and does not drift by counting ticks. It changes on the whole second that is
  left, so that both versions change together, and its timer stops at zero. At zero: `<p>Merry Christmas! 🎄</p>`.

## Day 10: a pop-up

No data. Props: `label`, `delay` (3000 ms), `message` ("Merry Christmas and happy holidays!").

- The component shows a small "site": `<div class="relative h-64 overflow-hidden rounded border
border-surface-500/30 p-4">` with the text "A website, minding its own business." in a `p`.
- After `delay` the pop-up comes in over it: a `role="dialog"` with `aria-label="A greeting from Santa"`,
  `absolute inset-x-4 bottom-4 card preset-filled-primary-500 flex items-center gap-4 p-4`, with 🎅
  (`text-5xl`, hidden from screen readers), the message (`flex-1`), and a button "Close". It does not
  take the focus. Escape closes it while the focus is inside it.
- It rises in, and leaves with a transition where that is idiomatic.
- Once it is closed, a button "Show again" opens it at once.
- The pop-up is its own component, `Popup.tsx` or `Popup.svelte`, with props `open`, `onclose` (React:
  `onClose`) and its content, the 🎅 and the message, as children.

## Day 11: elf names

Loads `getNames`. Props: `label`.

- A form, laid out as on day 1: input "Human name" (required) and submit button "Get my elf name". The
  result changes on submit, not while typing. The name stays in the input, and a blank one is ignored.
- `<p class="text-center">{human}, your elf name is <strong class="block text-3xl">{elf}</strong></p>`,
  popping in for each new name. Nothing before the first.

## Day 12: a Christmas card

Props: `label`.

- `pictures`, as a row of buttons ("Add decoration {n}", `btn-icon preset-tonal size-12`), each with its
  image (`alt=""`). Each adds that one in the middle of the card. Every image here is
  `size-full object-contain`.
- Controls: text input "Message" ("Merry Christmas!"), select "Font" (`fonts`), range "Size" (16 to 64,
  starts at 32), `<input type="color">` "Colour" (starts at `#b91c1c`).
- The card: `<div role="group" aria-label="Christmas card" class="relative aspect-[3/2] touch-none
overflow-hidden rounded bg-white">`. The message is centred (`absolute inset-0 grid place-items-center
text-center pointer-events-none`, a `p`), in the chosen font, size and colour.
- Each decoration is a `button` named "Decoration {n}", `absolute size-16 -translate-x-1/2
-translate-y-1/2 cursor-grab`, placed by `left` and `top` percentages. It follows the pointer
  (pointer capture), moves with the arrow keys (`nudge`), and goes with Delete or Backspace, and
  none of these keys does anything else to the page. The image is not draggable itself.
- Button "Clear the card", disabled with no decorations.

## Day 13: planning every delivery

Loads `getAllPresents`, 10,000 of them. Props: `label`.

- Range "Sleigh capacity: {n} kg", from 20 to 200 in steps of 10, starting at 100. Replanning
  (`planDeliveries`) takes long enough to notice, and the slider must stay smooth if the framework has
  an idiomatic way to do that.
- `<dl class="grid grid-cols-3 gap-4">`, its numbers `text-xl`: Deliveries, Presents, Average load (`formatWeight`), with
  `formatNumber` for the counts.
- One delivery at a time, in `flex items-center justify-between gap-2`: buttons "Previous" and "Next"
  with "Delivery {i} of {n}", a `p`, between them;
  disabled at the ends; back to the first when the capacity changes. Below, its weight and a scrolling
  `ul` of its presents, name and weight.

## Day 14: snowfall

`Snowfall.tsx` or `Snowfall.svelte` is a component of its own, which days 15 and 24 use again. Its
props: `count` (50), `speed` (1).

- `<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">`, with for each
  of `flakes(count)` a full-height column,
  `<div class="absolute inset-y-0 animate-snowfall motion-reduce:[animation-play-state:paused]">`, with
  `left`, `--drift` (in px), `animation-duration` (duration / speed, in s) and `animation-delay`
  (delay / speed) in its style, and inside it a `block rounded-full bg-white` `span` with the flake's
  size and opacity.

The day itself has props `label` and shows ranges "Snowflakes: {n}" (0 to 200, starts at 50) and
"Speed: {n}×" (0.5 to 3 in steps of 0.5, starts at 1), and the snow over `relative h-64 rounded
bg-gradient-to-b from-slate-900 to-slate-600`.

## Day 15: a snow globe

Uses day 14's `Snowfall`. Props: `label`.

- Controls in `grid gap-4 sm:grid-cols-2`: selects "Scene" (`scenes`) and "Sky" (`skies`), colour
  "Base" (`#7c2d12`), text "Inscription" ("Merry Christmas"), range "Snowflakes: {n}" (0 to 200, 60),
  range "Speed: {n}×" (as in day 14), and a file input "Your own background" (`accept="image/*"`).
- The globe: `<div role="img" aria-label="Snow globe with a {scene, in lower case}">`, in it a circle (`relative mx-auto
size-64 overflow-hidden rounded-full border-4 border-white/50 bg-cover bg-center`) with the sky as its
  background colour and the chosen file, if any, as its background image, the scene's emoji at the bottom
  (`absolute inset-x-0 bottom-4 text-center text-8xl`), and the snow. Under it the base, `mx-auto -mt-6
w-56 rounded-lg p-4 text-center text-white relative`, with the inscription.
- With a file chosen, a button "Remove background".

## Day 16: the robot in the hangar

Loads `getGifts`. Props: `label`, `stepTime` (150 ms).

- `<svg viewBox="0 0 21 21" role="img" aria-label="Hangar, robot at {x}, {y}" class="w-full rounded
bg-surface-200-800">`: for each of `stacks`, a `rect` 1 by 1, `fill-primary-500`, `opacity` of
  count / 8 at most 1; the wanted gift as a `circle` of radius 0.5, `fill-warning-500`; the robot as a
  `text` 🤖 of `font-size` 1.
- The wanted gift is the first of the list; `<p>Fetch the gift for {name} at {x}, {y}.</p>`. With no gift
  left, the line goes.
- `<p>Gifts fetched: {n}</p>`.
- A form around a `fieldset`, `space-y-4`, which is disabled while the robot moves: textarea "Program"
  (placeholder "right 3, down 2"), `parseProgram`'s error as `<p role="alert">`, and a row, `flex gap-2`, of
  submit button "Run" and button "Back to the start". The robot moves one step every `stepTime`. The
  program stays after a run.
- If a run ends on the gift, it is fetched: it goes from the hangar, the next is wanted, and the count
  goes up. The robot stays where it is.

## Day 17: a gift budget

Props: `label`, `initialBudget` (100).

- Number input "Budget" (at least 0, steps of 0.01). It can be empty while another number is typed; until
  then the budget is 0, and any spending is 100% of that.
- A form: "Gift" and "Cost" (more than 0, steps of 0.01), both required, and submit button "Add".
  A blank name adds nothing and clears the form.
- `<dl class="grid grid-cols-2 gap-4">`: Spent, Left (`formatMoney`; `text-error-500` below zero), then a
  `Progress` from Skeleton with the percentage spent, at most 100.
- Over budget: `<p role="alert" class="text-error-500">Over budget by {money}</p>`.
- A `ul` of purchases, each with name, cost and a button "✕" named "Remove {name}". Empty:
  `<p>No gifts yet.</p>` in its place.

## Day 18: a quiz

Loads `getQuestions`. Props: `label`.

- `<p>Question {i} of {n}</p>` and `<p>Score: {n}</p>` in a row, `flex justify-between`; the question, `h3.h5`; a `grid gap-2` of the answers, `btn
preset-tonal whitespace-normal`.
- After an answer, all are disabled; the right one is `preset-filled-success-500`, and a wrong choice
  `preset-filled-error-500`. `<p role="status">` says "Right!" or "Wrong: it is {answer}." Then a button
  "Next question", or "See the result" on the last.
- The result: "You got {score} of {n}." and a button "Play again", which loads new questions.

## Day 19: Christmas lights

Props: `label`.

- Controls in `grid gap-4 sm:grid-cols-2`: selects "Colours" (`palettes`) and "Pattern" (`patterns`),
  ranges "Lights: {n}" (5 to 50, 20), "Cycle: {n} s" (0.5 to 5, steps of 0.5, 2) and "Brightness: {n}%"
  (10 to 100, steps of 10, 100).
- Button "Turn off" or "Turn on".
- `<div role="img" aria-label="String of lights" class="relative h-40 rounded bg-slate-900">`. Each of
  `layLights`: a `span`, `absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full`, with its
  place, its colour as background, and a glow: `box-shadow: 0 0 1rem {colour}`. The brightness is the
  opacity of a wrapper. Off: no glow, no animation, and the lights at opacity 0.2. All patterns but
  steady use `animate-glow`, with the cycle as duration and `-delay * cycle` as delay, and stop for
  `motion-reduce`. With another number of lights they all start again, so that none is out of step.

## Day 20: cracker jokes

Loads `getJokes`. Props: `label`.

- Button "Pull a cracker" (main). It shows a joke other than the one before: the question
  (`text-xl`), and the punchline after a press on "Why?" (button), or at once if there is no question.
- "Read it aloud" (`speechSynthesis`), only in browsers that have it, reads what is showing. A new joke
  stops the voice. "Why?" and "Read it aloud" are in a row, `flex gap-2`, below the joke.

## Day 21: the weather

Props: `label`.

- Buttons for each of `places` and "Use my location" (`findMe`), in `flex flex-wrap gap-2`. The chosen one
  is `preset-filled-primary-500` with `aria-pressed`, the others `preset-tonal`. The first place is chosen at
  the start, and its weather loads on mount. To choose a place again loads it again.
- While it loads, the loading text; if it fails, the usual alert; if the location is refused,
  `<p role="alert">Could not find where you are.</p>`, and the weather stays. An answer for a place that
  is no longer chosen must never show, nor may a late answer about the location undo a later choice.
- The place, `h3.h5`; sky emoji (`text-6xl`, hidden from screen readers) and its text in
  `<p class="flex items-center gap-4">`; a `dl` in a grid
  of Temperature ("{n} °C"), Feels like, Wind ("{n} km/h") and Snowfall ("{n} cm"); and `sleighAdvice`.

## Day 22: a snowflake for a name

Props: `label`, `initialName` ("Svelte Bot").

- Text input "Name". The flake follows while typing: `<svg viewBox="-100 -100 200 200" role="img"
aria-label="Snowflake for {name}" xmlns="http://www.w3.org/2000/svg" class="mx-auto size-64">` with one
  `path` for each of `rotations`, `fill="none"`, `stroke-width="4"`, `stroke-linecap="round"`, and
  `hsl({hue} 70% 60%)` as `stroke`. With a blank name: "Type a name." instead.
- Button "Download SVG" (main; `downloadSvg`, `snowflakeFileName`), disabled while the name is blank.

## Day 23: the elves' network

Loads `getPosts`, shows the first `firstPosts`, and lets one more in every `interval` ms (prop, 4000).
Props: `label`, `interval`, `sendDelay` (600, passed to `sendPost`).

- A form: textarea "What is new at the workshop?" (required) and submit button "Post". The post shows
  at once at the top, at `opacity-50` and with "Sending…" in place of its time, until `sendPost`
  answers. If it refuses, the post goes, the text comes back before anything typed since, and the error's
  message shows as an alert, until the next "Post". The button is disabled while a post is being sent.
  A blank post is not sent, and clears the form.
- A scrolling `ul`, `max-h-96 space-y-4 overflow-y-auto`, newest first. A post: an `article`,
  `card preset-tonal space-y-2 p-4`, with the author (`strong`) and the time (`timeOf`) in
  `<p class="flex justify-between">`; the content, `break-words`; a button "♥ {likes}", `btn btn-sm`, named
  "Like the post by {author}", with `aria-pressed`, which likes and unlikes, and is
  `preset-filled-primary-500` when liked and `preset-tonal` if not; and, if it has comments, a `details` with "{n} comments" ("1 comment") and a
  `ul` of them. New posts rise in.

## Day 24: where Santa is

Loads `getFlight`, and replays it from `takeoff` to `landing`. Props: `label`, `interval` (100 ms between
updates).

- The map is [Leaflet](https://leafletjs.com) 1.9.4, `h-80 rounded`, in a `relative isolate`,
  without a wrapper library.
  Leaflet touches `window` when it is imported, so import it on mount. Its CSS comes from
  `leaflet/dist/leaflet.css`. Tiles and their attribution: `tiles`. One `divIcon` marker with 🎅 at
  `sleighAt(…).location`, and a `polyline` of `linesThrough` the stops so far. Neither can be clicked
  or focused.
- The map starts on Santa, at zoom 2, and follows him: `panInside` with a padding of 40 and no animation,
  each time he moves, so that the map only moves when he would leave it. While it is paused it can be
  dragged anywhere. No `worldCopyJump`: near the 180° meridian, a small drag would jump to the other side
  of the world and lose him.
- In this order: the map; "{clock}" from `formatClock`, as an `output`, and the button "Pause" or "Play"
  ("Replay" at the end) in a row as on day 5; "In {city}, {region}" or "On the way to {city}, {region}";
  "Presents delivered: {n}", from the last stop; a range "Time", in steps of a minute, which moves the
  clock; and a select "Speed" with `speeds` ("{n} minutes a second"), starting at 60.
- Day 14's `Snowfall` (`count` 30) falls over the map in a `pointer-events-none absolute inset-0 z-[500]`:
  above Santa, and below the map's buttons and its attribution, which stay clear.
