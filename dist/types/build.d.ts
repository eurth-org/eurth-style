/**
 * @typedef {object} Tool
 * @property {string} id       Its subdomain, and its key everywhere: 'flag' for flag.eurth.org.
 * @property {'tool' | 'hub' | 'site'} kind
 * @property {string} name
 * @property {string} url
 * @property {string} pitch    One line, no full stop.
 * @property {string} launch   ISO time with offset.
 * @property {number} [door]   Its door in the advent calendar.
 */
/**
 * A picture for a page layout (GlossaryPage, GalleryPage): a file or data address with its
 * description, or SVG the tool drew itself.
 * @typedef {{ src: string, alt: string, width?: number, height?: number } | { svg: string, alt?: string }} PageArt
 */
/**
 * A term of a glossary (GlossaryPage).
 * @typedef {object} GlossaryTerm
 * @property {string} term          The word: "Gravitas".
 * @property {string} definition    What it means, in a sentence or two.
 * @property {string} [id]          Its id on the page, to link to; made from the term if left out.
 * @property {string | string[]} [also]  Other names for the same thing.
 * @property {string[]} [see]       Ids of related terms on the same page.
 * @property {PageArt} [art]        A small picture, where one helps.
 */
/**
 * A group of a glossary's terms, under a heading of its own.
 * @typedef {{ title: string, id?: string, intro?: string, terms: GlossaryTerm[] }} GlossaryGroup
 */
/**
 * A tile of a gallery (GalleryPage): a template, an example, a preset.
 * @typedef {object} GalleryItem
 * @property {string} name          Its name: "A calm republic".
 * @property {string} href          Where it opens: the maker with this design in its link.
 * @property {string} [note]        A line about it.
 * @property {string} [id]          Its id on the page.
 * @property {PageArt} [art]        Its picture.
 */
/**
 * A group of a gallery's tiles, under a heading of its own.
 * @typedef {{ title: string, id?: string, intro?: string, items: GalleryItem[] }} GalleryGroup
 */
/**
 * What a written page ends with: one thing to do next. false leaves it out.
 * @typedef {false | { title?: string, text?: string, href?: string, label?: string }} PageNext
 */
/**
 * An id for a place on a page, from its words: "Grand style" becomes "grand-style".
 * @param {string} words
 */
export function pageId(words: string): string;
/**
 * The moment this build counts as "now". The launch workflow sets EURTH_BUILD_TIME to the
 * door's time, builds ahead of it and deploys when it arrives; every other build uses the clock
 * of the machine that builds.
 */
export function buildTime(): Date;
/** Every tool, launched or not. For the hub's locked doors and for tests; never print names from it. @returns {Tool[]} */
export function everyTool(): Tool[];
/** @param {string} id @returns {Tool | undefined} */
export function findTool(id: string): Tool | undefined;
/** @param {Tool} tool @param {Date} [at] */
export function hasLaunched(tool: Tool, at?: Date): boolean;
/** The tools and sites whose launch date has passed, in tools.json's order. @param {Date} [at] */
export function launchedTools(at?: Date): Tool[];
/** Not launched yet: what no page may mention. @param {Date} [at] */
export function unlaunchedTools(at?: Date): Tool[];
/** Whether pages may link to GitHub yet. @param {Date} [at] */
export function githubLinksAllowed(at?: Date): boolean;
/**
 * A tool's own facts, checked once so mistakes show at build time.
 * @param {Site} site
 * @returns {Site & { host: string }}
 */
export function defineSite(site: Site): Site & {
    host: string;
};
/**
 * A page's <title>: the start page carries the site's own; every other page its name, then the site's.
 * @param {Site} site @param {string} path @param {string} [title]
 */
export function pageTitle(site: Site, path: string, title?: string): string;
/** Eurth itself: the publisher of every tool. */
export function organization(): {
    '@context': string;
    '@type': string;
    '@id': string;
    name: string;
    url: string;
    description: string;
    foundingDate: string;
};
/** The site, on every page. @param {Site} site */
export function webSite(site: Site): {
    '@context': string;
    '@type': string;
    '@id': string;
    name: string;
    url: string;
    description: string;
    inLanguage: string;
    publisher: {
        '@id': string;
    };
};
/**
 * The maker: a free application that runs in the browser.
 * @param {Site} site
 * @param {{ featureList?: string[], screenshot?: string }} [more]
 */
export function webApplication(site: Site, more?: {
    featureList?: string[];
    screenshot?: string;
}): {
    featureList?: string[];
    screenshot?: string;
    '@context': string;
    '@type': string;
    '@id': string;
    name: string;
    url: string;
    description: string;
    applicationCategory: string;
    operatingSystem: string;
    browserRequirements: string;
    isAccessibleForFree: boolean;
    offers: {
        '@type': string;
        price: string;
        priceCurrency: string;
    };
    inLanguage: string;
    publisher: {
        '@id': string;
    };
};
/**
 * The trail from the start page to this one.
 * @param {Site} site
 * @param {{ name: string, path: string }[]} trail below the start page, in order
 */
