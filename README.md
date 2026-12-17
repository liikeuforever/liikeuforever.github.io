# Xu ZiHang's Personal Homepage

Personal homepage for **Xu ZiHang (徐梓航 / DenjiXu)** — live at [blog.denji.top](https://blog.denji.top/) / [liikeuforever.github.io](https://liikeuforever.github.io/).

## Highlights

- **Visual System**: Pure White (`#FFFFFF`) + WeChat Green (`#07C160` / `#06753B` WCAG AA).
- **Typography**: Self-hosted Latin variable webfonts (`Newsreader` display + `Inter` UI/numerals via `unicode-range`) seamlessly paired with `PingFang SC` for Chinese.
- **Zero Build Step**: Pure static HTML, CSS, local fonts/icons, and vanilla ES6+ JavaScript deployed via GitHub Pages.

## Structure

```text
.
├── .github/workflows/static.yml  # GitHub Pages deployment
├── index.html                    # Minimalist single-page markup
└── static/
    ├── assets/
    │   ├── favicon.svg           # Vector monogram favicon
    │   └── logos/                # Institution & social icons
    ├── css/
    │   ├── base.css              # Font-face, tokens, floating nav, footer
    │   └── pages.css             # Hero, logo ribbon, news, papers, notes, honors
    ├── fonts/
    │   ├── inter-latin.woff2     # Self-hosted Inter (Latin + numerals)
    │   └── newsreader-latin.woff2# Self-hosted Newsreader (display name)
    └── js/
        └── app.js                # ScrollSpy, BibTeX drawer & copy interactions
```
