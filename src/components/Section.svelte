<script lang="ts">
  /*
   * A section of a tool: settings (or results) that belong together, in a card with its own
   * ground, under a heading with an icon. Where the sections are steps to take in order, give
   * each its number; a count of what is inside may follow the title.
   *
   *   <Section title="The words" icon={faFeatherPointed} step={1} help="Short ones read best.">
   *     <label class="eu-field">…</label>
   *   </Section>
   */
  import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
  import type { Snippet } from 'svelte';
  import type { LineIcon } from '../line.js';
  import Icon from './Icon.svelte';
  import Line from './Line.svelte';

  let {
    title,
    icon,
    step,
    count,
    help,
    level = 2,
    outline = false,
    id,
    class: extra = '',
    heading,
    children,
  }: {
    /** The section's heading: "The words". */
    title: string;
    /** Its icon: Font Awesome (faFeatherPointed) or line-md (lineEdit). */
    icon?: IconDefinition | LineIcon;
    /** Its number, where the sections are steps to take in order. */
    step?: number;
    /** How many things are inside, after the title: "12", "3 of 5". */
    count?: string | number;
    /** A line under the heading, where the section needs explaining. */
    help?: string;
    /** The heading's level: 2 beside the page's h1, 3 for a card inside the result. */
    level?: 2 | 3 | 4;
    /** A card with an outline and no ground of its own. */
    outline?: boolean;
    /** The section's id, to jump to. Its heading gets "<id>-title". */
    id?: string;
    /** More classes for the card. */
    class?: string;
    /** More for the heading's line, after the title: a switch, a small button. */
    heading?: Snippet;
    children?: Snippet;
  } = $props();
  const uid = $props.id();
  const titleId = $derived(id ? `${id}-title` : `eu-section-${uid}`);
</script>

<section {id} class={['eu-card', outline && 'eu-card--outline', extra]} aria-labelledby={titleId}>
  <svelte:element this={`h${level}`} class="eu-card-title" id={titleId}>
    {#if step !== undefined}<span class="eu-step">{step}</span>{/if}
    {#if icon}{#if 'body' in icon}<Line {icon} />{:else}<Icon {icon} />{/if}{/if}
    {title}
    {#if count !== undefined}<span class="eu-count">{count}</span>{/if}
    {@render heading?.()}
  </svelte:element>
  {#if help}<p class="eu-help">{help}</p>{/if}
  {@render children?.()}
</section>
