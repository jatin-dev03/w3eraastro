# Astro Component Migration Audit

## Scope and method

This is the component-by-component plan recorded before the conversions below. It inventories every `.tsx` file under `src/`, including React support components and the Next.js compatibility shims. Static markup, data mapping, and CSS do not by themselves require React; components stay in `.tsx` where their behavior or a React-only parent/animation tree depends on React. For static sections, the Astro version is to preserve the existing JSX content, classes, assets, and data. The original Next.js export is available in the sibling `frontend_w3era_static_v2` project for visual comparison.

| Current component and file path | Requires React? | Proposed implementation | Reason |
|---|---|---|---|
| `components/layout/CallDepartmentPopover.tsx` | Yes | `.tsx` | Route-aware contact popover and client navigation behavior. |
| `components/layout/GlobalFloatingActions.tsx` | Yes | `.tsx` | Scroll state, hover state, and popover event handling. |
| `components/layout/MobileNav.tsx` | Yes | `.tsx` | Open/expanded navigation state and click handlers. |
| `components/layout/MobileUtilityBar.tsx` | Yes | `.tsx` | Scroll/pointer listeners and contact popover state. |
| `components/layout/SiteHeader.tsx` | Yes | `.tsx` | Client route state, dynamic menus, and interactive navigation. |
| `components/layout/SiteSearchModal.tsx` | Yes | `.tsx` | Search modal state and keyboard/animation interactions. |
| `components/layout/SiteShellFooter.tsx` | Yes (composition) | `.tsx` | React context wrapper around the interactive footer. |
| `components/layout/SiteShellHeader.tsx` | Yes (composition) | `.tsx` | React context wrapper around interactive header/navigation components. |
| `components/layout/footer/ClientsCount.tsx` | No, but currently inside React footer | `.astro` when footer is split; otherwise `.tsx` | Static display; conversion requires moving it out of the React footer tree. |
| `components/layout/footer/FooterBanner.tsx` | Yes | `.tsx` | Footer banner uses client-side handlers and React components. |
| `components/layout/footer/FooterServicesColumn.tsx` | Yes | `.tsx` | Hover-controlled service dropdown state. |
| `components/layout/footer/FooterSubscribeForm.tsx` | Yes | `.tsx` | Form input, validation, and submission state. |
| `components/layout/footer/SiteFooter.tsx` | Yes | `.tsx` | Composes interactive footer controls, subscription form, and menus. |
| `components/layout/navigation/DesktopNavigation.tsx` | Yes (composition) | `.tsx` | React navigation assembly with dynamic menu children. |
| `components/layout/navigation/MobileNavigation.tsx` | Yes | `.tsx` | Responsive menu state, event handling, and dynamic content. |
| `components/layout/navigation/NavbarItems.tsx` | Yes | `.tsx` | Menu interaction and dynamic child components. |
| `components/layout/navigation/NavbarMegaMenus.tsx` | Yes | `.tsx` | Hover menus and motion/React icon content. |
| `components/shared/Packages/index.tsx` | Yes | `.tsx` | Client-side form/selection state and effects. |
| `components/shared/pages/SeoServicesRedesign/SeoCoreServicesSection.tsx` | Yes (current implementation) | `.astro` after extracting its interactive controls | Primarily static service content; current click handlers should be isolated before conversion. |
| `components/shared/pages/SeoServicesRedesign/SeoKnowledgeFaqAndCta.tsx` | Yes (current implementation) | `.astro` with a React FAQ island | Static content/CTA can be Astro; the FAQ interaction needs client state. |
| `components/shared/pages/SeoServicesRedesign/SeoMethodologyAndProof.tsx` | Yes (current implementation) | `.astro` after isolating its interactive controls | Mostly static methodology/proof markup; preserve any existing controls as a small React island. |
| `components/shared/pages/SeoServicesRedesign/SeoPricingAndCoverage.tsx` | Yes (current implementation) | `.astro` after isolating its interactive controls | Pricing and coverage are content rendering; current event handlers need separate client behavior. |
| `components/shared/pages/SeoServicesRedesign/SeoServicesHero.tsx` | No | `.astro` | Static hero content and links; no local React state is needed. |
| `components/shared/pages/SeoServicesRedesign/SeoServicesRedesignView.tsx` | No, considered alone | `.astro` | Static page composition; it should use Astro sections and retain only interactive children as islands. |
| `components/shared/pages/SeoServicesRedesign/SeoServicesTrustBar.tsx` | Yes (current implementation) | `.astro` | Static trust badges and links; no independent client behavior is required. |
| `components/shared/pages/ServiceComponents/LearnMoreSidebar.tsx` | No | `.astro` | Static links and content rendering. |
| `components/shared/pages/ServiceComponents/popup.tsx` | Yes | `.tsx` | Popup visibility and event handling require client state. |
| `components/shared/pages/ServiceV2/SeoByIndustryV2View.tsx` | No | `.astro` | Static data-driven content and layout; its route currently hydrates unnecessarily. |
| `components/shared/pages/ServiceV2/SeoIndustryInnerV2View.tsx` | No | `.astro` | Static data-driven content and layout; its route currently hydrates unnecessarily. |
| `components/shared/pages/ServiceV2/ServiceHeroV2.tsx` | No | `.astro` | Static hero, breadcrumb, and CTA markup. |
| `components/shared/pages/ServiceV2/ServiceOverviewAndCapabilitiesV2.tsx` | No | `.astro` | Data-driven content/cards and images without client state. |
| `components/shared/pages/ServiceV2/ServicePageV2View.tsx` | No, except its interactive children | `.astro` with React islands for interactive children | Page assembly and content sections are static; forms, video, carousel, and StageShow retain client behavior. |
| `components/shared/pages/ServiceV2/ServicePricingV2.tsx` | No | `.astro` | Static pricing cards and plan links. |
| `components/shared/pages/ServiceV2/ServiceProofAndContentV2.tsx` | Yes (current implementation) | `.astro` with a React FAQ island | Main proof/content is static; isolate the existing interactive FAQ behavior. |
| `components/shared/pages/ServiceV2/ServiceStageStory.tsx` | Yes | `.tsx` | StageShow animation uses React state, effects, and motion primitives. |
| `components/shared/pages/ServiceV2/ServiceVideoShowcaseV2.tsx` | Yes | `.tsx` | Video controls and client-side interaction. |
| `components/ui/BrandButton.tsx` | No, considered alone | `.astro` when consumed by Astro; `.tsx` inside React trees | Static link/button markup; React usage is only needed when nested in a React component. |
| `components/ui/Button.tsx` | Yes (React composition) | `.tsx` | Radix Slot and forwarded refs are React-specific. |
| `components/ui/Card.tsx` | Yes (React composition) | `.tsx` | Forwarded refs and composable React children. |
| `components/ui/ClientVideoPlayer.tsx` | Yes | `.tsx` | ReactPlayer playback and close event. |
| `components/ui/Dialog.tsx` | Yes | `.tsx` | Radix dialog primitives, focus management, and refs. |
| `components/ui/FaqAccordion.tsx` | Yes | `.tsx` | Accordion open/close state and click handling. |
| `components/ui/PhoneCodeSelect.tsx` | Yes | `.tsx` | Ant Design select, refs, and client effects. |
| `features/home/components/AwardsShowcaseSection.tsx` | Yes | `.tsx` | Embla carousel, autoplay, reduced-motion handling, and pagination controls. |
| `features/home/components/ClientTrustSection.tsx` | No | `.astro` | Logo/content rendering and CSS marquee; no React behavior. |
| `features/home/components/ClientVideoPlayer.tsx` | Yes | `.tsx` | Client-side video playback and close event. |
| `features/home/components/CompanyProcessSection.tsx` | Yes | `.tsx` | Autoplaying employee carousel, active profile state, and image fallback state. |
| `features/home/components/ConnectedRevenueSection.tsx` | Yes | `.tsx` | Interactive pillar selection and in-view animation state. |
| `features/home/components/HeroProposalForm.tsx` | Yes | `.tsx` | Form input, validation, and submit behavior. |
| `features/home/components/HomeBlogsAndFaqSection.tsx` | Yes (current implementation) | `.astro` with an existing FAQ React island | Blog rendering is static; FAQ state can remain isolated in the accordion island. |
| `features/home/components/HomeCaseStudiesSection.tsx` | Yes | `.tsx` | Category filters, drawer state, Escape handling, and body-scroll management. |
| `features/home/components/HomeClosingCtaSection.tsx` | Yes | `.tsx` | URL input validation and client navigation. |
| `features/home/components/HomeHeroSection.tsx` | No (hero content); animated child remains React | `.astro` with `SeoWorkProcessHero` as a React island | The existing hero JSX is static apart from its independently animated visualization. |
| `features/home/components/HomePricingSection.tsx` | No | `.astro` | Static package data, price cards, and links. |
| `features/home/components/HomeServicesShowcase.tsx` | Yes | `.tsx` | Interactive selected-service tab/panel state. |
| `features/home/components/SeoWorkProcessHero.tsx` | Yes | `.tsx` | Motion-driven timeline/visualization and client effects. |
| `features/home/components/TestimonialsSection.tsx` | Yes | `.tsx` | Embla carousel, video modal state, and carousel controls. |
| `features/home/components/WrankerShowcaseSection.tsx` | Yes | `.tsx` | Dynamic StageShow demo is part of the rendered section. |
| `features/home/components/WrankerStageDemo.tsx` | Yes | `.tsx` | Stateful animated product demonstration. |
| `features/home/components/stageshow-kit/chart.tsx` | Yes | `.tsx` | React context and state-backed chart rendering in StageShow. |
| `features/home/components/stageshow-kit/code.tsx` | Yes | `.tsx` | React context/state-backed StageShow component. |
| `features/home/components/stageshow-kit/controls/Badge.tsx` | Yes (StageShow tree) | `.tsx` | Stateless leaf, but consumed inside the React StageShow composition. |
| `features/home/components/stageshow-kit/controls/Button.tsx` | Yes | `.tsx` | React control behavior and StageShow context. |
| `features/home/components/stageshow-kit/controls/Draft.tsx` | Yes (StageShow tree) | `.tsx` | Stateless leaf, but consumed inside the React StageShow composition. |
| `features/home/components/stageshow-kit/controls/Field.tsx` | Yes | `.tsx` | React context and controlled field behavior. |
| `features/home/components/stageshow-kit/controls/Segmented.tsx` | Yes (StageShow tree) | `.tsx` | Stateless leaf, but consumed inside the React StageShow composition. |
| `features/home/components/stageshow-kit/controls/Slot.tsx` | Yes (StageShow tree) | `.tsx` | React composition primitive used by the StageShow controls. |
| `features/home/components/stageshow-kit/controls/Tabs.tsx` | Yes | `.tsx` | React context and interactive tab state. |
| `features/home/components/stageshow-kit/controls/Toggle.tsx` | Yes (StageShow tree) | `.tsx` | React control component used by the StageShow runtime. |
| `features/home/components/stageshow-kit/cursor.tsx` | Yes (StageShow tree) | `.tsx` | Cursor component is rendered in the client-side StageShow animation. |
| `features/home/components/stageshow-kit/cursors.tsx` | Yes (StageShow tree) | `.tsx` | Cursor compositions belong to the React StageShow runtime. |
| `features/home/components/stageshow-kit/ios.tsx` | Yes | `.tsx` | React context/state for the interactive device frame. |
| `features/home/components/stageshow-kit/keys.tsx` | Yes (StageShow tree) | `.tsx` | Keyboard visualization is consumed in the React StageShow runtime. |
| `features/home/components/stageshow-kit/messages.tsx` | Yes | `.tsx` | React context/state-backed message animation. |
| `features/home/components/stageshow-kit/motion/Camera.tsx` | Yes | `.tsx` | Motion state and animation context. |
| `features/home/components/stageshow-kit/motion/Collapse.tsx` | Yes | `.tsx` | Motion context and event-driven transition. |
| `features/home/components/stageshow-kit/motion/Connector.tsx` | Yes | `.tsx` | Motion context and dynamic connector state. |
| `features/home/components/stageshow-kit/motion/Count.tsx` | Yes | `.tsx` | Animated count state and motion context. |
| `features/home/components/stageshow-kit/motion/Expand.tsx` | Yes | `.tsx` | Motion context and animated transition. |
| `features/home/components/stageshow-kit/motion/Fly.tsx` | Yes | `.tsx` | Motion context and animated transition. |
| `features/home/components/stageshow-kit/motion/Follow.tsx` | Yes | `.tsx` | Motion context and pointer-follow behavior. |
| `features/home/components/stageshow-kit/motion/Popover.tsx` | Yes | `.tsx` | Motion context and animated popover behavior. |
| `features/home/components/stageshow-kit/motion/Roll.tsx` | Yes | `.tsx` | Motion context and animated transition. |
| `features/home/components/stageshow-kit/motion/Scroll.tsx` | Yes | `.tsx` | Motion context and scroll-linked behavior. |
| `features/home/components/stageshow-kit/motion/States.tsx` | Yes (StageShow tree) | `.tsx` | State definitions consumed by React motion components. |
| `features/home/components/stageshow-kit/motion/Stream.tsx` | Yes (StageShow tree) | `.tsx` | Stream definitions consumed by React motion components. |
| `features/home/components/stageshow-kit/motion/Swap.tsx` | Yes | `.tsx` | Motion context and state-driven transitions. |
| `features/home/components/stageshow-kit/parts/Avatar.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/BrandMark.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Card.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Check.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Chip.tsx` | Yes | `.tsx` | React context-backed visual state within the StageShow runtime. |
| `features/home/components/stageshow-kit/parts/Divider.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Facepile.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Icon.tsx` | Yes (StageShow tree) | `.tsx` | React icon component used in the StageShow visual tree. |
| `features/home/components/stageshow-kit/parts/Kbd.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Menu.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Meter.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Pin.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Row.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Spinner.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Toast.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/parts/Tooltip.tsx` | Yes (StageShow tree) | `.tsx` | Stateless visual leaf consumed inside the animated React tree. |
| `features/home/components/stageshow-kit/phone.tsx` | Yes | `.tsx` | React context and state for the interactive device frame. |
| `features/home/components/stageshow-kit/stage.tsx` | Yes | `.tsx` | Stage timeline and interaction state. |
| `features/home/components/stageshow-kit/window.tsx` | Yes (StageShow tree) | `.tsx` | Window is a visual component inside the React StageShow runtime. |
| `features/services/components/LocalizedPackages.tsx` | No, considered alone | `.astro` | Static package presentation and data mapping. |
| `features/services/components/local-seo/localSeoCountries.tsx` | No | `.astro` | Static country/location content and links. |
| `features/services/components/local-seo/localSeoProcess.tsx` | No | `.astro` | Static process steps and links. |
| `features/services/components/local-seo/localSeoSolutions.tsx` | No | `.astro` | Static solution cards and images. |
| `features/services/components/local-seo/localSeoStrategy.tsx` | No | `.astro` | Static strategy content and links. |
| `features/services/components/local-seo/localseo.tsx` | No, considered alone | `.astro` | Static page composition; no local state or effects. |
| `features/services/components/packages.tsx` | No, considered alone | `.astro` | Pricing markup and data mapping; replace React icons/links with static SVGs and anchors. |
| `lib/next-shims/dynamic.tsx` | No (compatibility utility) | Remove after last consumer is migrated | Next dynamic compatibility wrapper is only needed while a component imports it. |
| `lib/next-shims/image.tsx` | No (compatibility utility) | Remove after last consumer is migrated | Next Image compatibility wrapper is only needed while a component imports it. |
| `lib/next-shims/link.tsx` | No (compatibility utility) | Remove after last consumer is migrated | Next Link compatibility wrapper is only needed while a component imports it. |
| `providers/AppProviders.tsx` | Yes | `.tsx` | React context provider required by client header/footer components. |

