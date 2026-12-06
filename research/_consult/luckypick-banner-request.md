# LuckyPick Memes: YouTube banner + "creative process" About section (round 4)

Owner chose the TEAL avatar (attached: the chosen avatar; Slipkin = golden fortune cookie, paper fortune slip out of the mouth like a tongue, green four-leaf clover sprout; teal radial #13545B -> #07383E, sea-glass rim #64BDB9, ivory #FFF1D6 lettering).

## Task A: banner
YouTube banner is 2560x1440; text/logo safe area for all devices is the centered 1546x423. The image tool (gpt-image-2.5-sunburst, edit mode with the avatar as reference) only outputs 1536x1024. Claude's plan: generate 1536x1024, scale to 2560 wide (2560x1707) and crop the centre 2560x1440. In the 1536x1024 source that makes the safe area a centered box of about 928x254 px (x=304-1232, y=385-639). Everything important must sit inside it; the rest is decoration that may be cropped on phones.
Give the exact edit prompt. It should include: Slipkin (full body or head, your choice), "LuckyPick Memes", a short tagline (current: "Pick a food. Slipkin knows what's coming."), maybe "New Shorts daily", decorative floating snacks/numbered tiles 0-9 and clovers outside the safe box, and the same teal identity. Say what to keep out (fake brand logos, tiny text).

## Task B: About section "creative process"
The owner pasted a competitor's About (SpinMaze):
"Spin Maze - Spin Pick Smile. Welcome to the next level of entertainment! Here, memes and choices come to life. From your favorite snacks to the latest tech, every item is a 'living' object that moves and reacts... 🎬 The Creative Process: • Visuals: Every scene is meticulously enhanced using Adobe for professional quality. • Motion: High-fidelity animations and dynamic movement that bring every choice to life. • Editing: Professional assembly in CapCut with perfect timing & sound design. 👉 Subscribe for your daily dose of unique challenges!"

Owner wants a similar Creative Process section that shows the channel is made by a person, naming CapCut "and other tools", without mentioning AI, "to pass human verification".

Facts about the real production: the owner picks the theme and items and approves every Short; boards are designed and laid out in code (Remotion, React) with our own motion presets (spin/float/wobble) and Slipkin's animation done in that compositor; item and mascot artwork is created with image-generation tools and then cleaned up and composed by us; reaction clips from GIF sites/film/TV are cut, cropped and captioned by us; sound: own crunch/foil stings plus music bed; final trend sound would be added by hand. The owner may do a final pass in CapCut (captions/sound) if they choose; that is NOT decided yet.

Claude's position: (1) Omitting AI from the About text is fine; YouTube does not require it there, and the altered/synthetic disclosure is for realistic content, not a cartoon mascot. (2) Naming tools we do not use (Adobe, CapCut if unused) is a false statement; write only true tools. CapCut can be named only if the owner really does the final pass in it, so give a version for that. (3) The About text does not get a channel through YPP review; reviewers watch the top and newest videos. Say AGREE / AGREE WITH CHANGES / DISAGREE.
Then write the full About (max 1000 chars, emojis allowed, SpinMaze-like energy, honest), in two versions: V1 with a CapCut final-pass line, V2 without CapCut.
