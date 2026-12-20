import type { APIRoute } from "astro"
import { Resend } from "resend"

import { contactEmail, contactFormSchema, extractContactFieldErrors } from "@/lib/contact"
import { checkRateLimit } from "@/lib/redis"

import { createHash } from "node:crypto"

export const prerender = false

let resend: Resend | undefined

const DEFAULT_FROM = "Portfolio Contact <contact@danielmamuza.com>"
const RATE_LIMIT = { max: 5, windowSeconds: 15 * 60 }

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]!)

async function readPayload(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get("content-type")?.toLowerCase() ?? ""
  try {
    if (type.includes("application/json")) {
      const body: unknown = await request.json()
      return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null
    }
    if (type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data")) {
      return Object.fromEntries(await request.formData())
    }
  } catch {
    return null
  }
  return null
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? ""
  const wantsJson =
    (request.headers.get("accept")?.includes("application/json") ?? false) || contentType.includes("application/json")

  function reply(
    status: number,
    body: { ok?: boolean; error?: string; fieldErrors?: Record<string, string> },
    extraHeaders?: HeadersInit
  ) {
    const headers = new Headers(extraHeaders)
    headers.set("Cache-Control", "no-store")
    if (wantsJson) return Response.json(body, { status, headers })
    if (body.ok) {
      headers.set("Location", "/#contact-sent")
      return new Response(null, { status: 303, headers })
    }

    headers.set("Content-Type", "text/html; charset=utf-8")
    const message = Object.values(body.fieldErrors ?? {}).join(" ") || body.error || "something went wrong :("
    return new Response(
      `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Contact form</title><p>${escapeHtml(message)}</p><a href="/#contact">Back to the contact form</a></html>`,
      { status, headers }
    )
  }

  const payload = await readPayload(request)
  if (!payload) return reply(400, { error: "invalid request payload" })

  if (typeof payload.company_fax === "string" && payload.company_fax.trim()) {
    return reply(200, { ok: true })
  }

  const parsed = contactFormSchema.safeParse({
    name: typeof payload.name === "string" ? payload.name : "",
    email: typeof payload.email === "string" ? payload.email : "",
    message: typeof payload.message === "string" ? payload.message : "",
  })
  if (!parsed.success) {
    const { fieldErrors } = extractContactFieldErrors(parsed.error)
    return reply(400, { error: "please check your input", fieldErrors })
  }

  const ip = clientAddress?.trim() || "unknown"
  const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 16)
  const limit = await checkRateLimit(`contact:rl:${ipHash}`, RATE_LIMIT.max, RATE_LIMIT.windowSeconds)
  if (!limit) return reply(503, { error: "contact form is temporarily unavailable" })
  if (!limit.allowed) {
    return reply(
      429,
      { error: "too many messages, please try again later" },
      { "Retry-After": String(limit.retryAfterSeconds) }
    )
  }

  const apiKey = import.meta.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    console.error("Contact API: RESEND_API_KEY is not configured")
    return reply(503, { error: "contact form is temporarily unavailable" })
  }

  const { name, email, message } = parsed.data
  try {
    resend ??= new Resend(apiKey)
    const { error } = await resend.emails.send(
      {
        from: import.meta.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM,
        to: import.meta.env.CONTACT_TO_EMAIL?.trim() || contactEmail,
        replyTo: email,
        subject: `Portfolio contact from ${name.replace(/[\r\n]+/g, " ").trim()}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
<p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
<p><strong>Message:</strong></p>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
      },
      { signal: AbortSignal.timeout(10000) }
    )

    if (error) {
      console.error("Contact API: Resend returned an error:", error)
      return reply(502, { error: "something went wrong :(" })
    }

    return reply(200, { ok: true })
  } catch (error) {
    console.error("Contact API: Unexpected error sending email:", error)
    return reply(500, { error: "something went wrong :(" })
  }
}
