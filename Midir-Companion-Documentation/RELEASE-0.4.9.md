# Arcana Companion 0.4.9 — Whirlwind wind and aimed axe throw

- Approved green-blue 12-frame wind overlay (720 ms loop, two character rotations), absent during the final full spin, partial exit lead-in and recovery. Existing spin animation, travel and timing retained.
- Fourth axe-throw pose held four seconds: translucent red lane tracks a randomly selected living player for 2.5 seconds, then locks for 1.5 seconds as the fill reaches the end. Authored release then plays, resolves the hit once and throws the axe beyond the arena. No floor weapon.
- Pizza waits until the throw animation and projectile flight finish. Mandatory post-first-Pizza throw uses the same behavior. Both Pizza slams stay synchronized with the pops; second preparation remains knuckle-only.
- Wind art cached for offline use. Original assets and other practices unchanged.

See [verification](VERIFICATION.md) for testing and provisional attack tuning.
