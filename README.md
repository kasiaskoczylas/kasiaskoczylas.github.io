# Kasia Skoczylas — Portfolio

A responsive, single-page portfolio for Kasia Skoczylas, hosted with GitHub Pages. The site is built with plain HTML, CSS, and JavaScript; it has no build step or framework.

## What the site includes

- A visual introduction and biography with custom artwork and portrait images.
- Two animations displayed side by side at equal height: a continuously looping, muted MP4 on the left and the existing Puerta Cerrada GIF on the right. The new clip respects reduced-motion preferences.
- Navigation links to Shorts, Music Videos, Social Campaigns, Corporate, Animation, Podcast, and CV/Contact.
- A sticky navigation bar that gains a light translucent background while scrolling.
- Responsive layouts for desktop and mobile, using Pixelify Sans for the page text.
- YouTube and Instagram video embeds, rendered from separate data files for each portfolio section. YouTube uses its privacy-enhanced embed domain; Instagram embeds hide the post caption.
- A light color scheme declaration to discourage browsers from automatically recoloring the site in dark mode.
- A contact form that sends the visitor's email address, optional subject, and message to Formspree at `https://formspree.io/f/mvkrogor` in the background and shows a success banner with a ✓ without leaving the site. The optional subject sets the notification email's subject; a blank subject is omitted from the JavaScript submission so Formspree uses its default. The success banner fades out after three seconds, respecting reduced-motion preferences. The send button is disabled while sending; errors show a ⚠️ with retry guidance or validation details, stay visible, and leave the message in place for retrying. Formspree's existing limits apply; the site does not impose a separate daily limit per sender. Without JavaScript, the form falls back to a standard POST and Formspree's confirmation page. No custom backend is required. The separate email link still opens the visitor's email app.

## Repository map

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure and the small script that loads video data and controls section visibility. |
| `styles.css` | Typography, layout, backgrounds, navigation, video presentation, and responsive styling. |
| `hero-flight.js` | Local WebGL rendering and playback controls for the hero sculpture's flight. |
| `images/hero-sculpture-mesh.bin` | Rounded solid model derived from the hero artwork's silhouette. |
| `scripts/build-hero-mesh.py` | Optional model regeneration from the original PNG; requires Pillow, NumPy, and Shapely. |
| `data/sections/` | One JSON file per section, containing its visibility and video entries. |
| `data/bio.json` | Editable Bio paragraphs. |
| `data/background-settings.json` | Active background image and its opacity. |
| `data/site-colors.json` | Navigation bar, bottom contact band, and video pop-up panel colors. |
| `data/site-layout.json` | Editable section title text, sizes, and alignments. |
| `data/backgrounds/` | Named background choices for the CMS's Active background dropdown. |
| `data/section-order.json` | CMS-managed order for the portfolio sections. |
| `videos/` | Short MP4 clips used as hover previews. |
| `.pages.yml` | Pages CMS groups for portfolio content, section ordering, and site appearance, plus the video upload library. |
| `images/` | Portfolio artwork, title graphics, portrait, background, and page icon. |

## Updating portfolio content

For a step-by-step guide to Pages CMS edits, Codex changes, local preview, and pull requests, see [`GETTING_STARTED.md`](GETTING_STARTED.md).

Pages CMS separates editing into **Portfolio content**, **Section ordering**, and **Site appearance**. It can be used to:

- Edit the biography under **Portfolio content → Bio**. Each paragraph has its own text box; paragraphs can be added, removed, or reordered. Line breaks are preserved on desktop and become spaces on phones so text wraps naturally. The Bio expands to fit longer text. The existing HTML copy remains as a fallback if the Bio data cannot load.
- Add, remove, or update videos in Shorts, Music Videos, Social Campaigns, Corporate, Animation, and Podcast.
- Change a video's title or YouTube/Instagram link.
- Upload or select an optional MP4 hover preview in `videos/`. The page detects its orientation and uses a matching vertical, square, or horizontal card and pop-up. For YouTube or Instagram videos without an MP4, choose the orientation in Pages CMS. A full-length MP4 can be uploaded for clean playback without third-party embed UI. Choose a dark or light preview button theme per video.
- Add project overview, role, and creative approach details to Shorts, Music Videos, Social Campaigns, and Corporate entries.
- Set how many videos appear initially in Shorts, Music Videos, Social Campaigns, and Corporate. Additional entries get a section-specific “show more” toggle; current values are 6, 2, 2, and 2.
- Reorder the six portfolio sections in **Section ordering**. Bio and Contact remain in fixed positions.
- Show or hide an existing section. Hiding a section also hides its navigation link.
- Change section title text, relative size, and alignment, including the contact title and CV label.
- Under **Site appearance → Colors**, enter separate six-digit hex color codes for the navigation bar, bottom contact band, and video pop-up's title/description panel. All default to the current coral, `#FC9686`; the title blue is `#738FC9`. Existing transparency is preserved: navigation at 20% normally and 55% when stuck to the top, and the contact band and video pop-up panel at 36%. Invalid or unavailable color settings leave the existing CSS colors in place.
- Under **Site appearance → Available backgrounds**, use **Add background** to name and upload an image or choose an existing file from **Website images**. Save the new entry to make it available in the background selector. Adding a background does not replace the active one.
- Under **Site appearance → Background settings**, use the **Active background** dropdown to select a saved background by name and set its opacity from 0 to 100. The default is the original image at 50%; 0 hides it and 100 shows its full color. Clearing the selection gives a plain white background. This affects the image only, keeping text, artwork, and videos fully visible.

