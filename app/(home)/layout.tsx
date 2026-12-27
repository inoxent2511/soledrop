import type { ReactNode } from "react"

import { WhatsappIcon } from "@/components/icons"
import { AnnouncementBar } from "@/components/shared/announcement-bar"
import { AnalyticsConsent } from "@/components/shared/analytics-consent"
import { SiteFooter } from "@/components/shared/site-footer"
import { SiteHeader } from "@/components/shared/site-header"
import { siteConfig } from "@/lib/site"

export const dynamic = "force-dynamic"

/** Home is the only screen with the announcement bar above the header (design 01). */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sd-storefront sd-home">
      <AnnouncementBar />
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter newsletter />
      <a
        href={siteConfig.contact.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sole Drop on WhatsApp (opens in a new tab)"
        className="fixed end-4 bottom-5 z-40 inline-flex size-14 items-center justify-center rounded-full border-2 border-white bg-success text-success-foreground shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-success/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transform-none sm:end-6 sm:bottom-6"
      >
        <WhatsappIcon className="size-8" />
      </a>
      <AnalyticsConsent />
    </div>
  )
}
