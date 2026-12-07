"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BrainCircuit, Target } from "lucide-react";

interface ConnectedRevenueV2Props {
  teamLeaderImage?: string;
  teamLeaderAlt?: string;
}

interface IntegrationLogo {
  name: string;
  src: string;
}

interface RevenuePillarSlide {
  id: "platform" | "execution" | "intelligence";
  nodeLabel: string;
  badgePrefix: string;
  badgeHighlight: string;
  heading: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  logos: IntegrationLogo[];
}

type NodePosition = "center" | "top-right" | "top-left";

const INTEGRATION_STACK_PRIMARY: IntegrationLogo[] = [
  { name: "Google Partner", src: "/awards/W3era-google-partner-certifications.webp" },
  { name: "Meta Certified", src: "/awards/W3era-meta-certification.webp" },
  { name: "Microsoft Advertising", src: "/awards/W3era-microsoft-advertising-partner-certification.webp" },
  { name: "HubSpot", src: "/awards/W3era-hubspot-certification.webp" },
  { name: "SEMrush", src: "/awards/W3era-semrush-certification.webp" },
  { name: "Shopify", src: "/awards/W3era-shopify-certification.webp" },
  { name: "Google Cloud", src: "/awards/W3era-google-cloud-certification.webp" },
  { name: "Clutch Verified", src: "/awards/W3era-clutch-certification.webp" },
  { name: "Trustpilot", src: "/awards/W3era-trustpilot-certification.webp" },
  { name: "Google Partner Award", src: "/awards/W3era-google-partner-award.webp" },
  { name: "Clutch Award", src: "/awards/W3era-clutch-award.webp" },
  { name: "SEMrush Agency", src: "/awards/W3era-semrush-award.webp" },
];

const INTEGRATION_STACK_EXECUTION: IntegrationLogo[] = [
  { name: "Google Partner", src: "/awards/W3era-google-partner-certifications.webp" },
  { name: "Shopify", src: "/awards/W3era-shopify-certification.webp" },
  { name: "HubSpot", src: "/awards/W3era-hubspot-certification.webp" },
  { name: "Meta Certified", src: "/awards/W3era-meta-certification.webp" },
  { name: "Microsoft Advertising", src: "/awards/W3era-microsoft-advertising-partner-certification.webp" },
  { name: "SEMrush", src: "/awards/W3era-semrush-certification.webp" },
  { name: "Google Cloud", src: "/awards/W3era-google-cloud-certification.webp" },
  { name: "Clutch", src: "/awards/W3era-clutch-award.webp" },
];

const INTEGRATION_STACK_INTELLIGENCE: IntegrationLogo[] = [
  { name: "Google Cloud", src: "/awards/W3era-google-cloud-certification.webp" },
  { name: "SEMrush", src: "/awards/W3era-semrush-certification.webp" },
  { name: "Google Partner", src: "/awards/W3era-google-partner-certifications.webp" },
  { name: "HubSpot", src: "/awards/W3era-hubspot-certification.webp" },
  { name: "Meta Certified", src: "/awards/W3era-meta-certification.webp" },
  { name: "Microsoft Advertising", src: "/awards/W3era-microsoft-advertising-partner-certification.webp" },
  { name: "Shopify", src: "/awards/W3era-shopify-certification.webp" },
  { name: "Trustpilot", src: "/awards/W3era-trustpilot-certification.webp" },
];

const PILLAR_SLIDES: RevenuePillarSlide[] = [
  {
    id: "platform",
    nodeLabel: "Revenue Platform",
    badgePrefix: "W3Ranker",
    badgeHighlight: "OS",
    heading: "Attributable ROI From Marketing",
    bullets: [
      "We connect W3Ranker with your search console, ad accounts, and analytics through our systematic onboarding process.",
      "Our SEO and Google Ads workflows tie directly to qualified pipeline and conversions so you get full transparency into every recommendation.",
      "Businesses get unified keyword, crawl, and campaign visibility across 100K+ optimized pages without scattered spreadsheets.",
    ],
    ctaLabel: "Discover W3Ranker Platform",
    ctaHref: "/website-seo-analyzer/",
    logos: INTEGRATION_STACK_PRIMARY,
  },
  {
    id: "execution",
    nodeLabel: "Strategic Execution",
    badgePrefix: "W3Era",
    badgeHighlight: "TEAM",
    heading: "Turning Traffic into Leads & Pipeline",
    bullets: [
      "Dedicated in-house SEO strategists, PPC leads, and technical engineers execute weekly deliverables aligned to your revenue priorities.",
      "Every campaign pairs technical site health, high-intent content, and authoritative link acquisition with conversion-focused landing pages.",
      "Backed by 15+ years of search marketing experience and 115+ specialists serving businesses across 30+ countries.",
    ],
    ctaLabel: "Explore Our Services",
    ctaHref: "/seo/services/",
    logos: INTEGRATION_STACK_EXECUTION,
  },
  {
    id: "intelligence",
    nodeLabel: "AI-Powered Intelligence",
    badgePrefix: "G.R.O.W.T.H.",
    badgeHighlight: "AI",
    heading: "Smarter Decisions at Scale",
    bullets: [
      "Identify high-intent keyword gaps, competitor movements, and AI search visibility opportunities before allocating ad or content budget.",
      "Track rankings across organic search, Google Maps local packs, and LLM answer engines from one structured intelligence layer.",
      "Continuously refine bidding, internal linking, and page experience using real-time W3Ranker audit and search telemetry.",
    ],
    ctaLabel: "Run Free SEO Audit",
    ctaHref: "/seo-tools/website-seo-analyzer/",
    logos: INTEGRATION_STACK_INTELLIGENCE,
  },
];

