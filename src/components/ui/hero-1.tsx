"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeroProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function Hero({
  eyebrow = "Innovate Without Limits",
  title,
  subtitle,
  ctaLabel = "Explore Now",
  ctaHref = "#",
}: HeroProps) {
  const isInternal = ctaHref.startsWith("/");

  return (
    <section
      id="hero"
      className="relative mx-auto w-full min-h-[calc(100vh-40px)] overflow-hidden rounded-b-xl bg-[linear-gradient(to_bottom,#fff,#ffffff_50%,#e8e8e8_88%)] px-6 pt-40 text-center md:px-8"
    >
      <div className="absolute inset-0 -z-10 h-[600px] w-full bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_5rem] opacity-80 [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />

      <div className="animate-fade-up absolute top-[calc(100%-90px)] left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-[100%] border-[#B48CDE] bg-[radial-gradient(closest-side,#fff_82%,#000000)] bg-white md:h-[500px] md:w-[1100px] lg:top-[calc(100%-150px)] lg:h-[750px] lg:w-[140%]" />

      {eyebrow && (
        <Link href={ctaHref} className="group inline-flex justify-center">
          <span className="font-geist mx-auto flex w-fit items-center justify-center rounded-3xl border-[2px] border-gray-300/40 bg-gradient-to-tr from-zinc-300/5 via-gray-400/5 to-transparent px-5 py-2 text-sm tracking-tight text-gray-600 uppercase">
            {eyebrow}
            <ChevronRight className="ml-2 inline h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </Link>
      )}

      <h1 className="animate-fade-in bg-gradient-to-br from-black from-30% to-black/40 bg-clip-text py-6 text-5xl leading-none font-semibold tracking-tighter text-balance text-transparent sm:text-6xl md:text-7xl lg:text-8xl">
        {title}
      </h1>

      <p className="animate-fade-in mb-12 text-lg tracking-tight text-balance text-gray-600 md:text-xl">
        {subtitle}
      </p>

      {ctaLabel && (
        <div className="flex justify-center">
          <Button
            asChild
            className="font-geist z-20 mt-[-20px] w-fit text-center text-lg tracking-tighter md:w-52"
          >
            {isInternal ? (
              <Link href={ctaHref}>{ctaLabel}</Link>
            ) : (
              <a href={ctaHref}>{ctaLabel}</a>
            )}
          </Button>
        </div>
      )}

      <div className="animate-fade-up relative mt-32 [perspective:2000px] after:absolute after:inset-0 after:z-50 after:[background:linear-gradient(to_top,hsl(var(--background))_10%,transparent)]" />
    </section>
  );
}
