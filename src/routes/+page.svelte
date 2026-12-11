<script lang="ts">
    import { onMount } from "svelte";
    import { asset } from "$app/paths";
    import { Code } from "@lucide/svelte";
    import * as m from "#lib/locales/messages.js";
    import { PUBLIC_VERSION } from "$app/env/public";
    import type { Theme } from "#lib/types/Theme.ts";
    import { themeStore } from "#lib/theme.svelte.ts";
    import {
        EASTER_EGG_KEYWORDS,
        LOVE_ANSWERS,
        MAGIC_ANSWERS,
        REVEAL_VARIANTS,
        type RevealVariant
    } from "#lib/data/magic-answers.ts";

    import MagicCard from "./(components)/MagicCard.svelte";
    import MagicInput from "./(components)/MagicInput.svelte";
    import ThemeToggle from "./(components)/ThemeToggle.svelte";
    import MagicSparkles from "./(components)/MagicSparkles.svelte";

    type Status = "idle" | "generating" | "revealed";

    let theme = $derived<Theme>( themeStore.value );
    let question = $state( "" );
    let answer = $state( "" );
    let status = $state<Status>( "idle" );
    let revealVariant = $state<RevealVariant>( "fade" );
    let isEasterEgg = $state( false );

    /**
     * Combining diacritical marks (U+0300 to U+036F), left behind by the NFD
     * normalisation once accented letters are split.
     */
    const COMBINING_MARKS = /[̀-ͯ]/g;

    /**
     * Picks one item at random.
     *
     * @param items - The items to pick from, never empty.
     * @returns One of the items.
     * @author Claude
     */
    const randomItem = <T>( items: readonly T[] ): T =>
    {
        const index = Math.floor( Math.random() * items.length );

        return items[ index ];
    };

    /**
     * Switches to the theme the page is not showing.
     *
     * @author Claude
     */
    const toggleTheme = () =>
    {
        const nextTheme = theme === "light" ? "dark" : "light";

        themeStore.apply( nextTheme );
    };

    /**
     * Lowercases a text and strips its accents and ligatures, so it can be
     * matched against the unaccented easter egg keywords.
     *
     * @param text - The text typed by the visitor.
     * @returns The text in lowercase ASCII letters where possible.
     * @author Claude
     */
    const normalizeText = ( text: string ): string =>
        text
            .toLowerCase()
            .replace( /œ/g, "oe" )
            .replace( /æ/g, "ae" )
            .normalize( "NFD" )
            .replace( COMBINING_MARKS, "" );

    /**
     * Tells whether a question talks about love.
     *
     * @param input - The question typed by the visitor.
     * @returns `true` when it contains one of the easter egg keywords.
     * @author Claude
     */
    const shouldTriggerEasterEgg = ( input: string ): boolean =>
    {
        const normalized = normalizeText( input );

        return EASTER_EGG_KEYWORDS.some( ( keyword ) => normalized.includes( keyword ) );
    };

    /**
     * Draws an answer for the current question and reveals it after a short,
     * random suspense. Love questions draw from the love answers instead.
     *
     * @author Claude
     */
    const askMagic = () =>
    {
        const hasQuestion = question.trim() !== "";
        const isGenerating = status === "generating";

        if ( !hasQuestion || isGenerating ) return;

        status = "generating";
        revealVariant = randomItem( REVEAL_VARIANTS );

        const isLoveQuestion = shouldTriggerEasterEgg( question );
        const answers = isLoveQuestion ? LOVE_ANSWERS : MAGIC_ANSWERS;
        const nextAnswer = randomItem( answers )();
        const delay = 1400 + Math.random() * 700;

        setTimeout( () =>
        {
            answer = nextAnswer;
            isEasterEgg = isLoveQuestion;
            status = "revealed";
        }, delay );
    };

    onMount( () => themeStore.watch() );
</script>

<div
    class="min-h-dvh flex flex-col
       pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]
       pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))]
       bg-page text-zinc-900 dark:text-white"
>
    <header class="flex items-center gap-5">
        <a
            class="relative size-9 flex items-center justify-center rounded-full motion-safe:transition
                before:absolute before:-inset-1 before:content-['']
                bg-pearl border border-line text-ink-soft hover:text-ink motion-safe:hover:shadow-md
                dark:bg-chip-dark dark:border-none dark:text-white dark:hover:bg-chip-dark-hover"
            rel="noopener noreferrer"
            href="https://github.com/FlorianLeChat/Magic-Answers"
            target="_blank"
            aria-label={m.header_github_link_aria_label()}
        >
            <Code aria-hidden="true" />
        </a>

        <ThemeToggle {theme} onToggle={toggleTheme} />
    </header>

    <main class="flex flex-1 flex-col items-center justify-center text-center">
        <img
            src={asset( "assets/favicons/light.png" )}
            alt=""
            width="84"
            height="84"
            loading="lazy"
            decoding="async"
            class="dark:hidden w-21 h-21 object-contain rounded-2xl"
        />

        <img
            src={asset( "assets/favicons/dark.png" )}
            alt=""
            width="84"
            height="84"
            loading="lazy"
            decoding="async"
            class="hidden dark:block w-21 h-21 object-contain rounded-2xl"
        />

        <h1 class="mt-10 text-[clamp(1.5rem,16vw,2.5rem)] font-medium">Magic Answers</h1>

        <p class="mt-4 text-[0.95rem] text-balance opacity-75">{m.hero_subtitle()}</p>

        <div class="relative mt-12 w-full max-w-145">
            <MagicInput bind:value={question} busy={status === "generating"} onSubmit={askMagic} />
            <MagicSparkles active={status === "generating"} />
        </div>

        <p class="sr-only" role="status">
            {#if status === "generating"}
                {m.status_generating()}
            {:else if status === "revealed"}
                {answer}
            {/if}
        </p>

        {#if status !== "idle"}
            <MagicCard {answer} visible={status === "revealed"} variant={revealVariant} easterEgg={isEasterEgg} />
        {/if}
    </main>

    <footer class="w-full pt-4 text-right text-xs leading-snug">
        {m.footer_made_with()}
        <span role="img" aria-label={m.footer_love()}>💗</span>
        <br />
        {m.footer_by()}
        <a
            class="underline decoration-dotted underline-offset-2"
            rel="noopener noreferrer"
            href="https://www.linkedin.com/in/claire-math%C3%A9-ux-ui-designer-%E2%9C%AE/"
            target="_blank"
        >
            Claire<span class="sr-only">&nbsp;{m.link_new_tab()}</span>
        </a>
        {m.footer_and()}
        <a
            class="underline decoration-dotted underline-offset-2"
            rel="noopener noreferrer"
            href="https://www.linkedin.com/in/florian-trayon/"
            target="_blank"
        >
            Florian<span class="sr-only">&nbsp;{m.link_new_tab()}</span>
        </a>
        ({PUBLIC_VERSION})
    </footer>
</div>
