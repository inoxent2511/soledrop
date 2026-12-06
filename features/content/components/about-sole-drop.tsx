import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Camera, Check, PackageCheck, ShieldCheck, Tag, Truck } from "lucide-react"

import { Container } from "@/components/shared/container"
import { CONDITION_GUIDE } from "@/features/catalog/lib/condition-grades"
import { aboutCopy } from "@/features/content/about-copy"
import { conditionLabel } from "@/lib/format"
import type { Brand, ProductImage } from "@/server/catalog/types"
import type { Page } from "@/server/content/types"

type Props = {
  page: Page
  brandNewImage: ProductImage | null
  preLovedImage: ProductImage | null
  brands: Brand[]
}

const benefits = [
  { title: "Carefully checked", detail: "Pre-loved pairs inspected by hand", Icon: ShieldCheck },
  { title: "Actual pair photos", detail: "See the pre-loved pair you get", Icon: Camera },
  { title: "Delivery across Pakistan", detail: "Shop wherever you are", Icon: Truck },
  { title: "Clear condition grades", detail: "Know what to expect", Icon: Tag },
] as const

const process = [
  { title: "Inspect", text: "We check the upper, midsole, outsole and insole." },
  { title: "Prepare", text: "Pre-loved pairs are cleaned before they are listed." },
  { title: "Grade", text: "We describe visible wear using one of four condition grades." },
  { title: "Photograph", text: "The listing shows the actual pre-loved pair, including its details." },
] as const

function ShoeImage({ image, sizes, preload = false, className = "" }: {
  image: ProductImage | null
  sizes: string
  preload?: boolean
  className?: string
}) {
  return image ? (
    <Image
      src={image.url}
      alt={image.alt || "Footwear available at Sole Drop"}
      fill
      sizes={sizes}
      preload={preload}
      unoptimized={!image.url.startsWith("/media/")}
      className={`object-contain ${className}`}
    />
  ) : (
    <span className="font-display text-4xl font-bold tracking-tight text-foreground/20 uppercase md:text-6xl" aria-hidden="true">SOLEDROP</span>
  )
}