export function breadcrumbs(site: Site, trail: {
    name: string;
    path: string;
}[]): {
    '@context': string;
    '@type': string;
    itemListElement: {
        '@type': string;
        position: number;
        name: string;
        item: string;
    }[];
};
/**
 * A glossary. Each term's anchor is its id on the page.
 * @param {Site} site
 * @param {{ name: string, path: string, terms: { id: string, term: string, definition: string }[] }} glossary
 */
export function definedTermSet(site: Site, { name, path, terms }: {
    name: string;
    path: string;
    terms: {
        id: string;
        term: string;
        definition: string;
    }[];
}): {
    '@context': string;
    '@type': string;
    '@id': string;
    name: string;
    url: string;
    inLanguage: string;
    hasDefinedTerm: {
        '@type': string;
        '@id': string;
        name: string;
        description: string;
        url: string;
        inDefinedTermSet: string;
    }[];
};
/**
 * Questions and answers shown on the page.
 * @param {{ q: string, a: string }[]} faq
 */
export function faqPage(faq: {
    q: string;
    a: string;
}[]): {
    '@context': string;
    '@type': string;
    mainEntity: {
        '@type': string;
        name: string;
        acceptedAnswer: {
            '@type': string;
            text: string;
        };
    }[];
};
/**
 * A written page (a guide), with the day it was last brought up to date.
 * @param {Site} site
 * @param {{ headline: string, path: string, description: string, updated: string }} article updated: YYYY-MM-DD
 */
export function article(site: Site, { headline, path, description, updated }: {
    headline: string;
    path: string;
    description: string;
    updated: string;
}): {
    '@context': string;
    '@type': string;
    headline: string;
    description: string;
    url: string;
    dateModified: string;
    inLanguage: string;
    author: {
        '@id': string;
    };
    publisher: {
        '@id': string;
    };
};
/**
 * @typedef {object} Site
 * @property {string} id           The tool's id in tools.json ('flag'); for a site that isn't a tool, its subdomain.
 * @property {string} name         Title Case: "Flagwright".
 * @property {string} url          "https://flag.eurth.org", no slash at the end.
 * @property {string} title        The start page's title: "<Name>: free online <thing> maker for worldbuilders".
 * @property {string} description  The start page's description, and the default for pages without their own.
 * @property {string} tagline      A few words: "Flags made to fly".
 * @property {{ href: string, label: string, icon?: import('@fortawesome/free-solid-svg-icons').IconDefinition | import('./line-md.js').LineIcon }[]} pages
 *   The tool's own pages for the header, start page first. The usual ones (/, /guide/, /glossary/, /templates/, /examples/) have an icon already; give any other page one.
 * @property {string} repo         "https://github.com/eurth-org/eurth-flag".
 * @property {string} ogAlt        What the sharing image shows, in a sentence.
 * @property {string} [category]   schema.org applicationCategory (default "DesignApplication").
 * @property {boolean} [sound]     The tool makes a sound somewhere: the footer then offers the sound switch.
 * @property {string} [llms]       Extra lines for llms.txt, as Markdown.
 * @property {false | string | string[]} [about]
 *   What the tool does, for the About window that comes with every page: a paragraph, or a few. Left out, the
 *   description stands in. false leaves the suite's About out altogether (its pill, its "?" button and the ? key).
 * @property {{ keys: string | string[], does: string }[]} [keys]
 *   The tool's own keyboard shortcuts, listed in About: `{ keys: 'R', does: 'A random flag' }`, or several keys
 *   pressed together, `{ keys: ['Mod', 'Z'], does: 'Undo' }` ("Mod" is shown as Ctrl, or ⌘ on an Apple device).
 * @property {boolean} [makes]     false for a site that makes nothing to keep (documentation): About then says nothing of links.
 * @property {string} [keeps]
 *   Only for a site that can't promise "no cookies or accounts" (the Big Fat Quiz: staff sign in). What it needs and
 *   keeps, in full sentences: which account, which cookies and for how long, what is saved and where. It takes the
 *   place of that promise, and of "lives in its link", in the footer, in About and in llms.txt.
 * @property {boolean} [scrollLine] false leaves out the suite's scroll line, for a tool that draws its own (Governmint's section bar).
 */
/** From this moment pages may link to GitHub; before it, none does. */
export const GITHUB_FROM: "2026-12-25T00:00:00+01:00";
export namespace EURTH {
    let home: "https://eurth.org";
    let join: "https://eurth.org/signup";
    let forums: "https://eurth.org";
    let map: "https://map.eurth.org";
    let news: "https://news.eurth.org";
    let status: "https://status.eurth.org";
    let orioni: "https://eurth.org/u/orioni";
}
export type Tool = {
    /**
     * Its subdomain, and its key everywhere: 'flag' for flag.eurth.org.
     */
    id: string;
    kind: "tool" | "hub" | "site";
    name: string;
    url: string;
    /**
     * One line, no full stop.
     */
    pitch: string;
    /**
     * ISO time with offset.
     */
    launch: string;
    /**
     * Its door in the advent calendar.
     */
    door?: number | undefined;
};
/**
 * A picture for a page layout (GlossaryPage, GalleryPage): a file or data address with its
 * description, or SVG the tool drew itself.
 */
