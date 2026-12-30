<script lang="ts">
  /*
   * About the tool, as Governmint first had it: what it does, where your work is kept, where to
   * send ideas, the keyboard shortcuts, and this visit's switches (single-key shortcuts, sound,
   * motion). It comes with Page on every page of every tool; the About pill in the blue bar,
   * the "?" button on the name's line and the ? key open it (src/fun.js, aboutWindow). A tool
   * doesn't place this itself: it says what it does (`about`) and which keys it listens to
   * (`keys`) in defineSite(), and Page hands them on.
   *
   * The window is opened by the shell's script, not by this component, so it opens at once,
   * also before the switches inside have woken up.
   */
  import { faCircleInfo, faCircleQuestion, faKeyboard, faLightbulb, faSliders, faUserShield } from '@fortawesome/free-solid-svg-icons';
  import { onMount } from 'svelte';
  import { getPrefs, onPrefs, setPrefs } from '../prefs.js';
  import { lineClose } from '../line.js';
  import Icon from './Icon.svelte';
  import Line from './Line.svelte';

  let {
    name,
    what,
    keys = [],
    makes = true,
    keeps,
    sound = false,
    forum,
    repo,
  }: {
    /** The tool's name: "Flagwright". */
    name: string;
    /** What it does, a paragraph each. */
    what: string[];
    /** The tool's own shortcuts: the keys to press ("Mod" is Ctrl, or ⌘ on an Apple device), and what they do. */
    keys?: { keys: string[]; does: string }[];
    /** The site makes something that lives in its link (every tool does; the hub and the docs don't). */
    makes?: boolean;
    /** What a site with an account needs and keeps (site.keeps), said in place of "nothing is stored". */
    keeps?: string;
    /** The tool makes a sound somewhere: offer the sound switch. */
    sound?: boolean;
    /** Where ideas go: the Eurth forum. */
    forum: string;
    /** The tool's code, once pages may link to GitHub. */
    repo?: string;
  } = $props();

  let prefs = $state(getPrefs());
  // A device that asks for reduced motion already has it: no switch to show.
  let deviceCalm = $state(false);

  onMount(() => {
    prefs = getPrefs();
    deviceCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return onPrefs((next) => (prefs = next));
  });

  // The suite's own keys come last: this window, and the way out of it.
  const every = $derived([...keys, { keys: ['?'], does: 'This window' }, { keys: ['Esc'], does: 'Close a window or a menu' }]);
</script>