Background images fit the page width and repeat vertically by default, continuing down the page when one copy is not tall enough. The selected image opacity applies to every repetition.

Clearing the active selection or removing a named background entry does not delete the image file. Files remain in **Website images** until explicitly deleted from that media library. The background selector saves the image's public path and opacity in `data/background-settings.json`. Section title controls are separate under **Site appearance → Section title layout**, stored in `data/site-layout.json`.

Pages CMS's hosted editor uses number inputs for bounded settings: title placement (-100 to 100), title size (1 to 300), image opacity (0 to 100), and initial video count (1 to 50). Its built-in number field does not offer a slider setting. Custom sliders require a self-hosted Pages CMS instance with a custom field plugin; adding an unsupported slider type to `.pages.yml` would not enable them in the hosted editor.

Title sizes are Figma font-size values scaled against the Bio text size of 36 px. For example, `200` renders at `200 / 36` times the Bio text size. For section-title alignment, `-100` aligns the beginning of the text with the left edge of the video row, `0` centers it, and `100` aligns its end with the right edge.

The CMS configuration supports the sections already in the site; adding a brand-new section requires a code change. Use a full YouTube video link, Shorts link, `youtu.be` link, or public Instagram post/Reel link. The page recognizes supported links and builds the embed automatically. A preview clip is optional and is separate from the video shown in the pop-up.

To change the design, page text, or images, edit `index.html`, `styles.css`, or the files under `images/`. Keep image references in `index.html` in sync with the filenames in `images/`.

## Previewing locally

Because the page loads JSON data files with `fetch`, preview it through a local web server instead of opening `index.html` directly. From the repository folder, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000> in a browser. Stop the server with `Ctrl+C` when finished.

The hero flight uses a solid model with a curved upper surface and underside, derived from the PNG silhouette. Its hidden surfaces are an approximation because the original 3D source model is not in this repository. The original PNG is shown when parked, when reduced motion is enabled, or when WebGL is unavailable. The flight follows an elliptical path for 4.6 seconds; click, tap, or use the keyboard to pause, resume, or replay. It returns behind the name and blends back into the original artwork on landing.

The mesh is already included, so no build step or external runtime is needed. To regenerate it after changing the source artwork, install the optional Python dependencies listed above and run `python3 scripts/build-hero-mesh.py`.

## Deployment

The live site is published by GitHub Pages at <https://kasiaskoczylas.github.io/>. Changes merged into the repository's publishing branch (`main`) are deployed by GitHub Pages; allow a short time for the update to appear.

## Development milestones

This repository has evolved through design and feature updates. It does not currently use numbered software releases; these milestones summarize the main stages visible in the project history:

1. **Portfolio foundation** — created the single-page portfolio from the supplied visual design, with biography, project sections, contact area, and image assets.
2. **Visual refinements** — added the Pixelify Sans typography and title artwork, refined the grid background, colors, spacing, alignment, mobile layout, and floating decorative forms.
3. **Navigation and video presentation** — added the scrolling navigation treatment and embedded videos in the existing portfolio sections, including portrait and landscape layouts.
4. **Pages CMS editing** — made video titles, links, section visibility, and title layout editable without changing page layout code. Each portfolio section and site layout has its own JSON file and CMS entry.
5. **Hover previews** — added short, optional MP4 previews that play on hover and open a YouTube player with project details when selected.
6. **Light color scheme support** — declared the site's light color scheme in HTML and CSS to reduce unwanted automatic dark-mode recoloring.
