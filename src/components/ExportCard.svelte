<script lang="ts">
  /*
   * The card headed "Export": the result as text, in the formats other places take (Markdown
   * first: the forum takes it). It stands beside SaveShareCard; in MakerLayout both go in the
   * `after` snippet. It takes every property of ExportPanel, which it passes on unchanged.
   *
   *   <ExportCard name="orioni-motto" formats={formats} />
   */
  import { faFileExport } from '@fortawesome/free-solid-svg-icons';
  import type { ComponentProps, Snippet } from 'svelte';
  import ExportPanel from './ExportPanel.svelte';
  import Section from './Section.svelte';

  let {
    heading = 'Export',
    level = 2,
    children,
    ...panel
  }: ComponentProps<typeof ExportPanel> & {
    /** The card's heading. Keep it: every tool says "Export". */
    heading?: string;
    /** The heading's level: 2 where the card stands on its own (MakerLayout's `after`), 3 inside a part headed by an h2. */
    level?: 2 | 3 | 4;
    /** More under the panel: downloads that aren't text. */
    children?: Snippet;
  } = $props();
</script>

<Section title={heading} icon={faFileExport} {level}>
  <ExportPanel {...panel} />
  {@render children?.()}
</Section>
