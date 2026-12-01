"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

const MEASUREMENT_ID = "G-X6QP9Q046R"
const STORAGE_KEY = "soledrop-analytics-choice"
const PREFERENCES_EVENT = "soledrop:analytics-preferences"
const PRIVATE_PATHS = ["/account", "/admin", "/cart", "/checkout", "/newsletter", "/orders", "/search"]

type Choice = "allowed" | "declined" | "unset"
type GoogleWindow = Window & { dataLayer?: unknown[][]; gtag?: (...args: unknown[]) => void }

let lastTrackedPath: string | null = null

function publicPage(pathname: string) {
  return !PRIVATE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

function startGoogleAnalytics() {
  if (document.getElementById("soledrop-google-analytics")) return

  const googleWindow = window as GoogleWindow
  googleWindow.dataLayer = googleWindow.dataLayer ?? []
  googleWindow.gtag = (...args: unknown[]) => {
    googleWindow.dataLayer!.push(args)
  }
  googleWindow.gtag("js", new Date())
  googleWindow.gtag("config", MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })

  const script = document.createElement("script")
  script.id = "soledrop-google-analytics"
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  document.head.appendChild(script)
}

function clearAnalyticsCookies() {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim()
    if (name?.startsWith("_ga")) document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`
  }
}

/** The Google tag is absent until a shopper allows optional analytics. */
export function AnalyticsConsent() {
  const pathname = usePathname()
  const [choice, setChoice] = useState<Choice | null>(null)
  const [showPreferences, setShowPreferences] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        setChoice(saved === "allowed" || saved === "declined" ? saved : "unset")
      } catch {
        setChoice("unset")
      }
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const open = () => setShowPreferences(true)
    window.addEventListener(PREFERENCES_EVENT, open)
    return () => window.removeEventListener(PREFERENCES_EVENT, open)
  }, [])

  useEffect(() => {
    if (choice !== "allowed") return
    if (!publicPage(pathname)) {
      lastTrackedPath = null
      return
    }
    startGoogleAnalytics()
    if (lastTrackedPath === pathname) return
    ;(window as GoogleWindow).gtag?.("event", "page_view", {
      page_location: `${window.location.origin}${pathname}`,
      page_path: pathname,
    })
    lastTrackedPath = pathname
  }, [choice, pathname])

  function choose(next: Exclude<Choice, "unset">) {
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // A browser that blocks local storage can still use the site and decline analytics.
    }
    setShowPreferences(false)
    if (next === "declined" && choice === "allowed") {
      clearAnalyticsCookies()
      window.location.reload() // Unload a tag that was already active.
      return
    }
    setChoice(next)
    if (next === "declined") lastTrackedPath = null
  }

  if (choice === null || (!showPreferences && (choice !== "unset" || !publicPage(pathname)))) return null

  return (
    <aside aria-label="Analytics preferences" className="fixed inset-x-4 bottom-4 z-toast mx-auto flex max-w-150 flex-col gap-3 rounded-xl border border-border bg-background p-4 text-foreground shadow-card-lift sm:bottom-6 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <p className="flex-1 text-14 leading-snug">
        Help us understand which pages shoppers visit. Google Analytics starts only if you allow it. <Link href="/privacy" className="font-semibold underline underline-offset-2">Privacy policy</Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={() => choose("declined")} className="min-h-10 flex-1 rounded-md border border-border-strong px-3 text-14 font-semibold hover:bg-surface sm:flex-none">Keep off</button>
        <button type="button" onClick={() => choose("allowed")} className="min-h-10 flex-1 rounded-md bg-brand px-3 text-14 font-semibold text-brand-foreground hover:bg-foreground hover:text-background sm:flex-none">Allow analytics</button>
      </div>
    </aside>
  )
}

export function AnalyticsPreferencesButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(PREFERENCES_EVENT))} className="w-fit text-14 font-medium text-muted-foreground underline underline-offset-2 hover:text-brand md:text-16">
      Analytics preferences
    </button>
  )
}