export type PageArt = {
    src: string;
    alt: string;
    width?: number;
    height?: number;
} | {
    svg: string;
    alt?: string;
};
/**
 * A term of a glossary (GlossaryPage).
 */
export type GlossaryTerm = {
    /**
     * The word: "Gravitas".
     */
    term: string;
    /**
     * What it means, in a sentence or two.
     */
    definition: string;
    /**
     * Its id on the page, to link to; made from the term if left out.
     */
    id?: string | undefined;
    /**
     * Other names for the same thing.
     */
    also?: string | string[] | undefined;
    /**
     * Ids of related terms on the same page.
     */
    see?: string[] | undefined;
    /**
     * A small picture, where one helps.
     */
    art?: PageArt | undefined;
};
/**
 * A group of a glossary's terms, under a heading of its own.
 */
export type GlossaryGroup = {
    title: string;
    id?: string;
    intro?: string;
    terms: GlossaryTerm[];
};
/**
 * A tile of a gallery (GalleryPage): a template, an example, a preset.
 */
export type GalleryItem = {
    /**
     * Its name: "A calm republic".
     */
    name: string;
    /**
     * Where it opens: the maker with this design in its link.
     */
    href: string;
    /**
     * A line about it.
     */
    note?: string | undefined;
    /**
     * Its id on the page.
     */
    id?: string | undefined;
    /**
     * Its picture.
     */
    art?: PageArt | undefined;
};
/**
 * A group of a gallery's tiles, under a heading of its own.
 */
export type GalleryGroup = {
    title: string;
    id?: string;
    intro?: string;
    items: GalleryItem[];
};
/**
 * What a written page ends with: one thing to do next. false leaves it out.
 */
export type PageNext = false | {
    title?: string;
    text?: string;
    href?: string;
    label?: string;
};
export type Site = {
    /**
     * The tool's id in tools.json ('flag'); for a site that isn't a tool, its subdomain.
     */
    id: string;
    /**
     * Title Case: "Flagwright".
     */
    name: string;
    /**
     * "https://flag.eurth.org", no slash at the end.
     */
    url: string;
    /**
     * The start page's title: "<Name>: free online <thing> maker for worldbuilders".
     */
    title: string;
    /**
     * The start page's description, and the default for pages without their own.
     */
    description: string;
    /**
     * A few words: "Flags made to fly".
     */
    tagline: string;
    /**
     *   The tool's own pages for the header, start page first. The usual ones (/, /guide/, /glossary/, /templates/, /examples/) have an icon already; give any other page one.
     */
    pages: {
        href: string;
        label: string;
        icon?: import("@fortawesome/free-solid-svg-icons").IconDefinition | import("./line-md.js").LineIcon;
    }[];
    /**
     * "https://github.com/eurth-org/eurth-flag".
     */
    repo: string;
    /**
     * What the sharing image shows, in a sentence.
     */
    ogAlt: string;
    /**
     * schema.org applicationCategory (default "DesignApplication").
     */
    category?: string | undefined;
    /**
     * The tool makes a sound somewhere: the footer then offers the sound switch.
     */
    sound?: boolean | undefined;
    /**
     * Extra lines for llms.txt, as Markdown.
     */
    llms?: string | undefined;
    /**
     * What the tool does, for the About window that comes with every page: a paragraph, or a few. Left out, the
     * description stands in. false leaves the suite's About out altogether (its pill, its "?" button and the ? key).
     */
    about?: string | false | string[] | undefined;
    /**
     * The tool's own keyboard shortcuts, listed in About: `{ keys: 'R', does: 'A random flag' }`, or several keys
     * pressed together, `{ keys: ['Mod', 'Z'], does: 'Undo' }` ("Mod" is shown as Ctrl, or ⌘ on an Apple device).
     */
    keys?: {
        keys: string | string[];
        does: string;
    }[] | undefined;
    /**
     * false for a site that makes nothing to keep (documentation): About then says nothing of links.
     */
    makes?: boolean | undefined;
    /**
     * Only for a site that can't promise "no cookies or accounts" (the Big Fat Quiz: staff sign in). What it needs and
     * keeps, in full sentences: which account, which cookies and for how long, what is saved and where. It takes the
     * place of that promise, and of "lives in its link", in the footer, in About and in llms.txt.
     */
    keeps?: string | undefined;
    /**
     * false leaves out the suite's scroll line, for a tool that draws its own (Governmint's section bar).
     */
    scrollLine?: boolean | undefined;
};
export { ref, wikipedia } from "./ref.js";
