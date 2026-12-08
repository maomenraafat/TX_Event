<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Application design tokens

Use `app/lib/design-tokens.ts` and the CSS variables in `app/globals.css` as the source of truth for all new and updated UI. Use Tajawal and these typography styles by default:

- H1: 26px / 34px, weight 700.
- Body: 14px / 22px, weight 400; body strong: 14px / 22px, weight 500.
- H3: 16px / 24px, weight 700.
- Caption/helper text: 12px / 18px, weight 400, neutral/500 `#677189`.
- Labels and button text: 13px / 18px, weight 700; neutral/700 `#36405A` unless a semantic button color applies.
- Overline/table headers: 11px / 16px, weight 700, 6% letter spacing, neutral/500 `#677189`.
- Semantic status labels: 13px / 18px, weight 700, using their semantic color tokens.

Center button labels horizontally and vertically. Native buttons should use the shared hover, active, and focus-visible feedback from `app/globals.css`; button-like labels must implement the same feedback explicitly.
