import { CardFrame } from "@/components/socials/CardFrame"

export const ResumeCard = ({ src }: { src: string }) => (
  <CardFrame label="danielmamuza.com/resume">
    <img
      src={src}
      width={900}
      height={540}
      loading="eager"
      decoding="async"
      alt="First page of Daniel Mamuza's resume"
      className="block h-full w-full object-cover object-top"
    />
  </CardFrame>
)
