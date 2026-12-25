# Christmas tree sparkle captures

2026-11-28 local production build of the actual standalone module at `/examples/blog.html`.

- `after-{1000,390,320}.png`: full illustrated widget at the named CSS viewport width, device scale2, synthetic24visitors, Christmas, paused at effects time1.2seconds.
- `before-{1000,390,320}.png`: same fixed scene with only the new tree-light Graphics hidden. Existing tree, glow, weather and visitors are retained; these are overlay comparisons, not screenshots from a separately checked-out historical commit.
- `tree-detail.png`: crop of the actual tree at1000px viewport, with the new overlay enabled.
- `capture-evidence.json`: actual page errors, readiness, count and overflow observations. All three page-error arrays are empty and all overflow flags false.

The view uses authored native180×180tree art and original code-drawn warm pixel lights. No external reference photographs are embedded. Reference links and their role are documented in [the approved design](../../features/visitor-village/tree-sparkle-design.md).

These captures show local Chrome rendering and emulated widths; they do not establish real Tistory installation or physical-phone verification. Static images show one phase of the animation. The local preview is `http://127.0.0.1:5209/install.html?lang=ko&season=christmas` while its preview server is running.

## Corrected delivery: native blog-installed widget

The user clarified that the native dark-green-sky widget in their attachment is the target. Use `http://127.0.0.1:5209/examples/tistory.html` for direct standalone preview, without the service homepage or installer. This supersedes the delivery link above.

`native-after-{704,390,320,332}.png` and matching `native-before-*` compare only the new tree lights on that native widget with synthetic6visitors. The fixture is300×420CSSpixels at larger viewport widths, clipped responsively at320px. The332pxcapture uses device scale2, producing the same600×840raster size and compact native layout as the attachment. `native-blog-preview.png` includes the white surrounding page and explicit demo caption. `native-evidence.json` records the actual viewport/device scale and count/season/appearance observations: all four have no page errors or horizontal overflow. Existing illustrated captures are retained as earlier checks, not the primary reference for this correction.
