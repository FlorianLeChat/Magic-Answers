# Project instructions — Magic Answers

A single page crystal ball: the visitor types a question and gets a random answer back, with a hidden set
of love answers when the question talks about love. Built with SvelteKit 3, Svelte 5 runes, TypeScript and
Tailwind CSS 4, prerendered with `adapter-static` and published to GitLab Pages.

## Stack

SvelteKit with `adapter-static`, Tailwind CSS 4 through `@tailwindcss/vite`, `@lucide/svelte` for the icons,
`@inlang/paraglide-js` for the translations. Analytics are an optional Umami instance, loaded from
`+layout.svelte` only when the environment enables it.

Tooling is ESLint with a flat config (`typescript-eslint` strict and stylistic, `@stylistic`,
`eslint-plugin-svelte`), Prettier with `prettier-plugin-svelte`, and commitlint on the conventional preset.
There is **no test runner**: the type check, the lint and the static build are what prove a change.

Husky enforces all of it, so a mistake fails a commit rather than a review:

- `pre-commit` runs `lint-staged`, which is `eslint --fix` on every staged `.js`, `.ts` and `.svelte` file.
  Expect your staged files to come back reformatted.
- `commit-msg` runs commitlint, so a message off the convention is rejected outright.
- `pre-push` runs `npm run build`, so a push cannot carry a broken build.

## Language

- Code, comments, JSDoc, commit messages and this file are written in **English**.
- Everything the visitor sees goes through the Paraglide message catalogue, in French and in English: page
  copy, labels, `aria-label`, `alt` text, status messages. The catalogue lives in `locales/en.json` (the base
  locale) and `locales/fr.json`, compiled into `src/lib/locales/` (generated, never edited by hand). A
  component calls its strings through `import * as m from "#lib/locales/messages.js"`, never an inline literal.
- Add every key to **both** files, in the same order, in the blank line separated group it belongs to rather
  than at the end of the file.
- Message ids are `snake_case`, namespaced by the area that owns them (`header_*`, `form_*`, `theme_*`).
- The answers are numbered keys, `magic_answer_NN` and `love_answer_NN`, collected by prefix in
  `src/lib/data/magic-answers.ts`. Adding an answer means adding the next number in both locales, nothing
  else: keep the two digit padding so the sort keeps the numbering order.
- `EASTER_EGG_KEYWORDS` is the one deliberate exception to the catalogue: it is matched against the input
  whatever the display locale, so it stays a raw list of French and English keywords, written without
  accents since the input is normalised before the match.
- The locale is chosen by `strategy: [ "preferredLanguage", "baseLocale" ]` in `vite.config.ts`: the browser
  language, then English. A prerendered page always bakes the base locale; the client swaps on hydration,
  and `+layout.svelte` sets `lang` and `dir` on `<html>` in `onMount` to match.
- The title and the descriptions (`description`, `og:description`, `twitter:description`) stay in English in
  `app.html`, beside the authors, keywords, Open Graph and Twitter tags and theme colours: none is translated.
- French `!` and `?` are preceded by a narrow no-break space (U+202F) so they never wrap alone.

## Content typography

- **Never use an em dash `—` or an en dash `–`** in the answers or any other copy. Use a comma, a colon, or
  split the sentence.
- **Never use the typographic apostrophe `’` or curly quotes**, anywhere: catalogue, code, comments, docs.
  Write the straight apostrophe `'`.

## Comments and JSDoc

Document functions, and especially exported functions, with a JSDoc block covering parameters (`@param`) and
return value (`@returns`). Close blocks written by the assistant with `@author Claude`.

Documentation lives in the JSDoc of declarations. **No inline comment** (`//`, `/* */` inside a body,
`<!-- -->` in markup or a style block) is written beside the lines of a change or a fix to explain a choice of
design, layout, wording or behaviour: when a decision needs recording, it goes in the JSDoc of the enclosing
function. The one exception is a technical trap, a line that looks wrong and would be "fixed" into a bug
without its comment: a browser quirk, an API that behaves unexpectedly, a cast the types cannot express.

**No HTML comment** (`<!-- -->`) exists anywhere in the markup, technical traps included: a reason that
matters goes in the JSDoc of the script or the function behind it.

Never add a comment that repeats what the code or the JSDoc above it already says, and never narrate a change
("now uses", "used to", "added for"): the git history owns that. Commented out code goes, and so does a
comment that would still be true if the code changed underneath it.

Before finishing a change, reread the diff for the comments it added and delete the ones that fail the rule
above.

```ts
/**
 * Counts the words in a single string, ignoring surrounding whitespace.
 *
 * @param value - The text to measure.
 * @returns The number of whitespace-separated words.
 * @author Claude
 */
const countWords = ( value: string ): number =>
{
    const trimmed = value.trim();
    if ( trimmed === "" ) return 0;

    return trimmed.split( /\s+/ ).length;
};
```

## Prefer arrow functions

