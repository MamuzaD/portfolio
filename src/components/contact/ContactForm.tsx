"use client"

import { useEffect, useId, useRef, useState } from "react"

import {
  contactFormSchema,
  extractContactFieldErrors,
  type ContactFieldErrors,
  type ContactFormValues,
} from "@/lib/contact"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface ContactFormProps {
  onClose?: (showMenu?: boolean) => void
}

interface ContactApiResponse {
  ok?: boolean
  error?: string
  fieldErrors?: ContactFieldErrors
}

export default function ContactForm({ onClose }: ContactFormProps) {
  const id = useId()
  const successRef = useRef<HTMLOutputElement>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({})

  useEffect(() => {
    if (!isSubmitted || !onClose) return
    successRef.current?.focus()
    const timeout = setTimeout(() => onClose(), 2000)
    return () => clearTimeout(timeout)
  }, [isSubmitted, onClose])

  function clearFieldError(field: keyof ContactFormValues) {
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev
      const { [field]: _, ...rest } = prev
      return rest
    })
  }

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
      if (firstInvalid) {
        const el = form.elements.namedItem(firstInvalid)
        if (el instanceof HTMLElement) el.focus()
      }
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...parsed.data,
          company_fax: String(formData.get("company_fax") ?? ""),
        }),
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
          const firstField = (Object.keys(body.fieldErrors) as (keyof ContactFormValues)[])[0]
          if (firstField) {
            const el = form.elements.namedItem(firstField)
            if (el instanceof HTMLElement) el.focus()
          }
          return
        }

        setErrorMessage(body?.error || "something went wrong :(")
        return
      }

      setIsSubmitted(true)
    } catch {
      setErrorMessage("something went wrong :(")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col items-center">
      <h3 className="z-50 mb-4 min-h-26 pb-5 text-center text-4xl font-bold">
        {onClose ? (
          <button
            type="button"
            className="hover-underline-animation cursor-pointer"
            disabled={isSubmitting}
            onClick={() => onClose(true)}
          >
            contact me
          </button>
        ) : (
          "contact me"
        )}
      </h3>
      {isSubmitted ? (
        <output ref={successRef} tabIndex={-1} className="text-primary text-2xl font-medium">
          sent! thanks for reaching out
        </output>
      ) : (
        <form
          action="/api/contact"
          method="post"
          onSubmit={handleSubmit}
          noValidate={Boolean(onClose)}
          aria-busy={isSubmitting}
          className="space-y-6"
        >
          <input
            type="text"
            name="company_fax"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          />
          <div className="space-y-2">
            <Label htmlFor={`${id}-name`} className={fieldErrors.name ? "text-destructive" : undefined}>
              name
            </Label>
            <Input
              id={`${id}-name`}
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={50}
              placeholder="name"
              readOnly={isSubmitting}
              onChange={() => clearFieldError("name")}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? `${id}-name-error` : undefined}
              className="bg-background/80 backdrop-blur"
            />
            {fieldErrors.name && (
              <p id={`${id}-name-error`} className="text-destructive text-sm font-medium">
                {fieldErrors.name}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${id}-email`} className={fieldErrors.email ? "text-destructive" : undefined}>
              email
            </Label>
            <Input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="name@example.com"
              readOnly={isSubmitting}
              onChange={() => clearFieldError("email")}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? `${id}-email-error` : undefined}
              className="bg-background/80 backdrop-blur"
            />
            {fieldErrors.email && (
              <p id={`${id}-email-error`} className="text-destructive text-sm font-medium">
                {fieldErrors.email}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${id}-message`} className={fieldErrors.message ? "text-destructive" : undefined}>
              message
            </Label>
            <Textarea
              id={`${id}-message`}
              name="message"
              required
              minLength={10}
              maxLength={500}
              placeholder="hey i saw your portfolio..."
              readOnly={isSubmitting}
              onChange={() => clearFieldError("message")}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? `${id}-message-error` : undefined}
              className="bg-background/80 w-88 backdrop-blur md:w-96"
            />
            {fieldErrors.message && (
              <p id={`${id}-message-error`} className="text-destructive text-sm font-medium">
                {fieldErrors.message}
              </p>
            )}
          </div>
          <div className="flex place-items-center justify-between gap-4">
            <Button type="submit" aria-disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Submit"}
            </Button>
            {errorMessage && (
              <p role="alert" className="text-destructive text-center text-sm font-medium">
                {errorMessage}
              </p>
            )}
            {onClose && (
              <Button type="button" variant="secondary" disabled={isSubmitting} onClick={() => onClose()}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