function getNodePosition(nodeIndex: number, activeIndex: number): NodePosition {
  const diff = (nodeIndex - activeIndex + 3) % 3;
  if (diff === 0) return "center";
  if (diff === 1) return "top-right";
  return "top-left";
}

export default function ConnectedRevenueV2({
  teamLeaderImage,
  teamLeaderAlt,
}: ConnectedRevenueV2Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeSlide = PILLAR_SLIDES[activeIndex];
  const portraitSrc = teamLeaderImage || "/images/6k1.webp";

  const nodeConfigs = [
    {
      index: 0,
      label: "Revenue Platform",
      renderVisual: (isActive: boolean) => (
        <span
          className={`w-16 h-16 md:w-[76px] md:h-[76px] rounded-full flex items-center justify-center transition-all duration-300 motion-reduce:transition-none group-hover:scale-105 ${
            isActive
              ? "bg-[#1090D0] ring-8 ring-[#1090D0]/20 shadow-lg"
              : "bg-[#1B94D1] ring-8 ring-[#F1F8FC] shadow-sm"
          }`}
        >
          <BrainCircuit className="w-7 h-7 md:w-8 md:h-8 text-white" aria-hidden="true" />
        </span>
      ),
    },
    {
      index: 1,
      label: "Strategic Execution",
      renderVisual: (isActive: boolean) => (
        <span
          className={`relative w-16 h-16 md:w-[76px] md:h-[76px] rounded-full overflow-hidden transition-all duration-300 motion-reduce:transition-none group-hover:scale-105 bg-[#FEF1F4] ${
            isActive
              ? "ring-8 ring-[#EF1649]/25 shadow-lg"
              : "ring-8 ring-[#FEF1F4] shadow-sm"
          }`}
        >
          <Image
            src={portraitSrc}
            alt={teamLeaderAlt || "W3Era Strategic Execution Leadership"}
            width={76}
            height={76}
            loading="eager"
            className="w-full h-full object-cover object-top"
          />
        </span>
      ),
    },
    {
      index: 2,
      label: "AI-Powered Intelligence",
      renderVisual: (isActive: boolean) => (
        <span
          className={`w-16 h-16 md:w-[76px] md:h-[76px] rounded-full flex items-center justify-center transition-all duration-300 motion-reduce:transition-none group-hover:scale-105 ${
            isActive
              ? "bg-[#1090D0] ring-8 ring-[#1090D0]/20 shadow-lg"
              : "bg-[#1B94D1] ring-8 ring-[#F1F8FC] shadow-sm"
          }`}
        >
          <Target className="w-7 h-7 md:w-8 md:h-8 text-white" aria-hidden="true" />
        </span>
      ),
    },
  ];

  // Exact WebFX triangle vertex coordinates on md+ (container 680px x 170px)
  const desktopPosStyles: Record<NodePosition, string> = {
    center: "md:left-1/2 md:top-[108px] md:-translate-x-1/2",
    "top-left": "md:left-[180px] md:top-[10px] md:-translate-x-1/2",
    "top-right": "md:left-[500px] md:top-[10px] md:-translate-x-1/2",
  };

  const desktopLabelStyles: Record<NodePosition, string> = {
    center:
      "md:top-[-38px] md:left-1/2 md:right-auto md:-translate-x-1/2 md:translate-y-0 md:text-center md:whitespace-nowrap md:w-auto",
    "top-left":
      "md:top-1/2 md:left-auto md:right-[calc(100%+22px)] md:translate-x-0 md:-translate-y-1/2 md:text-right md:w-[130px]",
    "top-right":
      "md:top-1/2 md:left-[calc(100%+22px)] md:right-auto md:translate-x-0 md:-translate-y-1/2 md:text-left md:w-[130px]",
  };

  return (
    <section
      ref={sectionRef}
      id="connected-revenue"
      aria-label="W3Era Connected Revenue Platform"
      className="bg-white py-14 sm:py-20 border-b border-slate-100 overflow-x-clip"
    >
      <div className="w3-v2-container">
        {/* A. Connected Three-Pillar Rotating Triangle Diagram */}
        <div
          className={`relative z-20 max-w-[680px] mx-auto mb-6 md:-mb-10 transition-opacity duration-500 motion-reduce:transition-none ${
            inView ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Desktop / Tablet Triangular Dashed Connector SVG (exact WebFX 8px 8px dash pattern) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 680 170"
            fill="none"
            className="hidden md:block pointer-events-none absolute inset-0 w-full h-full"
          >
            <path
              d="M180 48 L500 48 L340 146 Z"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="8 8"
              className="transition-opacity duration-700 motion-reduce:transition-none"
              style={{ opacity: inView ? 1 : 0 }}
            />
          </svg>

          {/* Mobile Compact Horizontal Connector */}
          <div
            aria-hidden="true"
            className="md:hidden absolute top-8 left-[16%] right-[16%] border-t-2 border-dashed border-slate-300"
          />

          <div
            role="tablist"
            aria-label="W3Era Revenue Growth Pillars"
            className="relative grid grid-cols-3 md:block md:h-[170px] gap-2"
          >
            {nodeConfigs.map((node) => {
              const pos = getNodePosition(node.index, activeIndex);
              const isActive = pos === "center";
              return (
                <button
                  key={node.label}
                  type="button"
                  role="tab"
                  data-position={pos}
                  aria-selected={isActive}
                  aria-label={node.label}
                  onClick={() => setActiveIndex(node.index)}
                  className={`group flex flex-col items-center gap-2 md:absolute p-1 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1090D0] md:transition-[left,top,transform,opacity] md:duration-600 md:[transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
                    desktopPosStyles[pos]
                  } ${isActive ? "z-20" : "z-10"}`}
                >
                  {node.renderVisual(isActive)}
                  <span
                    className={`text-center text-xs sm:text-sm font-semibold text-[#333333] leading-tight md:absolute md:transition-all md:duration-600 md:[transition-timing-function:cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${desktopLabelStyles[pos]}`}
                  >
                    {node.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* B. Stationary Horizontal Content Panel with Crossfading Slides (opacity 0.4s) */}
        <div
          className={`relative z-10 rounded-2xl border border-[#D6EAF6] bg-gradient-to-b from-[#F1F8FC] via-[#F7FBFE] to-white px-6 py-8 sm:px-10 sm:py-11 lg:px-14 lg:pt-16 lg:pb-10 shadow-[0_14px_40px_rgba(16,14,46,0.04)] transition-all duration-500 motion-reduce:transition-none ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          {/* Overlapping Grid Stack so Panel Height Never Jumps Across Slides */}
          <div className="grid grid-cols-1">
            {PILLAR_SLIDES.map((slide, idx) => {
              const isActiveSlide = idx === activeIndex;
              return (
                <div
                  key={slide.id}
                  role="tabpanel"
                  aria-hidden={!isActiveSlide}
                  aria-label={slide.nodeLabel}
                  className={`col-start-1 row-start-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center transition-opacity duration-400 ease-out motion-reduce:transition-none ${
                    isActiveSlide
                      ? "opacity-100 relative z-10 pointer-events-auto"
                      : "opacity-0 pointer-events-none select-none"
                  }`}
                >
                  {/* Left Column: Platform Identifier, Heading, 3 Blue-Bulleted Points */}
                  <div className="lg:col-span-6">
                    <div className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#100E2E] tracking-tight">
                      <span>{slide.badgePrefix}</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#1090D0] text-white text-xs font-extrabold tracking-wide">
                        {slide.badgeHighlight}
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-2xl sm:text-[28px] lg:text-[32px] font-bold text-[#333333] tracking-tight leading-snug">
                      {slide.heading}
                    </h2>

                    <ul className="mt-5 space-y-4">
                      {slide.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-3 text-sm sm:text-[15px] text-[#535353] leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 w-1.5 h-1.5 rounded-full bg-[#1090D0] shrink-0"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right Column: Clean Multi-Row Integration & Partner Logo Grid */}
                  <div className="lg:col-span-6">
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-5 gap-y-6 items-center justify-items-center">
                      {slide.logos.map((logo) => (
                        <div
                          key={logo.name}
                          className="h-11 w-full flex items-center justify-center px-2"
                        >
                          <Image
                            src={logo.src}
                            alt={logo.name}
                            width={110}
                            height={44}
                            loading="eager"
                            className="max-h-9 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity duration-200"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* C. Bottom Row: Prominent Text CTA + 3-Dot Pagination */}
          <div className="mt-8 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link
              href={activeSlide.ctaHref}
              className="group inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-[#045E8B] hover:text-[#1090D0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1090D0] rounded-sm self-start sm:self-auto"
            >
              <span>{activeSlide.ctaLabel}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:transform-none"
                aria-hidden="true"
              />
            </Link>

            <div
              role="tablist"
              aria-label="Revenue platform slides"
              className="flex items-center gap-2.5 self-center sm:self-auto"
            >
              {PILLAR_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${slide.nodeLabel}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`w-3 h-3 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1090D0] focus-visible:ring-offset-2 ${
                      isActive ? "bg-[#1090D0]" : "bg-[#CBD5E1] hover:bg-slate-400"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
