import { describe, expect, it } from "vitest"

import { homeInput } from "@/features/admin/content/home-schema"
import { announcementMessages, defaultAnnouncementMessages } from "@/lib/announcement"
import { emptyHome } from "@/server/content/home-types"

describe("homepage announcements", () => {
  it("shows the three new messages for the old saved announcement", () => {
    expect(announcementMessages("🔥 NEW DROP IS LIVE — LIMITED PAIRS")).toEqual(defaultAnnouncementMessages)
  })

  it("keeps custom messages and limits saved content to three lines", () => {
    expect(announcementMessages(" First \n\n Second \n Third ")).toEqual(["First", "Second", "Third"])
    expect(homeInput.safeParse({ ...emptyHome, announcement: "One\nTwo\nThree" }).success).toBe(true)
    expect(homeInput.safeParse({ ...emptyHome, announcement: "One\nTwo\nThree\nFour" }).success).toBe(false)
  })
})
