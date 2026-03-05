"use client"

import * as React from "react"
import { Moon, Sun, Monitor } from "lucide-react"
import { useTheme } from "next-themes"

export function ThemeToggle({ className }: { className?: string }) {
    const { theme, setTheme, resolvedTheme } = useTheme()
    const [mounted, setMounted] = React.useState(false)

    // Ensure component is mounted to avoid hydration mismatch
    React.useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return (
            <div className={`w-10 h-10 rounded-full bg-foreground/5 animate-pulse ${className || ''}`} />
        )
    }

    const cycleTheme = () => {
        if (theme === 'system') return setTheme('light')
        if (theme === 'light') return setTheme('dark')
        return setTheme('system')
    }

    const getIcon = () => {
        if (theme === 'system') return <Monitor className="h-5 w-5" />
        if (theme === 'dark' || resolvedTheme === 'dark') return <Moon className="h-5 w-5" />
        return <Sun className="h-5 w-5" />
    }

    return (
        <button
            onClick={cycleTheme}
            className={`w-10 h-10 flex flex-shrink-0 items-center justify-center rounded-full text-foreground/70 hover:text-foreground hover:bg-foreground/10 transition-colors ${className || ''}`}
            aria-label="Toggle theme"
            title={`Current theme: ${theme}. Click to switch.`}
        >
            {getIcon()}
        </button>
    )
}

