'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'

const COLOR_THEMES = [
  { id: 'zinc', label: 'Zinc' },
  { id: 'blue', label: 'Blue' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'violet', label: 'Violet' },
  { id: 'polaris', label: 'Polaris' },
] as const

type ColorTheme = (typeof COLOR_THEMES)[number]['id']

const COLOR_THEME_KEY = 'bwe-color-theme'

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const [colorTheme, setColorTheme] = useState<ColorTheme>('zinc')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem(COLOR_THEME_KEY) as ColorTheme | null
    if (saved) applyColorTheme(saved)
  }, [])

  function applyColorTheme(ct: ColorTheme) {
    document.documentElement.setAttribute('data-theme', ct)
    localStorage.setItem(COLOR_THEME_KEY, ct)
    setColorTheme(ct)
  }

  if (!mounted) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-lg text-xs">
      <p className="font-medium text-muted-foreground uppercase tracking-wider">Theme</p>
      <div className="flex gap-1.5">
        {COLOR_THEMES.map((ct) => (
          <button
            key={ct.id}
            onClick={() => applyColorTheme(ct.id)}
            className={`rounded-md px-2 py-1 transition-colors ${
              colorTheme === ct.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent'
            }`}
          >
            {ct.label}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5 pt-1 border-t">
        <button
          onClick={() => setTheme('light')}
          className={`rounded-md px-2 py-1 flex-1 transition-colors ${
            theme === 'light'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent'
          }`}
        >
          Light
        </button>
        <button
          onClick={() => setTheme('dark')}
          className={`rounded-md px-2 py-1 flex-1 transition-colors ${
            theme === 'dark'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent'
          }`}
        >
          Dark
        </button>
      </div>
    </div>
  )
}
