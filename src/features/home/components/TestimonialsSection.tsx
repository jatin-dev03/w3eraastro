"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import useEmblaCarousel from "embla-carousel-react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Quote,
  Star,
} from "lucide-react";

const ClientVideoPlayer = dynamic(
  () => import("./ClientVideoPlayer"),
  { ssr: false },
);

interface VideoStory {
  id: number;
  client_name?: string;
  position?: string;
  brand_name?: string;
  description: string;
  thumbnail?: string;
  thumbnail_alt?: string | null;
  video?: string;
  card1_title?: string;
  card1_content?: string;
  card2_title?: string;
  card2_content?: string;
}

interface TestimonialsV2Props {
  videoStories?: VideoStory[];
  variant?: "editorial" | "carousel";
}

function getYtThumb(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const u = new URL(rawUrl);
    let id = "";
    if (u.hostname.includes("youtu.be")) id = u.pathname.replace(/^\//, "");
    else if (u.pathname.includes("/shorts/"))
      id = u.pathname.split("/shorts/")[1] || "";
    else if (u.searchParams.get("v")) id = u.searchParams.get("v") || "";
    else if (u.pathname.includes("/embed/"))
      id = u.pathname.split("/embed/")[1] || "";
    return id
      ? `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`
      : null;
  } catch {
    return null;
  }
}

