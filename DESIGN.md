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
- **Smooth Scroll:** `Lenis` synced with `GSAP ScrollTrigger` (bypassed when `prefers-reduced-motion: reduce`).
- **UI Transitions:** Compositor-only (`transform`, `opacity`) and `grid-template-rows` for interruptible dossier expand/collapse; `@starting-style` for `#origami-dialog`.
- **Keyboard & Touch:** `44px` minimum tap targets, `:focus-visible` outlines, `ArrowLeft`/`ArrowRight`/`Escape` in `<dialog>`, `overscroll-behavior: contain` in modals.