## Migration order

1. Convert static homepage content sections first, leaving each actual interactive control or animation as a focused React island.
2. Convert the data-driven service and industry content views and remove their page-level hydration.
3. Split remaining static content from interactive portions of SEO, blog, header, and footer views where the existing behavior can remain unchanged.
4. Remove each Next.js shim and its alias only after no source import depends on it.
5. Compare the Astro output with the original Next.js export at desktop and mobile widths, and run route, accessibility-shape, and build checks.

## Expanded project-wide audit

This section records the state after the first homepage pilot changes and before further architectural changes. The pilot has moved the homepage hero, client-trust strip, and pricing markup to Astro implementations, and the homepage no longer hydrates those sections. Their original `.tsx` files remain as duplicate source files; they have not yet been removed. The local font setup and the `next/dynamic` compatibility behavior have also been adjusted. No claim of complete migration or visual parity is made.

### Project shape

| Area | Current inventory / behavior | Audit finding |
|---|---|---|
| Rendering | Astro 7 with `output: 'static'`, directory output, `trailingSlash: 'always'`, `site: 'https://www.w3era.com'` | Correct static-first foundation; no Astro server runtime is configured. |
| Pages | 21 Astro route files under `src/pages/`, plus blog, news, and service feed endpoints | Dedicated routes coexist with a catch-all route. The route manifest contains 1,320 URLs. |
| Components | 117 `.tsx` files and 42 `.astro` components under `src/` | The table above inventories all 117 TSX files. Only three home sections are currently consumed from Astro versions; remaining TSX conversion and duplicate cleanup are outstanding. |
| Layouts | One `BaseLayout.astro`; Astro `SiteHeader.astro` and `SiteFooter.astro` wrappers render React shells | Head metadata is emitted by Astro, but the complete header is hydrated with `client:load` and the complete footer with `client:visible`. |
| Styles | Seven stylesheets under `src/styles/` | Global, legacy, typography, utilities, service, SEO-service, and token styles coexist. Their use and cascade need visual regression checks before consolidation. |
| Static data | 399 endpoint JSON files and 485 metadata JSON files in `.cache/api-responses` (about 12.6 MB), plus a generated route manifest and JSON blog content | The build reads local JSON at build time and performs no required content fetch. The cache and route manifest are currently untracked, and there is no package script to regenerate them; a clean checkout is therefore not yet proven reproducible. |
| Dependencies | Astro/React/Tailwind, UI libraries, carousel/motion packages, and React icon/video packages; no `next` package | React remains needed by menus, forms, carousels, video, and StageShow. Next compatibility aliases and shims remain in use and cannot yet be removed. The dependency list has not yet been pruned against the final component graph. |
| Scripts | `dev`, `check`, `typecheck`, `build`, `routes:validate`, `start:static`, `test:e2e`, `preview`, `astro` | No lint script or lint dependency is configured. The export validator checks generated HTML, titles, and H1s, but not internal links, metadata uniqueness, JSON-LD validity, or asset requests. |
| SEO assets | Static `robots.txt`, sitemap XML files, and blog/news/service feed routes exist | Generation and route coverage need verification; current automated route validation does not validate sitemap contents or feed XML. |
| Analytics | Existing GTM, GA4, and Meta Pixel bootstrap remains in `BaseLayout.astro` | Preserved configuration; no new tracking integration was added. |

