# LuckyPick pilot 1, v3 rework (round 7). Owner feedback on v2, all binding:

1. Items: photoreal (not cartoon), and SPINNING like SpinMaze. Measured on SpinMaze: each item does a real 3D turntable rotation around its vertical axis (a Takis bag turns to show its edge), continuously; the first cell's digit tab alternates 1 -> 0 -> 1 with a quick pulse/blur flip about once a second. Our plan: photoreal unbranded wafer bars on pure white, each animated with Kling O3 image-to-video (3 s, end frame = start frame, so a seamless 360-degree turntable loop), shown in WHITE cells with multiply blending so the white disappears.
2. "0/1" tab must alternate continuously like SpinMaze.
3. Remove the paused-meme start. New structure: first a meme for "PEOPLE WHO PICKED 5:" (5 = Slipkin's PICK ANY bonus), then switch to "ME WITH #8:" + the squint meme + the shrink animation on #8.
4. Add appropriate music and sound, plus video effects. We can generate music with ElevenLabs music (or Google Lyria) and sound effects with ElevenLabs.
5. Center the grid on the canvas (owner overrides your rail-avoidance offset). Owner wants a hand-arranged feel: per-cell small differences in spacing, item size and angle (a few px / degrees), not a rigid machine grid.
6. Owner wants a publish-ready Short with no further owner input. CapCut/Adobe are only words in the channel About; we do everything.

Constraints: 1080x1920, 30 fps, board top to ~y=1130, reaction below. Current assets: Slipkin PNG, ACTUAL SIZE stamp gag, GIPHY search (no burned-in text clips).

Give:
A. Beat sheet with exact frames for the new length (you choose, 6-7.5 s): when the 5-meme plays, when the switch to #8 happens, caption timings, the stamp/shrink, Slipkin's actions for both beats (cell 5 celebrates during the 5-meme?), loop seam.
B. GIPHY queries (5, ordered) for the "PEOPLE WHO PICKED 5:" celebration clip and what the ideal clip shows (no text).
C. Music: exact prompt for a ~8 s loopable track (genre, BPM, instruments, energy, where the hit lands so the stamp syncs to a downbeat), and the target mix (LUFS, ducking under SFX).
D. Sound effects: list with timing and an exact ElevenLabs SFX prompt for each (max 5).
E. Video effects: max 5, concrete (what, when, how strong), that add energy without hurting readability.
F. The hand-arranged layout: a concrete per-cell offset table (dx, dy px, scale %, rotation deg) for 9 cells that looks natural, grid centered.
G. The Kling O3 prompt for the turntable spin of a photoreal wafer bar on white (what to forbid: camera move, background change, hands, crumbs, extra objects), and how to handle the joke item #8 (spin too?).
