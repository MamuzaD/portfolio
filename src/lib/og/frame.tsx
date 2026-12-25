import type { ReactNode } from "react"

import {
  CHROME_HEIGHT,
  CONTENT_HEIGHT,
  MATTE_BG,
  OG_HEIGHT,
  OG_WIDTH,
  WINDOW_HEIGHT,
  WINDOW_PAD_TOP,
  WINDOW_PAD_X,
  WINDOW_RADIUS,
  WINDOW_WIDTH,
} from "./constants"

const backdropStyle = {
  position: "absolute",
  top: 0,
  left: 0,
  width: WINDOW_WIDTH,
  height: CONTENT_HEIGHT,
} as const

export function Frame({
  bgDataUri,
  avatarDataUri,
  routeLabel,
  children,
}: {
  bgDataUri: string
  avatarDataUri: string
  routeLabel: string
  children: ReactNode
}) {
  return (
    <div
      style={{
        width: OG_WIDTH,
        height: OG_HEIGHT,
        display: "flex",
        padding: `${WINDOW_PAD_TOP}px ${WINDOW_PAD_X}px 0 ${WINDOW_PAD_X}px`,
        backgroundColor: MATTE_BG,
        color: "#fafafa",
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          width: WINDOW_WIDTH,
          height: WINDOW_HEIGHT,
          display: "flex",
          flexDirection: "column",
          position: "relative",
          backgroundColor: "#0b0b0b",
          borderTopLeftRadius: WINDOW_RADIUS,
          borderTopRightRadius: WINDOW_RADIUS,
          borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          borderLeft: "1px solid rgba(255, 255, 255, 0.1)",
          borderRight: "1px solid rgba(255, 255, 255, 0.1)",
          overflow: "hidden",
          boxShadow: "0 14px 48px rgba(0, 0, 0, 0.65)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: CHROME_HEIGHT,
            padding: "0 16px",
            backgroundColor: "#171717",
            borderBottom: "1px solid rgba(255, 255, 255, 0.07)",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7, width: 80 }}>
            <div style={{ width: 11, height: 11, borderRadius: 999, backgroundColor: "#ff5f56" }} />
            <div style={{ width: 11, height: 11, borderRadius: 999, backgroundColor: "#ffbd2e" }} />
            <div style={{ width: 11, height: 11, borderRadius: 999, backgroundColor: "#27c93f" }} />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "3px 20px",
              minWidth: 260,
              borderRadius: 6,
              backgroundColor: "#232323",
              border: "1px solid rgba(255, 255, 255, 0.05)",
            }}
          >
            <span
              style={{
                fontFamily: "Inter",
                fontSize: 12,
                fontWeight: 500,
                color: "#a3a3a3",
              }}
            >
              {routeLabel}
            </span>
          </div>

          <div style={{ display: "flex", width: 80 }} />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: WINDOW_WIDTH,
            height: CONTENT_HEIGHT,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <img src={bgDataUri} alt="" style={{ ...backdropStyle, opacity: 0.72 }} />
          <div
            style={{
              ...backdropStyle,
              background:
                "linear-gradient(135deg, rgba(10,10,10,0.82) 0%, rgba(10,10,10,0.48) 55%, rgba(10,10,10,0.74) 100%)",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 66,
              padding: "0 32px",
              backgroundColor: "rgba(11, 11, 11, 0.74)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.07)",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <img
                src={avatarDataUri}
                alt=""
                width={36}
                height={36}
                style={{
                  borderRadius: 999,
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#fafafa", lineHeight: 1.2 }}>Daniel Mamuza</span>
                <span style={{ fontSize: 11.5, fontWeight: 400, color: "#8c8c8c", lineHeight: 1.3 }}>
                  Software Engineer
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 13.5,
                fontWeight: 600,
                color: "#d4d4d4",
              }}
            >
              <span>Home</span>
              <span style={{ color: "#666666" }}>•</span>
              <span>Work</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flex: 1,
              padding: "30px 36px 34px",
              position: "relative",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
