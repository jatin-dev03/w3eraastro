# W3Era Astro Production Audit

**Audit scope:** Astro project at `frontend_w3era_astro`, compared with the sibling `frontend_w3era_static_v2` export.  
**Audit date:** 2026-12-07 (environment clock).  
**Change policy:** Audit only. No application source, configuration, or content files were edited.

## A. Executive summary

Astro is the actual static-site generator: the configured output is `static`, and the isolated production build emitted 1,320 HTML pages. This is not a Next.js server application wearing an Astro wrapper. However, the site is only partly Astro-first. Multiple route families hydrate large React page trees, while many of those trees contain static marketing content that could be emitted directly by Astro. React remains justified for real menus, carousels, video, forms, and the WRanker demonstration; it is not justified for every page section.

**Assessment: not production-ready as currently packaged.** The blocking evidence is static links that return 404, sitemap entries that do not have generated pages, unresolved local media references, a production Nginx 404 target that does not match Astro's output, and a React hydration error observed in the browser. The static build, TypeScript check, route count, basic page metadata, and RSS payloads largely work. These successes do not establish UI parity, accessible interaction, or a reproducible clean-checkout build.

No P0 issue was confirmed. P1 items below require resolution or explicit deployment evidence before release. Some static media paths may be intentionally provided by a separate origin; their availability is not proven by this repository.

## B. Architecture assessment

- **Static Astro foundation:** `astro.config.mjs` uses `output: 'static'`, `trailingSlash: 'always'`, `site: 'https://www.w3era.com'`, and the React integration. All pages in the isolated build were static HTML; no runtime server is required by the Astro output.
- **Project shape:** 21 Astro route files, 42 `.astro` files total (including routes), and 117 `.tsx` files; no `.jsx` files were found. File counts are not a quality score, but they show the React surface is still large.
- **Hydration boundaries:** 23 `client:*` directives occur in 14 Astro files. The homepage creates eight visible React islands; `SiteHeader.astro` hydrates a React shell on load and `SiteFooter.astro` hydrates one when visible. In addition, SEO, service, industry, local SEO, and web-development routes hydrate broad page-level components. Static sections and page composition are therefore delivered as React-rendered islands even where their HTML is content-driven.
- **Good Astro patterns already present:** `BaseLayout.astro`, native page routes, build-time JSON readers, static `getStaticPaths()`, and static HTML for most article bodies and generic content pages. Blog article FAQ interaction is an example of a reasonably narrow island.
- **Main architectural gap:** separate static `.astro` home/service components exist, but the homepage currently selects React versions for most sections. The service-family `.astro` components are not currently wired into the main service route. Refactor only after the parity requirements are captured; do not mechanically convert every TSX file.
- **Build input reproducibility:** routes and page content rely on `.cache/api-responses` and `src/generated/route-manifest.json`. Both are untracked in this worktree, and `package.json` has no command to recreate them. A clean-checkout/CI build was not tested; the deployment process must demonstrate that these inputs are committed or deterministically generated.

### Current Astro hydration boundaries

| Astro file | Current directive | Current effect |
|---|---|---|
| `src/components/layout/SiteHeader.astro` | `client:load` | Hydrates the full React header/navigation tree on every page. |
| `src/components/layout/SiteFooter.astro` | `client:visible` | Hydrates the full React footer when it approaches the viewport. |
| `src/pages/index.astro` | Eight `client:visible` directives | Hydrates awards, case studies, services, connected revenue, testimonials, WRanker, process, and blog/FAQ sections. |
| `src/features/home/components/HomeHeroSection.astro` | `SeoWorkProcessHero client:visible` | Keeps the animated hero visualization as an island; the surrounding hero is Astro. |
| `src/pages/[...slug].astro` | Service page `client:load` | Hydrates the complete `ServicePageV2View` for service routes. |
| `src/pages/seo/services.astro`, `src/pages/seo/index.astro` | `client:load` | Hydrates a complete React page view. |
| `src/pages/seo-by-industry/index.astro`, `src/pages/seo-by-industry/[id].astro` | `client:load` | Hydrates the complete industry page view. |
| `src/pages/web-development-services.astro` | `client:load` | Hydrates the complete web-development page view. |
| `src/pages/local-seo/services.astro` | Two `client:load`, one `client:visible` | Hydrates large page sections plus the trust strip. |
| Blog/service FAQ sites | `client:visible` | Narrower interaction islands; these are reasonable boundaries. |

## C. TSX component inventory

The inventory below covers every current `.tsx` file under `src/` (117 files). There are no `.jsx` files. “Inherited” means the TSX component itself has no hydration directive; if rendered beneath an Astro island, it hydrates as part of that island. Boundary keys refer to the table above: **H** header, **F** footer, **HM** homepage, **SEO** SEO page, **SV** service page, **I** industry page, **W** web-development page, **LS** local SEO, **FAQ** narrow FAQ island, **none** no current Astro hydration observed. An unreferenced TSX file is not sent to the browser.

