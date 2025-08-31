// Dark theme is forced globally in layout; these are kept as stubs to avoid build errors.
export function ThemeProvider({ children }: { children: React.ReactNode }) { return children as any }
export function useTheme() { return { theme: 'dark', toggle: () => {} } as const }