### Native Astro component inventory

The 42 current `.astro` components are grouped below. Route files are kept distinct from reusable component/layout files.

- **Pages (21):** `404.astro`, `[...slug].astro`, `authors/[slug].astro`, `authors/index.astro`, `blog/[...id].astro`, `blog/index.astro`, `blog/page/[pageNumber].astro`, `case-studies/[slug].astro`, `case-studies/index.astro`, `contact-us.astro`, `get-a-free-quote.astro`, `index.astro`, `local-seo/services.astro`, `news/[...id].astro`, `news/index.astro`, `seo-by-industry/[id].astro`, `seo-by-industry/index.astro`, `seo/index.astro`, `seo/services.astro`, `web-development-services.astro`, `write-for-us.astro`.
- **Layouts and shared components (4):** `layouts/BaseLayout.astro`, `components/layout/GlobalFloatingActions.astro`, `components/layout/SiteFooter.astro`, `components/layout/SiteHeader.astro`.
- **Home sections (9):** `features/home/components/AwardsShowcaseSection.astro`, `BlogsAndFaqSection.astro`, `ClientTrustSection.astro`, `HomeCaseStudiesSection.astro`, `HomeClosingCtaSection.astro`, `HomeHeroSection.astro`, `HomePricingSection.astro`, `HomeServicesShowcase.astro`, `WrankerShowcaseSection.astro`.
- **Service sections and family compositions (8):** `features/services/components/families/DisciplineServicePage.astro`, `LocationServicePage.astro`, `PackageServicePage.astro`, `StandardServicePage.astro`, and `sections/ServiceHero.astro`, `ServiceOverview.astro`, `ServicePricing.astro`, `ServiceProofAndContent.astro`.

