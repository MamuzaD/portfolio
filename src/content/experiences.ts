import type { ImageMetadata } from "astro"

import acmLogo from "@/assets/experiences/acm.png"
import aiclubLogo from "@/assets/experiences/aiclub.png"
import intellimindLogo from "@/assets/experiences/intellimind.png"
import paypalLogo from "@/assets/experiences/paypal.png"
import unlvLogo from "@/assets/experiences/unlv.png"

export type experience = {
  name: string
  src: ImageMetadata
  href: string
  role: string
  range: string
  colors: [string, string]
}

export const experiences: experience[] = [
  {
    name: "Intellimind",
    src: intellimindLogo,
    href: "https://intellimind.com",
    role: "Software Engineer Intern",
    range: "Nov 2024 - now",
    colors: ["#017BA2", "#015975"],
  },
  {
    name: "PayPal",
    src: paypalLogo,
    href: "https://paypal.com",
    role: "Fullstack Software Engineer Intern",
    range: "Summer 2026",
    colors: ["#00457C", "#0079C1"],
  },
  {
    name: "UNLV",
    src: unlvLogo,
    href: "https://unlv.edu",
    role: "CS Teaching Assistant",
    range: "Aug 2024 - May 2025",
    colors: ["#B10202", "#940202"],
  },
  {
    name: "ACM",
    src: acmLogo,
    href: "https://acm.cs.unlv.edu",
    role: "Webmaster",
    range: "July 2024 - now",
    colors: ["#B10202", "#666666"],
  },
  {
    name: "AI & Data Science Club",
    src: aiclubLogo,
    href: "https://aiclub.cs.unlv.edu",
    role: "Webmaster",
    range: "Sep 2024 - Feb 2026",
    colors: ["#F1E9DE", "#9A9494"],
  },
]
