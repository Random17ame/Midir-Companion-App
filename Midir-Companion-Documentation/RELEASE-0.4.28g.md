# Arcana Companion 0.4.28g

- Corrected the irregular attack atlas boundaries to remove adjacent-frame fragments and preserve the full ring and impact sprites.
- Integer-aligned isolated frame surfaces prevent cross-cell sampling during scaling or rotation. All nine spell and four orb frames have a four-pixel gutter with alpha no greater than 5/255.
- The wing hover is sampled from a single pre-scaled original texture using adjacent whole-pixel strips and padded vertical bounds.
- The beam crop retains transparent upper/lower margins; its horizontal ends intentionally follow the straight beam path.
- Original artwork files, collision geometry and timing are unchanged. Added direct checks of the packaged PNG alpha channels and frame sampling.
