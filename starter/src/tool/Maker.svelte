<script lang="ts">
  /*
   * The interactive tool: one Svelte component, hydrated on the start page. It shows how a tool
   * uses the suite's parts:
   *   - the state lives in the link (?d=…), read safely on arrival and kept in step after;
   *   - nothing is stored: "save" is a link, a picture or the nation's profile file;
   *   - every result has a written description;
   *   - the layout is the suite's (MakerLayout): the toolbar, the settings beside the result,
   *     and under both what leaves. This file has no <style> at all, so when the suite's
   *     arrangement changes, this tool changes with it on the next nightly update;
   *   - settings that belong together share a Section, under a heading with an icon; where
   *     they are steps to take in order, a number comes first;
   *   - the result leaves in two cards, as in Governmint: SaveShareCard (the share row and the
   *     profile file) and ExportCard (the result as text, Markdown first);
   *   - the share row, Random, downloads, toasts, "Nice." and click answers come from @eurth/style;
   *   - only tokens and eu- classes: no colour, font or spacing of its own.
   * The tool's own actions (Random, Start again) sit in its own toolbar, not in the header.
   */
  import { faMarkdown } from '@fortawesome/free-brands-svg-icons';
  import { faCheck, faFeatherPointed, faFileCode, faRotateLeft, faScaleBalanced } from '@fortawesome/free-solid-svg-icons';
  import { createProfile, getSection, setNation, type EurthProfile } from '@eurth/profile';
  import ProfileButtons from '@eurth/profile/ProfileButtons.svelte';
  import { download, fileSlug, niceWatcher, playTones, stateFromLocation, stateLink, stateToLocation, svgToPicture, toast } from '@eurth/style';
  import Downloads, { type DownloadItem } from '@eurth/style/components/Downloads.svelte';
  import ExportCard from '@eurth/style/components/ExportCard.svelte';
  import type { ExportFormat } from '@eurth/style/components/ExportPanel.svelte';
  import Icon from '@eurth/style/components/Icon.svelte';
  import MakerLayout from '@eurth/style/components/MakerLayout.svelte';
  import RandomButton from '@eurth/style/components/RandomButton.svelte';
  import SaveShareCard from '@eurth/style/components/SaveShareCard.svelte';
  import Section from '@eurth/style/components/Section.svelte';
  import { onMount } from 'svelte';
  import { STYLES, clean, compact, defaults, describe, json, markdown, plateSvg, random, type Plate } from './model';

  // Passed in by the page: browser code never imports eurth.config.mjs (see the note there).
  let { siteName, siteUrl }: { siteName: string; siteUrl: string } = $props();

  let plate = $state<Plate>({ ...defaults });
  let profile = $state<EurthProfile | null>(null);
  let ready = $state(false);
  let slider: HTMLInputElement | undefined = $state();

  const svg = $derived(plateSvg(plate));
  const picture = $derived(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  const description = $derived(describe(plate));
  // Before the page has loaded there is no address to read: the site's own, then.
  const link = $derived(stateLink(compact(plate), { base: ready ? location.href : `${siteUrl}/` }));
  // The result as text, for the Export panel: Markdown first (the forum takes it), then JSON.
  const formats: ExportFormat[] = [
    { id: 'markdown', label: 'Markdown', icon: faMarkdown, extension: 'md', type: 'text/markdown', help: 'For a post on the Eurth forum or a wiki: the motto, and its weight as a table.', make: () => markdown(plate, link) },
    { id: 'json', label: 'JSON', icon: faFileCode, extension: 'json', type: 'application/json', help: 'For other tools and spreadsheets: the plate as data, with its link.', make: () => json(plate, link) },
  ];

  // The picture itself, to keep: beside the picture, as Governmint's charts have it.
  const file = $derived(`${fileSlug(plate.nation, 'plate')}-motto`);
  const downloads: DownloadItem[] = [
    { label: 'SVG', save: () => download(svg, `${file}.svg`, 'image/svg+xml') },
    { label: 'PNG', save: async () => download(await svgToPicture(svg, { width: 1200, height: 630 }), `${file}.png`) },
  ];

  // Random only asks before it rolls when there is something to lose.
  const changed = $derived(Object.keys(compact(plate)).length > 0);
  const title = $derived(plate.nation ? `${plate.nation}: “${plate.motto}”` : `“${plate.motto}”`);

  onMount(() => {
    // A link is someone else's input: decodeState never throws, and clean() clamps every value.
    const arrived = stateFromLocation();
    if (arrived) plate = clean(arrived.value);
    ready = true;
  });

  // The address bar follows the design, so the link can be copied from there too.
  $effect(() => {
    const state = compact(plate);
    if (ready) stateToLocation(state);
  });

  // The suite's wink: "Nice." when a number settles on 69.
  const watch = niceWatcher();
  $effect(() => watch(plate.gravitas, () => slider));

  // This tool's own easter egg.
  $effect(() => {
    if (ready && plate.nation.trim().toLowerCase() === 'eurth') toast("That one's taken, but we admire the ambition.");
  });

  // The signature touch: a small chime when something is copied (silent until sound is switched on).
  const chime = () => playTones([[880, 0, 0.03], [1320, 0.06, 0.025]]);

  function startAgain() {
    plate = { ...defaults };
    toast('A clean plate.');
  }

  function loaded(next: EurthProfile) {
    profile = next;
    // Read what other tools wrote; never change their sections.
    const identity = getSection(next, 'identity');
    plate = { ...plate, nation: next.meta.nation, motto: typeof identity?.motto === 'string' && identity.motto ? clean({ m: identity.motto }).motto : plate.motto };
    toast(`${next.meta.nation || 'Your nation'} is loaded.`);
  }

  // What "Save profile" writes. This starter owns no section, so it only names the nation; a
  // real tool calls setSection(profile, '<its section>', { link, summary, … }) and leaves
  // every other section exactly as it was.
  const saved = $derived(plate.nation ? setNation(profile ?? createProfile(plate.nation), plate.nation) : profile);
</script>

<MakerLayout pin resultLabel="Your plate">
  {#snippet toolbar()}
    <RandomButton onrandom={() => (plate = random())} guard={changed} what="plate" />
    <button type="button" class={['eu-btn', changed && 'eu-btn--risky']} data-click="spin" data-tip={changed ? 'Clears your plate' : undefined} onclick={startAgain}>
      <Icon icon={faRotateLeft} /> Start again
    </button>
  {/snippet}

  {#snippet settings()}
    <Section title="The words" icon={faFeatherPointed} step={1}>
      <label class="eu-field">
        <span class="eu-label">Nation</span>
        <input class="eu-input" bind:value={plate.nation} maxlength="60" autocomplete="off" placeholder="Your nation" />
      </label>

      <label class="eu-field">
        <span class="eu-label">Motto</span>
        <input class="eu-input" bind:value={plate.motto} maxlength="80" autocomplete="off" aria-describedby="motto-help" />
        <span class="eu-help" id="motto-help">Up to 80 characters. Short ones read best.</span>
      </label>
    </Section>

    <Section title="The weight" icon={faScaleBalanced} step={2} help="How solemnly the motto is meant, and how grandly it is framed.">
      <label class="eu-field">
        <span class="eu-label">Gravitas: <output class="eu-data">{plate.gravitas}</output> out of 100</span>
        <input bind:this={slider} class="eu-range" type="range" min="0" max="100" bind:value={plate.gravitas} style:--fill="{plate.gravitas}%" />
      </label>

      <fieldset class="eu-options">
        <legend class="eu-label">Style</legend>
        <div class="eu-row">
          {#each STYLES as style (style.id)}
            <label class="eu-pill">
              <input type="radio" name="style" value={style.id} bind:group={plate.style} />
              <span class="eu-check"><Icon icon={faCheck} /></span>
              {style.name}
            </label>
          {/each}
        </div>
      </fieldset>
    </Section>
  {/snippet}

  {#snippet result()}
    <img class="eu-maker-picture" src={picture} alt={description} width="1200" height="630" />
    <p class="eu-muted" aria-hidden="true">{description}</p>
    <Downloads items={downloads} />
  {/snippet}

  <!-- Two cards, as in Governmint: "Save & share" keeps the result or passes it on; "Export"
       hands it over as text, in the formats other places take. -->
  {#snippet after()}
    <SaveShareCard
      url={link}
      {title}
      text={`${description} Made with ${siteName}.`}
      description={() => description}
      markdown={() => markdown(plate, link)}
      picture={() => svgToPicture(svg, { width: 1200, height: 630 })}
      shareHeading={plate.nation ? `Share ${plate.nation}` : 'Share your plate'}
      said={{ link: 'Link copied: the plate is in it.' }}
      oncopy={chime}
      help="The link holds the whole plate, so it brings this plate back exactly. The profile file carries your nation from one Eurth tool to the next. Nothing is kept in this browser."
    >
      <ProfileButtons profile={saved} onload={loaded} onerror={(errors) => toast(errors[0]?.message ?? "That file isn't a nation profile.")} />
    </SaveShareCard>
    <ExportCard name={file} {formats} oncopy={chime} />
  {/snippet}
</MakerLayout>
