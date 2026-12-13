# Vertrag sprite handoff for Arcana Companion

Use this ZIP with the user's current cumulative Arcana Companion source. The sprite assets, timings, editable checkpoints and reference players are included. The application is supplied separately. The historical baseline named in the art project is 0.4.6t. Confirm the user's current version before editing.

## Where to start

- `sprites/atlas.json` is the runtime manifest. Paths inside it are relative to `sprites/`. All 98 unique frames share a 1344 × 1216 transparent tile and a top-left ground pivot of (672, 900.2056) at 256 pixels per metre.
- `sprites/Vertrag-01.png` through `Vertrag-04.png` hold the four atlas pages. `sprites/frames/` contains the equivalent full-resolution individual PNGs for a renderer that loads frames separately. Choose one representation for the application.
- `review/Three-swings.html` plays the new combo and supports slow playback, stepping and jumping to each movement. `Three-swings.png` is the animated PNG. The form-transition and Whirlwind-exit HTML players are included for comparison.
- `blender/` contains editable source checkpoints. The twelve keys in `combo-timing.json` are Blender frame numbers at 200 fps, with matching holds in milliseconds. The sprite renderer needs only the PNGs and manifest.

## Drawing and timing

Each clip contains parallel arrays named `tiles` and `milliseconds`. Repeated tile IDs can appear in multiple clips. Select a page whose range contains the global ID. Subtract its `firstTile`, take the remainder modulo `columns` for the column and integer-divide by `columns` for the row. Multiply by the tile width and height to obtain the pixel source rectangle. When drawing at scale s, place the top-left corner at (bossX − 672s, bossY − 900.2056s). Load the individual file `frames[id]` directly if texture-size or canvas limits favor individual sprites. Preserve the pivot through mirroring and scaling.

The original axe tiles retain IDs 0–29. The approved transition and new-camera knuckle idle occupy 30–46. The combo adds five tiles at 47–51. The other knuckle motions occupy 52–97. These native knuckle renders were padded by (352, 321) pixels at their original density to align the two cameras. The four-frame knuckle idle was rendered directly through the axe camera. Timings for ordinary combat are animation holds. Existing encounter events own movement, hit timing and health changes.

## Clip cues

| Sequence | Integration cue |
| --- | --- |
| Three swings | Play `threeSwingCombo` once. Frames 1–3 sweep left and hold for 210 ms at the leftmost pose. Frames 4–5 sweep right. Frames 6–12 reuse the overhead slam from its lift through recovery. The overhead hold is frame 8 and the impact is frame 10. The JSON uses zero-based sequence indices. |
| Whirlwind | Play `entry`, then loop `spin` continuously at 60 ms per tile. Drive travel with the existing path controller, keeping the spin direction through each reversal. On exit, branch after local spin index 3, play `exit`, then recovery tiles 10 and 11. |
| Form transition | Play `formTransition` once. Release is local index 6, at 740 ms from sequence start. Spawn the separate `Soul-Liberator.png` once on entry to that frame. The sprite contains the body alone from that point. Continue through recovery into `knuckleIdle`. The projectile manifest includes image-space anchors for the grip midpoint and central ornament. Use the simulator's path and rotation policy. |
| Pizza and Subsidence | `slam` local index 3 is anticipation and index 5 is impact. Align impact to the existing Pizza pattern pop or Subsidence reappearance. Preserve the existing target lock, disappearance and pop intervals. |
| Knuckle phases | Use `knuckleIdle`, `knuckleWindup`, `knuckleCharge`, `knuckleUppercut`, `knuckleTeleport`, `knuckleRecoil`, `knuckleFollowthrough` and `knuckleTurnaround` as appropriate to the existing state machine. The turn clip is one rotation. Giant phases use knuckles throughout. |

The user explicitly approved the prop-to-barehanded package. The three-swing sequence is the new delivery. Its two side passes are newly posed and its overhead finish reuses existing artwork.

## Companion integration

Inspect the current source's Gate 1 pose selection, boss draw routine, state transitions and asset preloader. Historical entry points are `Companion Files/vertrag-survival.js`, `Companion Files/content-pizza.js`, `Companion Files/vertrag-survival.css` and `Companion Files/assets/vertrag/`. Check the actual layout in the supplied source. Preserve established Giant and Pizza mechanics, record handling, mobile layout and offline/PWA behavior. Update the affected asset cache and run the current project's tests. Verify sprite-scale legibility, footing at form changes, the combo's three movements, Whirlwind direction and impact synchronization in the application.

## Packaging checks

The 98 atlas rectangles were compared with their corresponding RGBA frame PNGs. Every frame has a transparent margin. The original 30-tile page was retained byte-for-byte. The three-swing Blender checkpoint was reopened, both grip anchors checked on the five new poses, and all seven reused slam poses compared with the source rig and cloth keys. The animated preview's twelve decoded frames and millisecond holds were checked. Application integration and in-game testing belong to the receiving chat.

