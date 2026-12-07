import Link from "next/link"
import { ArrowDown, ArrowRight } from "lucide-react"

import { Container } from "@/components/shared/container"
import { storyCopy } from "@/features/content/our-story-copy"
import { StoryImage } from "@/features/content/components/story-image"
import type { ProductImage } from "@/server/catalog/types"
import type { Page } from "@/server/content/types"

type Props = {
  page: Page
  firstImage: ProductImage | null
  secondImage: ProductImage | null
}

export function OurStory({ page, firstImage, secondImage }: Props) {
  return (
    <main className="overflow-hidden bg-background">
      <section aria-labelledby="story-title" className="relative bg-foreground text-white">
        <Container className="grid lg:min-h-135 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="relative z-10 flex flex-col justify-center py-9 pe-0 sm:py-20 lg:pe-10">
            <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">The Sole Drop story</p>
            <h1 id="story-title" className="mt-4 max-w-180 font-display text-[clamp(2.5rem,10vw,3.3rem)] leading-[0.96] font-black tracking-[-0.055em] uppercase sm:mt-6 sm:text-[clamp(3.3rem,6vw,6.3rem)]">
              Every step<br /><span className="text-brand">has a story.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/75 sm:mt-7 sm:text-lg sm:leading-8">
              A love of footwear led us to a simple idea: make it easier to find a pair worth wearing, at a price that makes sense.
            </p>
            <a href="#story-beginning" className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 border-b border-brand pb-1 text-sm font-bold tracking-wide text-brand uppercase hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:mt-8">
              Read our story <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
          <div className="relative min-h-56 overflow-hidden bg-surface-sunken sm:min-h-96 lg:min-h-full">
            <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_60%,#c7f126_60%)]" aria-hidden="true" />
            <div className="relative h-full min-h-56 sm:min-h-96 lg:min-h-full">
              <StoryImage image={firstImage} sizes="(min-width: 1024px) 43vw, 90vw" preload className="p-5 sm:p-8 lg:p-10" fallbackSide="right" />
            </div>
            <span className="absolute end-5 bottom-5 rounded-full bg-foreground px-4 py-2 text-xs font-bold tracking-widest text-white uppercase">New steps ahead</span>
          </div>
        </Container>
      </section>

      <section id="story-beginning" aria-labelledby="story-beginning-title" className="scroll-mt-20 py-10 sm:py-20 lg:py-24">
        <Container className="grid items-start gap-5 sm:gap-9 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:gap-18">
          <div className="flex items-center gap-4 pt-2 text-xs font-bold tracking-[0.17em] uppercase"><span className="h-px w-10 bg-brand" aria-hidden="true" /> 01 / The beginning</div>
          <div className="max-w-190">
            <h2 id="story-beginning-title" className="font-display text-[clamp(2rem,8vw,2.4rem)] leading-[1.04] font-extrabold tracking-[-0.045em] uppercase sm:text-[clamp(2.4rem,4.4vw,4.6rem)]">It started with<br />a simple idea.</h2>
            <p className="mt-7 max-w-170 border-s-4 border-brand ps-5 text-base leading-8 text-subtle-foreground sm:text-lg">{storyCopy(page.blocks, "beginning")}</p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="story-second-title" className="bg-surface py-10 sm:py-18 lg:py-22">
        <Container className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-surface-sunken">
            <StoryImage image={secondImage} sizes="(min-width: 1024px) 42vw, 90vw" className="p-4 sm:p-8" fallbackSide="left" />
            <span className="absolute bottom-4 start-4 rounded-full bg-foreground px-4 py-2 text-xs font-bold tracking-wide text-white uppercase">Another journey</span>
          </div>
          <div className="max-w-170">
            <p className="text-xs font-bold tracking-[0.17em] uppercase">02 / Why pre-loved matters</p>
            <h2 id="story-second-title" className="mt-4 font-display text-[clamp(2rem,8vw,2.4rem)] leading-[1.04] font-extrabold tracking-[-0.045em] uppercase sm:mt-5 sm:text-[clamp(2.4rem,4.3vw,4.6rem)]">Good shoes deserve<br /><span className="bg-brand px-1">more miles.</span></h2>
            <p className="mt-6 text-base leading-8 text-subtle-foreground sm:text-lg">{storyCopy(page.blocks, "secondJourney")}</p>
            <Link href="/pre-loved" className="mt-7 inline-flex min-h-11 items-center gap-2 border-b-2 border-brand text-sm font-bold uppercase hover:text-subtle-foreground">Explore pre-loved <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
        </Container>
      </section>

      <section aria-labelledby="story-ahead-title" className="relative overflow-hidden bg-foreground py-10 text-white sm:py-20 lg:py-24">
        <span className="pointer-events-none absolute -end-8 -bottom-12 font-display text-[clamp(9rem,23vw,24rem)] leading-none font-black tracking-tighter text-white/5 uppercase" aria-hidden="true">NEXT</span>
        <Container className="relative grid gap-7 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:gap-18">
          <p className="text-xs font-bold tracking-[0.17em] text-brand uppercase">03 / Looking ahead</p>
          <div className="max-w-190">
            <h2 id="story-ahead-title" className="font-display text-[clamp(2rem,8vw,2.5rem)] leading-[1.02] font-extrabold tracking-[-0.045em] uppercase sm:text-[clamp(2.5rem,4.7vw,5rem)]">We&apos;re just<br /><span className="text-brand">getting started.</span></h2>
            <p className="mt-7 max-w-170 text-base leading-8 text-white/75 sm:text-lg">{storyCopy(page.blocks, "ahead")}</p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="story-next-title" className="py-10 sm:py-20">
        <Container className="flex flex-col items-center text-center">
          <p className="text-xs font-bold tracking-[0.17em] uppercase">Your next step</p>
          <h2 id="story-next-title" className="mt-4 font-display text-[clamp(2.5rem,5vw,5rem)] leading-[1.05] font-extrabold tracking-[-0.045em] uppercase">Your story. <span className="bg-brand px-1 text-foreground">Your next pair.</span></h2>
          <p className="mt-5 max-w-145 text-base leading-7 text-subtle-foreground sm:text-lg">Find a pair that feels right for wherever you are going.</p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/new-arrivals" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand px-6 text-sm font-bold uppercase hover:bg-foreground hover:text-background">Shop new arrivals <ArrowRight aria-hidden="true" className="size-4" /></Link>
            <Link href="/pages/about" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-foreground px-6 text-sm font-bold uppercase hover:bg-foreground hover:text-background">About Sole Drop</Link>
          </div>
        </Container>
      </section>
    </main>
  )
}
