"use client"

import emailjs from "@emailjs/browser"
import { useId, useState } from "react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const formSchema = z.object({
  name: z.string().min(2, { message: "please include a name" }).max(50, {
    message: "that's a long name, could you use a nickname perhaps",
  }),
  email: z.email({ error: "please use a valid email" }),
  message: z.string().min(10, { message: "bit of a short message" }).max(500, {
    message: "bit of a long message, would you rather discuss in a meeting?",
  }),
})

type FormValues = z.infer<typeof formSchema>
type FieldErrors = Partial<Record<keyof FormValues, string>>

interface ContactFormProps {
  setViewForm: (value: React.SetStateAction<boolean>) => void
  setDropdownOpen: (value: React.SetStateAction<boolean>) => void
}

const service = import.meta.env.PUBLIC_EMAILJS_SERVICE_ID
const template = import.meta.env.PUBLIC_EMAILJS_TEMPLATE_ID
const publicKey = import.meta.env.PUBLIC_EMAILJS_PUBLIC_KEY

export default function ContactForm({ setViewForm, setDropdownOpen }: ContactFormProps) {
  const id = useId()
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function clearFieldError(field: keyof FormValues) {
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev
      const { [field]: _, ...rest } = prev
      return rest
    })
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(false)

    const form = event.currentTarget
    const formData = new FormData(form)
    const parsed = formSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
    })

    if (!parsed.success) {
      const nextErrors: FieldErrors = {}
      let firstInvalid: keyof FormValues | null = null
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (typeof key === "string" && !(key in nextErrors)) {
          const field = key as keyof FormValues
          nextErrors[field] = issue.message
          firstInvalid ??= field
        }
      }
      setFieldErrors(nextErrors)
      if (firstInvalid) {
        const el = form.elements.namedItem(firstInvalid)
        if (el instanceof HTMLElement) el.focus()
      }
      return
    }

    setFieldErrors({})
    const templateParams = {
      from_name: parsed.data.name,
      from_email: parsed.data.email,
      message: parsed.data.message,
    }

    emailjs.send(service, template, templateParams, { publicKey }).then(
      () => {
        setIsSubmitted(true)
        setTimeout(() => {
          setViewForm(false)
        }, 2000)
      },
      () => {
        setError(true)
      }
    )
  }

  return (
    <div className="flex flex-col items-center">
      <h3 className="z-50 mb-4 min-h-26 pb-5 text-center text-4xl font-bold">
        <button
          type="button"
          className="hover-underline-animation cursor-pointer"
          onClick={() => {
            setViewForm(false)
            setDropdownOpen(true)
          }}
        >
          contact me
        </button>
      </h3>
      {isSubmitted ? (
        <p className="text-primary text-2xl font-medium">sent! thanks for reaching out</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor={`${id}-name`} className={fieldErrors.name ? "text-destructive" : undefined}>
              name
            </Label>
            <Input
              id={`${id}-name`}
              name="name"
              type="text"
              placeholder="name"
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
              placeholder="name@example.com"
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
              placeholder="hey i saw your portfolio..."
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
            <Button type="submit">Submit</Button>
            {error && <div className="mb-4 text-center font-medium text-red-600">{"something went wrong :("}</div>}
            <Button type="button" variant="secondary" onClick={() => setViewForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
