import { contentRepository } from "@/server/content"
import { currentStoreId } from "@/server/db/driver"
import { announcementMessages, defaultDeliveryAnnouncement } from "@/lib/announcement"

/** The lime strip above the header on Home. */
export async function AnnouncementBar() {
  const content = (await contentRepository().home(currentStoreId()))?.content
  if (!content) return null
  const messages = [...announcementMessages(content.announcement), content.deliveryAnnouncement ?? defaultDeliveryAnnouncement].filter(Boolean)
  if (!messages.length) return null
  return (
    <div className="sd-announcement flex min-h-8 items-center overflow-hidden bg-brand py-1 text-12 font-semibold text-brand-foreground md:min-h-9 md:text-14" aria-label="Store announcements">
      <p className="sr-only">{messages.join(". ")}</p>
      <p aria-hidden="true" className="hidden w-full px-4 text-center motion-reduce:block">{messages[0]}</p>
      <div aria-hidden="true" className="flex w-max animate-marquee motion-reduce:hidden">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex w-max min-w-screen shrink-0 items-center justify-around">
            {messages.map((message, index) => (
              <span key={`${copy}-${index}`} className="shrink-0 px-8 whitespace-nowrap md:px-12">{message}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
