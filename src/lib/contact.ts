import { z } from "zod"

export const contactEmail = "hello@danielmamuza.com"

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "please include a name" })
    .max(50, { message: "that's a long name, could you use a nickname perhaps" }),
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: "please use a valid email" })),
  message: z
    .string()
    .trim()
    .min(10, { message: "bit of a short message" })
    .max(500, { message: "bit of a long message, would you rather discuss in a meeting?" }),
})

export type ContactFormValues = z.infer<typeof contactFormSchema>
export type ContactFieldErrors = Partial<Record<keyof ContactFormValues, string>>

export function extractContactFieldErrors(error: z.ZodError): {
  fieldErrors: ContactFieldErrors
  firstInvalid: keyof ContactFormValues | null
} {
  const fieldErrors: ContactFieldErrors = {}
  let firstInvalid: keyof ContactFormValues | null = null

  for (const issue of error.issues) {
    const key = issue.path[0]
    if (typeof key === "string" && !(key in fieldErrors)) {
      const field = key as keyof ContactFormValues
      fieldErrors[field] = issue.message
      firstInvalid ??= field
    }
  }

  return { fieldErrors, firstInvalid }
}
