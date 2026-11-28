<script lang="ts" module>
  /** One way to keep the picture. */
  export interface DownloadItem {
    /** The button's word: "SVG", "PNG", "Square 1080". */
    label: string;
    /** Saves it: download(svg, name, type), or await svgToPicture(…) first. */
    save: () => void | Promise<void>;
  }
</script>

<script lang="ts">
  /*
   * "Download as": the row of buttons that saves the picture a tool made, beside the picture.
   *
   *   <Downloads items={[
   *     { label: 'SVG', save: () => download(svg, `${name}.svg`, 'image/svg+xml') },
   *     { label: 'PNG', save: async () => download(await svgToPicture(svg, { width: 1200, height: 630 }), `${name}.png`) },
   *   ]} />
   */
  import type { Snippet } from 'svelte';
  import { toast } from '../fun.js';
  import { lineDownloadOutline } from '../line.js';
  import Line from './Line.svelte';

  let {
    items,
    label = 'Download as',
    failed = "That picture didn't save. Try again.",
    children,
  }: {
    /** The formats on offer, in order. */
    items: DownloadItem[];
    /** The words before the buttons. */
    label?: string;
    /** The toast when a picture can't be made. */
    failed?: string;
    /** More for the same row: a size to choose, a second kind of download. */
    children?: Snippet;
  } = $props();

  let busy = $state('');
  async function save(item: DownloadItem) {
    if (busy) return;
    busy = item.label;
    try {
      await item.save();
    } catch {
      toast(failed);
    } finally {
      busy = '';
    }
  }
</script>

<div class="eu-row" role="group" aria-label={label}>
  <span class="eu-help">{label}</span>
  {#each items as item (item.label)}
    <button type="button" class="eu-btn" data-click="bounce" aria-busy={busy === item.label ? 'true' : undefined} onclick={() => save(item)}>
      <Line icon={lineDownloadOutline} />
      {item.label}
    </button>
  {/each}
  {@render children?.()}
</div>
