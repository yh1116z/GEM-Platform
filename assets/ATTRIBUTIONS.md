# Asset attributions

## GEM logo and app icons

- `brand/gem-logo.png`: the Grand Egyptian Museum logo, extracted unchanged from the team's hackathon deck (`GEM.pptx`, embedded `image5.png`). Official GEM brand asset; use follows the museum's hackathon brand guidance.
- `brand/gem-mark.png`, `brand/gem-icon-{180,192,512}.png` (copied to `apps/web/public/icons/`): the logo's orange calligraphy mark cropped from `gem-logo.png` (wordmark removed) and centered on white for the PWA icon and favicon.

## Team photos (GEM visit)

`museum/visit/*.jpg` are photos taken by the team inside the Grand Egyptian Museum (originals in `~/Downloads/Images`). Exported at 1200–1800 px, JPEG quality 78, with all EXIF metadata (including location) stripped.

| File | Original |
| --- | --- |
| `pyramids-view.jpg` | IMG_8376 |
| `grand-staircase-kings.jpg` | IMG_8380 |
| `stela.jpg` | IMG_8383 |
| `royal-pair.jpg` | IMG_8445 |
| `atrium-architecture.jpg` | IMG_8371 |
| `gallery-pharaoh-bust.jpg` | Shared by the project owner on 10 Dec 2026 (welcome screen) |

## Wikimedia Commons photos

The following assets are controlled copies from the existing iOS project. Source files in that project were not modified. The app ships resized copies in `museum/web/` (720 px long edge, JPEG quality 80); no other changes.

- `museum/gem-staircase.jpg`: “GEM staircase at night with visitors 2025” by Matthäus Wander, CC0 1.0. [Source](https://commons.wikimedia.org/wiki/File:GEM_staircase_at_night_with_visitors_2025.jpg)
- `museum/tutankhamun-mask.jpg`: “Tutankhamun's death mask” by Sara Nabih, CC BY-SA 4.0. Resized for web. [Source and license](https://commons.wikimedia.org/wiki/File:Tutankhamun%27s_death_mask.jpg)
- `museum/ramses-ii.jpg`: “Statue of Ramesses II at the Grand Egyptian Museum” by Slyronit, CC BY-SA 4.0. Resized for web. [Source and license](https://commons.wikimedia.org/wiki/File:Statue_of_Ramesses_II_at_the_Grand_Egyptian_Museum.jpg)

## 3D scene

`apps/web/public/scene/gem-grand-staircase.glb` is the team's own LiDAR reconstruction of the Grand Staircase (Polycam scans by Youssef and Erfan, `GEM_Reconstruction/Exports/gem_polished_draco.glb`). The only change is the floor texture, re-encoded from 8192 px to 4096 px JPEG. Parts of the walls, ceiling and statues are estimated geometry, not scanned.

## Fonts

Five Greta Sans AL TTF files were copied from the existing iOS project. The web app ships WOFF conversions of the Regular, Medium, and Bold weights (`fonts/web/`, converted with fontTools, glyphs unchanged). The inspected project contains no font license document. Confirm web redistribution rights before deploying these font files to public hosting.