Use `const name = ( args ): Return => ...` for every standalone function. Class methods keep the regular
method syntax. Do not use `function` declarations.

## Clarity over shortcuts

Readability wins over terseness. Extract long expressions and complex conditions into a named variable, then
use it, rather than inlining everything. A named boolean beats a clever condition.

```ts
const hasQuestion = question.trim() !== "";
const isBusy = status === "generating";

if ( !hasQuestion || isBusy ) return;
```

Rather than:

```ts
if ( !question.trim() || status === "generating" ) return;
```

## Code style

ESLint enforces a distinctive house style, so write it by hand rather than discovering it through a failed
commit:

- Four spaces for indentation, LF line endings, final newline, 120 column limit (`.editorconfig`).
- Allman braces, on their own line. Double quotes everywhere. Semicolons always. No trailing comma, ever.
- Spaces inside parentheses, brackets and template placeholders: `foo( bar )`, `[ 1, 2 ]`, `` `${ value }` ``.
- `type` rather than `interface`, one shared type per file in `src/lib/types/`.
- Imports through the `#lib` subpath import, always with the extension: `#lib/theme.svelte.ts`.

### Imports

Imports form a **staircase**: ordered from the shortest statement to the longest, whatever the module they
come from, type imports included. A statement spanning several lines is the tallest step there is, so it
closes its group. A side effect import, `import "../app.css";`, stays at the top, since its position decides
when it runs. A blank line starts a new staircase, which is how the components of a page sit apart from its
other imports. Nothing enforces it, so keep it by hand when adding one.

```ts
import { onMount } from "svelte";
import { asset } from "$app/paths";
import * as m from "#lib/locales/messages.js";
import { themeStore } from "#lib/theme.svelte.ts";
```

Before considering work finished, run, in order, and fix any error:

```bash
npm run check
npm run lint
```

For anything touching rendering, routing, `app.html`, the environment or the dependencies, also run
`npm run build`: the prerender is the real test of a static site.

`npm run format` runs Prettier over the whole codebase. Reach for it on a file you rewrote, not on a two
line edit: it drowns the real change in the diff.

## Svelte 5 conventions

- Runes only: `$state`, `$derived`, `$derived.by`, `$effect`, `$props`, `$bindable`. No `export let`, no `$:`,
  no `writable` store, no `$store` autosubscription.
- Shared state lives in `src/lib/*.svelte.ts` as a class holding `$state` fields, exported as a singleton.
  `src/lib/theme.svelte.ts` is the model to follow.
- Reach for `$derived` before `$effect`. An effect that only writes derived looking values is a smell.
- Never touch `localStorage`, `document`, `window` or `navigator` during rendering, only from `onMount` or
  `$effect`: the page is prerendered, so the first render has none of them.
- `localStorage` keys are namespaced `magic-answers:`. Currently only `magic-answers:theme`, also read by the
  inline script of `app.html` before the first paint: the two must stay in step.

## Static build

The site is prerendered and served as flat files. Nothing may require a server at runtime.

- There is no `+page.server.ts` and no `+server.ts`. `+layout.ts` sets `prerender = true`.
- Environment variables are declared in `src/env.ts` and imported from `$app/env/public`. They are `static`,
  inlined at build time, so changing one means rebuilding. Every variable is `PUBLIC_` prefixed, and every
  feature backed by one renders nothing when it is empty or disabled.
- Internal paths and assets go through `asset()` and `resolve()` from `$app/paths`, since the site is served
  under `BASE_PATH` on GitLab Pages.
- The single `@ts-expect-error` in `vite.config.ts` covers that base path option and predates the rule below;
  it is not a precedent.

## Styling

- Tailwind utility classes in the markup. A component writes a `<style lang="postcss">` block only for what
  utilities cannot express (layered gradients, keyframes), opened with `@reference "../../app.css";` so
  `@apply` sees the theme, as `MagicCard.svelte` and `MagicSparkles.svelte` do. The `postcss` language keeps
  `svelte-check` from validating Tailwind's at-rules as plain CSS.
- `src/app.css` keeps only what is global: the Tailwind import, the `dark` custom variant, the palette as
  `@theme` tokens, the `bg-page` backdrop utility, the base layer (cursor, focus ring, selection, caret) and
  the `@font-face` of Luciole.
- **Never write a colour literal in a class list** (`bg-[#4d3076]`): name it as a token in the `@theme` of
  `src/app.css` and use the generated class (`bg-chip-dark`). The chip colours are also the `theme-color` of
  `app.html` and `THEME_COLORS` in `src/lib/theme.svelte.ts`: the three must stay in step. Gradients written
  in a component's style block may keep their literal stops.
- Both themes are a `dark` class on `<html>`, toggled by `themeStore`: every colour written for the light
  theme gets its `dark:` counterpart in the same class list, or a `:global(html.dark)` rule in a style block.
