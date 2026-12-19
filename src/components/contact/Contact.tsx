"use client"

import { RiClipboardLine, RiFileList3Fill, RiLinkM } from "@remixicon/react"
import { motion } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { reachouts } from "@/content/socials"

import ContactForm from "@/components/contact/ContactForm"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import arrowUrl from "@/assets/particles/arrow.gif?url"

export default function Contact() {
  const [viewForm, setViewForm] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copiedMessage, setCopiedMessage] = useState<string>("")
  const formRef = useRef<HTMLDivElement | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleCopy = (name: string, href: string) => {
    navigator.clipboard.writeText(href)
    setCopied(true)
    setCopiedMessage(`saved ${name}`)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    if (viewForm && formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [viewForm])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) && dropdownOpen)
        setDropdownOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [dropdownOpen])

  return (
    <section className="relative z-50 flex flex-col items-center">
      {!dropdownOpen && !viewForm && (
        <div className="absolute -right-24 bottom-10 z-10">
          <img src={arrowUrl} alt="pointer" className="h-24 w-24 object-contain" />
        </div>
      )}
      {!viewForm && (
        <div ref={dropdownRef}>
          <DropdownMenu modal={false} open={dropdownOpen}>
            <DropdownMenuTrigger
              onClick={() => setDropdownOpen((val) => !val)}
              className={`z-50 min-h-26 text-4xl font-bold ${!copied && "pb-5"} hover-underline-animation cursor-pointer`}
            >
              contact me
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-muted/50 w-full backdrop-blur-md">
              <DropdownMenuLabel className="text-center">your preference</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setViewForm(true)
                  setDropdownOpen(false)
                }}
                className="flex cursor-pointer items-center gap-2 text-lg"
              >
                <RiFileList3Fill />
                <span>contact form</span>
              </DropdownMenuItem>
              {reachouts.map((r) => (
                <DropdownMenuItem key={r.name} className="items-center justify-between gap-10 text-lg">
                  <div className="flex items-center gap-2">
                    {r.icon}
                    <span>{r.name}</span>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="outline" className="dark:hover:bg-primary-foreground size-9">
                      <a href={r.href} target="_blank" rel="noopener noreferrer">
                        <RiLinkM className="size-4!" />
                      </a>
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="dark:hover:bg-primary-foreground size-9"
                      onClick={() => handleCopy(r.name, r.href)}
                    >
                      <RiClipboardLine className="size-4!" />
                    </Button>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      {viewForm && (
        <div ref={formRef}>
          <ContactForm setViewForm={setViewForm} setDropdownOpen={setDropdownOpen} />
        </div>
      )}
      {copied && (
        <motion.span
          className="saved text-primary-strong text-sm font-semibold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {copiedMessage}
        </motion.span>
      )}
    </section>
  )
}
