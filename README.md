# Leah Ma Design

Static rebuild of the [leahmadesign.com](https://leahmadesign.com/) homepage (originally built in Framer).

- `index.html`: the whole page, with inline CSS and JS and no build step
- `assets/`: project images, favicons, and the social share image

Hosted with GitHub Pages from the `main` branch root.

## Editing

- **Projects:** each card is an `<a class="project">` block in `index.html`. Swap the image in `assets/` and edit the tags, company and title.
- **Sticky notes:** the `.note` blocks inside `#board`. `data-pos` holds desktop x,y followed by phone x,y, and `data-tab` holds tablet x,y (all in px).
- **Star field:** generated at load time by the `TYPES` list in the script at the bottom of the page.

Preview locally:

```bash
python3 -m http.server 8000
```
