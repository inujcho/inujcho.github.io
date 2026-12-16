# Design System & Taste Rules — Inu Cho Portfolio

Before building or changing UI, read `DESIGN.md`.

## Layout & Hierarchy

- **Keep the origami portfolio as a secondary/supporting section; never place it in the primary hero headline, hero focal split, or ahead of academic, research, and clinical credentials.**
  Why: This is a personal website where credentials and professionalism are primary; origami is a personality addition rather than the main subject.
  <!-- 2026-12-16: "i don't want origami to be so prevalent. it's just an added portfolio to my personal website." / "my credentials and being professional are important. origami is more of a personality addition." -->

- **Pair creative layout structure with clear, scannable credential communication and strong CV emphasis.**
  Why: PIs, labs, hospitals, and interviewers need to scan credentials immediately while still experiencing a memorable, creative layout.
  <!-- 2026-12-16: "I want the layout to be creative like number 3. i want there to be a greater emphasis on my CV. ... i like the clear communication of my credentials of number 2." -->

## Color

- **Never use orange, vermilion, or terracotta accents (e.g., `#E05A2B`); use a minimal black-and-white monochrome palette (`#FFFFFF` / `#FAF9F7` / `#0E0F11` grounds, `#0A0A0A`–`#18181B` or `#F4F4F5` ink, and neutral grays) for all surfaces, borders, and active states.**
  Why: User dislikes orange and wants a minimal black/white color scheme.
  <!-- 2026-12-16: "i honestly don't like orange. i'd rather go with black/white." / "i want my color scheme to be minimal. black/white." -->

## Typography

- **Never load or apply monospace font families (`JetBrains Mono`, `IBM Plex Mono`, `Space Mono`, or `monospace`) for dates, tags, navigation, or metadata; use only elegant serif (`Instrument Serif`, `Cormorant Garamond`) and clean sans-serif (`DM Sans`, `Inter`, `Syne`) faces.**
  Why: Monospace fonts feel too developer-like for a personal clinical and academic portfolio.
  <!-- 2026-12-16: "do not use mono fonts." / "yes too developer-like." -->

## Motion

- **Avoid scroll-jacking, parallax, or heavy multi-stage entrance choreography; keep motion to subtle CSS hover/focus transitions (`<= 200ms`).**
  Why: Layout architecture, typography pairings, color restraint, and fast credential scanning take priority over motion.
  <!-- 2026-12-16: "Avoid heavy animations for now—focus on layout architecture, typography pairings, color restraint, and how fast a PI or recruiter can scan my credentials." -->
