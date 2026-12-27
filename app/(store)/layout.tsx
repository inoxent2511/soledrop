import type { ReactNode } from "react"

import { AnalyticsConsent } from "@/components/shared/analytics-consent"
import { AnnouncementBar } from "@/components/shared/announcement-bar"
import { BackToTop } from "@/components/shared/back-to-top"
import { SiteFooter } from "@/components/shared/site-footer"
import { SiteHeader } from "@/components/shared/site-header"

export const dynamic = "force-dynamic"

/** Listing, product, content, account and order pages: full header and the shared footer. */
export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sd-storefront sd-store">
      <AnnouncementBar />
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
      <BackToTop />
      <AnalyticsConsent />
    </div>
  )
}
