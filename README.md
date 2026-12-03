# Parsley Bakery & Resto — Atelier V22 / Staggered Refresh Reveal

4bizniz static conceptual website. Extract all files into one directory; open index.html or deploy the flat directory to static hosting. The eight HTML pages are the canonical content, and routes.js is a generated local route bundle. Regenerate routes.js whenever main content, metadata or the bakery dialog changes. No build dependency is required for deployment.

## V7 refinement
- Reveal stagger: 105 ms (maximum 735 ms); independent menu photo offset: 260 ms. Existing animation durations and reduced-motion support are retained.
- Transparent leaf-only favicon extracted from the original Parsley logo; cache-busted references on all eight pages.

## Source cleanup
- Removed eight unreferenced CSS custom properties and consolidated repeated reveal sequencing into a shared helper. JavaScript and CSS were reformatted. Intentional responsive cascade overrides are retained.

## Upgrade
- Persistent header, footer and social controls; client-side route navigation with history and fragment fallback.
- Route-scoped listeners and animation cleanup; motion-safe content, stable hero images, independent catalog card/photo reveals.
- Touch-first press states, accessible menu and product dialog, category/search/reset, Instagram and adaptive back-to-top.
- Removed decorative rings and old motion rules. Original local photographs, logo, page content and external destinations retained.

## Preview limitations
Photography is conceptual illustration, not official Parsley photography. Existing business information and contact destinations must be confirmed before going live. Contact form only opens WhatsApp and does not store data or make bookings. Browser regression tests were blocked by the execution environment; static validation is not a substitute for device/browser QA. No live deployment performed.

## V8 motion sequencing
- One shared frame scheduler and reveal timeline; elements are held invisible until their scheduled reveal. Lead 100 ms, stagger 165 ms, cap 1155 ms, separate menu photo delay 300 ms. Hero photography stays visible. All eight pages reference version 8 scripts and CSS to bypass old cache.
- Chromium isolated DOM tests verified desktop and mobile hero animation timing and final visibility. Direct URL navigation is blocked by the environment; full deployed-site integration remains unverified.

## V10 refresh stability
- Reload retains the previous scroll position when session storage is available; already visible content does not replay reveal or navbar animations. New navigation and scroll reveals retain V8 timing.
- Local photography uses content-versioned URLs, eager loading, synchronous hero decoding and a photo-only cache-first service worker on HTTPS/localhost. First visit, forced refresh, browser cache eviction and disabled service workers may still require a network fetch. No HTML caching by the service worker.
- All original photo bytes are preserved.

## V11 photo stability
- Original full-resolution hero WebP is embedded in each entry HTML, avoiding a separate hero image request on direct load/reload. SPA routes use original content-versioned local files instead, served from the existing photo-only cache when available.
- Embedded small photographic previews on other photo containers avoid a flat background while the full image decodes. Original WebP assets are unchanged.
- Existing V10 reload-aware reveal behavior and scroll restoration retained; V8 delays retained during normal navigation and scrolling.
- A hard refresh still rebuilds the document; cold HTML fetches, browser painting and storage restrictions can affect the visible transition.

## V12 refresh separation
- Direct-entry HTML embeds the original full-resolution bytes of every local photo and logo, not only hero photos. This increases document size but eliminates independent image fetches during direct page reloads. SPA routes retain versioned file URLs and the existing photo-only cache.
- Reload-only reveal targets are text/UI descendants, never photo containers or their ancestors. Page surfaces and photos do not replay appear animations, while text retains the existing stagger. Normal route and filter animations remain unchanged.
- Critical background color and reload text state are set before the external stylesheet; reduced-motion and a CSS fail-open fallback are retained.
- Browser-level hard reload still rebuilds and paints the whole document; initial HTML delivery, decoding and browser paint cannot be prevented by a static website.

## V13 refined delay
- Lead 80 ms, stagger 135 ms, maximum 945 ms, menu photo offset 250 ms. Animation durations and V12 refresh separation unchanged. All eight HTML pages reference site.js?v=13.

## V14 single entry
- Initial document entry and refresh share a pre-paint text-only motion state; photo and navbar surfaces remain visible. Full SPA route motion and V13 timing are preserved.
- If the script is delayed or unavailable, the initial state fails open after 2.5 seconds and late initialization does not replay the entry.
- Photo cache registration starts after document load. No forced reload or document replacement on normal entry.

## V15 viewport-aware scroll reveal
- On direct entry or refresh, visible photos and card surfaces stay stable. Below-viewport targets retain the original scroll-triggered reveal, including photos, product cards and footer surfaces.
- Late script initialization skips visible entry animation but still registers below-fold targets. Original timing, photo bytes, route bundle and reduced-motion behavior retained.

## V16 photo composition and social entry
- The atmosphere collage now uses the story collage's opaque deep-green separator, with 8 px desktop and 5 px mobile spacing. Removed pale frames and moved the editorial caption below the overlap. Original images and SPA route bundle unchanged.
- WhatsApp and Instagram reveal once on document entry, staggered by 140 ms, with a subtle upward fade. Persistent controls do not replay during SPA navigation; reduced-motion and fail-open behavior retained.

