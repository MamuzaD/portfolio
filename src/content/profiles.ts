import elvenBroochUrl from "@/assets/particles/lotr/elven-brooch.webp?url"
import eyeUrl from "@/assets/particles/lotr/eye.webp?url"
import ringUrl from "@/assets/particles/lotr/ring.webp?url"
import diamondoreUrl from "@/assets/particles/minecraft/diamondore.webp?url"
import diamondswordUrl from "@/assets/particles/minecraft/diamondsword.webp?url"
import grassblockUrl from "@/assets/particles/minecraft/grassblock.webp?url"
import spidey15Url from "@/assets/particles/spider-man/spidey-15.webp?url"
import spideyPodUrl from "@/assets/particles/spider-man/spidey-pod.webp?url"
import spideySenseUrl from "@/assets/particles/spider-man/spidey-sense.webp?url"
import spideyThinkingUrl from "@/assets/particles/spider-man/spidey-thinking.webp?url"
import gandalfUrl from "@/assets/profile/gandalf.jpg?url"
import meUrl from "@/assets/profile/me.jpg?url"
import minecraftUrl from "@/assets/profile/minecraft.jpg?url"
import spidermanUrl from "@/assets/profile/spiderman.jpg?url"

export const profiles = [
  {
    name: "Me",
    path: meUrl,
    icons: [],
    audio: "",
  },
  {
    name: "Spider-Man",
    path: spidermanUrl,
    icons: [spideyPodUrl, spideySenseUrl, spideyThinkingUrl, spidey15Url],
    audio: "",
  },
  {
    name: "Minecraft",
    path: minecraftUrl,
    icons: [grassblockUrl, diamondswordUrl, diamondoreUrl],
    audio: "",
  },
  {
    name: "Gandalf",
    path: gandalfUrl,
    icons: [ringUrl, elvenBroochUrl, eyeUrl],
    audio: "",
  },
]
