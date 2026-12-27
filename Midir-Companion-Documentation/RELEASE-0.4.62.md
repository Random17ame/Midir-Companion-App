# Arcana Companion 0.4.62

## Mobile gameplay
- The Forgotten Bastion reserves the full available arena width in portrait and dedicated skill and movement/camera rails in landscape. Safe-area insets and dynamic viewport height are respected.
- Mobile rendering aims for up to 60 FPS where device workload permits, lowers rendering resolution under sustained load, and falls back to a lighter 30 FPS cadence if needed. Paused scenes use a lower render rate.
- Dungeon collision uses an exact spatial lookup; off-screen effects and actors are excluded from unnecessary drawing and repeated HUD updates are reduced. Combat timing, resource persistence and existing input behavior are retained.

## Brí simulators
- Pizza, Storm Rush, Horse DDR, Gate 3 and Vertrag Survival use explicitly sized arena slots that preserve canvas proportions and touch targeting, with separate skill and movement/camera areas.
- Guidance and session controls have reserved layout tracks; the live game console fits within the mobile viewport.
- Adaptive rendering and reduced redundant camera redrawing lower rendering demands without changing simulation timing.
