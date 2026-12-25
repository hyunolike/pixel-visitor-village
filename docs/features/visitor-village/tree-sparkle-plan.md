# Tree sparkle Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans in the current main worktree, followed by one fresh final review. The user approved implementation with “진행”; no further implementation-method gate. No commits, pushes or deployments.

**Goal:** Add warm asynchronous Christmas-tree twinkles to the actual standalone widget.
**Architecture:** A pure light-frame function owns source-art coordinates and timing. One instance-owned Pixi Graphics belongs immediately in front of the tree in the existing sortable objects container; scale and placement derive from the actual tree sprite. The existing effects clock supplies time, with no extra load dependency or timer.
**Tech Stack:** Existing TypeScript, PixiJS8, Vitest and Playwright.
**Spec:** [Approved design and VV-TWINKLE-001–005](tree-sparkle-design.md).

## Global Constraints

- Work on main cf47d0c as requested; preserve existing documentation edits. Do not commit, push or deploy.
- Twelve to eighteen fixed warm bulbs, at most three glints; periods2.8–5.2seconds and star4.8seconds.
- Respect effects/glow/reduced/paused/visibility; Christmas only; omit on failed Christmas source art.
- No new dependency, image request, canvas or timer; no changes to visitor-count semantics or source images.
- Native180×180tree art, source-local positions and existing per-instance lifecycle/depth order.

## Review Focus

- Suppressed modes and resume must not create a new animation clock or a queued flash.
- Illustrated/native tree geometry and short/narrow host bounds must match the actual sprite.
- Character depth must cover lights on the tree when the character is in front.
- Optional effects atlas failure must leave the independent tree lights usable; tree failure must omit lights.
- Pause, resize, season changes, reconnection and neighbor disposal must preserve deterministic visible pixels.

## Task 1: Bounded light frames

**Files:** Create src/tree-lights.ts and src/tree-lights.test.ts.
**Interfaces:** `christmasTreeLights(elapsed:number): readonly TreeLight[]` returns native180px coordinates, `kind:'bulb'|'star'`, alpha and glint intensity. Renderer consumes these directly, with no visitor input. Fixed positions are hand-checked against source art. Nonfinite or negative elapsed uses zero.

- [x] Write tests: count12–18bulbs plus star, finite bounded nonzero alpha, stable anchors, distinct smooth temporal changes, repeatable fixed-time frames, no more than3glints over a sampled complete60second run, invalid-time normalization.
- [x] Run `pnpm test src/tree-lights.test.ts`; expect missing-module failure before implementation.
- [x] Implement the pure bounded frame calculation. Use a continuous rounded pulse for each bulb and a sparse staggered glint schedule with no all-tree blink.
- [x] Run `pnpm test`; expect complete unit suite green.

## Task 2: Actual standalone rendering and verification

**Files:** Modify src/renderer.ts, tests/widget.spec.ts; update feature spec/design/tasks and review evidence. Add representative captures under docs/assets/tree-sparkle/.
**Interfaces:** Consume Task1frames in one Graphics; native coordinates use tree.x-tree.width/2 and tree.y-tree.height. Child zIndex=tree.zIndex+.002; per-instance Graphics is disposed by existing application lifecycle. Visibility gates use Christmas, glowEnabled, effects.active and !artFailures.has('christmas'). Pausing freezes the existing effects.elapsed clock; no new clock. Do not add a test-only production API.

- [x] Add a browser regression isolating the tree-light layer via existing runtime access in test code. Prove real screenshot pixels change at two fixed times and return byte-identically when disabled/re-enabled at a fixed time. Expect failure before renderer integration.
- [x] Integrate native pixel rectangles with warm palette colours and existing clock. Keep tree light visibility independent of effect atlas loading.
- [x] Verify glow/effects off, reduced motion, pause/resume, other seasons, native/illustrated geometry at320/390/1000px and height60px, failed art, reconnection and independent neighbor disposal.
- [x] Run `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm test:e2e`, `pnpm test:release` and `git diff --check`. Expected all pass. Browser test must inspect screenshot content rather than relying on clearable WebGL readback.
- [x] Inspect actual installed-widget desktop/mobile captures and record only performed checks. Fresh readiness/final reviewers inspect approved scope; fix material findings directly with failing regressions where applicable.

## Execution ledger

Baseline: main cf47d0c; only tasks.md and tree-sparkle-design.md existed as documentation changes before this implementation. The user already approved this design and main execution. Implementation and final verification are complete locally without commits/push/deployment.

Task1 complete:178/178unit pass. Task2 core integration and five new standalone browser tests pass. Full run113/114passed; unrelated intro resize assertion read the desktop map-sign position before ResizeObserver settled. Diagnostic reproduction:4/5immediate reads showed914px from map-guide; after two animation frames all5were320px with no overflowing elements. Ruling: extend verification scope only to tests/intro.spec.ts, replacing the immediate read with condition polling for the same320px bound. No homepage production code change or relaxed width bound. Final full run114/114passed in1.5minutes. Explicit typecheck/build, release14/14, formatting and whitespace checks pass. Fresh readiness and final reviews found no material gaps or defects. [Evidence](reviews/tree-sparkle-2026-11-28.md).

## Delivery correction: native installed widget

User clarified the target with a screenshot of the native (unillustrated) blog-installed widget. No production renderer adjustment is required: existing light integration already uses the actual tree in native and illustrated layouts. Add public/examples/tistory.html, loading only the standalone widget bundle with Christmas/count6/badge at300×420CSSpixels (600×840raster pixels at device scale2), retaining the compact layout seen in the attachment. New cross-origin browser acceptance must show native scene/count6, changing tree-light pixels, glow suppression, no service asset request and320/390pxbounds. The test failed before the fixture existed (no standalone widget initialized after the missing fixture fell back to the service entry). This amendment is authorized by the same scope correction; no new design approval or homepage change.
