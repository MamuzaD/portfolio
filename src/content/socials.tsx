import { RiMailFill, RiLinkedinBoxFill } from "@remixicon/react"

import type { IconName } from "@/icons"

export type social = {
  name: string
  href: string
  icon: IconName
  card: "github" | "linkedin" | "resume"
}

type reachout = {
  name: string
  href: string
  icon: React.ReactElement
}

export const socials: social[] = [
  {
    name: "GitHub",
    icon: "github",
    href: "https://github.com/mamuzad",
    card: "github",
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    href: "https://linkedin.com/in/daniel-mamuza",
    card: "linkedin",
  },
  {
    name: "Resume",
    icon: "file-document-outline",
    href: "/resume",
    card: "resume",
  },
]

export const reachouts: reachout[] = [
  {
    name: "hello@danielmamuza.com",
    icon: <RiMailFill />,
    href: "mailto:hello@danielmamuza.com",
  },
  {
    name: "in/daniel-mamuza",
    icon: <RiLinkedinBoxFill />,
    href: "https://linkedin.com/in/daniel-mamuza",
  },
]
