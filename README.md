# iJewel3D Ring Viewer Lab

An independent React/Vite workspace for testing exported iJewel3D models in a regular webpage. It does not depend on or reuse another project.

## Current stage

The React/Vite shell, Mini Viewer integration, live model/camera controls, layout tests, and scroll experiments are in place. The original viewer lab's optional animation starts off; the story page timeline is driven by scroll.

## Experiment pages

- `/` is the original ring viewer lab with its transform, camera, layout, and basic scroll controls.
- `/story` is a separate wedding-themed scroll-story experiment.

Client-side navigation keeps the same Mini Viewer instance and canvas mounted; the story page does not create a second WebGL context or load another copy of the ring. GSAP ScrollTrigger scrubs the existing model transform, camera position, and transparent viewer placement across the four story sections. The ring starts in its loaded, front-facing pose, tips upright around X, turns 180° around Y in the celebration, then returns to its opening orientation at enlarged scale for the finale. The existing translation and camera paths are unchanged, and scrolling backward reverses the motion. Leaving the story restores the model/camera values and auto-rotation state that were present on entry.

The Mini Viewer documents its UI visibility flags as constructor options, not runtime setters. To keep its controls out of the story composition without rebuilding the viewer, story mode temporarily adds scoped CSS inside the viewer's open shadow root. This relies on Mini Viewer internal `.viewer-options` and `.zoom-buttons` class names and may need adjustment if the SDK's UI markup changes.

The story timeline is left static when the browser requests reduced motion.

## Add the exported assets

Copy both files into:

```text
public/models/ring/ring.glb
public/models/ring/ring.vjson
```

Do not edit the exported model, materials, shaders, or VJSON.

## Run locally

```sh
npm install
npm run dev
```

Serve through Vite rather than opening an HTML file directly. iJewel3D's domain-registration documentation says `localhost` and `*.local` are allowed for development. For a hosted production website, each hostname that runs the SDK must be registered in the iJewel3D account; the account's available domain slots and any associated fees must be checked there.

## SDK integration notes

The page loads WebGI `0.22.3` from the official CDN before the Mini Viewer IIFE `0.6.50`. The WebGI version matches the `0.22.3` version recorded in this VJSON. The viewer project uses the documented `modelUrl` and `sceneConfig.VJSON` project fields; the scene config references the local export and enables its saved camera. The documented Mini Viewer `transparentBg` option is enabled.

The VJSON contains `Diamond` and enabled `GemRefractionPlugin` entries. The Mini Viewer also adds the `Diamond` plugin, as documented by iJewel3D. The GLB contains WebGi diamond material extensions and labels its metal `9K White Gold`. The VJSON references environment EXR files on `packs.ijewel3d.com`, so this experiment needs network access to those iJewel3D assets as well as to the SDK CDN.

## Findings to date

- The GLB and VJSON load in the local Vite page. The viewer visibly renders the ring, white and blue stones, and the exported scene settings.
- The canvas is transparent: the checkerboard HTML background shows through. This verifies alpha compositing for this browser/render path.
- In the local baseline view, the metal appears very dark/near-black. This is an observation, not a claim that the export is incorrect; a Playground comparison is still needed to judge visual parity.
- The browser console reports `No preset library found`, `No material library found`, an invalid empty plugin entry in the VJSON, a deprecated `envMapIntensity` field, and WebGL shader compiler warnings. They did not prevent this model from loading, but are recorded for later compatibility investigation.
- The GLB's `Metal 01` metadata references `metal/gold-white-750.pmat`; that relative path is not among the two supplied files. The VJSON does contain serialized material-library entries, but whether the relative PMAT reference affects the dark metal appearance remains unverified.
- The HTML canvas composites transparently over a checkerboard provided by CSS. Switching to a solid color changes the page behind the canvas, not the exported VJSON or the viewer's materials.
- Model/camera transforms and layout presets respond to the control panel. Auto-rotation moves the camera, and reset returns it to the loaded camera state with auto-rotation off.
- The optional GSAP ScrollTrigger experiment starts off. The camera-viewpoint test changed camera coordinates while scrolling and restored them when disabled; sticky mode applies CSS `position: sticky` to the viewer workspace.

No Playground equivalence or long-page performance conclusion has been recorded yet.
