"use client"

import { RiErrorWarningLine, RiSendPlaneFill } from "@remixicon/react"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { Fragment, useCallback, useEffect, useId, useRef, useState } from "react"

import {
  contactFormSchema,
  extractContactFieldErrors,
  type ContactFieldErrors,
  type ContactFormValues,
} from "@/lib/contact"

type ContactField = keyof ContactFormValues

interface ContactFormProps {
  onClose?: () => void
}

interface ContactApiResponse {
  ok?: boolean
  error?: string
  fieldErrors?: ContactFieldErrors
}

const errorTone = "text-red-700 dark:text-red-400"

const blank =
  "min-w-[4ch] max-w-full rounded-t-[3px] rounded-b-none border-0 border-b-2 border-solid border-foreground/20 placeholder-shown:border-dashed placeholder-shown:border-foreground/35 bg-transparent px-0.5 placeholder-shown:pr-1 py-0.5 leading-normal font-semibold text-foreground caret-primary-strong [field-sizing:content] placeholder:font-normal placeholder:italic placeholder:text-muted-foreground/46 focus:placeholder:text-muted-foreground/33 [&::placeholder]:overflow-visible transition-colors hover:border-foreground/50 focus:border-transparent focus:bg-primary-strong/[0.08] placeholder-shown:focus:bg-transparent focus:outline-none aria-invalid:border-transparent aria-invalid:focus:bg-red-500/10 read-only:opacity-70"

function Brush() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 270 6"
      preserveAspectRatio="none"
      className="fill-ink pointer-events-none absolute inset-x-0 -bottom-[3px] h-1.5 w-full origin-left scale-x-0 group-focus-within/blank:scale-x-100 group-has-aria-invalid/blank:scale-x-100 group-has-aria-invalid/blank:fill-red-600 motion-safe:transition-transform motion-safe:duration-300 dark:group-has-aria-invalid/blank:fill-red-400"
    >
      <path d="M1 3Q109 -2 267 2 Q273 3 266 4 Q128 2 2 6 Q-1 6 1 3Z" />
    </svg>
  )
}

const ease = [0.22, 1, 0.36, 1] as const

// the note writes itself in: words rise one after another, each blank is inked in left to right
const note: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.035, delayChildren: 0.06 } },
}
const word: Variants = {
  hidden: { opacity: 0, y: 4 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.22, ease } },
}
const mark: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.2 } },
}
// negative insets keep the brushstroke below the blank unclipped once revealed
const ink: Variants = {
  hidden: { opacity: 0, clipPath: "inset(-8px 100% -8px -8px)" },
  shown: {
    opacity: 1,
    clipPath: "inset(-8px -8px -8px -8px)",
    transition: { duration: 0.32, ease: [0.65, 0, 0.35, 1] },
  },
}
const settle = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 6 },
  shown: { opacity: 1, y: 0, transition: { delay, duration: 0.28, ease } },
})
const messageIn = settle(0.4)
const footerIn = settle(0.48)

function Words({ text }: { text: string }) {
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <motion.span variants={word} className="inline-block">
        {w}
      </motion.span>
    </Fragment>
  ))
}

function focusField(form: HTMLFormElement, field: ContactField | null | undefined) {
  if (!field) return
  const el = form.elements.namedItem(field)
  if (el instanceof HTMLElement) el.focus()
}