export default function TestimonialsV2({
  videoStories,
  variant = "editorial",
}: TestimonialsV2Props) {
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);
  const [featuredStoryIdx, setFeaturedStoryIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const [storiesEmblaRef, storiesEmblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    skipSnaps: false,
    duration: 26,
  });

  const onStorySelect = useCallback(() => {
    if (!storiesEmblaApi) return;
    setActiveVideoIndex(null);
    setFeaturedStoryIdx(storiesEmblaApi.selectedScrollSnap());
  }, [storiesEmblaApi]);

  useEffect(() => {
    if (!storiesEmblaApi) return;
    onStorySelect();
    storiesEmblaApi.on("select", onStorySelect);
    storiesEmblaApi.on("reInit", onStorySelect);
    return () => {
      storiesEmblaApi.off("select", onStorySelect);
      storiesEmblaApi.off("reInit", onStorySelect);
    };
  }, [storiesEmblaApi, onStorySelect]);

  if (variant === "carousel") {
    const items = Array.isArray(videoStories) ? videoStories : [];
    if (items.length === 0) return null;

    const scrollByCard = (dir: -1 | 1) => {
      const el = trackRef.current;
      if (!el) return;
      const step = Math.max(300, Math.round(el.clientWidth * 0.72));
      el.scrollBy({ left: dir * step, behavior: "smooth" });
    };

    return (
      <section className="bg-[#F8FAFC] py-14 sm:py-16 border-b border-slate-100">
        <div className="w3-v2-container">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold text-[#333333] tracking-tight leading-[1.16]">
              Clients Recommend Us
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#535353] leading-relaxed">
              Our digital marketing &amp; SEO services have made a difference.
              Still unsure? Check out our video testimonials from{" "}
              <Link
                href="/testimonials/"
                className="underline text-[#333333] hover:text-[#1090D0] font-medium transition-colors"
              >
                1000+ satisfied clients
              </Link>{" "}
              to see how we&apos;ve helped them grow their online business.
            </p>
          </div>

          <div className="relative">
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => scrollByCard(-1)}
                  aria-label="Previous client testimonial"
                  className="hidden sm:flex items-center justify-center w-10 h-10 bg-[#1090D0] hover:bg-[#045E8B] text-white shadow-md transition-colors absolute left-0 top-1/2 -translate-y-1/2 z-10 cursor-pointer rounded-sm"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCard(1)}
                  aria-label="Next client testimonial"
                  className="hidden sm:flex items-center justify-center w-10 h-10 bg-[#1090D0] hover:bg-[#045E8B] text-white shadow-md transition-colors absolute right-0 top-1/2 -translate-y-1/2 z-10 cursor-pointer rounded-sm"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}

            <div
              ref={trackRef}
              className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory px-1 sm:px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {items.map((story, idx) => {
                const displayName =
                  story.client_name?.trim() ||
                  (story.brand_name && story.brand_name !== "Brand name"
                    ? story.brand_name
                    : "") ||
                  "Verified Client";
                const displayRole =
                  story.position?.trim() ||
                  (story.card1_title
                    ? `${story.card1_title} ${story.card1_content || ""}`.trim()
                    : "W3Era Client");
                const thumbSrc =
                  story.thumbnail ||
                  getYtThumb(story.video) ||
                  "/images/slient-says-card.png";

                return (
                  <article
                    key={story.id || idx}
                    className="snap-start shrink-0 w-[84%] sm:w-[48%] lg:w-[32%] aspect-[16/10] relative rounded-lg overflow-hidden bg-[#100E2E] shadow-[0_10px_28px_rgba(16,14,46,0.08)] group"
                  >
                    {activeVideoIndex === idx && story.video ? (
                      <div className="w-full h-full relative bg-black">
                        <ClientVideoPlayer
                          video={story.video}
                          onClose={() => setActiveVideoIndex(null)}
                        />
                      </div>
                    ) : (
                      <>
                        <img
                          src={thumbSrc}
                          alt={
                            story.thumbnail_alt ||
                            `${displayName} video testimonial`
                          }
                          loading="eager"
                          decoding="async"
                          onError={(e) => {
                            const yt = getYtThumb(story.video);
                            if (yt && e.currentTarget.src !== yt) {
                              e.currentTarget.src = yt;
                            }
                          }}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                        <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
                          <div className="min-w-0 text-left">
                            <p className="text-white font-bold text-sm sm:text-base leading-tight truncate">
                              {displayName}
                            </p>
                            <p className="text-white/90 text-xs sm:text-sm leading-snug truncate mt-0.5">
                              {displayRole}
                            </p>
                          </div>

                          {story.video && (
                            <button
                              type="button"
                              onClick={() => setActiveVideoIndex(idx)}
                              aria-label={`Play video testimonial from ${displayName}`}
                              className="w-11 h-11 rounded-full bg-white text-[#1090D0] hover:text-[#045E8B] flex items-center justify-center shadow-lg shrink-0 transition-transform duration-200 group-hover:scale-105 cursor-pointer"
                            >
                              <Play
                                className="w-5 h-5 fill-current ml-0.5"
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const stories = Array.isArray(videoStories) ? videoStories : [];
  const totalStories = stories.length;
  const loopSlides =
    totalStories > 1 && totalStories <= 4 ? [...stories, ...stories] : stories;
  const safeFeaturedIdx =
    totalStories > 0 ? featuredStoryIdx % totalStories : 0;

  const goStory = (nextIdx: number) => {
    setActiveVideoIndex(null);
    storiesEmblaApi?.scrollTo((nextIdx + totalStories) % totalStories);
  };

  return (
    <>
      {/* Dedicated Light W3Era Client Video Stories Spotlight */}
      {totalStories > 0 && (
        <section
          aria-label="Client video testimonials"
          className="relative bg-[#F8FAFC] py-16 sm:py-24 border-b border-slate-200/80 overflow-hidden"
        >
          {/* Subtle W3Era dot-grid texture on light surface */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1.2px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_90%_85%_at_50%_50%,#000_65%,transparent_100%)] opacity-75"
          />

          <div className="relative w3-v2-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Narrative Column */}
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F1F8FC] border border-[#1090D0]/20 text-xs font-bold uppercase tracking-[0.12em] text-[#045E8B]">
                  <span
                    className="w-2 h-2 rounded-full bg-[#EF1649]"
                    aria-hidden="true"
                  />
                  Client Stories
                </span>
                <h2 className="mt-5 text-[30px] sm:text-[38px] lg:text-[44px] font-bold text-[#100E2E] leading-[1.12] tracking-tight text-balance">
                  The numbers only tell{" "}
                  <span className="text-[#1090D0]">half the story.</span>
                </h2>
                <p className="mt-4 text-base sm:text-[17px] text-[#535353] leading-relaxed max-w-md">
                  Here&apos;s the other half. Business owners and marketers on
                  what it&apos;s actually like to work with W3Era, in their own
                  words.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <Link
                    href="/case-studies/"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#EF1649] hover:bg-[#DA103F] text-white text-sm font-semibold shadow-[0_8px_20px_rgba(239,22,73,0.22)] transition-all duration-200"
                  >
                    <span>View our case studies</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/testimonials/"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#045E8B] hover:text-[#1090D0] hover:underline transition-colors"
                  >
                    <span>Read client reviews</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Right Swipeable Portrait Video Coverflow (Exact 3-Card Window) */}
              <div className="lg:col-span-7 flex flex-col items-center min-w-0">
                <div
                  className="w-full max-w-[690px] py-4 overflow-hidden cursor-grab active:cursor-grabbing"
                  ref={storiesEmblaRef}
                >
                  <div className="flex items-center">
                    {loopSlides.map((story, slideIdx) => {
                      const canonicalIdx = totalStories > 0 ? slideIdx % totalStories : 0;
                      const isCurrent =
                        totalStories > 0 &&
                        slideIdx === featuredStoryIdx % loopSlides.length;
                      const thumb =
                        story.thumbnail ||
                        getYtThumb(story.video) ||
                        "/images/slient-says-card.png";

                      return (
                        <div
                          key={`${story.id || canonicalIdx}-${slideIdx}`}
                          className="shrink-0 basis-[78%] sm:basis-1/3 px-1"
                        >
                          <article
                            onClick={() => {
                              if (!isCurrent) {
                                setActiveVideoIndex(null);
                                storiesEmblaApi?.scrollTo(slideIdx);
                              }
                            }}
                            className={`relative w-full h-[390px] sm:h-[430px] rounded-2xl overflow-hidden bg-[#100E2E] transform-gpu origin-center transition-[transform,opacity,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
                              isCurrent
                                ? "scale-100 z-10 opacity-100 border-2 border-[#1090D0] shadow-[0_22px_50px_rgba(16,144,208,0.24)]"
                                : "scale-x-[0.94] scale-y-[0.78] opacity-55 hover:opacity-85 border border-slate-200 shadow-sm cursor-pointer"
                            }`}
                          >
                            {activeVideoIndex === slideIdx && story.video ? (
                              <div className="w-full h-full relative bg-black">
                                <ClientVideoPlayer
                                  video={story.video}
                                  onClose={() => setActiveVideoIndex(null)}
                                />
                              </div>
                            ) : (
                              <>
                                <img
                                  src={thumb}
                                  alt={
                                    story.thumbnail_alt ||
                                    `W3Era client video story ${canonicalIdx + 1}`
                                  }
                                  loading="eager"
                                  decoding="async"
                                  onError={(e) => {
                                    const yt = getYtThumb(story.video);
                                    if (yt && e.currentTarget.src !== yt) {
                                      e.currentTarget.src = yt;
                                    }
                                  }}
                                  className="w-full h-full object-cover object-center select-none"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#100E2E]/95 via-[#100E2E]/35 to-transparent pointer-events-none" />

                                {isCurrent && (
                                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col items-start gap-3">
                                    <p className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-4">
                                      &ldquo;{story.description}&rdquo;
                                    </p>

                                    {story.video && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveVideoIndex(slideIdx);
                                        }}
                                        aria-label={`Watch client story ${canonicalIdx + 1}`}
                                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#DA103F] hover:bg-[#b80d34] text-white text-xs font-semibold shadow-lg transition-colors cursor-pointer"
                                      >
                                        <Play
                                          className="w-3.5 h-3.5 fill-current"
                                          aria-hidden="true"
                                        />
                                        <span>Watch client story</span>
                                      </button>
                                    )}
                                  </div>
                                )}
                              </>
                            )}
                          </article>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Verified Outcome Caption + Pagination Controls */}
                {(() => {
                  const active = stories[safeFeaturedIdx];
                  const kpi1 =
                    active.card1_title && active.card1_content
                      ? `${active.card1_title} ${active.card1_content}`
                      : `Verified Client Story #${safeFeaturedIdx + 1}`;
                  const kpi2 =
                    active.card2_title && active.card2_content
                      ? `${active.card2_title} ${active.card2_content}`
                      : "Verified W3Era Outcome";
                  return (
                    <div className="mt-4 flex flex-col items-center text-center">
                      <div className="min-h-[42px] flex flex-col justify-center">
                        <p className="text-sm font-bold text-[#100E2E] w3-v2-tabular">
                          {kpi1}
                        </p>
                        <p className="text-xs text-[#535353] mt-0.5 w3-v2-tabular">
                          {kpi2}
                        </p>
                      </div>

                      {totalStories > 1 && (
                        <div className="mt-5 flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveVideoIndex(null);
                              storiesEmblaApi?.scrollPrev();
                            }}
                            aria-label="Previous client story"
                            className="w-9 h-9 rounded-full bg-white border border-slate-300 hover:border-[#1090D0] text-[#333333] hover:text-[#045E8B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                          >
                            <ChevronLeft
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                          </button>

                          <div
                            className="flex items-center gap-1.5"
                            role="tablist"
                            aria-label="Client stories pagination"
                          >
                            {stories.map((s, idx) => {
                              const isCurrent = idx === safeFeaturedIdx;
                              return (
                                <button
                                  key={s.id || idx}
                                  type="button"
                                  role="tab"
                                  aria-selected={isCurrent}
                                  aria-label={`Go to client story ${idx + 1}`}
                                  onClick={() => goStory(idx)}
                                  className={`h-2 rounded-full transition-all cursor-pointer ${
                                    isCurrent
                                      ? "w-5 bg-[#1090D0]"
                                      : "w-2 bg-slate-300 hover:bg-slate-400"
                                  }`}
                                />
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveVideoIndex(null);
                              storiesEmblaApi?.scrollNext();
                            }}
                            aria-label="Next client story"
                            className="w-9 h-9 rounded-full bg-white border border-slate-300 hover:border-[#1090D0] text-[#333333] hover:text-[#045E8B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                          >
                            <ChevronRight
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="bg-white py-16 sm:py-20 border-b border-slate-100">
        <div className="w3-v2-container">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold text-[#333333] tracking-tight leading-[1.16]">
                Trusted by Businesses.{" "}
                <span className="text-[#1090D0]">Recommended for Results.</span>
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#535353]">
                Verified client recommendations and documented outcomes from
                partners worldwide.
              </p>
            </div>
            <Link
              href="/testimonials/"
              className="inline-flex items-center gap-2 self-start lg:self-auto text-sm font-semibold text-[#045E8B] hover:underline shrink-0"
            >
              <span>Read All Client Reviews</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Varied Editorial Recommendation Layout: 1 Featured + 2 Supporting */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Large Featured Recommendation */}
            <blockquote className="lg:col-span-7 rounded-2xl border border-[#1090D0]/20 bg-[#F1F8FC]/70 p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div
                    className="flex items-center gap-1 text-amber-500"
                    aria-label="5 out of 5 rating"
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white text-xs font-semibold text-[#045E8B]">
                    Verified Clutch Client Review
                  </span>
                </div>

                <Quote
                  className="w-8 h-8 text-[#1090D0]/40 mt-5"
                  aria-hidden="true"
                />
                <p className="mt-3 text-xl sm:text-2xl font-bold text-[#100E2E] leading-snug">
                  &ldquo;Their professionalism and overall knowledge within the
                  industry stands out. W3Era completely transformed our online
                  visibility—the results were fast and sustainable.&rdquo;
                </p>
              </div>

              <footer className="mt-7 pt-5 border-t border-[#1090D0]/15 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-base font-bold text-[#333333]">
                    Owner, Linked Digital Services, LLC
                  </p>
                  <p className="text-sm text-[#535353]">
                    Also rated 4.3 / 5 average from 187 reviews on Google
                  </p>
                </div>
                <Image
                  src="/images/client-review-cluch.webp"
                  alt="W3Era Verified Clutch Reviews"
                  width={150}
                  height={70}
                  loading="eager"
                  className="h-12 w-auto object-contain"
                />
              </footer>
            </blockquote>

            {/* Two Supporting Verified Reviews */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <blockquote className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between shadow-[0_6px_22px_rgba(16,14,46,0.03)]">
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="flex items-center gap-1 text-amber-500"
                      aria-label="5 out of 5 rating"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[#535353]">
                      Clutch Review
                    </span>
                  </div>
                  <p className="mt-4 text-base font-medium text-[#333333] leading-relaxed">
                    &ldquo;I was impressed with their knowledge and willingness
                    to go above and beyond.&rdquo;
                  </p>
                </div>
                <footer className="mt-4 pt-3 border-t border-slate-100 text-sm font-semibold text-[#535353]">
                  Marketing Director, Springboard Communications &amp; Marketing
                </footer>
              </blockquote>

              <blockquote className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between shadow-[0_6px_22px_rgba(16,14,46,0.03)]">
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="flex items-center gap-1 text-amber-500"
                      aria-label="5 out of 5 rating"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[#535353]">
                      Client Recommendation
                    </span>
                  </div>
                  <p className="mt-4 text-base font-medium text-[#333333] leading-relaxed">
                    &ldquo;They put the customers at the heart of everything
                    they do.&rdquo;
                  </p>
                </div>
                <footer className="mt-4 pt-3 border-t border-slate-100 text-sm font-semibold text-[#535353]">
                  Company Director, WLS LTD
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
