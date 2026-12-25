import type { ReactNode } from "react"

import { experiences } from "@/content/experiences"
import { topSkills } from "@/content/skills"
import texts from "@/content/texts"

import { getAvatarDataUri, getBgDataUri, loadPreviewDataUri, renderToPng, type PreviewSpec } from "./assets"
import { Frame } from "./frame"

type ProjectOgInput = {
  slug: string
  title: string
  caption: string
  tags: string[]
  yearLabel: string
  preview: PreviewSpec
}

const cardStyle = {
  display: "flex",
  borderRadius: 20,
  border: "1px solid rgba(255, 255, 255, 0.1)",
  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
} as const

function Eyebrow({ label, meta }: { label: string; meta?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
      <span
        style={{
          fontFamily: "JetBrains Mono",
          fontSize: 13,
          fontWeight: 500,
          color: "#55a651",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
      {meta && (
        <>
          <span style={{ color: "#4a4a4a", fontSize: 13 }}>•</span>
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 13, fontWeight: 400, color: "#8c8c8c" }}>{meta}</span>
        </>
      )}
    </div>
  )
}

function PageIntro({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <Eyebrow label={label} />
      <div
        style={{
          fontFamily: "Syne",
          fontSize: 66,
          fontWeight: 800,
          color: "#4f9a49",
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        {title}
      </div>
      <div style={{ marginTop: 16, fontSize: 20, fontWeight: 400, color: "#b0b0b0", lineHeight: 1.45 }}>
        {description}
      </div>
    </div>
  )
}

function Pill({ children, accent = false, mono = false }: { children: ReactNode; accent?: boolean; mono?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: accent ? "6px 11px" : "6px 12px",
        borderRadius: 999,
        backgroundColor: accent ? "rgba(71, 134, 66, 0.16)" : "rgba(22, 22, 22, 0.92)",
        border: accent ? "1px solid rgba(85, 166, 81, 0.35)" : "1px solid rgba(255, 255, 255, 0.12)",
        fontFamily: mono || accent ? "JetBrains Mono" : "Inter",
        fontSize: 13,
        fontWeight: 500,
        color: accent ? "#6bc166" : "#d4d4d4",
      }}
    >
      {children}
    </div>
  )
}

function SplitLayout({ left, right, height = 354 }: { left: ReactNode; right: ReactNode; height?: number }) {
  return (
    <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", gap: 36 }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          height,
          padding: "6px 0",
        }}
      >
        {left}
      </div>
      {right}
    </div>
  )
}

export async function generateProjectOg(input: ProjectOgInput): Promise<Buffer> {
  const [bgDataUri, avatarDataUri, previewDataUri] = await Promise.all([
    getBgDataUri(),
    getAvatarDataUri(),
    loadPreviewDataUri(input.preview, 490, 354),
  ])

  const visibleTags = input.tags.slice(0, 4)
  const extraCount = input.tags.length - visibleTags.length
  const titleFontSize = input.title.length > 16 ? 38 : input.title.length > 11 ? 44 : 52

  return renderToPng(
    <Frame bgDataUri={bgDataUri} avatarDataUri={avatarDataUri} routeLabel={`danielmamuza.com/work/${input.slug}`}>
      <SplitLayout
        left={
          <>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Eyebrow label="PROJECT" meta={input.yearLabel} />
              <div
                style={{
                  fontFamily: "Syne",
                  fontSize: titleFontSize,
                  fontWeight: 800,
                  color: "#fafafa",
                  lineHeight: 1.04,
                  letterSpacing: "-0.02em",
                }}
              >
                {input.title}
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontSize: 20,
                  fontWeight: 400,
                  color: "#b0b0b0",
                  lineHeight: 1.4,
                  maxHeight: 90,
                  overflow: "hidden",
                  lineClamp: 3,
                }}
              >
                {input.caption}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {visibleTags.map((tag) => (
                <Pill key={tag}>{tag}</Pill>
              ))}
              {extraCount > 0 && <Pill accent>+{extraCount}</Pill>}
            </div>
          </>
        }
        right={
          <div
            style={{
              ...cardStyle,
              width: 490,
              height: 354,
              borderRadius: 18,
              overflow: "hidden",
              backgroundColor: "#0f0f0f",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
          >
            <img src={previewDataUri} alt="" width={490} height={354} />
          </div>
        }
      />
    </Frame>
  )
}