| Component | Current path | React required? | Current hydration | Recommended architecture | Reason |
|---|---|---:|---|---|---|
| CallDepartmentPopover | `src/components/layout/CallDepartmentPopover.tsx` | Yes | H / inherited | Keep as focused interactive component | Route-aware contact popover and client navigation behavior. |
| GlobalFloatingActions | `src/components/layout/GlobalFloatingActions.tsx` | No, if Astro equivalent is used | None observed | Prefer active `.astro` version | Static wrapper exists as `GlobalFloatingActions.astro`; avoid duplicate inactive React implementation. |
| MobileNav | `src/components/layout/MobileNav.tsx` | Yes | H / inherited if included | Keep in header island or small browser-JS island | Open/expanded navigation state. |
| MobileUtilityBar | `src/components/layout/MobileUtilityBar.tsx` | Yes | H / inherited if included | Keep only its actual interactive controls | Scroll/pointer listeners and contact popover state. |
| SiteHeader | `src/components/layout/SiteHeader.tsx` | Yes, for current behavior | H | Split static shell from menu/search controls | Route state, menus, and interactive navigation; current boundary is broader than required. |
| SiteSearchModal | `src/components/layout/SiteSearchModal.tsx` | Yes | H / inherited | Keep as focused modal island | Search modal state and keyboard/animation interactions. |
| SiteShellFooter | `src/components/layout/SiteShellFooter.tsx` | Yes, composition only | F | Keep only if the footer remains React | React context wrapper around footer controls. |
| SiteShellHeader | `src/components/layout/SiteShellHeader.tsx` | Yes, composition only | H | Keep only if the header remains React | React context wrapper around interactive header/navigation. |
| ClientsCount | `src/components/layout/footer/ClientsCount.tsx` | No | F / inherited | Astro markup when footer is split | Static display. |
| FooterBanner | `src/components/layout/footer/FooterBanner.tsx` | Yes, current implementation | F / inherited | Split static banner from form controls | Client-side handlers and React components. |
| FooterServicesColumn | `src/components/layout/footer/FooterServicesColumn.tsx` | Yes, current implementation | F / inherited | Use accessible buttons or a small JS disclosure | Hover-controlled service dropdown; current trigger semantics need keyboard support. |
| FooterSubscribeForm | `src/components/layout/footer/FooterSubscribeForm.tsx` | Yes, current implementation | F / inherited | Keep only if submission/validation remains interactive | Form input, validation, and submission state. |
| SiteFooter | `src/components/layout/footer/SiteFooter.tsx` | Yes, current composition | F | Astro static footer plus focused controls | Composes menus and form; currently hydrates the whole footer. |
| DesktopNavigation | `src/components/layout/navigation/DesktopNavigation.tsx` | Yes, current composition | H / inherited | Static nav with small interactive menu islands | React assembly and dynamic menu children. |
| MobileNavigation | `src/components/layout/navigation/MobileNavigation.tsx` | Yes | H / inherited | Keep menu control; ensure keyboard/focus behavior | Responsive menu state and event handling. |
| NavbarItems | `src/components/layout/navigation/NavbarItems.tsx` | Yes, current implementation | H / inherited | Native links plus accessible disclosure controls | Menu state; several triggers are clickable `div` elements. |
| NavbarMegaMenus | `src/components/layout/navigation/NavbarMegaMenus.tsx` | Yes, current implementation | H / inherited | Static menu content with focused disclosure behavior | Hover menus and motion/icon content. |
| Packages | `src/components/shared/Packages/index.tsx` | Yes, current implementation | SV / inherited if used | Astro cards plus small selection island if needed | Selection/form state; check whether all current interactions are necessary. |
| SeoCoreServicesSection | `src/components/shared/pages/SeoServicesRedesign/SeoCoreServicesSection.tsx` | Not for most content | SEO | Astro sections; isolate actual controls | Primarily static services content. |
| SeoKnowledgeFaqAndCta | `src/components/shared/pages/SeoServicesRedesign/SeoKnowledgeFaqAndCta.tsx` | FAQ only | SEO | Astro content plus FAQ island | Static content/CTA can be Astro; FAQ needs state. |
| SeoMethodologyAndProof | `src/components/shared/pages/SeoServicesRedesign/SeoMethodologyAndProof.tsx` | Not for most content | SEO | Astro section; isolate controls | Mostly static methodology/proof markup. |
| SeoPricingAndCoverage | `src/components/shared/pages/SeoServicesRedesign/SeoPricingAndCoverage.tsx` | Not for most content | SEO | Astro content; isolate any controls | Pricing and coverage are content rendering. |
| SeoServicesHero | `src/components/shared/pages/SeoServicesRedesign/SeoServicesHero.tsx` | No | SEO | Astro | Static hero content and links. |
| SeoServicesRedesignView | `src/components/shared/pages/SeoServicesRedesign/SeoServicesRedesignView.tsx` | No, for page composition | SEO | Astro page with focused islands | Static page composition currently hydrates as a whole. |
| SeoServicesTrustBar | `src/components/shared/pages/SeoServicesRedesign/SeoServicesTrustBar.tsx` | No | SEO | Astro | Static trust badges and links. |
| LearnMoreSidebar | `src/components/shared/pages/ServiceComponents/LearnMoreSidebar.tsx` | No | None observed | Astro | Static links and content rendering. |
| popup | `src/components/shared/pages/ServiceComponents/popup.tsx` | Yes | Inherited if used | Keep only if active on a route | Popup visibility and event handling require client behavior. |
| SeoByIndustryV2View | `src/components/shared/pages/ServiceV2/SeoByIndustryV2View.tsx` | No, for page content | I | Astro page composition | Data-driven static content currently hydrated as a page. |
| SeoIndustryInnerV2View | `src/components/shared/pages/ServiceV2/SeoIndustryInnerV2View.tsx` | No, for page content | I | Astro page composition | Data-driven static content currently hydrated as a page. |
| ServiceHeroV2 | `src/components/shared/pages/ServiceV2/ServiceHeroV2.tsx` | No, for markup | SV / inherited | Astro | Static hero, breadcrumb, and CTA markup. |
| ServiceOverviewAndCapabilitiesV2 | `src/components/shared/pages/ServiceV2/ServiceOverviewAndCapabilitiesV2.tsx` | No | SV / inherited | Astro | Data-driven content/cards and images. |
| ServicePageV2View | `src/components/shared/pages/ServiceV2/ServicePageV2View.tsx` | No, for composition | SV | Astro sections plus selected React islands | Static page assembly; current page-level `client:load` is excessive. |
| ServicePricingV2 | `src/components/shared/pages/ServiceV2/ServicePricingV2.tsx` | No | SV / inherited | Astro | Static pricing cards and plan links. |
| ServiceProofAndContentV2 | `src/components/shared/pages/ServiceV2/ServiceProofAndContentV2.tsx` | FAQ only | SV / inherited | Astro content plus FAQ island | Main proof/content is static; isolate FAQ interaction. |
| ServiceStageStory | `src/components/shared/pages/ServiceV2/ServiceStageStory.tsx` | Yes | SV / inherited | Keep as an island | StageShow animation uses React state and motion primitives. |
| ServiceVideoShowcaseV2 | `src/components/shared/pages/ServiceV2/ServiceVideoShowcaseV2.tsx` | Yes | SV / inherited | Keep as an island | Video controls and client-side interaction. |
| BrandButton | `src/components/ui/BrandButton.tsx` | No, outside React trees | Inherited if used | Astro/HTML for Astro consumers | Static link/button markup. |
| Button | `src/components/ui/Button.tsx` | Yes inside React trees | Inherited | Keep for React trees; use HTML for Astro | Radix Slot and forwarded refs are React-specific. |
| Card | `src/components/ui/Card.tsx` | Yes inside React trees | Inherited | Astro for static consumers | Forwarded refs and composable React children. |
| ClientVideoPlayer | `src/components/ui/ClientVideoPlayer.tsx` | Yes | Inherited | Keep as an island | ReactPlayer playback and close event. |
| Dialog | `src/components/ui/Dialog.tsx` | Yes | Inherited | Keep for interactive dialogs | Radix dialog primitives and focus management. |
| FaqAccordion | `src/components/ui/FaqAccordion.tsx` | Yes | FAQ / inherited elsewhere | Keep as focused island | Accordion open/close state. |
| PhoneCodeSelect | `src/components/ui/PhoneCodeSelect.tsx` | Yes | Inherited if used | Keep only on interactive forms | Ant Design select, refs, and client effects. |
| AwardsShowcaseSection | `src/features/home/components/AwardsShowcaseSection.tsx` | Yes for carousel | HM | Keep carousel behavior; static fallback possible | Embla carousel, autoplay, and pagination controls. |
| ClientTrustSection | `src/features/home/components/ClientTrustSection.tsx` | No | None; Astro counterpart used | Astro | Static logo/content and CSS marquee. |
| ClientVideoPlayer | `src/features/home/components/ClientVideoPlayer.tsx` | Yes | HM / inherited | Keep as island | Client-side video playback. |
| CompanyProcessSection | `src/features/home/components/CompanyProcessSection.tsx` | Yes for carousel | HM | Keep only carousel behavior | Autoplaying employee carousel and active profile state. |
| ConnectedRevenueSection | `src/features/home/components/ConnectedRevenueSection.tsx` | Yes for selection/animation | HM | Static content plus narrow interaction | Interactive pillar selection and in-view animation. |
| HeroProposalForm | `src/features/home/components/HeroProposalForm.tsx` | Yes if validation/submission remains | SEO/SV / inherited | Keep focused form island; preserve static-only disclosure | Form input, validation, and submit behavior. |
| HomeBlogsAndFaqSection | `src/features/home/components/HomeBlogsAndFaqSection.tsx` | FAQ only | HM | Use existing Astro counterpart plus FAQ island | Blog rendering is static; FAQ state can remain isolated. |
| HomeCaseStudiesSection | `src/features/home/components/HomeCaseStudiesSection.tsx` | Yes for filters/drawer | HM | Keep interactive filter island or browser JS | Filters, drawer state, Escape handling, and body-scroll management. |
| HomeClosingCtaSection | `src/features/home/components/HomeClosingCtaSection.tsx` | Yes for URL behavior | SV / inherited when used | Use Astro counterpart where possible | URL input validation/client navigation; static counterpart exists. |
| HomeHeroSection | `src/features/home/components/HomeHeroSection.tsx` | No, except animated child | None; Astro counterpart used | Astro with `SeoWorkProcessHero` island | Hero content is static; animation is separately interactive. |
| HomePricingSection | `src/features/home/components/HomePricingSection.tsx` | No | None; Astro counterpart used | Astro | Static package data, price cards, and links. |
| HomeServicesShowcase | `src/features/home/components/HomeServicesShowcase.tsx` | Yes for tabs | HM | Keep narrow tabs island or browser JS | Selected-service tab/panel state. |
| SeoWorkProcessHero | `src/features/home/components/SeoWorkProcessHero.tsx` | Yes | HM nested in hero | Keep as animation island | Motion-driven timeline/visualization and client effects. |
| TestimonialsSection | `src/features/home/components/TestimonialsSection.tsx` | Yes | HM | Keep carousel/video islands | Embla carousel, video modal, and controls. |
| WrankerShowcaseSection | `src/features/home/components/WrankerShowcaseSection.tsx` | Yes for StageShow | HM | Static section plus StageShow island | Dynamic product demonstration is interactive. |
| WrankerStageDemo | `src/features/home/components/WrankerStageDemo.tsx` | Yes | HM / inherited | Keep as island | Stateful animated product demonstration. |
| chart | `src/features/home/components/stageshow-kit/chart.tsx` | Yes | HM/SV / inherited | Keep within StageShow island | React context/state-backed StageShow chart. |
| code | `src/features/home/components/stageshow-kit/code.tsx` | Yes | HM/SV / inherited | Keep within StageShow island | React context/state-backed StageShow component. |
| Badge | `src/features/home/components/stageshow-kit/controls/Badge.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Stateless leaf inside the React animation tree. |
| Button | `src/features/home/components/stageshow-kit/controls/Button.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | React control behavior and StageShow context. |
| Draft | `src/features/home/components/stageshow-kit/controls/Draft.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Leaf component consumed by StageShow. |
| Field | `src/features/home/components/stageshow-kit/controls/Field.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Context and controlled field behavior. |
| Segmented | `src/features/home/components/stageshow-kit/controls/Segmented.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Leaf component consumed by StageShow. |
| Slot | `src/features/home/components/stageshow-kit/controls/Slot.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | React composition primitive for StageShow controls. |
| Tabs | `src/features/home/components/stageshow-kit/controls/Tabs.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Context and interactive tab state. |
| Toggle | `src/features/home/components/stageshow-kit/controls/Toggle.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | React control used by StageShow. |
| cursor | `src/features/home/components/stageshow-kit/cursor.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Cursor rendered in client-side animation. |
| cursors | `src/features/home/components/stageshow-kit/cursors.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Cursor compositions belong to the React runtime. |
| ios | `src/features/home/components/stageshow-kit/ios.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | React context/state for device frame. |
| keys | `src/features/home/components/stageshow-kit/keys.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Keyboard visualization in StageShow. |
| messages | `src/features/home/components/stageshow-kit/messages.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Context/state-backed message animation. |
| Camera | `src/features/home/components/stageshow-kit/motion/Camera.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion state and animation context. |
| Collapse | `src/features/home/components/stageshow-kit/motion/Collapse.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and transition behavior. |
| Connector | `src/features/home/components/stageshow-kit/motion/Connector.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and dynamic connector state. |
| Count | `src/features/home/components/stageshow-kit/motion/Count.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Animated count state and motion context. |
| Expand | `src/features/home/components/stageshow-kit/motion/Expand.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and animated transition. |
| Fly | `src/features/home/components/stageshow-kit/motion/Fly.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and animated transition. |
| Follow | `src/features/home/components/stageshow-kit/motion/Follow.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and pointer-follow behavior. |
| Popover | `src/features/home/components/stageshow-kit/motion/Popover.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and animated popover. |
| Roll | `src/features/home/components/stageshow-kit/motion/Roll.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and transition behavior. |
| Scroll | `src/features/home/components/stageshow-kit/motion/Scroll.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and scroll-linked behavior. |
| States | `src/features/home/components/stageshow-kit/motion/States.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | State definitions consumed by React motion components. |
| Stream | `src/features/home/components/stageshow-kit/motion/Stream.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Stream definitions consumed by React motion components. |
| Swap | `src/features/home/components/stageshow-kit/motion/Swap.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Motion context and state-driven transitions. |
| Avatar | `src/features/home/components/stageshow-kit/parts/Avatar.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| BrandMark | `src/features/home/components/stageshow-kit/parts/BrandMark.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Card | `src/features/home/components/stageshow-kit/parts/Card.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Check | `src/features/home/components/stageshow-kit/parts/Check.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Chip | `src/features/home/components/stageshow-kit/parts/Chip.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Context-backed visual state. |
| Divider | `src/features/home/components/stageshow-kit/parts/Divider.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Facepile | `src/features/home/components/stageshow-kit/parts/Facepile.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Icon | `src/features/home/components/stageshow-kit/parts/Icon.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Icon component used in StageShow tree. |
| Kbd | `src/features/home/components/stageshow-kit/parts/Kbd.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Menu | `src/features/home/components/stageshow-kit/parts/Menu.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Meter | `src/features/home/components/stageshow-kit/parts/Meter.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Pin | `src/features/home/components/stageshow-kit/parts/Pin.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Row | `src/features/home/components/stageshow-kit/parts/Row.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Spinner | `src/features/home/components/stageshow-kit/parts/Spinner.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Toast | `src/features/home/components/stageshow-kit/parts/Toast.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| Tooltip | `src/features/home/components/stageshow-kit/parts/Tooltip.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual leaf consumed by animated React tree. |
| phone | `src/features/home/components/stageshow-kit/phone.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | React context/state for device frame. |
| stage | `src/features/home/components/stageshow-kit/stage.tsx` | Yes | HM/SV / inherited | Keep inside StageShow | Stage timeline and interaction state. |
| window | `src/features/home/components/stageshow-kit/window.tsx` | Yes in current tree | HM/SV / inherited | Keep inside StageShow | Visual component in React StageShow runtime. |
| LocalizedPackages | `src/features/services/components/LocalizedPackages.tsx` | No, for content | LS/SV / inherited if used | Astro | Static package presentation and data mapping. |
| localSeoCountries | `src/features/services/components/local-seo/localSeoCountries.tsx` | No | LS / inherited if used | Astro | Static location content and links. |
| localSeoProcess | `src/features/services/components/local-seo/localSeoProcess.tsx` | No | LS / inherited if used | Astro | Static process steps and links. |
| localSeoSolutions | `src/features/services/components/local-seo/localSeoSolutions.tsx` | No | LS / inherited if used | Astro | Static solution cards and images. |
| localSeoStrategy | `src/features/services/components/local-seo/localSeoStrategy.tsx` | No | LS / inherited if used | Astro | Static strategy content and links. |
| localseo | `src/features/services/components/local-seo/localseo.tsx` | No, for page composition | LS / inherited | Astro | Static page composition without local state/effects. |
| packages | `src/features/services/components/packages.tsx` | No, for content | SV/LS / inherited if used | Astro | Pricing markup and data mapping. |
| dynamic shim | `src/lib/next-shims/dynamic.tsx` | No, utility | None | Remove after last consumer is migrated | Next dynamic compatibility wrapper. |
| image shim | `src/lib/next-shims/image.tsx` | No, utility | None | Remove after last consumer is migrated | Plain `<img>` wrapper; no Next image optimization. |
| link shim | `src/lib/next-shims/link.tsx` | No, utility | None | Remove after last consumer is migrated | Anchor compatibility wrapper. |
| AppProviders | `src/providers/AppProviders.tsx` | Yes, for current context | H/F / inherited | Retain only for required React trees | React context provider for client header/footer components. |

## D. Next.js dependency and compatibility report

- No `next` package is present in `package.json`; the deployed framework is Astro.
- A source search found 111 `next/*` compatibility import matches across 67 files. `astro.config.mjs` and `tsconfig.json` map these imports to `src/lib/next-shims/`.
- Shims present: `dynamic.tsx`, `image.tsx`, `link.tsx`, and `navigation.ts`. They are migration scaffolding, not evidence that the site runs on Next.js.
- `link.tsx` ultimately renders an anchor; `image.tsx` renders a plain image and offers no Next optimization. `dynamic.tsx` preserves lazy React behavior. `navigation.ts` reads `window.location` in the browser but returns `/` during server rendering. That server/client path difference is a plausible contributor to the observed hydration mismatch and should be removed or supplied consistently.
- React, React DOM, `@astrojs/react`, Tailwind, Ant Design/Radix, Embla, `framer-motion`/`motion`, icon packages, and `react-player` support current UI behavior. `rc-select` is referenced for a type and should not be removed casually. `styled-components` had no direct source import in the checked tree; treat it as an unused-dependency candidate and verify the full dependency graph before removal.
- There is no reason to remove the shims or packages blindly. Replace imports with native Astro/HTML or browser APIs incrementally, then remove each alias only after no source import remains.

## E. Routing and static output report

- `astro build` produced 1,320 static HTML pages. The route manifest has 1,320 unique route entries; no duplicate manifest routes were found. Dynamic Astro routes use `getStaticPaths()` to enumerate manifest-derived paths. `trailingSlash: 'always'` is consistent with the generated directory-style output.
- The sibling Next export contains 1,323 unique route-like outputs (1,324 HTML files, including duplicate/error outputs). Astro does not emit three Next-only paths: `/404/`, `/_not-found/`, and `/newsletter/unsubscribe/confirm/request/`. The first two appear framework/error artifacts; the unsubscribe path is backend-dependent and should remain explicitly documented as unavailable in a static site.
- On the existing output, `npm run routes:validate` passed. A separate scan of the isolated build found 1,320 non-empty HTML pages, each with a title and at least one H1. No missing/empty route pages or unexpected fallback pages were detected by that scan. This validator does not test links, media, duplicate H1s, or metadata uniqueness.
- An unknown path returned HTTP 404 in the static-server E2E run. Astro emits `404.html`. However, `nginx.conf.example` routes errors to `/404/index.html`, which does not match that output path. Production Nginx may therefore fail to display the custom error page; test the actual deployment config and use the generated file path.
- **Internal links:** a generated-HTML reference scan found 68 distinct internal paths without matching generated pages. Requests against the isolated static server confirmed 404 for `/seo-packages/`, `/ppc-services-packages/`, and `/blog/undefined/`. Examples originate in `src/config/navigation-config.ts` (e.g. lines 237, 272) and `src/components/layout/navigation/NavbarMegaMenus.tsx` (e.g. line 236); some invalid paths are data-derived. The nginx config shown does not provide rewrites for these routes.
- **Sitemap:** `robots.txt` and `sitemap.xml` name seven child sitemaps. In the generated output those files contain 795 URL entries (794 unique); 57 of the listed URL paths do not have a generated page. Example missing paths include older blog URLs such as `/blog/seo/breakthrough-google-algorithms-advanced-seos-know/`. `sitemap-generated.xml` contains 1,318 URLs but is not referenced by `robots.txt` or the sitemap index. The sources are not synchronized to the final route set.
- **RSS:** the static blog feed parses as RSS and contains 20 items; the news feed parses and contains 6. All tested item links use `https://www.w3era.com`. The feed endpoints are generated as extensionless static files (`blog/feed`, `news/feed`); consumers should use the advertised/self URLs consistently. The service feed was present but not included in the XML-content validation.

## F. UI preservation report

The original Next export was treated as the visual reference. Comparisons were made in a browser at 1440, 1280, 768, and 390 CSS pixels for the semantic-SEO article and a representative SEO service page. The homepage was compared at 1440. This is not an exhaustive per-route or pixel-diff audit.

| Template | Verified comparison | Astro source implicated | Assessment |
|---|---|---|---|
| Blog article `/blog/seo/what-is-semantic-seo/` | At 1440/1280/768/390, the Astro H1 top positions were y=220/220/216/310 and heights 40/40/80/55px. Next reference H1 positions were y=670/670/611/542 and heights 162/114/114/126px. The Next page has a large visual hero before the article title; the Astro version starts with breadcrumb/title and places the article image after the title. | `src/pages/blog/[...id].astro`, compared with `frontend_w3era_static_v2/src/components/shared/pages/BlogDetailPage.tsx` | **Major visual hierarchy and section-order mismatch**, across desktop and mobile. Restore the reference structure before calling this route visually equivalent. |
| Homepage at 1440 | H1 and first section heading text matched. The measured `<main>` height was 8,724px in Astro vs 10,066px in Next (1,342px shorter). Exact missing content/spacing cause was not isolated. | `src/pages/index.astro` and its selected `src/features/home/components/*` implementations | **Parity not proven.** A shorter main despite matching top headings warrants section-by-section comparison; do not infer missing content from height alone. |
| SEO services page at four widths | H1 text, first five H2s, and overall measured main height (10,630px) matched closely; main top differed by 1px at 1440. | `src/pages/seo/services.astro` and `src/components/shared/pages/SeoServicesRedesign/*` | Sample is close in measured geometry, but broader route/content and interaction parity was not established. |
| Responsive overflow | Existing E2E responsive checks passed without horizontal overflow at 1440, 1280, 768, 390, 375, and 360 widths. | `tests/e2e/responsive.spec.ts` and tested route templates | Useful baseline only; it does not prove pixel parity or all templates. |

Animations, every image/icon, font-loading differences, all section-order differences, and all page families were not exhaustively pixel-compared. No screenshot pixel-diff suite was run.

## G. SEO report

- **Generated HTML:** the isolated build contains server-generated content. Every scanned page has a title, description, canonical, and at least one H1; canonicals matched the expected production URL for all scanned routes.
- **Metadata quality:** 22 pages have multiple H1 elements. 134 pages share a blog title/description pair and 10 share a SEM title/description pair. Shared templates or duplicated source data need route-specific review; uniqueness should be measured against the intended indexable content, not forced on pages that intentionally share a template.
- **Structured data:** JSON-LD was present on 1,074 pages. Syntax, schema eligibility, and factual correctness were not validated.
- **Images:** 54 generated `<img>` elements omit an `alt` attribute. Some may be decorative; inspect each and emit `alt=""` only when appropriate.
- **Sitemaps and feeds:** see routing section. Sitemap URL coverage has confirmed omissions; blog/news RSS content and production links were validated. No claim is made that every sitemap URL is crawlable.
- **Robots/social:** `BaseLayout.astro` emits robots, canonical, Open Graph, and Twitter metadata. `public/robots.txt` references the seven sitemaps. Per-route semantics and JSON-LD values still require review.
- **Internal linking:** broken local paths are detailed above. The page export validator does not catch these.
- **Content HTML:** multiple pages render cached/CMS HTML using `set:html`. `src/lib/utilities/html.ts` adjusts URL and link attributes, and `transformBlogBodyHtml()` rewrites headings; neither is an HTML allowlist sanitizer. The trust/sanitization boundary for source content is not verified. Validate and sanitize input at build time without stripping approved rich content.

## H. Performance report

- **Build artifact totals:** 92 generated JavaScript chunks total approximately 1,471 KiB by file size; CSS totals approximately 198.6 KiB. These are all-build totals, not per-route or compressed transfer totals.
- **Article runtime sample:** the article page had two Astro islands and loaded 21 first-party `/_astro/*.js` resources, with approximately 532 KB in browser performance resource-size values. This is not a Lighthouse, gzip, or transfer-budget measurement. The shared header/footer and React dependencies account for much of the cost.
- **Hydration:** the homepage has eight visible React islands; service/SEO/industry routes include full-page `client:load` views. Move static sections to Astro while preserving actual carousels, dialogs, forms, video, and StageShow behavior as islands.
- **Images:** a static reference scan found 582 distinct root-relative asset paths without a matching output file. Many are `/media/...`; neither this Astro output nor the sibling Next `public`/`out` contains a `media` tree. Treat this as a confirmed packaging gap for a self-contained export, while verifying whether production intentionally serves those assets from a separate origin. The `next/image` shim does not optimize images.
- **Fonts/CSS:** local Geist sans and serif fonts use `font-display: swap` and are preloaded globally. `src/styles/global.css` imports the design tokens, legacy theme, utilities, typography, service, and SEO-service styles. No CSS coverage, critical-CSS, CLS, or unused-style measurement was run.
- **Third parties:** GTM, GA4, and Meta Pixel are explicitly initialized in `src/layouts/BaseLayout.astro`; GTM may add further tags. Preserve the approved tracking configuration. Their performance impact was not measured under throttling.
- **Not measured:** Lighthouse/Core Web Vitals, layout shift, CPU time, browser memory, cross-browser behavior, and network-throttled performance.

## I. API and backend independence

1. **Build-time data access:** `src/lib/static-data.ts` reads local `.cache/api-responses` JSON and `src/generated/route-manifest.json`; blog and service readers load local data. No required build-time `fetch()` was found in the checked project source. Missing endpoint data may return `null`; callers sometimes use empty/default content, so required data should be validated rather than silently omitted.
2. **Browser runtime requests:** no application `fetch()`, Axios, XMLHttpRequest, GraphQL, HubSpot form, or reCAPTCHA implementation was found in the source scan. The browser checks were not a full network-capture audit of every route.
3. **Third-party scripts/analytics:** GTM, GA4, and Meta Pixel are active by design and were not changed. They make external browser requests but are analytics, not application APIs.
4. **Static external assets:** some markup points to `https://www.w3era.com/media/...` or root-relative `/media/...`. These are asset URLs, not API calls. Their presence in the static deployment must be established.

**Backend-dependent features are not functional without a backend:** contact/quote pages disclose that online submissions are unavailable and offer phone/email alternatives. The website analyzer and token-based newsletter unsubscribe routes render static limitation notices; they do not analyze a site or perform an unsubscribe. This is preferable to a fake success state, but the limitation must remain clear to users.

## Code quality and maintainability

- `tsconfig.json` extends Astro's strict configuration, and `npm run typecheck` passes. However, CMS/cache boundaries and page components use broad `any` types (for example `BaseLayout.astro` metadata and `src/pages/index.astro` data); strict compiler settings do not replace runtime validation of generated content.
- Astro check reports 52 hints but no errors or warnings. The hints were not all triaged individually.
- No lint command or lint configuration is wired through `package.json`. `src/config/navigation-config.ts:1` imports `image` from `framer-motion/client`, while the file's image values are object properties; the imported binding appears unused.
- Both React and Astro implementations of several home/service sections remain. Some Astro alternatives are not selected by the current homepage, and a few legacy TSX files appear inactive. Confirm reachability before deleting anything.
- `styled-components` is declared but has no direct source import in the checked tree; `framer-motion` and `motion/react` are both used. Verify the dependency graph before pruning packages.
- No dedicated circular-import analysis, dead-code tooling, bundle analyzer, or complete dependency-version review was run. Do not infer that these risks are absent.

## J. Production-readiness checklist

| Check | Result | Evidence / qualification |
|---|---|---|
| Astro static output | **Passed** | Configured `output: 'static'`; isolated build produced 1,320 HTML pages. |
| Astro diagnostics | **Passed with hints** | `npm run check`: 0 errors, 0 warnings, 52 hints across 204 files. |
| TypeScript | **Passed** | `npm run typecheck` completed successfully. |
| Production build | **Passed** | `npm run build -- --outDir C:\Users\Admin\AppData\Local\Temp\w3era-astro-audit-dist`. |
| Route validation | **Passed, limited scope** | `npm run routes:validate` passed on existing `dist`; isolated output was separately scanned for page presence/title/H1. |
| Route collisions | **Passed in current manifest** | 1,320 unique route entries; no duplicate route IDs observed. |
| Page title/H1 presence | **Passed, limited scope** | All 1,320 scanned pages had both; 22 pages have multiple H1s. |
| Type/lint | **Lint not configured** | No lint script exists in `package.json`. |
| E2E responsive checks | **Partial** | Six viewport/no-overflow cases passed. Six unknown-route cases returned 404 but failed the test's expected H1 text assertion (`404 - Page Not Found` vs actual `Page Not Found`). |
| 404 deployment | **Partial / configuration issue** | Local static server returns 404; `nginx.conf.example` points to `/404/index.html`, while Astro emits `404.html`. |
| UI parity | **Failed / incomplete** | Article mismatch verified; homepage height differs; one SEO service sample is close. Coverage is not exhaustive. |
| Sitemap validation | **Failed** | 57 sitemap URL paths have no generated page; unreferenced 1,318-URL sitemap file also exists. |
| RSS | **Partial pass** | Blog 20 and news 6 items parse with production URLs; service feed not validated. |
| Internal links/assets | **Failed / unresolved** | 68 missing route paths and 582 unmatched root-relative asset paths in static reference scan; representative links return 404 locally. |
| SEO metadata | **Partial** | Canonicals/titles/descriptions present and canonicals match; duplicate metadata, multiple H1s, missing alts, and JSON-LD correctness remain. |
| Runtime API independence | **Source scan passed** | No application runtime API client found; analytics and static asset requests remain. |
| Accessibility/interactions | **Not fully tested** | Header React hydration error observed; menu interaction did not complete in the attempted test. No axe/contrast audit run. |
| Clean-checkout build | **Not tested / requires investigation** | Build data and route manifest are untracked in this worktree; no recreation script is configured. |

## K. Prioritized remediation plan

### P0 — Critical production blockers

**None confirmed by this audit.** Do not interpret that as a security certification or proof that every deployment environment is safe.

### P1 — High-priority functional and production issues

1. **Repair missing internal route targets.**  
   **Files:** `src/config/navigation-config.ts` (e.g. lines 237, 272), `src/components/layout/navigation/NavbarMegaMenus.tsx` (e.g. line 236), and content-derived link data.  
   **Current behavior:** 68 unique internal paths have no generated page; `/seo-packages/`, `/ppc-services-packages/`, and `/blog/undefined/` returned 404 from the isolated static server.  
   **Why:** broken navigation and crawl paths.  
   **Recommendation:** map each link to an existing route or intentionally create a page/redirect, then validate every local `href` against generated output.  
   **Risk:** replacing legacy URLs without preserving redirects may break inbound links and campaign URLs.

2. **Reconcile sitemap URLs with the generated route set.**  
   **Files:** `public/sitemap.xml`, child `public/*-sitemap.xml`, `public/sitemap-generated.xml`, and sitemap generation tooling.  
   **Current behavior:** 57 of 795 sitemap entries have no generated page; the separate 1,318-URL sitemap is not linked by robots or the index.  
   **Why:** crawlers are directed to unavailable URLs and sitemap ownership is ambiguous.  
   **Recommendation:** generate sitemap files from the same authoritative route manifest after build; exclude intentional noindex routes, and fail validation for missing outputs.  
   **Risk:** overly broad regeneration can unintentionally remove valid high-value URLs or change lastmod semantics.

3. **Make media available in the static deployment.**  
   **Files:** data under `.cache/api-responses`, `src/features/blog/content`, and renderers including `src/pages/blog/[...id].astro` and `src/pages/[...slug].astro`; confirm deployment asset root.  
   **Current behavior:** 582 distinct root-relative references have no matching file in `dist`, many under `/media/`.  
   **Why:** a static deployment with no proxy/backend cannot serve missing local assets. A separate production media origin is possible but unverified.  
   **Recommendation:** establish the intended asset origin and either include those files in the static output or rewrite references to a verified static CDN; check actual image responses.  
   **Risk:** copying/re-encoding media can increase output size or alter visual fidelity; changing URLs can break CMS-sourced content.

4. **Fix and test the production 404 mapping.**  
   **Files:** `nginx.conf.example` and `src/pages/404.astro`.  
   **Current behavior:** Astro emits root `404.html`; the example Nginx config uses `error_page 404 /404/index.html`.  
   **Why:** the configured custom error target does not exist in Astro's static output.  
   **Recommendation:** point the server to the actual emitted file and test unknown paths against the production server while preserving HTTP 404 status.  
   **Risk:** incorrect internal redirects can cause a default error page or recursion; verify with the actual Nginx version/config.

5. **Resolve the observed React hydration mismatch.**  
   **Files:** `src/lib/next-shims/navigation.ts`, `src/components/layout/SiteHeader.tsx`, and `src/components/layout/CallDepartmentPopover.tsx`.  
   **Current behavior:** the article page emitted React error #418. The shim returns `/` during SSR and `window.location.pathname` in the browser; this is a plausible cause, not a proven root cause.  
   **Why:** hydration recovery can replace server-rendered header markup and cause visual/interactive instability.  
   **Recommendation:** pass the Astro pathname consistently or use a client-only boundary only where justified; reproduce and verify with console-error-free page loads.  
   **Risk:** changing route-aware navigation can alter active menu states; compare all route families after the fix.

6. **Prove build inputs are reproducible.**  
   **Files:** `.cache/api-responses/`, `src/generated/route-manifest.json`, `src/lib/static-data.ts`, `scripts/`, `package.json`.  
   **Current behavior:** required build data is untracked in this worktree and no regeneration command is configured.  
   **Why:** a successful local build does not prove CI or a clean checkout can produce the same site.  
   **Recommendation:** document and automate deterministic input generation/import, then run a clean-checkout build with required credentials/data handled outside source control. Fail the build when mandatory content is missing.  
   **Risk:** making optional datasets mandatory may block builds for intentionally unavailable content; classify required vs optional data first.

7. **Validate raw content HTML before static rendering.**  
   **Files:** `src/lib/utilities/html.ts`, `src/features/blog/data-access/blog-readers.ts`, and `set:html` call sites including `src/pages/blog/[...id].astro` and `src/pages/[...slug].astro`.  
   **Current behavior:** CMS/cache HTML is written directly into generated pages; the inspected helper rewrites URLs/link attributes but is not an allowlist sanitizer. Source trust has not been established.  
   **Why:** unsafe build-time content can become executable markup in every generated page. This is a risk requiring input provenance verification, not a confirmed exploit.  
   **Recommendation:** establish a trusted content pipeline and sanitize untrusted HTML at build time with an allowlist that preserves approved article markup.  
   **Risk:** sanitization may remove legitimate embeds, attributes, or formatting; test against representative content.

### P2 — Architecture, SEO, accessibility, and performance

1. **Narrow page-level React islands.**  
   **Files:** `src/pages/[...slug].astro:148`, `src/pages/seo/services.astro:20`, `src/pages/seo/index.astro:20`, `src/pages/seo-by-industry/index.astro:18`, `src/pages/seo-by-industry/[id].astro:29`, `src/pages/web-development-services.astro:20`, and `src/pages/local-seo/services.astro`.  
   **Current behavior:** whole content views hydrate with `client:load`; homepage uses eight visible React sections.  
   **Why:** static marketing content ships React runtime and client work unnecessarily.  
   **Recommendation:** move static composition/content to Astro and retain islands for forms, menu controls, FAQs, video, carousels, and StageShow. Existing `.astro` alternatives can inform the migration.  
   **Risk:** high visual/regression risk if JSX, data, breakpoints, or animation timing are changed; migrate one template and compare against Next at all requested widths.

2. **Correct heading and metadata duplication.**  
   **Files:** route metadata in `.cache/api-responses/meta`, blog/category content data, and renderers such as `src/pages/blog/[...id].astro`.  
   **Current behavior:** 22 pages have multiple H1s; 134 blog pages and 10 SEM pages share title/description pairs.  
   **Why:** weak hierarchy and potentially indistinguishable search snippets.  
   **Recommendation:** remove/convert embedded content H1s where a page H1 already exists and review metadata uniqueness for indexable routes.  
   **Risk:** changing titles can affect established search listings; use route/content review rather than blanket templating.

3. **Fix keyboard semantics and verify mobile navigation.**  
   **Files:** `src/components/layout/navigation/NavbarItems.tsx:46,172,183,196,209`, `src/components/layout/navigation/MobileNavigation.tsx`, and `src/components/layout/footer/FooterSubscribeForm.tsx`.  
   **Current behavior:** several menu triggers are clickable/hoverable `div` elements rather than buttons; the mobile menu button has an accessible name, but the attempted interaction test timed out and did not verify opening/closing.  
   **Why:** keyboard and assistive-technology users may not be able to operate menu disclosures.  
   **Recommendation:** use semantic buttons with expanded state, keyboard handling, visible focus, and automated interaction tests; ensure form inputs have programmatic labels.  
   **Risk:** changing event semantics can alter hover/click behavior; test touch, keyboard, and pointer input.

4. **Reduce article/shared-shell JavaScript and optimize images selectively.**  
   **Files:** `src/components/layout/SiteHeader.astro`, `src/components/layout/SiteFooter.astro`, `src/lib/next-shims/image.tsx`, and article/media renderers.  
   **Current behavior:** 21 first-party JS resources (~532 KB by browser resource-size values) loaded on the sample article; plain `<img>` output and missing local media packaging.  
   **Why:** slower startup and avoidable bandwidth, especially on content pages.  
   **Recommendation:** narrow shell islands, add verified local image dimensions/optimization where safe, and reserve image layout space. Preserve third-party tracking.  
   **Risk:** image transformation can change crops, quality, or remote-CDN behavior; benchmark and compare screenshots.

5. **Strengthen route/output validation.**  
   **Files:** `scripts/build/validate-export.ts` and `tests/e2e/responsive.spec.ts`.  
   **Current behavior:** route validation checks file presence/title/H1 but not local links, assets, duplicate H1, metadata uniqueness, sitemap membership, RSS structure, or console errors. The 404 E2E assertion expects a different H1 string from the actual page.  
   **Why:** current green checks miss confirmed output problems and the E2E suite reports false failures for correct 404 status.  
   **Recommendation:** add focused generated-output checks and align the E2E assertion with the intended 404 content while still asserting status 404.  
   **Risk:** overly strict validation can fail on intentional external paths, noindex pages, and decorative images; make exceptions explicit.

### P3 — Optional maintainability improvements

1. Add a lint script/configuration; none is currently present. Start with low-risk rules and avoid mass formatting during parity work.
2. Verify and remove `styled-components` only if package graph and runtime checks confirm it is unused. Do not remove `motion`, React, or other packages based solely on a source grep.
3. Remove the apparently unused `image` import from `src/config/navigation-config.ts:1` only after confirming the binding has no indirect use.
4. After page composition migration, remove duplicate unused TSX/Astro implementations and Next aliases only after reference searches and build checks show no remaining consumers.
5. Review the 52 Astro check hints and broad `any` usage at CMS boundaries. Keep external data validation at the boundary rather than adding casts across components.

## Audit commands and limitations

- Passed: `npm run check` (0 errors, 0 warnings, 52 hints).
- Passed: `npm run typecheck`.
- Passed: `npm run build -- --outDir C:\Users\Admin\AppData\Local\Temp\w3era-astro-audit-dist`.
- Passed: `npm run routes:validate` against the existing `dist`; the isolated build was separately scanned for output pages, titles, and H1s.
- Partial: `npm run test:e2e` — six responsive no-overflow cases passed; six unknown-route cases received 404 but failed only on the expected heading text.
- Not available: lint command, clean-checkout build, Lighthouse/axe, screenshot pixel-diff suite, full all-route network capture, exhaustive cross-browser/interactions.

