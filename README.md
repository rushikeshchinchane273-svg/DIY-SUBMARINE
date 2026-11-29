# DIY Submarine · Group 5

**Sanjivani University · Makerspace**

A low-cost underwater vehicle built from a sealed uPVC pipe hull with a threaded, removable access cap, two DC-motor thrusters sealed in PVC sleeves with 3D-printed propellers, and a tether that brings power and control from the surface. Designed in SolidWorks, made in the Makerspace with laser-cut and 3D-printed (Bambu Lab A1 mini) parts, and float-tested in a water tank.

**Live site:** https://rushikeshchinchane273-svg.github.io/DIY-SUBMARINE/

![The hull with both thrusters fitted](assets/images/full/Twin_Thrusters_Overview.jpg)

## Project poster

36 × 24 in, landscape, ready to print: [**DIY_Submarine_Poster.pdf**](poster/DIY_Submarine_Poster.pdf) · source and rebuild notes in [`poster/`](poster/README.md). It is also on the website (Home and About › Poster).

[![DIY Submarine project poster](poster/DIY_Submarine_Poster_preview.jpg)](poster/DIY_Submarine_Poster.pdf)

## The interactive site

The site is a small app with six views. Every view has its own link, so you can share exactly what you are looking at.

| View | What you can do |
|---|---|
| **Home** | Start here: big buttons to each part of the site, build progress, your own progress and the team. |
| **Explore** | Tap any of the 8 parts of the submarine to see what it does, its status and real photos. Drag the slider to pull it apart (exploded view), switch on the buoyancy / weight forces, then play the *find-the-part* game. |
| **Build story** | The 8 build steps one at a time, with photos and videos. Use ← → or swipe, *Autoplay* for a slideshow, *Present* for full screen. |
| **Dive lab** | *Float or sink?*: set the hull size, mass and ballast and watch where it settles in a tank (waterline and trim are calculated). *Drive it*: steer with thruster 1 and thruster 2 through three rings. *Quiz*: 8 questions with explanations. |
| **Media** | All 17 photos and 3 videos with filters, search and a full-screen viewer (zoom, swipe, ← →). |
| **About** | Overview, how it works, specs and fabrication, testing with a pre-test safety checklist, build status, team and documents, and the project poster. |

Shortcuts: <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd> search everything · <kbd>1</kbd>–<kbd>6</kbd> switch views · <kbd>T</kbd> light / dark theme · <kbd>?</kbd> all shortcuts. On phones the views are in a tab bar at the bottom.

## Status

| Item | Status |
|---|---|
| SolidWorks hull model | ✅ Done |
| Hull, fixed end cap, threaded access cap | ✅ Built |
| Two sealed DC-motor thruster pods, strapped to the hull | ✅ Built |
| Tether to surface power | ✅ Built |
| Tank test 01: floats level at the surface | ✅ Done ([video](assets/video/Tank_Test.mp4)) |
| CAD updated to the twin-thruster layout | ✅ Done ([video](assets/video/CAD_Hull_Turntable.mp4)) |
| 5-blade propeller 3D-printed on the Bambu Lab A1 mini | ✅ Done ([video](assets/video/A1_Mini_Propeller_Print.mp4)) |
| Laser-cut cradles, fins, ballast tray (DXF from SolidWorks) | 🔄 Next |
| Leak test, ballast and trim, submerged run | 🔄 Next |
| Dimensions, mass, motor ratings | 📝 To record |

No performance figures (depth, speed, endurance) have been measured yet.

## Team

1. Autade Yashraj
2. Viraj Patare
3. Pranav Kathale
4. Rushikesh Chinchane

Sanjivani University · **Project guide:** Dr. Kiran Wakchaure

## Repository layout

```
index.html                  App shell: top bar, mobile tab bar and the six views
src/
  styles/theme.css          Fonts, colours (dark + light theme), base layout
  styles/components.css     Buttons, tabs, cards, forms, dialogs
  styles/views.css          Layout of each view
  scripts/content.js        All text: parts, build steps, photos, quiz, status  ← edit this first
  scripts/core.js           Router, theme, quick search, photo viewer, shortcuts
  scripts/views/            home.js, explore.js, build.js, lab.js, media.js, about.js
  scripts/main.js           Start-up
assets/
  images/full/              Full-size lab photos and CAD screenshots
  images/thumbs/            ~800 px copies used on the page
  video/                    Tank test, CAD turntable and A1 mini print videos (+ posters)
  fonts/ icons/ social/     Fonts (OFL), favicon, link-preview image
poster/                     Project poster: PDF, previews and HTML source
docs/                       Engineering record (Markdown)
cad/                        SolidWorks native files and exports
data/                       Tank-test log template (CSV)
archive/                    Earlier single-page version of the site
```

## Editing the site

- **Text, parts, build steps, quiz, status, test plan, safety list:** `src/scripts/content.js`.
- **Add a photo:** put the full image in `assets/images/full/Name.jpg` and an ~800 px copy in `assets/images/thumbs/Name.jpg`, then add an entry with `id: "Name"` to `MEDIA` in `src/scripts/content.js`. It appears in Media, search and the viewer.
- **Design specification and fabrication sheets:** the *About* view in `index.html` (search for `Design specification`).
- **Test results:** replace *No measured results yet* in `index.html` (About › Testing) and fill in `data/tank-test-log-template.csv`.

## Run it locally

Open `index.html` in a browser (it works straight from disk; no build step, no libraries), or run `python -m http.server` in this folder and open http://localhost:8000.

## Publish on GitHub Pages

**Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`.** The site works out its own GitHub address, so the document links open the rendered Markdown on GitHub with no edits.

## Documentation

- [Project overview](docs/project-overview.md)
- [Working principle](docs/working-principle.md)
- [Design and materials](docs/design-and-materials.md)
- [Fabrication log](docs/fabrication-log.md)
- [Testing and results](docs/testing-and-results.md)
- [Safety](docs/safety.md)
- [References](docs/references.md)

## Credits

Fonts: Space Grotesk, Inter, JetBrains Mono (SIL Open Font License, licences in `assets/fonts/`). All photographs and videos are the team's own. The commit history of the first Group 5 engineering journal is kept in this repository.