export default function ContactForm({ onClose }: ContactFormProps) {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const successRef = useRef<HTMLOutputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [length, setLength] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sent, setSent] = useState<ContactFormValues | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({})

  useEffect(() => {
    if (!sent || !onClose) return
    successRef.current?.focus()
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [sent, onClose])

  useEffect(() => {
    if (!onClose || isSubmitting) return
    const panel = panelRef.current
    // scoped to the panel so Esc in other menus can't discard a draft
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || e.isComposing) return
      e.preventDefault()
      onClose()
    }
    panel?.addEventListener("keydown", onKey)
    return () => panel?.removeEventListener("keydown", onKey)
  }, [onClose, isSubmitting])

  const clearFieldError = useCallback((field: ContactField) => {
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev
      const { [field]: _, ...rest } = prev
      return rest
    })
  }, [])

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setErrorMessage(null)

    const form = event.currentTarget
    const formData = new FormData(form)
    const parsed = contactFormSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
    })

    if (!parsed.success) {
      const { fieldErrors: nextErrors, firstInvalid } = extractContactFieldErrors(parsed.error)
      setFieldErrors(nextErrors)
      focusField(form, firstInvalid)
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...parsed.data, company_fax: String(formData.get("company_fax") ?? "") }),
      })

      let body: ContactApiResponse | null = null
      try {
        body = (await response.json()) as ContactApiResponse
      } catch {
        body = null
      }

      if (!response.ok || !body?.ok) {
        if (body?.fieldErrors) {
          setFieldErrors(body.fieldErrors)
          focusField(form, (Object.keys(body.fieldErrors) as ContactField[])[0])
          return
        }
        setErrorMessage(body?.error || "something went wrong :(")
        return
      }

      setSent(parsed.data)
    } catch {
      setErrorMessage("something went wrong :(")
    } finally {
      setIsSubmitting(false)
    }
  }

  const err = (field: ContactField) => fieldErrors[field]
  const notice = err("name") ?? err("email") ?? err("message") ?? errorMessage
  const describe = (field: ContactField) => (err(field) ? `${id}-${field}-error` : undefined)
  const srError = (field: ContactField) =>
    err(field) && (
      <span id={`${id}-${field}-error`} className="sr-only">
        {err(field)}
      </span>
    )
  const over = length > 500
  // no entrance animation without js (noscript) or w/ reduced motion, so nothing renders invisible
  const animateIn = Boolean(onClose) && !reduceMotion

  return (
    <div ref={panelRef} className="w-[min(30rem,calc(100vw-2.5rem))] pt-1 pb-1 md:w-[33rem]">
      {!onClose && <h2 className="mb-6 text-center text-4xl font-bold">contact me</h2>}
      {sent ? (
        <output
          ref={successRef}
          tabIndex={-1}
          className="flex flex-col items-center gap-2 pt-1 pb-2 text-center focus:outline-none"
        >
          <motion.svg
            aria-hidden
            viewBox="0 0 48 44"
            fill="currentColor"
            className="text-ink h-9 w-10 overflow-visible"
            initial={animateIn ? { clipPath: "inset(0 100% 0 0)" } : false}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 0.48, ease: [0.3, 0.1, 0.55, 1], delay: 0.05 }}
          >
            <path
              d="M2 23Q3 20 6 21L5 20C9 20 14 28 15.5 32
                 Q21 22 27 16L26 18C32 10 41 3 45 2
                 Q48 2 45 5L41 9Q46 6 43 9.5
                 C34 17 29 24 23 33L19 40Q17 43 13 41
                 C11 39 10 33 6 30L7 30Q0 25 2 23Z"
            />
          </motion.svg>
          <span className="text-muted-foreground text-lg leading-relaxed min-[540px]:text-xl">
            thanks, <span className="text-foreground font-semibold">{sent.name}</span>!
            <br />
            i&apos;ll write back to <span className="text-foreground font-semibold break-all">{sent.email}</span> soon.
          </span>
        </output>
      ) : (
        <motion.form
          action="/api/contact"
          method="post"
          noValidate={Boolean(onClose)}
          aria-busy={isSubmitting}
          onSubmit={handleSubmit}
          initial={animateIn ? "hidden" : false}
          animate="shown"
          className="space-y-5 text-left"
        >
          <input
            type="text"
            name="company_fax"
            tabIndex={-1}
            autoComplete="off"
            data-bwignore
            data-1p-ignore
            data-lpignore="true"
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          />
          <label htmlFor={`${id}-name`} className="sr-only">
            your name
          </label>
          <label htmlFor={`${id}-email`} className="sr-only">
            your email
          </label>
          {srError("name")}
          {srError("email")}
          {srError("message")}

          <motion.p
            variants={note}
            className="text-muted-foreground text-lg leading-[2.25] font-medium min-[540px]:text-xl"
          >
            <span className="min-[540px]:block">
              <Words text="hi daniel, i'm" />{" "}
              <motion.span variants={ink} className="group/blank relative inline-block max-w-full">
                <input
                  id={`${id}-name`}
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="gandalf"
                  size={8}
                  required
                  minLength={2}
                  maxLength={50}
                  readOnly={isSubmitting}
                  aria-invalid={Boolean(err("name"))}
                  aria-describedby={describe("name")}
                  onChange={() => clearFieldError("name")}
                  className={blank}
                />
                <Brush />
              </motion.span>
              <motion.span variants={mark}>,</motion.span>
            </span>{" "}
            <Words text="reach me at" />{" "}
            <motion.span variants={ink} className="group/blank relative inline-block max-w-full">
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                placeholder="gandalf@thegrey.com"
                size={19}
                required
                readOnly={isSubmitting}
                aria-invalid={Boolean(err("email"))}
                aria-describedby={describe("email")}
                onChange={() => clearFieldError("email")}
                className={blank}
              />
              <Brush />
            </motion.span>
            <motion.span variants={mark}>.</motion.span>
          </motion.p>

          <motion.div variants={messageIn}>
            <label
              htmlFor={`${id}-message`}
              className="text-muted-foreground mb-2 block text-lg font-medium min-[540px]:text-xl"
            >
              here&apos;s what&apos;s on my mind:
            </label>
            <div className="group/blank border-foreground/25 hover:not-focus-within:border-foreground/45 focus-within:bg-primary-strong/[0.04] bg-foreground/[0.04] relative rounded-t-lg border-0 border-b-2 border-dashed px-3.5 pt-3 pb-2 transition-colors focus-within:border-transparent has-aria-invalid:border-transparent has-aria-invalid:focus-within:bg-red-500/[0.06]">
              <textarea
                id={`${id}-message`}
                name="message"
                rows={3}
                placeholder="an idea, an opportunity, or just saying hello…"
                required
                minLength={10}
                maxLength={500}
                readOnly={isSubmitting}
                aria-invalid={Boolean(err("message"))}
                aria-describedby={[describe("message"), `${id}-count`].filter(Boolean).join(" ")}
                onChange={(e) => {
                  setLength(e.currentTarget.value.length)
                  clearFieldError("message")
                }}
                className="text-foreground caret-primary-strong placeholder:text-muted-foreground/46 focus:placeholder:text-muted-foreground/33 block [field-sizing:content] min-h-20 w-full resize-none rounded-none border-0 bg-transparent text-base leading-relaxed transition-colors placeholder:italic read-only:opacity-70 focus:outline-none min-[540px]:text-lg"
              />
              <span
                id={`${id}-count`}
                className={`block text-right text-xs tabular-nums ${over ? `${errorTone} font-medium` : "text-muted-foreground/70"}`}
              >
                {onClose ? `${length} / 500` : "500 characters max"}
              </span>
              <Brush />
            </div>
          </motion.div>

          <motion.div variants={footerIn} className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
            <p
              id={`${id}-notice`}
              aria-live="polite"
              className={`mr-auto min-w-0 flex-1 text-xs leading-snug font-medium max-[400px]:order-last max-[400px]:basis-full min-[400px]:line-clamp-2 ${errorTone}`}
            >
              {notice && (
                <>
                  <RiErrorWarningLine aria-hidden className="mr-1 inline size-3.5 -translate-y-px" />
                  {notice}
                </>
              )}
            </p>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="text-muted-foreground hover:text-foreground focus-visible:outline-ring h-10 shrink-0 cursor-pointer rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
              >
                never mind
              </button>
            )}
            <button
              type="submit"
              aria-disabled={isSubmitting}
              className="group bg-primary-strong text-primary-foreground hover:bg-primary-strong/90 focus-visible:outline-ring inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-md px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] aria-disabled:cursor-progress aria-disabled:opacity-70 motion-reduce:transition-none"
            >
              {isSubmitting ? "sending…" : "send it"}
              <RiSendPlaneFill
                aria-hidden
                className={`size-4 ${isSubmitting ? "motion-safe:animate-pulse" : "motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"}`}
              />
            </button>
          </motion.div>
        </motion.form>
      )}
    </div>
  )
}
