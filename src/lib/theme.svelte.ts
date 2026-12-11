import type { Theme } from "#lib/types/Theme.ts";

/**
 * Must match the key read by the inline script in `src/app.html`, which
 * applies the stored theme before the first paint.
 */
const THEME_STORAGE_KEY = "magic-answers:theme";

/**
 * Browser chrome colors (`<meta name="theme-color">`) for each theme. Kept in
 * sync with the values written in `src/app.html`.
 */
const THEME_COLORS: Record<Theme, string> = {
    light: "#E9E7F2",
    dark: "#4D3076"
};

/**
 * Tells whether a value is one of the supported themes.
 *
 * @param value - Any value, typically read from storage.
 * @returns `true` when the value is `"light"` or `"dark"`.
 * @author Claude
 */
const isTheme = ( value: unknown ): value is Theme => value === "light" || value === "dark";

/**
 * Reads the theme the inline script of `src/app.html` already applied, so the
 * store starts in step with the first paint.
 *
 * @returns The applied theme, or `"light"` while prerendering.
 * @author Claude
 */
const getInitialTheme = (): Theme =>
{
    if ( typeof document === "undefined" ) return "light";

    const isDark = document.documentElement.classList.contains( "dark" );

    return isDark ? "dark" : "light";
};

/**
 * Reads the theme the visitor picked on an earlier visit.
 *
 * @returns The stored theme, or `null` when none is stored, the value is
 * unknown, or the storage cannot be read.
 * @author Claude
 */
const readStoredTheme = (): Theme | null =>
{
    try
    {
        const stored = localStorage.getItem( THEME_STORAGE_KEY );

        return isTheme( stored ) ? stored : null;
    }
    catch
    {
        return null;
    }
};

class ThemeStore
{
    value = $state<Theme>( getInitialTheme() );

    /**
     * Applies a theme to the document without remembering it.
     *
     * @param value - The theme to show.
     * @author Claude
     */
    #render( value: Theme )
    {
        this.value = value;

        if ( typeof document === "undefined" ) return;

        document.documentElement.classList.remove( "light", "dark" );
        document.documentElement.classList.add( value );

        const themeColorMetas = document.querySelectorAll<HTMLMetaElement>( "meta[name='theme-color']" );

        for ( const meta of themeColorMetas )
        {
            meta.content = THEME_COLORS[ value ];
        }
    }

    /**
     * Applies the theme chosen by the visitor and remembers it for later visits.
     *
     * @param value - The requested theme, ignored when it is not a known one.
     * @author Claude
     */
    apply( value: string )
    {
        if ( !isTheme( value ) ) return;

        this.#render( value );

        try
        {
            localStorage.setItem( THEME_STORAGE_KEY, value );
        }
        catch
        {
            /* storage unavailable, the choice only lasts for this visit */
        }
    }

    /**
     * Keeps the theme in step with other tabs and, while the visitor has not
     * picked a theme, with the system preference.
     *
     * @returns A function removing the listeners.
     */
    watch(): () => void
    {
        const media = matchMedia( "(prefers-color-scheme: dark)" );

        const handleSystemChange = ( event: MediaQueryListEvent ) =>
        {
            if ( readStoredTheme() === null )
            {
                this.#render( event.matches ? "dark" : "light" );
            }
        };

        const handleStorage = ( event: StorageEvent ) =>
        {
            if ( event.key === THEME_STORAGE_KEY && isTheme( event.newValue ) )
            {
                this.#render( event.newValue );
            }
        };

        this.#render( this.value );

        media.addEventListener( "change", handleSystemChange );
        window.addEventListener( "storage", handleStorage );

        return () =>
        {
            media.removeEventListener( "change", handleSystemChange );
            window.removeEventListener( "storage", handleStorage );
        };
    }
}

export const themeStore = new ThemeStore();
