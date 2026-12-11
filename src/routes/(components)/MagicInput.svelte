<script lang="ts">
    import { Dices } from "@lucide/svelte";
    import * as m from "#lib/locales/messages.js";

    let {
        value = $bindable( "" ),
        busy = false,
        onSubmit
    }: {
        value?: string;
        busy?: boolean;
        onSubmit: () => void;
    } = $props();

    let field = $state<HTMLInputElement>();

    /**
     * Submits the question unless an answer is already being generated.
     *
     * While busy, the field stays focusable (read-only instead of disabled) so
     * keyboard and screen reader users keep their place. On a touch screen the
     * field lets go of the focus once a question is sent, which closes the
     * virtual keyboard that would otherwise cover the answer; a physical
     * keyboard keeps the focus in the field to ask again.
     *
     * @param event - The form submission, kept from reloading the page.
     * @author Claude
     */
    const handleSubmit = ( event: SubmitEvent ) =>
    {
        event.preventDefault();

        if ( busy ) return;

        const hasQuestion = value.trim() !== "";
        const isTouchScreen = matchMedia( "(pointer: coarse)" ).matches;

        if ( hasQuestion && isTouchScreen )
        {
            field?.blur();
        }

        onSubmit();
    };
</script>

<form class="relative" onsubmit={handleSubmit} aria-busy={busy}>
    <label for="magic-question" class="sr-only">{m.form_question_input_label()}</label>

    <input
        bind:value
        bind:this={field}
        id="magic-question"
        type="text"
        name="question"
        readonly={busy}
        autocomplete="off"
        enterkeyhint="send"
        class={`h-14 w-full rounded-2xl border pl-5 pr-16 text-base sm:text-sm outline-none focus-visible:ring-2 focus-visible:ring-violet-500 motion-safe:transition
           border-field-line bg-white/80 text-zinc-800 shadow-field placeholder:text-zinc-500
           dark:border-violet-300/60 dark:bg-violet-950/25 dark:text-white dark:shadow-field-glow dark:placeholder:text-white/70 dark:focus-visible:ring-violet-300
        ${ busy ? "cursor-progress" : "" }`}
        placeholder={m.form_question_input_placeholder()}
    />

    <button
        type="submit"
        aria-disabled={busy}
        class={`absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-xl motion-safe:transition
            before:absolute before:-inset-1.5 before:content-['']
            bg-fuchsia-200 text-zinc-700 hover:bg-fuchsia-300
            dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800
        ${ busy ? "cursor-progress opacity-60" : "" }`}
        aria-label={m.form_submit_button_aria_label()}
    >
        <Dices class="size-4.5" aria-hidden="true" />
    </button>
</form>
