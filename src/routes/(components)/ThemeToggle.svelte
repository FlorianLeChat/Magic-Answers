<script lang="ts">
    import { Moon, Sun } from "@lucide/svelte";
    import * as m from "#lib/locales/messages.js";
    import type { Theme } from "#lib/types/Theme.ts";

    /**
     * Switch between the light and the dark theme, drawn as a sun or a moon
     * sliding along a track. The button is taller than the drawn track so the
     * touch target reaches 44px.
     *
     * @author Claude
     */
    let { theme, onToggle }: { theme: Theme; onToggle: () => void } = $props();
</script>

<button
    type="button"
    class="group -my-1.5 rounded-full py-1.5 focus-visible:outline-none"
    onclick={onToggle}
    aria-label={m.theme_toggle_aria_label()}
    aria-pressed={theme === "dark"}
>
    <span
        class="relative flex h-8 w-16 items-center overflow-hidden rounded-full px-1 border
            group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-violet-500 dark:group-focus-visible:outline-violet-300
            motion-safe:transition-colors motion-safe:duration-200 motion-reduce:transition-none
            bg-chip border-line motion-safe:group-hover:shadow-md
            dark:bg-chip-dark dark:border-transparent dark:motion-safe:group-hover:shadow-none dark:motion-safe:group-hover:bg-chip-dark-hover"
    >
        <span class="pointer-events-none absolute inset-0 dark:hidden">
            <span class="absolute bottom-0 left-3 h-3 w-6 rounded-full bg-white/60 blur-[1px]"></span>
            <span class="absolute bottom-0 left-6 h-2 w-4 rounded-full bg-white/50 blur-[1px]"></span>
            <span class="absolute bottom-0 left-9 h-3 w-6 rounded-full bg-white/60 blur-[1px]"></span>
        </span>

        <span class="pointer-events-none absolute inset-0 hidden dark:block">
            <span class="absolute left-2 top-2 size-0.5 rounded-full bg-white/60"></span>
            <span class="absolute left-6 top-1.75 size-0.5 rounded-full bg-white/50"></span>
            <span class="absolute left-10 top-2.5 size-0.5 rounded-full bg-white/60"></span>
        </span>

        <span
            class="flex size-6 items-center justify-center rounded-full shadow-sm
                motion-safe:transition-transform motion-safe:duration-300
                motion-reduce:transition-none motion-reduce:shadow-none
                motion-safe:translate-x-0 dark:motion-safe:translate-x-8
                motion-reduce:translate-x-0 dark:motion-reduce:translate-x-8
                bg-sun dark:bg-moon"
        >
            <Sun class="size-4 text-sun-ink dark:hidden" aria-hidden="true" />
            <Moon class="size-4 text-moon-ink hidden dark:block" aria-hidden="true" />
        </span>
    </span>
</button>
