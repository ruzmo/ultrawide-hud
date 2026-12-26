# FrameFold — Ultrawide HUD layouts for OBS

**Play at 21:9 or 32:9 and stream in 16:9.** Bring the minimap, health bar and other edge displays back into frame without changing the game.

[Open FrameFold](https://ruzmo.github.io/ultrawide-hud/) · [Download the offline editor](https://github.com/ruzmo/ultrawide-hud/releases/latest/download/FrameFold.zip) · [Releases](https://github.com/ruzmo/ultrawide-hud/releases)

[![FrameFold showing an original racing demo. Four edge displays from the wide source are copied into the 16:9 stream.](assets/preview.png)](assets/preview.png)

## Try it in 30 seconds

1. Open the editor in desktop Chrome or Edge. For offline use, extract the entire ZIP and open `index.html`.
2. Drag the map in the top preview. The bottom canvas shows which part of the original frame gets copied. Move the box there to sample a different area.
3. Use **Open image** to load a full-resolution screenshot or **Capture** to choose your game window. Avoid capturing the editor itself.
4. Select a region. Adjust width, height and scale, or add a new region. Save a named layout per game and aspect ratio. Saved layouts live in the current browser profile.
5. Use **Save PNG** for a still or **Projector** to open the clean output. Keep both windows visible and share the projector window. Browser capture is video only. Configure game audio separately.

## Use the layout in OBS Studio

For an ongoing stream, export a Lua script and let OBS render the crops from one existing input. The browser can close after the scene is created.

1. In OBS, set your **base canvas** to 16:9 and make sure the original Game Capture, Window Capture or image source is active. The source must match the layout aspect ratio. Use an uncropped, unfiltered source for consistent results.
2. In FrameFold click **Export OBS script**. Open **Tools → Scripts** in OBS, click **+** and pick `framefold.lua`.
3. Enter the exact source name, then click **Create scene** once. Inspect the new FrameFold scene and test a short recording before streaming. If nothing appears, check the script log for dimensions or naming errors.
4. A new scene is created for each click. Your original scene stays intact. Remove the script after setup, and delete any extra scenes in OBS. For an updated layout, export a new script and add it again.

## What to expect

- The main picture is center-cropped. Use a 16:9 or wider input. Narrow inputs stretch.
- Each HUD region copies a rectangle, including any background behind it. Start with solid HUD panels and small margins. Transparent or moving elements can show seams or disappear. A game menu may need its own scene.
- Up to 12 regions, 720p, 1080p or 1440p preview output, and a draggable layout with percentage controls. OBS export scales to its base canvas.
- No game modification, accounts, analytics or frame uploads. Stop capture from the browser or the editor. A shared projector shows everything in its output, including visible notifications from the captured source.
- The Lua exporter is experimental. The generated code was tested with simulated OBS calls in Lua. Live OBS compatibility and performance vary by setup and still need verification.

## Contributing

No build step. Use `node --test test.cjs` on Node 22+ for geometry checks. The original sample scene lives in `demo.js`. Useful issues include source dimensions, output dimensions and a screenshot with private information removed.

[OBS scene API](https://docs.obsproject.com/reference-scenes) · [Browser capture API](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia) · [MIT license](LICENSE)
