<script lang="ts">
  /*
   * The card headed "Save & share": the share row (Copy link, Share, Copy picture, Copy
   * description, Copy Markdown), the tool's own buttons after it (the profile's Load and Save),
   * and a line saying where the result lives. Every tool that makes something has one, with
   * ExportCard beside it; in MakerLayout both go in the `after` snippet.
   *
   *   <SaveShareCard url={link} title={title} text={…} description={() => description} picture={…}
   *     help="The link holds the whole plate. Nothing is kept in this browser.">
   *     <ProfileButtons profile={saved} onload={loaded} />
   *   </SaveShareCard>
   *
   * It takes every property of ShareButtons, which it passes on unchanged.
   */
  import { faShareNodes } from '@fortawesome/free-solid-svg-icons';
  import type { ComponentProps, Snippet } from 'svelte';
  import Section from './Section.svelte';
  import ShareButtons from './ShareButtons.svelte';

  let {
    heading = 'Save & share',
    shareHeading,
    level = 2,
    help,
    note,
    children,
    ...share
  }: Omit<ComponentProps<typeof ShareButtons>, 'heading' | 'children'> & {
    /** The card's heading. Keep it: every tool says "Save & share". */
    heading?: string;
    /** The heading's level: 2 where the card stands on its own (MakerLayout's `after`), 3 inside a part headed by an h2. */
    level?: 2 | 3 | 4;
    /** Where the result lives, in a line or two: "The link holds the whole flag. Nothing is kept in this browser." */
    help?: string;
    /** The Share dialog's own heading: "Share Orioni". */
    shareHeading?: string;
    /** In place of `help`, for a line with a link or emphasis in it. */
    note?: Snippet;
    /** More buttons for the row: the profile's Load and Save (ProfileButtons). */
    children?: Snippet;
  } = $props();
</script>

<Section title={heading} icon={faShareNodes} {level}>
  <ShareButtons {...share} heading={shareHeading}>{@render children?.()}</ShareButtons>
  {#if note}<p class="eu-help">{@render note()}</p>{:else if help}<p class="eu-help">{help}</p>{/if}
</Section>
