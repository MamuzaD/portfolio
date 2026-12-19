"use client"

import {
  RiComputerFill,
  RiComputerLine,
  RiEqualizerLine,
  RiFlashlightFill,
  RiFlashlightLine,
  RiMoonFill,
  RiMoonLine,
  RiSparklingFill,
  RiSparklingLine,
  RiSunFill,
  RiSunLine,
  RiVolumeMuteFill,
  RiVolumeMuteLine,
  RiVolumeUpFill,
  RiVolumeUpLine,
} from "@remixicon/react"
import { useEffect, useState } from "react"

import { useVisualMode, visualMode } from "@/lib/lite-mode"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function SettingsMenu() {
  const [isMuted, setIsMuted] = useState(() => {
    if (typeof window === "undefined") return true
    const storedMute = localStorage.getItem("soundMuted")
    return storedMute ? storedMute === "true" : true
  })
  const [theme, setThemeState] = useState<"theme-light" | "dark" | "system">(() => {
    if (typeof window === "undefined") return "system"
    const storedTheme = localStorage.getItem("theme") as "theme-light" | "dark" | "system" | null
    return storedTheme ?? "system"
  })
  const mode = useVisualMode()

  useEffect(() => {
    localStorage.setItem("soundMuted", isMuted.toString())
    ;(window as any).soundMuted = isMuted
  }, [isMuted])

  useEffect(() => {
    const isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
    document.documentElement.classList[isDark ? "add" : "remove"]("dark")
    localStorage.setItem("theme", theme)
  }, [theme])

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          className="text-foreground hover:text-primary h-7 w-7 rounded-full bg-transparent p-0 hover:bg-transparent"
          aria-label="Settings"
        >
          <RiEqualizerLine className="size-6!" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={5} className="z-[200] w-52 rounded-2xl p-2 backdrop-blur-sm">
        <DropdownMenuLabel className="text-center">Settings</DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-muted-foreground pt-2 pb-1 text-xs font-medium tracking-wide uppercase">
            Sound
          </DropdownMenuLabel>
          <fieldset className="bg-muted/60 m-0 flex gap-1 rounded-xl border-0 p-0.5" aria-label="Sound">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Sound on"
              className={cn(
                "no-sound h-7 flex-1 gap-1.5 rounded-lg text-xs font-medium",
                !isMuted
                  ? "bg-background text-foreground shadow-md shadow-sm dark:shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setIsMuted(false)}
              aria-pressed={!isMuted}
            >
              {!isMuted ? (
                <RiVolumeUpFill className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <RiVolumeUpLine className="h-3.5 w-3.5 shrink-0" />
              )}
              On
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Sound off"
              className={cn(
                "no-sound h-7 flex-1 gap-1.5 rounded-lg text-xs font-medium",
                isMuted
                  ? "bg-background text-foreground shadow-md shadow-sm dark:shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setIsMuted(true)}
              aria-pressed={isMuted}
            >
              {isMuted ? (
                <RiVolumeMuteFill className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <RiVolumeMuteLine className="h-3.5 w-3.5 shrink-0" />
              )}
              Off
            </Button>
          </fieldset>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-muted-foreground pb-1 text-xs font-medium tracking-wide uppercase">
            Theme
          </DropdownMenuLabel>
          <fieldset className="bg-muted/60 m-0 flex gap-1 rounded-xl border-0 p-0.5" aria-label="Theme">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Light"
              className={cn(
                "h-7 w-7 flex-1 rounded-lg",
                theme === "theme-light"
                  ? "bg-background text-foreground shadow-md shadow-sm dark:shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setThemeState("theme-light")}
              aria-pressed={theme === "theme-light"}
            >
              {theme === "theme-light" ? <RiSunFill className="h-4 w-4" /> : <RiSunLine className="h-4 w-4" />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Dark"
              className={cn(
                "h-7 w-7 flex-1 rounded-lg",
                theme === "dark"
                  ? "bg-background text-foreground shadow-md shadow-sm dark:shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setThemeState("dark")}
              aria-pressed={theme === "dark"}
            >
              {theme === "dark" ? <RiMoonFill className="h-4 w-4" /> : <RiMoonLine className="h-4 w-4" />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="System"
              className={cn(
                "h-7 w-7 flex-1 rounded-lg",
                theme === "system"
                  ? "bg-background text-foreground shadow-md shadow-sm dark:shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setThemeState("system")}
              aria-pressed={theme === "system"}
            >
              {theme === "system" ? <RiComputerFill className="h-4 w-4" /> : <RiComputerLine className="h-4 w-4" />}
            </Button>
          </fieldset>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-muted-foreground pb-1 text-xs font-medium tracking-wide uppercase">
            Visuals
          </DropdownMenuLabel>
          <fieldset className="bg-muted/60 m-0 flex gap-1 rounded-xl border-0 p-0.5" aria-label="Visuals">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              title="Full visuals"
              className={cn(
                "h-7 flex-1 gap-1 rounded-lg px-1.5 text-xs font-medium",
                mode === "full"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => visualMode.set("full")}
              aria-pressed={mode === "full"}
            >
              {mode === "full" ? (
                <RiSparklingFill className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <RiSparklingLine className="h-3.5 w-3.5 shrink-0" />
              )}
              Full
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              title="Lite mode (still background, no particles)"
              className={cn(
                "h-7 flex-1 gap-1 rounded-lg px-1.5 text-xs font-medium",
                mode === "lite"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => visualMode.set("lite")}
              aria-pressed={mode === "lite"}
            >
              {mode === "lite" ? (
                <RiFlashlightFill className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <RiFlashlightLine className="h-3.5 w-3.5 shrink-0" />
              )}
              Lite
            </Button>
          </fieldset>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