export async function generateWorkIndexOg(previews: PreviewSpec[], projectCount: number): Promise<Buffer> {
  const [bgDataUri, avatarDataUri, ...thumbs] = await Promise.all([
    getBgDataUri(),
    getAvatarDataUri(),
    ...previews.slice(0, 4).map((p) => loadPreviewDataUri(p, 224, 158)),
  ])

  return renderToPng(
    <Frame bgDataUri={bgDataUri} avatarDataUri={avatarDataUri} routeLabel="danielmamuza.com/work">
      <SplitLayout
        left={
          <>
            <PageIntro
              label="PORTFOLIO"
              title="work"
              description="Selected projects in full-stack engineering, terminal tools, and user interface design."
            />

            <div style={{ display: "flex" }}>
              <Pill mono>{projectCount} featured projects</Pill>
            </div>
          </>
        }
        right={
          <div
            style={{
              ...cardStyle,
              flexWrap: "wrap",
              width: 484,
              height: 354,
              padding: 12,
              gap: 10,
              backgroundColor: "rgba(18, 18, 18, 0.92)",
            }}
          >
            {thumbs.map((src, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  width: 224,
                  height: 158,
                  borderRadius: 10,
                  overflow: "hidden",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  backgroundColor: "#0f0f0f",
                }}
              >
                <img src={src} alt="" width={224} height={158} />
              </div>
            ))}
          </div>
        }
      />
    </Frame>
  )
}

export async function generateResumeOg(): Promise<Buffer> {
  const [bgDataUri, avatarDataUri] = await Promise.all([getBgDataUri(), getAvatarDataUri()])
  const { preview } = texts.resume
  const skills = topSkills.map(({ name }) => name)
  const employers = experiences
    .slice(0, 3)
    .map(({ name }) => name)
    .join(" · ")

  return renderToPng(
    <Frame bgDataUri={bgDataUri} avatarDataUri={avatarDataUri} routeLabel="danielmamuza.com/resume">
      <SplitLayout
        height={350}
        left={
          <>
            <PageIntro
              label="CURRICULUM VITAE"
              title="resume"
              description="Interactive PDF viewer with full-text search and experience overview."
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {skills.map((skill) => (
                <Pill key={skill}>{skill}</Pill>
              ))}
            </div>
          </>
        }
        right={
          <div
            style={{
              ...cardStyle,
              flexDirection: "column",
              justifyContent: "space-between",
              width: 396,
              height: 350,
              padding: 28,
              backgroundColor: "rgba(18, 18, 18, 0.94)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontFamily: "Syne", fontSize: 24, fontWeight: 800, color: "#fafafa" }}>Daniel Mamuza</span>
              <span style={{ fontSize: 14, color: "#8c8c8c" }}>{preview.role}</span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                paddingTop: 16,
                borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              {[
                ["EXPERIENCE", employers],
                ["EDUCATION", preview.education],
                ["FOCUS", preview.focus.join(" · ")],
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: "#55a651" }}>{label}</span>
                  <span style={{ fontSize: 15, fontWeight: 500, color: "#e5e5e5" }}>{value}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 12,
                borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                fontFamily: "JetBrains Mono",
                fontSize: 12,
                color: "#8c8c8c",
              }}
            >
              <span>PDF · Downloadable</span>
              <span style={{ color: "#55a651" }}>open -&gt;</span>
            </div>
          </div>
        }
      />
    </Frame>
  )
}
