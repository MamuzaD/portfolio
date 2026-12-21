import type { IconName } from "@/icons"

export type social = {
  name: string
  href: string
  icon: IconName
  card: "github" | "linkedin" | "resume"
}

export const linkedinUrl = "https://linkedin.com/in/daniel-mamuza"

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
    href: linkedinUrl,
    card: "linkedin",
  },
  {
    name: "Resume",
    icon: "file-document-outline",
    href: "/resume",
    card: "resume",
  },
]