- Motion is opt in: animate behind `motion-safe:` or `prefers-reduced-motion: no-preference`, and give the
  reduced motion case its still state.
- Icons come from `@lucide/svelte`. An icon next to a visible label is `aria-hidden="true"`; an icon standing
  alone needs an accessible name on its control.

## Semantic HTML

Prefer the element that carries the meaning: `<main>`, `<header>`, `<footer>`, `<nav>`, `<section>`,
`<button>` for actions and `<a>` for navigation, never the reverse, `<output>` for a dynamically updated
value, `<p>` for text. A `<div>` or a `<span>` is for layout and styling only.

Every interactive control carries an accessible name. Keep touch targets at 44 pixels, focus rings visible,
and contrast at WCAG AA in both themes. External links carry `rel="noopener noreferrer"` with
`target="_blank"`, and their accessible name says they open a new tab.

## Component decomposition

Prefer splitting into smaller components rather than growing a single file. Extract a sub-component as soon
as a section has its own clear responsibility or the file grows long enough to be awkward to navigate.

Components of the page live beside it, in `src/routes/(components)/`, PascalCase filename, and are imported
relatively. A component reused outside that page moves to `src/lib/components/`.

## Review your own change before calling it finished

The commands prove the change runs. They prove nothing about what it leaves behind, so reread the diff and
answer each of these, however small the change.

- **Dead code.** Anything the change orphaned goes with it: a helper nothing calls, an export used only in
  its own module, a type nothing annotates, a Paraglide key no component reads (delete it from both
  locales).
- **Comments.** Apply [Comments and JSDoc](#comments-and-jsdoc): no inline comment unless it guards a
  technical trap, no HTML comment at all.
- **Accessibility.** Labels, `aria-*`, keyboard reach, focus handling and reduced motion for everything
  touched.
- **Performance.** Avoidable re-renders, effects re-running on every keystroke, timers and listeners not
  cleaned up.

Two rules with no exception:

- **No suppression comment.** No `svelte-ignore`, no `eslint-disable`, no `@ts-ignore`, no
  `@ts-expect-error`, and no rule switched off in a config to the same end. A warning describes the markup or
  the types; the fix is to change what is described.
- **No hardcoded user facing sentence.** See [Language](#language).

## Audit a large change for security and performance

A large change (a new feature, a new external call or script, a new dependency, a change to the build, to
`app.html` or to the analytics) gets a read only audit before it is called finished. Report each finding with
`file:line`, severity and suggested fix, even when nothing is wrong:

- **Security**: the visitor's input reaching an HTML, URL or style sink (`{@html}`, `href`, `src`, `style`);
  third party scripts and the origins the page talks to; the analytics still honouring Do Not Track and
  Global Privacy Control; `npm audit --omit=dev`.
- **Performance**: chunk sizes from `npm run build`, anything eagerly bundled that could load lazily through
  a dynamic `import()`, the weight of images and fonts in `static/assets/`.

Fix what the change introduced. Report the rest to the user rather than widening the change.

## Planning before implementation

For any non trivial request (new feature, refactor, multi file change), draft a plan first: the steps, the
files impacted and the open design decisions. Share it and wait for approval before writing code, and adjust
the plan, not just the code, if the approach changes midway. Typo fixes and one line corrections go straight
to the edit.

## Preview and dev server

**Never start a dev or preview server**: no `npm run dev`, no `npm run preview`, no `preview_start`. The user
runs it. Verification is `npm run check`, `npm run lint` and `npm run build`.

## Commits

Conventional Commits (commitlint), `type(scope): description`, lowercase, no trailing period:

```
feat(answers): add a reveal animation variant
fix(theme): persist the chosen color theme across visits
```

End every commit message with the model attribution line of the model in use, for example:

```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

Do not commit or push unless asked.

## Structure

```
locales/
    .inlang/                    inlang project settings
    en.json                     message catalogue, base locale
    fr.json                     message catalogue, French
src/
    app.css                     Tailwind entry, dark variant, palette tokens, backdrop, base layer, Luciole
    app.html                    shell, locale independent meta tags, pre paint theme script
    env.ts                      environment variables, public and static
    hooks.ts                    de-localizes the URL before SvelteKit's routing
    hooks.server.ts             Paraglide middleware, %paraglide.lang% and %paraglide.dir%
    lib/
        data/magic-answers.ts   answers collected from the catalogue, love keywords, reveal variants
        locales/                generated by Paraglide, never hand edited
        theme.svelte.ts         colour theme store, persisted in localStorage
        types/                  one type per file
    routes/
        (components)/           the page's components: card, input, sparkles, theme toggle
        +layout.svelte          favicons, manifest, font preload, page language, analytics
        +layout.ts              prerender option
        +page.svelte            the whole site: header, question, answer, footer
static/
    assets/favicons/            light and dark icons
    assets/fonts/               self hosted Luciole
    assets/images/              Open Graph image
    manifest.webmanifest        installed site
```
