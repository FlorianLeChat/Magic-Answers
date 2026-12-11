<script lang="ts">
    import "../app.css";
    import { onMount } from "svelte";
    import { asset } from "$app/paths";
    import { getLocale, getTextDirection } from "#lib/locales/runtime.js";
    import {
        PUBLIC_VERSION,
        PUBLIC_ANALYTICS_ENABLED,
        PUBLIC_ANALYTICS_ENDPOINT,
        PUBLIC_ANALYTICS_PROJECT_ID,
        PUBLIC_ANALYTICS_RESPECT_DNT,
        PUBLIC_ANALYTICS_ENVIRONMENT
    } from "$app/env/public";

    let { children } = $props();
    let canTrack = $state( false );

    /**
     * Tells whether the analytics scripts may load for this visitor.
     *
     * The recorder has no privacy option and the tracker ignores Global Privacy
     * Control, so honouring Do Not Track or GPC means never loading them. Runs
     * in `onMount` since the prerender cannot read the browser's preference.
     * The cast covers GPC, missing from TypeScript's DOM library.
     *
     * @returns `true` when the visitor sends no opt-out signal that applies.
     * @author Claude
     */
    const isTrackingAllowed = (): boolean =>
    {
        const privacyNavigator = navigator as Navigator & { globalPrivacyControl?: boolean };
        const respectOptOut = PUBLIC_ANALYTICS_RESPECT_DNT;
        const dntRequested = [ "1", "yes" ].includes( privacyNavigator.doNotTrack ?? "" );
        const gpcRequested = privacyNavigator.globalPrivacyControl === true;
        const optedOut = dntRequested || gpcRequested;

        return !( respectOptOut && optedOut );
    };

    /**
     * Sets the language and the direction of the document to the locale the
     * browser picked.
     *
     * The static build is prerendered in the base locale, then the browser
     * picks the visitor's language: the document must say which one it shows.
     *
     * @author Claude
     */
    const syncDocumentLocale = () =>
    {
        const locale = getLocale();

        document.documentElement.lang = locale;
        document.documentElement.dir = getTextDirection( locale );
    };

    onMount( () =>
    {
        canTrack = isTrackingAllowed();

        syncDocumentLocale();
    } );
</script>

<svelte:head>
    <link
        rel="icon"
        href={asset( "assets/favicons/light.png" )}
        type="image/png"
        sizes="256x256"
        media="(prefers-color-scheme: light)"
    />

    <link
        rel="icon"
        href={asset( "assets/favicons/dark.png" )}
        type="image/png"
        sizes="256x256"
        media="(prefers-color-scheme: dark)"
    />

    <link rel="manifest" href={asset( "manifest.webmanifest" )} crossorigin="use-credentials" />
    <link rel="preload" href={asset( "assets/fonts/Luciole-Regular.woff2" )} as="font" type="font/woff2" crossorigin="anonymous" />
    <link rel="preload" href={asset( "assets/fonts/Luciole-Bold.woff2" )} as="font" type="font/woff2" crossorigin="anonymous" />

    {#if PUBLIC_ANALYTICS_ENABLED && canTrack}
        <script
            src={PUBLIC_ANALYTICS_ENDPOINT + "/script.js"}
            defer
            data-errors="true"
            data-release={PUBLIC_VERSION}
            data-website-id={PUBLIC_ANALYTICS_PROJECT_ID}
            data-performance="true"
            data-environment={PUBLIC_ANALYTICS_ENVIRONMENT}
            data-do-not-track={PUBLIC_ANALYTICS_RESPECT_DNT}
            data-exclude-hash="true"
            data-exclude-search="true"
        ></script>

        <script
            src={PUBLIC_ANALYTICS_ENDPOINT + "/recorder.js"}
            defer
            data-website-id={PUBLIC_ANALYTICS_PROJECT_ID}
        ></script>
    {/if}
</svelte:head>

{@render children()}
