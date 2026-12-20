const CLICK_SOUNDS = ["/sounds/click1.wav", "/sounds/click2.wav", "/sounds/click3.wav", "/sounds/click4.wav"]

declare global {
  interface Window {
    soundMuted?: boolean
  }
}

let audio: HTMLAudioElement | null = null

function isSoundMuted(): boolean {
  if (typeof window === "undefined") return true
  if (window.soundMuted !== undefined) return window.soundMuted
  return localStorage.getItem("soundMuted") !== "false"
}

export function playClickSound(volume = 1): void {
  if (isSoundMuted()) return

  audio ??= new Audio()
  audio.src = CLICK_SOUNDS[Math.floor(Math.random() * CLICK_SOUNDS.length)]
  audio.volume = volume
  void audio.play().catch(() => {})
}