export function AboutSoleDrop({ page, brandNewImage, preLovedImage, brands }: Props) {
  const heroImage = preLovedImage ?? brandNewImage

  return (
    <div className="overflow-hidden bg-background">
      <section aria-labelledby="about-title" className="relative overflow-hidden bg-foreground text-background">
        <div className="pointer-events-none absolute -top-24 -end-28 size-72 rounded-full border border-brand/25 md:size-120" aria-hidden="true" />
        <Container className="relative grid items-center gap-9 py-12 sm:py-16 lg:min-h-136 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:py-16">
          <div className="relative z-10 max-w-180">
            <p className="mb-4 flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-brand uppercase md:text-sm">
              <span className="h-px w-8 bg-brand" aria-hidden="true" /> {page.title}
            </p>
            <h1 id="about-title" className="font-display text-[clamp(2.75rem,4.7vw,4.5rem)] leading-[1.02] font-black tracking-[-0.045em] uppercase">
              <span className="block">Great shoes.</span>
              <span className="block">Better prices.</span>
              <span className="block text-brand">Fresh steps.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">{page.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/new-arrivals" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-bold text-brand-foreground uppercase transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                Explore the collection <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link href="/pre-loved" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/35 px-5 text-sm font-bold text-white uppercase transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                Shop pre-loved
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-160">
            <div className="absolute -inset-3 rotate-[-5deg] rounded-3xl bg-brand md:-inset-5" aria-hidden="true" />
            <div className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-surface">
              <ShoeImage image={heroImage} sizes="(min-width: 1024px) 45vw, 90vw" preload className="p-3 md:p-8" />
              <span className="absolute bottom-4 start-4 rounded-full bg-foreground px-4 py-2 text-xs font-bold tracking-wider text-background uppercase md:bottom-6 md:start-6">Find your next pair</span>
            </div>
          </div>
        </Container>
      </section>

      <section aria-label="Why shop at Sole Drop" className="bg-brand text-brand-foreground">
        <Container>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-5 py-6 lg:grid-cols-4 lg:gap-0 lg:py-7">
            {benefits.map(({ title, detail, Icon }) => (
              <li key={title} className="flex min-w-0 items-start gap-2.5 lg:border-e lg:border-foreground/20 lg:px-5 lg:first:ps-0 lg:last:border-e-0 lg:last:pe-0">
                <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 md:size-6" strokeWidth={1.8} />
                <div>
                  <h2 className="text-xs leading-snug font-bold uppercase sm:text-sm">{title}</h2>
                  <p className="mt-1 text-xs leading-snug text-foreground/75 sm:text-sm">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="about-story" className="py-14 md:py-20">
        <Container className="grid items-center gap-9 lg:grid-cols-2 lg:gap-16">
          <div className="grid grid-cols-[1.08fr_0.92fr] items-end gap-3 sm:gap-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-sunken">
              <ShoeImage image={brandNewImage} sizes="(min-width: 1024px) 26vw, 50vw" className="p-2 sm:p-4" />
              <span className="absolute bottom-3 start-3 rounded-full bg-background px-3 py-1 text-xs font-bold uppercase">Brand new</span>
            </div>
            <div className="relative aspect-[4/5] translate-y-5 overflow-hidden rounded-2xl bg-surface-sunken">
              <ShoeImage image={preLovedImage} sizes="(min-width: 1024px) 23vw, 43vw" className="p-2 sm:p-4" />
              <span className="absolute bottom-3 start-3 rounded-full bg-foreground px-3 py-1 text-xs font-bold text-white uppercase">Pre-loved</span>
            </div>
          </div>
          <div className="max-w-2xl pt-5 lg:pt-0">
            <p className="text-xs font-bold tracking-[0.2em] uppercase"><span className="text-brand">━━</span> Who we are</p>
            <h2 id="about-story" className="mt-4 font-display text-3xl leading-tight font-extrabold tracking-tight uppercase sm:text-4xl xl:text-5xl">Two ways to find your next great pair.</h2>
            <p className="mt-5 text-base leading-7 text-subtle-foreground md:text-lg md:leading-8">{aboutCopy(page.blocks, "story")}</p>
            <p className="mt-5 border-s-4 border-brand ps-4 text-sm leading-6 font-semibold md:text-base">New finds and second chances, all under one roof online.</p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="about-collections" className="bg-surface py-14 md:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-subtle-foreground uppercase">Find your fit</p>
            <h2 id="about-collections" className="mt-2 font-display text-3xl font-extrabold tracking-tight uppercase md:text-5xl">Find your next pair</h2>
            <p className="mt-3 text-base text-subtle-foreground md:text-lg">Start with the kind of pair you want.</p>
          </div>
          <div className="mt-8 grid gap-5 lg:grid-cols-2 lg:gap-7">
            {[
              { title: "Brand new", text: "Fresh pairs, ready for their first outing.", href: "/collections/brand-new", image: brandNewImage, number: "01" },
              { title: "Pre-loved", text: "Individual pairs with more life to give.", href: "/pre-loved", image: preLovedImage, number: "02" },
            ].map((item) => (
              <Link key={item.title} href={item.href} className="group overflow-hidden rounded-2xl border border-border bg-background transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transform-none">
                <div className="relative aspect-[16/9] overflow-hidden bg-surface sm:aspect-[2/1]">
                  <ShoeImage image={item.image} sizes="(min-width: 1024px) 44vw, 90vw" className="p-3 transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none" />
                  <span className="absolute top-4 start-4 rounded-full bg-foreground px-3 py-1 text-xs font-bold text-brand">{item.number} / COLLECTION</span>
                </div>
                <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
                  <div><h3 className="text-xl font-bold uppercase sm:text-2xl">{item.title}</h3><p className="mt-1 text-sm text-subtle-foreground sm:text-base">{item.text}</p></div>
                  <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-foreground transition-colors group-hover:bg-foreground group-hover:text-brand"><ArrowRight className="size-5" /></span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="about-quality" className="py-14 md:py-20">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-subtle-foreground uppercase">The details matter</p>
              <h2 id="about-quality" className="mt-3 font-display text-3xl font-extrabold tracking-tight uppercase md:text-5xl">A closer look at every pre-loved pair.</h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-subtle-foreground md:text-lg">We want you to know what you are getting before you order. Our listings pair actual photos with a clear condition grade.</p>
              <Link href="/condition-guide" className="mt-6 inline-flex min-h-11 items-center gap-2 border-b-2 border-brand text-sm font-bold uppercase hover:text-subtle-foreground">Explore the condition guide <ArrowRight aria-hidden="true" className="size-4" /></Link>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {process.map((step, index) => (
                <li key={step.title} className="rounded-xl border border-border bg-surface p-5 sm:p-6">
                  <span className="font-display text-3xl font-extrabold text-brand">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-lg font-bold uppercase">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-subtle-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-10 rounded-2xl bg-foreground p-5 text-background sm:p-8 lg:mt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Know your pair</p><h2 className="mt-2 font-display text-2xl font-extrabold uppercase md:text-3xl">Four honest condition grades</h2></div>
              <Link href="/condition-guide" className="inline-flex items-center gap-2 text-sm font-bold text-brand uppercase hover:underline">Full guide <ArrowRight aria-hidden="true" className="size-4" /></Link>
            </div>
            <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {CONDITION_GUIDE.map(({ grade, text }) => (
                <li key={grade} className="rounded-lg border border-white/20 bg-white/5 p-4">
                  <h3 className="text-sm font-bold text-brand uppercase">{conditionLabel(grade)}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {brands.length ? (
        <section aria-labelledby="about-brands" className="bg-surface py-14 md:py-18">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.2em] text-subtle-foreground uppercase">Explore more</p><h2 id="about-brands" className="mt-2 font-display text-3xl font-extrabold uppercase md:text-4xl">Brands you love</h2></div><p className="text-sm text-subtle-foreground">Browse the brands currently in our catalogue.</p></div>
            <ul className="mt-7 flex flex-wrap gap-2.5">
              {brands.map((brand) => (
                <li key={brand.id}><Link href={`/search?brand=${encodeURIComponent(brand.slug)}`} className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-5 text-sm font-bold uppercase transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">{brand.name}</Link></li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <section aria-labelledby="about-mission" className="py-14 md:py-20">
        <Container className="grid items-center gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-brand p-8 text-center md:min-h-80">
            <div><PackageCheck aria-hidden="true" className="mx-auto size-12 stroke-[1.5]" /><p className="mt-5 font-display text-4xl leading-none font-black tracking-tight uppercase md:text-6xl">More life.<br />More miles.</p></div>
          </div>
          <div><p className="text-xs font-bold tracking-[0.2em] text-subtle-foreground uppercase">Our mission</p><h2 id="about-mission" className="mt-3 font-display text-3xl font-extrabold tracking-tight uppercase md:text-5xl">A better way to find your next pair.</h2><p className="mt-5 max-w-2xl text-base leading-7 text-subtle-foreground md:text-lg md:leading-8">{aboutCopy(page.blocks, "mission")}</p><div className="mt-6 flex items-center gap-3 text-sm font-semibold"><span className="flex size-8 items-center justify-center rounded-full bg-brand"><Check aria-hidden="true" className="size-4" /></span> Shop with clearer choices.</div></div>
        </Container>
      </section>

      <section aria-labelledby="about-next-step" className="bg-foreground py-14 text-center text-background md:py-20">
        <Container className="flex flex-col items-center"><p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Your next step starts here</p><h2 id="about-next-step" className="mt-3 font-display text-4xl font-black tracking-tight uppercase md:text-6xl">New finds. <span className="text-brand">Fresh steps.</span></h2><p className="mt-4 max-w-2xl text-base leading-7 text-white/70 md:text-lg">From everyday essentials to the pair you have been looking for, find your fit at Sole Drop.</p><div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"><Link href="/new-arrivals" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand px-6 text-sm font-bold text-foreground uppercase hover:bg-white">Shop new arrivals <ArrowRight aria-hidden="true" className="size-4" /></Link><Link href="/pre-loved" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/50 px-6 text-sm font-bold text-white uppercase hover:border-brand hover:text-brand">Explore pre-loved</Link></div></Container>
      </section>
    </div>
  )
}
