# Forgotten Bastion zone atlas standard

One transparent 2048 × 2048 WebP per ten-floor zone, with fixed source rectangles and two-pixel or greater gutters. The runtime loads one active zone atlas, draws ground tiles through the world-space camera transform, and depth-sorts actors at their feet. Missing or undecoded artwork falls back to procedural visuals.

## Terrain slots

| Slot | Pixel rectangle (x, y, width, height) |
|---|---|
| Four ordinary rooms (entrance, 3 variants) | (4 + 388i, 4, 380, 320), i = 0–3 |
| Two double rooms | (4 + 520i, 336, 512, 416), i = 0–1 |
| Two guardian rooms | (4 + 584i, 768, 576, 504), i = 0–1 |
| Corridor | (1560, 8, 480, 118) |

Artwork must be orthographic top-down, with open centered doorways and no baked dynamic elements. Use a consistent floor scale; keep visual obstacles along the edges. The runtime rotates the entrance to an unused wall, caps unused passages and aligns corridor segments with the actual room geometry. Guardian floor area is three ordinary room units of area, not three room count units.

## Actors

66 cells of 128 × 128 pixels, 11 columns, 6 rows, origin (4, 1280). Each cell uses a shared foot anchor (64, 116). Normalize all poses of a single actor with one scale, not independently; weapons and gestures must fit inside the cell. Reserve a transparent border. Four ordinary roles in order: melee, ranged, guard, support. Each uses 9 cells: idle, movement 1/2, attack windup/impact/recovery, hit, collapse, defeated. Two guardians follow, each with 15 cells: idle, movement 1/2, three groups of windup/impact/recovery, hit, collapse, defeated. All three guardian attack groups are selected by the encounter controller in attack-index order.

Runtime idle-height calibration sets ordinary actors to 20 world units, guards to 23, guardians to 34. Preserve the ground anchor through all poses. Effects and health indicators are separate from sprites.

## Adding a zone

Retain the approved source art separately. Use the current source builder as a template: `python3 tools/build_bastion_atlas.py ENEMY_ZIP ROOM_ZIP` (ImageMagick, Pillow and numpy). Extend its crop/role maps and atlas metadata for the new concept boards. The builder embeds the atlas manifest into `Companion Files/content-bastion.js`. Extend the ten-floor zone lookup and role selectors there; use the same cell ordering and coordinates. Include the new WebP in the service worker CORE list, refresh the artwork content hash and add its SHA-256 to the artwork regression baseline. Extend the atlas runtime and geometry tests before packaging. Original image boards are not bundled in the deployed app.
