"use client"

import {
  RiArrowRightUpLine,
  RiCheckLine,
  RiFileCopyLine,
  RiLinkedinBoxFill,
  RiMailFill,
  RiSendPlaneFill,
} from "@remixicon/react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useCallback, useEffect, useRef, useState } from "react"

import { linkedinUrl } from "@/content/socials"
import { contactEmail } from "@/lib/contact"

import ContactForm from "@/components/contact/ContactForm"

import arrowUrl from "@/assets/particles/arrow.gif?url"

const action =
  "group inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm px-0.5 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
const icon =
  "size-4 text-muted-foreground transition-colors group-hover:text-primary-strong group-focus-visible:text-primary-strong"
const trailing =
  "size-3.5 text-muted-foreground/55 transition-colors group-hover:text-primary-strong group-focus-visible:text-primary-strong"

export default function Contact() {
  const reduceMotion = useReducedMotion()
  const [viewForm, setViewForm] = useState(false)
  // a fresh object per copy so a second copy restarts the timer
  const [feedback, setFeedback] = useState<{ text: string; copied: boolean } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const formRef = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef(false)

  const closeForm = useCallback(() => {
    // don't steal focus if they tabbed away during the success note
    const active = document.activeElement
    restoreFocus.current = !active || active === document.body || Boolean(formRef.current?.contains(active))
    setViewForm(false)
  }, [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setFeedback({ text: "email copied", copied: true })
    } catch {
      setFeedback({ text: `couldn't copy, it's ${contactEmail}`, copied: false })
    }
  }

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(null), 2500)
    return () => clearTimeout(timer)
  }, [feedback])

  useEffect(() => {
    if (viewForm) {
      formRef.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true })
    } else if (restoreFocus.current) {
      restoreFocus.current = false
      triggerRef.current?.focus()
    }
  }, [viewForm])

  return (
    <section className="relative z-50 flex w-full flex-col items-center noscript:hidden">
      <div
        aria-hidden="true"
        className="from-background/85 via-background/65 pointer-events-none absolute -inset-y-16 -z-10 w-full max-w-3xl bg-radial-[ellipse] to-transparent to-75%"
      />
      <div className="flex flex-col items-center gap-3.5 pt-2 text-center min-[540px]:gap-4.5 min-[540px]:pt-4">
        <h2 className="relative text-[2rem] leading-[1.1] font-bold tracking-[-0.02em] min-[540px]:text-4xl">
          contact me
          <img
            src={arrowUrl}
            alt=""
            className="pointer-events-none absolute bottom-0.5 left-full ml-1 h-10 w-[min(3.75rem,calc(50vw-6.75rem))] max-w-none object-contain select-none motion-reduce:hidden min-[540px]:ml-1.5 min-[540px]:h-14 min-[540px]:w-22"
          />
        </h2>
        <div className="grid items-start justify-items-center">
          <div className="col-start-1 row-start-1" inert={!viewForm}>
            <AnimatePresence>
              {viewForm && (
                <motion.div
                  ref={formRef}
                  className="scroll-mt-24 scroll-mb-6 overflow-clip [overflow-clip-margin:8px]"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={
                    reduceMotion
                      ? { height: 0, opacity: 0, transition: { duration: 0 } }
                      : {
                          height: 0,
                          opacity: 0,
                          y: -4,
                          // fade the note out first, then close the gap
                          transition: {
                            opacity: { duration: 0.14, ease: "easeOut" },
                            y: { duration: 0.14, ease: "easeOut" },
                            height: { delay: 0.1, duration: 0.24, ease: [0.65, 0, 0.35, 1] },
                          },
                        }
                  }
                  transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onAnimationComplete={() => {
                    if (formRef.current?.offsetHeight) {
                      formRef.current.scrollIntoView({
                        block: "nearest",
                        behavior: reduceMotion ? "instant" : "smooth",
                      })
                    }
                  }}
                >
                  <ContactForm onClose={closeForm} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div
            inert={viewForm}
            className={`relative col-start-1 row-start-1 transition-opacity duration-100 motion-reduce:transition-none ${viewForm ? "opacity-0" : "opacity-100 delay-150"}`}
          >
            <div className="text-foreground/85 flex flex-col items-center gap-1 text-sm font-medium min-[540px]:text-[0.9375rem]">
              <button
                type="button"
                className={action}
                onClick={copyEmail}
                aria-label={`copy email address ${contactEmail}`}
              >
                <RiMailFill aria-hidden className={icon} />
                <span>{contactEmail}</span>
                {feedback?.copied ? (
                  <RiCheckLine aria-hidden className="text-primary-strong size-3.5" />
                ) : (
                  <RiFileCopyLine aria-hidden className={trailing} />
                )}
              </button>
              <div className="flex items-center gap-3 min-[540px]:gap-3.5">
                <button
                  type="button"
                  ref={triggerRef}
                  className={`${action} text-foreground`}
                  onClick={() => {
                    setFeedback(null)
                    setViewForm(true)
                  }}
                >
                  <RiSendPlaneFill
                    aria-hidden
                    className="text-primary-strong size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-focus-visible:-translate-y-0.5"
                  />
                  message
                </button>
                <span aria-hidden className="text-muted-foreground/45">
                  •
                </span>
                <a className={action} href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                  <RiLinkedinBoxFill aria-hidden className={icon} />
                  linkedin
                  <RiArrowRightUpLine
                    aria-hidden
                    className={`${trailing} motion-safe:transition motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-focus-visible:translate-x-0.5 motion-safe:group-focus-visible:-translate-y-0.5`}
                  />
                </a>
              </div>
            </div>
            <output
              aria-live="polite"
              className={
                feedback?.copied
                  ? "sr-only"
                  : "text-muted-foreground absolute inset-x-0 top-full mt-1 text-center text-sm font-medium"
              }
            >
              {feedback?.text}
            </output>
          </div>
        </div>
      </div>
    </section>
  )
}