The `src/pages` tree also contains three `.ts` feed endpoints; these are endpoints, not Astro components.

### Findings that block production readiness

1. **Duplicate route ownership:** `src/pages/[...slug].astro` includes manifest entries under `/case-studies/` and `/news/`, while dedicated dynamic pages own those same paths. The current build reports route-conflict warnings. The static route validator still passes because the output files exist, so it does not detect ownership conflicts.
2. **Static-data failures are hidden:** `readJsonFile()` catches every read/parse error and returns `null`. `readRouteManifest()` then supplies a success-shaped, homepage-only fallback. Corrupt/missing mandatory build inputs can silently omit content instead of failing the build.
3. **Build reproducibility is unproven:** route and content generation depends on local `.cache` JSON and `src/generated/route-manifest.json`; no checked-in generation/import command or clean-checkout build has been verified.
4. **Type and Astro diagnostics fail:** the latest `astro check` reports 24 errors and 52 warnings across 204 files. The errors include header context fields, dynamic React component types, a missing navigation context member, and invalid `easings` properties in `NavbarMegaMenus.tsx`. `npm run typecheck` stops before checking project code because TypeScript 6 treats `baseUrl` in `tsconfig.json` as a deprecation error.
5. **Over-hydration remains:** the entire service page view and industry views are hydrated with `client:load` despite their static content. The header and footer are also hydrated as full React subtrees. Several homepage islands are justified by real carousel, menu, video, or animation behavior; each still needs confirmation against the original UI. `HomeServicesShowcase` is imported without a hydration directive despite using React state, so its client interaction is not currently enabled.
6. **Generic route composition is not a fidelity proof:** `[...slug].astro` renders generic fallbacks for many manifest routes. Route existence, title, and H1 checks pass, but section order, content, form behavior, images, responsive appearance, and SEO metadata have not been compared for every route family.
7. **Accessibility and static checks are incomplete:** the base skip link targets `#main-content`, while the homepage main element currently uses `id="v2-main-content"`. The export validator does not yet test internal links, local asset availability, canonical/description uniqueness, social tags, JSON-LD, API independence, or browser console errors.
8. **Visual verification remains outstanding:** previous 1440px comparison found a font mismatch; local fonts and preload links were added afterward, but a post-change comparison at 1440px, 1280px, 768px, and 390px has not yet been completed. No full template-family comparison has passed.

### Verification snapshot

| Check | Result at this audit point |
|---|---|
| Production build | Passed once; 1,321 pages were reported, with 40 route-conflict warnings. |
| `npm run routes:validate` | Passed: 1,320 expected URLs, 1,320 generated HTML files, no missing/empty/fallback pages, and no missing titles or H1s. |
| `npm run check` | Failed: 24 errors and 52 warnings. |
| `npm run typecheck` | Failed on the TypeScript 6 `baseUrl` deprecation before project diagnostics. |
| Lint | Not configured; no lint command or dependency exists. |
| E2E / responsive browser checks | Not rerun after the pilot and font changes. |
| Original-vs-Astro visual comparison | Incomplete; no post-font-change four-width comparison or full route-family review. |

**Assessment:** Astro is already the static output framework, but this migration is incomplete. Do not mark the site production-ready until duplicate route ownership, build-input reproducibility, diagnostics, over-hydration, all route-family fidelity, link/asset checks, and responsive browser comparisons are resolved and verified.
