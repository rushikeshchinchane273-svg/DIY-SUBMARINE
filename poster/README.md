# DIY Submarine poster

Project poster, 36 × 24 in (91.44 × 60.96 cm), landscape.

[![DIY Submarine project poster](DIY_Submarine_Poster_preview.jpg)](DIY_Submarine_Poster.pdf)

| File | What it is |
|---|---|
| [`DIY_Submarine_Poster.pdf`](DIY_Submarine_Poster.pdf) | Print-ready poster: vector text, drawing and QR code, with the team's photos embedded |
| [`DIY_Submarine_Poster_preview.jpg`](DIY_Submarine_Poster_preview.jpg) | 2400 × 1600 preview, used in the README and in the website's zoomable viewer |
| [`DIY_Submarine_Poster_web.jpg`](DIY_Submarine_Poster_web.jpg) | 1200 × 800 preview for the poster card on the website's home page |
| [`source/poster.html`](source/poster.html) | HTML / CSS source of the poster |
| [`source/qr-live-site.svg`](source/qr-live-site.svg) | QR code to the live site, https://rushikeshchinchane273-svg.github.io/DIY-SUBMARINE/ |

The photos and fonts are not copied: `source/poster.html` loads them from `../../assets/` (the website's own files), so keep the folder structure when you rebuild. The side view of the submarine is the same drawing as on the website's Explore page.

## Content

- **Problem, our idea, the question**: why look under water, and why a tethered pipe-hull ROV.
- **How it works**: buoyancy, trim, propulsion, sealing.
- **Buoyancy: how much ballast?**: the formulas and a worked example (illustrative inputs: 90 mm × 1000 mm hull, 2.5 kg, about 3.86 kg of ballast for neutral).
- **The submarine at a glance**: labelled side view with the 8 numbered parts.
- **CAD in SolidWorks** and **Build: from CAD to the tank** (six lab photos).
- **Key specifications** and **Digital fabrication** (laser cutting, Bambu Lab A1 mini printing).
- **Status, Tank test 01, Testing plan, Safety**: the prototype floats; no measured performance is claimed yet.
- **Live site, docs and references**, with the QR code.

## Rebuild

From the repository root, with Microsoft Edge (or Google Chrome, same flags):

```
msedge --headless --no-pdf-header-footer --print-to-pdf="poster/DIY_Submarine_Poster.pdf" "poster/source/poster.html"
```

Or open `poster/source/poster.html` in Edge or Chrome → **Print** → **Save as PDF**, with **Margins: None** and **Background graphics** on. The 36 × 24 in page size comes from the file.

The QR code was made with [segno](https://github.com/heuer/segno) (error correction M) and checked by decoding it back to the site address.

## Printing

Print the PDF at 36 × 24 in. For A1 or A0 paper, print with “fit to page” (it keeps the layout and adds a small white margin).

## Credits

All photographs are the team's own. Fonts: Space Grotesk, Inter, JetBrains Mono (SIL Open Font License, licences in `assets/fonts/`).
