# GoodSeed: notes for every production stage

Moved from the pilot's style pack (`projects/the-road-home/deliverables/style_pack.md`). The playbook (`styles/custom/goodseed.yaml`) holds the look in the standard format; these are the rules it cannot express.

## Look
- Flat ink "bean-head" character cards in a toon-shaded, hand-painted 3D world with ink edge lines, depth-of-field blur, bloom on lights and a warm grade.
- Engine: the GoodSeed kit, `remotion-composer/src/channels/goodseed/kit/` (engine: sets and post effects; cast: characters and props; animals; toon; paint). Each episode keeps its own story file (shots and transitions).
- Not limited to Remotion (owner, 2026-12-03). Use HyperFrames, threejs_world, Blender or any other tool when it gives a better result, and install tools as needed. Pick what you recommend, say which one and why, and log it in the decision log. You don't need to ask first.
- Palette: warm amber home `#FFB84D`, cold teal city, violet night, golden dusk. Home scenes are always warmer than far-country scenes.
- Short format: 1080x1920, 30 fps, about 55-60 s.

## Characters
- Chairs stay in line with the table. Side-on sitters draw thighs along the seat and shins under the table, feet on the floor. Front-on sitters hang their legs straight down.
- Seated characters keep their hands in their lap or above the table top. A hand must never reach into the table.
- Cards always face the camera. Set `ry: 0` when a character is behind furniture.
- Raised hands that cross the face (eating, drinking) use `over: true` so they draw after the head.
- A card never intersects furniture: put it in front of the object, or move the object.

## Motion and transitions
- No single framing longer than about 3 s on one character.
- Every cut gets its own transition; never repeat one in a video.
- Same place: continuous camera moves (arc, crane, push, orbit, drone flight).
- New place: a story-motivated compositor effect (whip pan, glitch, ember disintegrate, screen-glow wash, clock wipe, rain drip, lightning, mirror shatter, sunrise bloom, eye-focus iris, zoom punch, impact burst, tilt push, bokeh reveal, zoom-through).
- Avoid card or slide-like transitions, full-white flash frames and split screens.
- Prefer an unbroken camera move over a cut inside the same journey. To skip time or distance, hide it: follow something into the sky or behind a big object, change the light there, and come back down somewhere new.
- A walking character never slides against the way it faces on screen, including while the camera moves. Give the walking card an `id` and `move`, pass the next frame as `next` on the shot, and run `remotion-composer/scripts/check_walk.mjs` on the timeline before rendering.
- Run `scripts/check_walk.mjs` on the whole film timeline, not just the shot you changed. A camera that pulls back, zooms or turns while someone walks can make them slide backward on screen; start the walk after the camera move, or move the camera while they stand still.
- Particles and lights carry meaning (falling money, steam, embers, fireflies, lanterns lighting the way home).

## Text
- Captions: Nunito 900, white with a dark ink stroke, 1-3 words per chunk, word pop. Story key words in amber `#FFB84D`.
- Scripture: Lora italic, line by line on a soft dark shadow (no box), about 6 s on screen. Reference in Nunito amber caps, then the parable name in Lora italic as a closing reveal.
- Intro: 2-2.5 s title only over an establishing shot, then a zoom-through into scene 1.
- Outro: none. End on the final moving shot with a slow fade. No logo, channel name, buttons or verse repeat.

## Sound
- Narrator: ElevenLabs Jon (`MFZUKuGQUsGJPQjTS4wC`), model `eleven_v3`, stability 0.5, similarity 0.8, style 0.25. Light tags only: `[quietly]`, `[warmly]`, `[softly]`, `[gently]`.
- Music: ElevenLabs Music, short instrumental cues per story beat. Ducked to 0.42 under narration. Silence right before the emotional turn.
- Sound effects: ElevenLabs sound generation, one motivated effect per beat.
- Master: H.264 + AAC, -14 LUFS integrated, true peak -1.5 dBTP.

## Integrity rules (checked on every frame before a final render)
- Strict texture separation: surfaces never overlap, bleed, intersect or clip.
- Arms: attached at the shoulders and to the hands; consistent length and thickness; no unnatural bends; hands never detached or duplicated.
- Legs: connected to the body; consistent proportions; never through furniture; feet on the floor or the surface they rest on.
- Sitting and lying poses get the same care. Seated characters use the tall seated card so their legs reach the floor; on low surfaces use `low: true` (knees up).
- Frame to frame: same design, silhouette, colors and outlines; limbs never flicker, vanish or duplicate; correct layering when limbs pass behind or in front of objects.
- Anatomy fixes never redesign characters or change the scene, camera, composition or animation.
- Workflow: fix, render a half-size preview, check a 2 fps contact sheet, then render the full-resolution final.

## Process
Stages follow the animation pipeline, with owner gates at characters, voice, keyframes (with cost), rough cut and final. Progress is shown on the Backlot board and the project's `review/index.html`.