## V17 refresh continuity
- The actual page URL is authoritative. Each history entry owns its scroll position, mirrored to session storage during scrolling and committed when leaving the page. Reload and back/forward restore the recorded offset; deliberate new navigation starts at the new page. Legacy hash routes are resolved to their actual HTML URL.
- A pre-paint restore guard prevents the wrong route or top-of-page content from being shown during restoration, with a fail-open fallback. Direct entries keep their embedded original photos; visible route photos and text do not replay reveal on refresh. Social entry animations and below-fold reveals remain. Font layout correction is bounded and cancels on user input.
- Verified original asset bytes, route/HTML photo correspondence, JavaScript syntax and simulated reload at 1,000 px on all eight pages at 390 px and 1440 px widths in Chromium. Actual browser navigation/reload integration was blocked by the environment's browser URL policy; no live deployment performed. Browser hard reload may still involve a short blank/loading period or image decoding.

## V18 refresh motion
- Reload restores the actual route and scroll offset, then replays the staggered entrance for marked text and UI, including card captions, footer text and social buttons. Photos, photo containers and background surfaces are not animated on the restored route. Normal SPA navigation and catalog interactions retain their existing motion.
- Embedded photo data, original image files, cache worker, styling and route content remain unchanged. Reduced-motion settings and fail-open behavior retained. Browser-level hard refresh still requires document delivery and decoding.
- Chromium simulated reload at 1,000 px: all eight pages at 390 px and 1440 px passed checks for route, scroll, visible photo stability, marked UI animation and social delay (16/16). Simulation uses injected navigation type and URL; actual live reload not verified.

## V19 seamless scroll reveal
- Removed the restore-pending full-content visibility mask, which could produce an ivory flash on refresh. Early scroll restoration still runs before deferred application initialization, with bounded late-font correction. Mid-page reload does not pre-hide text globally; visible text/UI replays from 55% opacity with a short 12px rise. Visible photo surfaces and background remain stable.
- Both above- and below-viewport reveal targets remain queued until they enter the viewport; offscreen photo/card entrances return without replaying photos already visible at refresh. Existing social timings and SPA behavior retained.
- Browser-controlled navigation painting and image decoding cannot be guaranteed across all devices and network conditions.
- Verified 16/16 simulated mid-page reloads in Chromium (8 routes × 390/1440 px), including scroll position, visible media stability, social delays, main visibility and scroll reveal in both directions. Actual URL navigation was blocked by the test environment; no live browser reload verified.

## V20 premium dropdown
- The Contact topic dropdown (the only native select in V19) now has a reusable custom listbox with Parsley colors, a rotating chevron, selected checkmark, opening animation, adaptive direction and touch-sized options. The native select retains its original values and form submission, with a styled no-JavaScript fallback.
- Keyboard arrows, Home/End, type-ahead, Enter/Space, Escape and outside dismissal; reduced-motion support and route-scoped cleanup. All eight entry pages reference version 20 CSS and JS. Route content, photos and V19 scroll logic unchanged.
- Chromium isolated DOM tests at 390px and 1440px passed option selection, form data, keyboard navigation and dismissal. Actual URL navigation is blocked in the test environment; deployed-site and physical-device tests not performed.

## V21 first paint continuity
- Deferred route and application scripts now reside in the head with explicit render blocking. Initial route resolution and scroll restoration are committed before first paint in supporting browsers, without a white overlay or full-content visibility mask. The existing inline end-of-body scroll restoration remains a fallback.
- Per-entry section-relative anchors supplement the original pixel offset, preserving the visible section when fonts or layout shift. Saved positions are not overwritten during restoration; restored route changes do not focus main. All eight entry pages use version 21 CSS and JS.
- Existing visible-media stability, scroll reveals, social animations, custom dropdown, and assets are retained. Browser-level blank/loading frames remain outside application control.

## V22 staggered refresh reveal

- Refresh-visible text and UI now start at zero opacity and use the same 80 ms lead, 135 ms stagger, and rise animation as regular scroll reveals, including mid-page restoration. Visible media and section backgrounds remain stable. Offscreen targets still reveal on viewport entry, in either direction. Reduced-motion and persistent route/scroll behavior retained.

## V23 persistent navbar

- Header entry motion runs once per document, outside the route animation lifecycle. SPA navigation preserves the header and social DOM, settles any unfinished header entrance and never queues header elements for route reveals. Active-link state, mobile menu behavior and page-content motion remain intact. Social entry animations are no longer canceled during route cleanup. All eight entry pages load script version 23.

- Isolated Chromium route-render tests passed for all eight routes at mobile and desktop widths, including rapid transitions during the initial entrance. Full browser URL navigation remains blocked by the test environment; no live deployment performed.

## V24 — Stable Navigation Shell
- Header and social entry motions run only once per document, and internal document fallback skips shell entrance.
- A same-document fragment route is used if pathname history updates are rejected; real document navigation is the final fallback.
- Navigation selection closes the menu immediately and removes header press transforms; manual hamburger motion and active-link color remain.
- CSS and JS cache query versions updated to 24.

## V25 — Full-resolution photo continuity
- Replaced all 12 low-resolution CSS previews with the original full-resolution WebP bytes. Fallback framing matches the actual image, including the mobile hero crop. Each fallback is removed after its image decodes; failed loads retain the original-quality fallback. No photos were recompressed or replaced.
- Menu photo reveal retains its existing opacity timing and delay, without animated scaling that can temporarily soften the image. Other route, scroll, and shell behavior is unchanged.
- All eight documents reference V25 CSS, JS and route bundle. The CSS is larger to retain full-quality first-paint fallback; cold loading, decoding and browser-controlled reload paint remain device/network dependent.
