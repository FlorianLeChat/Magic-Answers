<script lang="ts">
    import { Dices } from "@lucide/svelte";
    import * as m from "#lib/locales/messages.js";

    let {
        value = $bindable( "" ),
        disabled = false,
        onSubmit = () =>
        {
            /* empty */
        }
    } = $props();

    const handleSubmit = () =>
    {
        if ( !disabled )
        {
            onSubmit();
        }
    };

    const handleKeydown = ( event: KeyboardEvent ) =>
    {
        if ( event.key === "Enter" )
        {
            event.preventDefault();
            handleSubmit();
        }
    };
</script>

<input
    {disabled}
    bind:value
    type="text"
    name="search"
    class={`h-14 w-full rounded-2xl border pl-5 pr-16 text-base sm:text-sm outline-none focus-visible:ring-2 focus-visible:ring-violet-400 motion-safe:transition
       border-white/70 bg-white/80 text-zinc-800 shadow-[0_12px_40px_rgba(150,120,170,0.18)] placeholder:text-zinc-500
       dark:border-violet-300/35 dark:bg-violet-950/25 dark:text-white dark:shadow-[0_0_28px_rgba(139,92,246,0.32)] dark:placeholder:text-white/70
    ${ disabled ? "cursor-not-allowed opacity-80" : "" }`}
    placeholder={m.form_question_input_placeholder()}
    onkeydown={handleKeydown}
/>

<button
    {disabled}
    type="button"
    onclick={handleSubmit}
    class={`absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-xl motion-safe:transition
        bg-fuchsia-200 text-zinc-700 hover:bg-fuchsia-300
        dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800
    ${ disabled ? "cursor-not-allowed opacity-60" : "" }`}
    aria-label={m.form_submit_button_aria_label()}
>
    <Dices class="size-4.5" />
</button>
