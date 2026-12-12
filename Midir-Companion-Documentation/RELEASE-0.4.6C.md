# 0.4.6c — Shared Brontanas sprites

Both Gate 2 practices share new Brontanas artwork: flowing turquoise-to-mint mane and tail, cloud-patterned armor, small golden ridges, dark stone and glowing fissures. Six isolated key poses and eight gallop frames are stored as separate transparent 512×512 PNGs with a consistent ground anchor. The gallop frames are cut from a generated animation reference, so their detail is lower than the larger key poses. The renderer preloads on entering either practice, mirrors the sprites by facing, and falls back to the existing procedural drawing if a frame is unavailable. Storm Rush uses pose changes at existing tell/impact events; Horse DDR uses the gallop cycle at its existing impact animation. No attack timing, damage, occupancy, movement or achievement rule changes. All pre-existing artwork hashes are retained.

See [content practice](features/06-VERTRAG-SURVIVAL.md) and [verification](VERIFICATION.md).
