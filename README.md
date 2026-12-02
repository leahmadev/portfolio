# Leah Ma Design

Static rebuild of [leahmadesign.com](https://www.leahmadesign.com/) (originally built in Framer), hosted on GitHub Pages from the `main` branch root with the custom domain in `CNAME`.

## Pages

| URL | File |
|---|---|
| `/` | `index.html`: homepage with pinned notes and project grid |
| `/about` | `about.html`: photo board, tools dock, My Journey |
| `/extra` | `extra.html`: branding and UI challenge gallery |
| `/wear-monitoring` | `wear-monitoring.html`: case study |
| `/shoe` | `shoe.html`: shovel analytics case study |
| `/workday` | `workday.html`: case study |
| `/designsystem` | `designsystem.html`: case study |
| (missing pages) | `404.html` |

GitHub Pages serves `about.html` at `/about`, so the URLs match the old Framer site.

## Shared files

- `assets/site.css`, `assets/site.js`: header, mobile menu, footer and star field, the draggable pinned boards, and the "View" cursor on project cards. They're used by every page.
- `assets/case-study.css`: layout for the four case-study pages.
- Images live in `assets/`, `assets/about/`, `assets/extra/` and `assets/cs/<page>/`.

The header and footer markup is repeated in each HTML file. If you change a nav link or footer link, update it in every page.

## Editing tips

- **Homepage projects:** each card is an `<a class="project">` block in `index.html`.
- **Pinned notes and photos:** the `.note` blocks inside a `.board`. `data-pos="x,y|x,y|x,y"` holds the desktop, tablet and phone positions, measured against the board size in the board's `data-ref`.
- **Case-study text:** edit it directly in the page's HTML. Impact numbers are the `data-count` values, which count up when scrolled into view.

## Preview locally

GitHub Pages maps `/about` to `about.html`, but a plain static server doesn't. To preview, open the `.html` files directly or use a server that does the same mapping, for example:

```bash
npx serve .
```
