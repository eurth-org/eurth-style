<script lang="ts">
  /*
   * The maker's layout, so a tool writes none of its own: the toolbar across the top, the
   * settings beside the result, and under both what leaves (Save & share, Export). On a narrow
   * screen it is one column with the result first. It lives in @eurth/style, so a change to
   * the arrangement reaches every tool on its next nightly update.
   *
   *   <MakerLayout pin>
   *     {#snippet toolbar()}<RandomButton … /><button class="eu-btn">Start again</button>{/snippet}
   *     {#snippet settings()}<Section title="The words" icon={faFeather} step={1}>…</Section>{/snippet}
   *     {#snippet result()}<img class="eu-maker-picture" … /><Downloads items={…} />{/snippet}
   *     {#snippet after()}<SaveShareCard … /><ExportCard … />{/snippet}
   *   </MakerLayout>
   *
   * Every part is optional: a tool with no settings leaves `settings` out and the result takes
   * the page's width. For a part no layout here covers, use the classes (eu-maker-columns,
   * eu-maker-after) rather than a grid of your own, and say what is missing in eurth-style.
   */
  import type { Snippet } from 'svelte';

  let {
    toolbar,
    settings,
    result,
    after,
    children,
    pin = false,
    resultLeft = false,
    settingsFirst = false,
    resultWidth,
    resultLabel = 'Your result',
    class: extra = '',
  }: {
    /** The tool's own buttons, across the top: Random, Start again, Undo, a Simple/Advanced switch. */
    toolbar?: Snippet;
    /** The settings, in sections (Section.svelte), in the order they are used. */
    settings?: Snippet;
    /** What the tool makes: the picture or the text, its description, the row to download it. */
    result?: Snippet;
    /** Under both columns, side by side: SaveShareCard and ExportCard. */
    after?: Snippet;
    /** Anything more, full width, after everything else: tables, charts, a second look at the result. */
    children?: Snippet;
    /** Keep the result in view beside the settings while they scroll, under the pinned name's line. For a result shorter than the screen. */
    pin?: boolean;
    /** The result on the left and the settings on the right: for a wide picture that leads (a family tree). */
    resultLeft?: boolean;
    /** On a narrow screen, the settings before the result: for a form that must be filled in before there is anything to show. */
    settingsFirst?: boolean;
    /** How wide the result is beside the settings, the settings being 1: from 1 (equal) to 1.8. The default is 1.4. */
    resultWidth?: number;
    /** The result's name for screen readers: "Your flag". */
    resultLabel?: string;
    /** More classes for the outer element. */
    class?: string;
  } = $props();
</script>

<div
  class={['eu-maker', pin && 'eu-maker--pin', resultLeft && 'eu-maker--result-left', settingsFirst && 'eu-maker--settings-first', !settings && 'eu-maker--single', extra]}
  style:--eu-maker-result={resultWidth ? `${resultWidth}fr` : undefined}
>
  {#if toolbar}
    <div class="eu-maker-toolbar" role="group" aria-label="Tools">{@render toolbar()}</div>
  {/if}
  {#if settings || result}
    <div class="eu-maker-columns">
      {#if settings}
        <div class="eu-maker-settings">{@render settings()}</div>
      {/if}
      {#if result}
        <section class="eu-maker-result" aria-label={resultLabel}>{@render result()}</section>
      {/if}
    </div>
  {/if}
  {#if after}
    <div class="eu-maker-after">{@render after()}</div>
  {/if}
  {@render children?.()}
</div>
