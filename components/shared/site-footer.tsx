import Link from "next/link"

import { FacebookIcon, InstagramIcon, LogoMonoIcon, TiktokIcon } from "@/components/icons"
import { AnalyticsPreferencesButton } from "@/components/shared/analytics-consent"
import { Container } from "@/components/shared/container"
import { footerColumns, promoBar } from "@/content/navigation"
import { NewsletterForm } from "@/features/content/components/newsletter-form"
import { siteConfig } from "@/lib/site"

const socials = [
  { label: "Instagram", href: siteConfig.social.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: siteConfig.social.facebook, Icon: FacebookIcon },
  { label: "TikTok", href: siteConfig.social.tiktok, Icon: TiktokIcon },
]

/** Shared customer footer. All live destinations and contact details remain sourced from site data. */
export function SiteFooter({ newsletter = false }: { newsletter?: boolean }) {
  return <footer className="sd-site-footer bg-white py-6 text-foreground md:py-10">
    {newsletter ? <section aria-labelledby="newsletter-title" className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-5 py-10 text-center">
      <p className="rounded bg-brand px-4 py-2 text-sm font-bold">STAY CONNECTED</p>
      <h2 id="newsletter-title" className="sd-display text-5xl uppercase md:text-6xl">Stay in the drop</h2>
      <p className="text-sm text-subtle-foreground md:text-base">Be the first to know about new arrivals, exclusive deals and limited drops.</p>
      <NewsletterForm />
    </section> : null}
    <Container>
      <div className="sd-footer-shell rounded-3xl bg-foreground p-5 text-white md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 px-2 pb-5">
          <Link href="/" aria-label={`${siteConfig.name} — home`} className="flex"><LogoMonoIcon className="h-auto w-48 md:w-60" /></Link>
          <p className="max-w-xl text-sm text-muted-foreground md:text-base">{siteConfig.description}</p>
        </div>
        <div className="sd-footer-panel grid gap-7 rounded-2xl bg-brand p-5 text-foreground md:p-8 xl:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,.7fr))]">
          <div className="sd-footer-lead min-w-0">
            <h2 className="sd-display max-w-lg text-[clamp(42px,4.5vw,74px)] leading-none uppercase">Your next pair is waiting.</h2>
            <p className="mt-4 text-sm font-medium md:text-base">{promoBar.text}</p>
            <Link href={promoBar.href} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-foreground px-6 text-sm font-bold text-white hover:bg-well-dark">{promoBar.cta} ↗</Link>
            <div className="mt-6 flex gap-2" aria-label="Social media">
              {socials.map(({ label, href, Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${siteConfig.name} on ${label} (opens in a new tab)`} className="grid size-11 place-items-center rounded-lg border border-foreground/20 bg-foreground text-brand hover:bg-white hover:text-foreground"><Icon className="size-6" /></a>)}
            </div>
            <address className="mt-4 flex max-w-md flex-col gap-1.5 rounded-lg border-s-4 border-foreground bg-foreground px-4 py-3 text-xs leading-5 text-white not-italic md:text-sm">
              <a href={siteConfig.contact.whatsappHref} className="hover:underline">WhatsApp: {siteConfig.contact.whatsappLabel}</a>
              <a href={`mailto:${siteConfig.contact.email}`} className="hover:underline">Email: {siteConfig.contact.email}</a>
              <span>Address: {siteConfig.contact.address}</span>
            </address>
          </div>
          {footerColumns.map((column) => <nav key={column.title} aria-label={column.title} className="sd-footer-links min-w-0">
            <h2 className="mb-4 text-base font-bold md:text-lg">{column.title}</h2>
            <ul className="flex flex-col gap-2.5">
              {column.links.map((link) => <li key={link.href}><Link href={link.href} className="text-sm font-medium hover:underline md:text-base">{link.label}</Link></li>)}
            </ul>
          </nav>)}
        </div>
        <div className="flex flex-wrap justify-between gap-2 px-2 pt-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} SOLE DROP. All rights reserved.</p>
          <p>Fresh finds. Fresh steps. New and pre-loved footwear.</p>
          <AnalyticsPreferencesButton />
        </div>
      </div>
    </Container>
  </footer>
}
