# Design System — Inu Cho

**Direction:** 1958 Aerospace Annual Report (slate-blue sky, deep charcoal, vintage red, archival off-white)  
**Mode:** Experience (Academic/Clinical CV & Origami Portfolio)

## Color Tokens (`src/styles/main.css`)
- `--white`: `#f5f6f7` (Archival Off-White ground & negative space)
- `--charcoal`: `#2b2b2d` (Primary ink, UC Berkeley block, Origami viewer, Correspondence)
- `--slate`: `#5a6976` (Hero sky & Research/Clinical/Leadership section)
- `--red`: `#a8544e` (Primary CTAs, active filter pill, Origami index highlight, Skills band)

## Typography
- **Impact / Display (`--font-impact`):** `Archivo` (700/800), `Helvetica Neue`, `Helvetica`, `Arial`, `sans-serif`
- **Editorial Headings (`--font-heading`):** `Cormorant Garamond` (500/600, roman & italic)
- **Body & CV (`--font-body`):** `Newsreader` (400/500, roman & italic)

## Motion & Accessibility
- **Scroll & Snap:** Native desktop `scroll-snap-type: y mandatory` with `100svh` scrollable chapter frames, paired with GSAP `ScrollTrigger`, `ScrollToPlugin`, `SplitText`, and `CustomEase` (bypassed when `prefers-reduced-motion: reduce`).
- **UI Transitions:** GSAP-driven radial email portal (`mailto:`), sliding filter indicator & height-locked grid transitions, dossier expand/collapse (`height: 'auto'`), and `#origami-dialog` open/close/next/prev choreography.
- **Keyboard & Touch:** `44px` minimum tap targets, `:focus-visible` outlines, `inert` on hidden navigation, `ArrowLeft`/`ArrowRight`/`Escape` in `<dialog>`, `overscroll-behavior: contain` in modals.