<dialog id="eu-about" class="eu-dialog eu-about" aria-labelledby="eu-about-title">
  <!-- The title and Close stay in view; only the text below scrolls. -->
  <div class="eu-dialog-top top">
    <h2 id="eu-about-title"><Icon icon={faCircleQuestion} /> About {name}</h2>
    <button type="button" class="eu-btn eu-btn--quiet eu-btn--icon" aria-label="Close" data-eu-about-close><Line icon={lineClose} /></button>
  </div>
  <div class="body">
    <!-- Two columns on a wide screen: about the tool on the left, using it on the right. -->
    <div class="column">
      <section aria-labelledby="eu-about-what">
        <h3 id="eu-about-what"><Icon icon={faCircleInfo} /> What it does</h3>
        {#each what as paragraph, i (i)}
          <p>{paragraph}</p>
        {/each}
      </section>

      <section aria-labelledby="eu-about-yours">
        <h3 id="eu-about-yours"><Icon icon={faUserShield} /> {keeps ? 'What is kept' : makes ? 'Your work stays yours' : 'Nothing is kept'}</h3>
        {#if keeps}
          <p>{keeps}</p>
          <p>There are no ads, no analytics and no trackers. {name} also keeps a copy of its own pages on this device, so they open without a connection.</p>
        {:else}
          <p>
            {#if makes}
              What you make here lives in its link: copy the link to share it, or to come back to it later.
            {/if}
            Nothing about you{makes ? ' or your work' : ''} is stored anywhere: no account, no cookies, no analytics. After your first visit,
            {name} works offline too: it keeps a copy of itself on this device, and that is all it keeps.
          </p>
        {/if}
      </section>

      <section aria-labelledby="eu-about-ideas">
        <h3 id="eu-about-ideas"><Icon icon={faLightbulb} /> Ideas</h3>
        <p>
          Something missing, or something wrong? <a href={forum}>Say so on the Eurth forum</a>: {name} grows by what
          worldbuilders ask of it.
          {#if repo}
            The code is <a href={repo}>on GitHub</a>.
          {/if}
        </p>
      </section>
    </div>

    <div class="column">
      <section aria-labelledby="eu-about-keys">
        <h3 id="eu-about-keys"><Icon icon={faKeyboard} /> Keyboard</h3>
        <dl>
          {#each every as shortcut, row (row)}
            <div>
              <dt>
                {#each shortcut.keys as key, i (i)}
                  {#if key === 'Mod'}<kbd data-eu-mod>Ctrl</kbd>{:else}<kbd>{key}</kbd>{/if}
                {/each}
              </dt>
              <dd>{shortcut.does}</dd>
            </div>
          {/each}
        </dl>
        <p class="setting">
          <button type="button" class="eu-btn" aria-pressed={prefs.shortcuts} onclick={() => setPrefs({ shortcuts: !prefs.shortcuts })}>
            Single-key shortcuts: {prefs.shortcuts ? 'on' : 'off'}
          </button>
          <span class="eu-help">Turn them off if you use speech input, so a spoken word can't set one off.</span>
        </p>
      </section>

      <section aria-labelledby="eu-about-visit">
        <h3 id="eu-about-visit"><Icon icon={faSliders} /> {sound ? 'Sound and motion' : 'Motion'}</h3>
        {#if sound}
          <p class="setting">
            <button type="button" class="eu-btn" aria-pressed={prefs.sound} onclick={() => setPrefs({ sound: !prefs.sound })}>
              Sound: {prefs.sound ? 'on' : 'off'}
            </button>
            <span class="eu-help">Off unless you turn it on, and soft when it is.</span>
          </p>
        {/if}
        {#if deviceCalm}
          <p class="eu-help">This device asks for reduced motion, so everything here already holds still.</p>
        {:else}
          <p class="setting">
            <button type="button" class="eu-btn" aria-pressed={prefs.motion} onclick={() => setPrefs({ motion: !prefs.motion })}>
              Motion: {prefs.motion ? 'on' : 'still'}
            </button>
            <span class="eu-help">Icons draw themselves, buttons answer a click and the footer's hearts beat. Stop it all here.</span>
          </p>
        {/if}
        <p class="eu-help">These last for this visit only, like the theme: the next one starts afresh.</p>
      </section>
    </div>
  </div>
</dialog>

<style>
  /* Wide enough on a desktop to read at a glance, in two columns; one column on a phone, where
     the text scrolls under the title and Close. */
  .eu-about {
    width: min(880px, calc(100vw - 2 * var(--space-4)));
    max-height: min(760px, calc(100dvh - 2 * var(--space-4)));
    padding: 0;
    overflow: hidden;
  }

  .eu-about[open] {
    display: flex;
    flex-direction: column;
  }

  .top {
    flex: none;
    padding: var(--space-3) var(--space-3) var(--space-2) var(--space-5);
    border-bottom: 1px solid var(--line);
  }

  .body {
    padding: var(--space-2) var(--space-5) var(--space-5);
    overflow-y: auto;
  }

  @media (min-width: 820px) {
    .body {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      column-gap: var(--space-8);
    }
  }

  section {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin-top: var(--space-4);
  }

  h3 {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font: var(--type-label);
  }

  h3 :global(.eu-icon) {
    color: var(--accent-text);
  }

  .setting {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
  }

  .setting .eu-help {
    flex: 1 1 200px;
  }

  dl {
    display: grid;
    gap: var(--space-1);
    margin: 0;
  }

  dl div {
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr);
    align-items: center;
    min-height: var(--space-8);
  }

  dt {
    display: flex;
    gap: var(--space-1);
  }

  dd {
    margin: 0;
  }

  kbd {
    min-width: var(--space-6);
    padding: 2px var(--space-2);
    border: 1px solid var(--line-strong);
    border-bottom-width: 2px;
    border-radius: var(--radius-sm);
    background: var(--surface-raised);
    font: var(--type-data);
    text-align: center;
  }
</style>
