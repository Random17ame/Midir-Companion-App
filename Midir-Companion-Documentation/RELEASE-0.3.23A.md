# 0.3.23a — Responsive Achievement Book (2026-12-08)

- Fix portrait grid track compression by stacking book pages in normal flow inside one scroll container. Keep header/footer reachable, allow full card and detail text, improve parchment contrast and use two columns at 360px or below.
- Preserve selection scroll and focus; bring selected detail into view on portrait screens. No achievement, atlas, profile or gameplay changes.
- Geometry regression covers six viewport sizes and representative EN/ES/KO content. This is a markup fixture, not a full application or physical device test. See [verification](VERIFICATION.md).
