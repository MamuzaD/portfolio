import AppleIcon from "./apple.svg"
import LinkIcon from "./arrow-square-out.svg"
import FileDocumentOutlineIcon from "./file-text.svg"
import GithubIcon from "./github.svg"
import LinkedinIcon from "./linkedin.svg"
import MenuIcon from "./menu.svg"
import RocketLaunchOutlineIcon from "./rocket-launch.svg"
import TagsIcon from "./tag.svg"

export const icons = {
  apple: AppleIcon,
  "file-document-outline": FileDocumentOutlineIcon,
  github: GithubIcon,
  link: LinkIcon,
  linkedin: LinkedinIcon,
  menu: MenuIcon,
  "rocket-launch-outline": RocketLaunchOutlineIcon,
  tags: TagsIcon,
} as const

export type IconName = keyof typeof icons
