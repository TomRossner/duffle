/** Light, dark, or follow the device. Kept per device in a cookie so the server renders the right one, with no flash. */
export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_COOKIE = "duffle-theme";

/** The browser bar colour for each look; matches --background in globals.css. */
export const THEME_COLORS = { light: "#f5faf7", dark: "#0f1c19" } as const;

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

/** The value for `data-theme` on <html>: nothing in system mode, so the CSS follows the device. */
export function themeAttribute(theme: Theme): "light" | "dark" | undefined {
  return theme === "system" ? undefined : theme;
}
