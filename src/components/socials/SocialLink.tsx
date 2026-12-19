import { type ReactNode, useEffect } from "react"

import type { social } from "@/content/socials"

import { GithubCard } from "@/components/socials/GithubCard"
import { LinkedinCard } from "@/components/socials/LinkedinCard"
import { ResumeCard } from "@/components/socials/ResumeCard"
import { LinkPreview } from "@/components/ui/link-preview"

type SocialLinkProps = {
  social: social
  resumeSrc?: string
  children: ReactNode
  "aria-label"?: string
}

export const SocialLink = ({ social, resumeSrc, children, "aria-label": ariaLabel }: SocialLinkProps) => {
  // The resume card only mounts on hover, so warm the cache as soon as the navbar hydrates.
  useEffect(() => {
    if (social.card !== "resume" || !resumeSrc) return
    const img = new Image()
    img.src = resumeSrc
  }, [social.card, resumeSrc])

  const preview =
    social.card === "github" ? (
      <GithubCard />
    ) : social.card === "linkedin" ? (
      <LinkedinCard />
    ) : (
      <ResumeCard src={resumeSrc ?? ""} />
    )

  return (
    <LinkPreview
      url={social.href}
      target={social.name === "Resume" ? "" : "_blank"}
      preview={preview}
      aria-label={ariaLabel}
    >
      {children}
    </LinkPreview>
  )
}
