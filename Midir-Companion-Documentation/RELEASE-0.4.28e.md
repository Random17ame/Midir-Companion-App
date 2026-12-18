# Arcana Companion 0.4.28e

- Three registered looping orb frames (180 ms per frame) and a unique spark-release frame when contact or Defense shrinks the orb. Small energy streaks fade outward, including on final clearance.
- Gentle hovering animation: 16 cached poses over 3.2 seconds, sampled from the exact approved sprite. Only the outer wing feathers move; the center of the character remains unchanged.
- Green warning halos gently mist and flicker while retaining their warning duration and color.
- The existing combat behavior, scale, timing and collision are preserved; animations run on the paused simulation clock.

### Original artwork provenance

`Companion Files/assets/gate3/orb-motion.png` is an original 2×2 transparent sprite atlas generated with the built-in image generation tool, referencing the previously generated original orb. Prompt: "Three tightly matched crimson-black vortex animation frames, with subtle shifts in painted flame filaments and a fourth otherwise matching orb releasing short scarlet-orange sparks radially outward; centered isolated effects with transparent gutters and original anime fantasy rendering."

The approved `winged-sentinel-v3.png` is unchanged. The hover frames are generated in memory directly from the original art, with fixed central geometry and gently offset outer wing strips.
