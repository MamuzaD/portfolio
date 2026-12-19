import darkMobileUrl from "@/assets/backgrounds/dithering-dark-mobile.webp?url"
import darkUrl from "@/assets/backgrounds/dithering-dark.webp?url"
import lightMobileUrl from "@/assets/backgrounds/dithering-light-mobile.webp?url"
import lightUrl from "@/assets/backgrounds/dithering-light.webp?url"

const backgrounds = {
  dark: { desktop: darkUrl, mobile: darkMobileUrl },
  light: { desktop: lightUrl, mobile: lightMobileUrl },
} as const

export default function ShaderStill({ isDark }: { isDark: boolean }) {
  const background = isDark ? backgrounds.dark : backgrounds.light

  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={background.mobile} />
      <img
        src={background.desktop}
        alt=""
        width={1920}
        height={1080}
        decoding="async"
        fetchPriority="low"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
    </picture>
  )
}
