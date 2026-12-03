# Follow-up: library v1 after your review (round 2 of max 5)

Changes made after your first review:
- New rights fields: `commercial_clearance: cleared|pending` and `clearance_needed` (a list, required when pending). A new command `python -m studio lock release-check <project>` blocks publishing while any pinned package is not `cleared`. A missing field counts as pending, so the check fails closed. A test covers this.
- All four visual packages: the kit binding is pinned to commit 7aff63f. I checked that the symbols DANIEL, DANIEL_WORN, DANIEL_ROBE, FATHER, Film.country and VerseOverlay all exist at that commit.
- The rights record now separates the owner's design and style pack from the MIT code. Clearance is pending until the owner gives a dated statement about the style pack.
- Daniel: the variants are listed by symbol.
- Estate: the summary now says it is a home set, not a generic set.
- Verse overlay: the rights now cover the overlay code, the OFL fonts and the KJV text separately. The text is per episode. Pending: a check that KJV use is fine where the channel publishes (UK Crown rights).
- Voice: stays a candidate (HOLD) until the ElevenLabs terms evidence is recorded. Provenance now points to a pilot audio clip in the media store.

The owner reviewed the page and said "for me it looks good". The plan is to record owner approval (creative baseline) for daniel, father, estate and verse-overlay now, with clearance pending, and keep the voice on HOLD.

Question: AGREE, AGREE WITH CHANGES (exact changes), or DISAGREE, for each package as now written? Under 300 words.

## Packages now

### studio/channels/goodseed/library/character/daniel/1/package.yaml
```yaml
schema_version: '1'
ref: goodseed:character:daniel@1
identity_change: false
summary: The younger son in "The Road Home". Young man with messy brown hair and an amber hoodie; has worn and robe
  variants for the story's arc.
design:
  id: daniel
  display_name: Daniel
  role: lead
  body_type: adult
  palette:
    skin: '#ffdcbc'
    top: '#e6a823'
    pants: '#34507e'
    shoes: '#f4f1ea'
    hair: '#4b2d1f'
  forbidden_changes:
  - hair color
  - amber hoodie in default look
  - bean-head proportions
  variant_symbols:
    default: DANIEL
    worn: DANIEL_WORN
    robe: DANIEL_ROBE
media:
- role: golden_frame
  ref: media://sha256:b06a5c12e19a96eed9d9dc4cab1ffbf0f12301efd0a1e0cc91ee8a4fef618a1c
  mime: image/png
  note: pilot shot sh05b, middle frame
kit_binding:
  path: remotion-composer/src/channels/goodseed/kit/cast.ts
  symbol: DANIEL
  commit: 7aff63f
rights:
  source: owned
  license: Owner's own character, place and style design (cartoon-short-kit style pack), drawn in code by the GoodSeed
    kit. The kit's pen, head and face code (toon.ts) is MIT-licensed from github.com/mromidev/claude-animated-shorts.
  license_url_or_evidence: remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
  commercial_use: true
  attribution: Keep the MIT notice with the kit code
  commercial_clearance: pending
  clearance_needed:
  - Dated owner statement naming the cartoon-short-kit style-pack revision, what it was built from, and confirming
    no licence terms beyond MIT
  evidence:
  - remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/character/father/1/package.yaml
```yaml
schema_version: '1'
ref: goodseed:character:father@1
identity_change: false
summary: The father in "The Road Home". Stout, grey-haired and bearded, in a navy cardigan over a cream shirt.
design:
  id: father
  display_name: Father
  role: lead
  body_type: stout
  palette:
    skin: '#f7d0ad'
    top: '#2f4a82'
    shirt: '#f3e7cf'
    pants: '#6e4a2c'
    shoes: '#4a2e1c'
    hair: '#bdb9b1'
    beard: '#e3dfd7'
  forbidden_changes:
  - grey hair and beard
  - navy cardigan
  - stout build
media:
- role: golden_frame
  ref: media://sha256:5f1534bc523d38f32d282413043dc5eeba065c5ab961d5ae14f2dc6d4ea756d8
  mime: image/png
  note: pilot shot sh02a, middle frame
kit_binding:
  path: remotion-composer/src/channels/goodseed/kit/cast.ts
  symbol: FATHER
  commit: 7aff63f
rights:
  source: owned
  license: Owner's own character, place and style design (cartoon-short-kit style pack), drawn in code by the GoodSeed
    kit. The kit's pen, head and face code (toon.ts) is MIT-licensed from github.com/mromidev/claude-animated-shorts.
  license_url_or_evidence: remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
  commercial_use: true
  attribution: Keep the MIT notice with the kit code
  commercial_clearance: pending
  clearance_needed:
  - Dated owner statement naming the cartoon-short-kit style-pack revision, what it was built from, and confirming
    no licence terms beyond MIT
  evidence:
  - remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/element/verse-overlay/1/package.yaml
```yaml
schema_version: '1'
ref: goodseed:element:verse-overlay@1
identity_change: false
summary: 'The scripture overlay layout: lines in Lora italic on a soft dark shadow with no box, about 6 s, then
  the reference in Nunito amber caps, then the story''s title. Each episode supplies its own verse text, reference,
  title and timing; the Luke 15:20 text in the golden frame is only the pilot''s example.'
design:
  fonts:
  - Nunito 900
  - Lora italic 400/500
  colors:
    text: '#FFF8EC'
    reference: '#FFB84D'
  style: soft
  hold_seconds: 6
media:
- role: golden_frame
  ref: media://sha256:e47ade017c16f1508e50d24dd9ae59d917990c0d3d36f063bc999f5f53b5a3d5
  mime: image/png
  note: pilot verse overlay, full
kit_binding:
  path: remotion-composer/src/channels/goodseed/kit/VerseOverlay.tsx
  symbol: VerseOverlay
  commit: 7aff63f
rights:
  source: owned
  license: 'Overlay layout code written for the channel (VerseOverlay.tsx). Fonts: Nunito and Lora, SIL Open Font
    License 1.1, licence files in remotion-composer/src/fonts. Verse text: King James Version, supplied per episode.'
  license_url_or_evidence: remotion-composer/src/fonts/Nunito-OFL.txt, remotion-composer/src/fonts/Lora-OFL.txt
  commercial_use: true
  attribution: OFL fonts embedded in renders; no on-screen credit required. KJV reference shown on screen with each
    verse.
  commercial_clearance: pending
  clearance_needed:
  - Owner confirms the KJV text is free to use in the countries where the channel publishes (it is public domain
    in most countries; in the United Kingdom it is under Crown rights, so a UK-specific check is needed)
  evidence:
  - remotion-composer/src/fonts/Nunito-OFL.txt
  - remotion-composer/src/fonts/Lora-OFL.txt
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/environment/estate/1/package.yaml
```yaml
schema_version: '1'
ref: goodseed:environment:estate@1
identity_change: false
summary: 'The father''s home estate from the Prodigal Son: red barn, fields, livestock, a lantern-lit road and a
  feast table. A home set for stories set on a farm estate, not a generic set for every parable.'
design:
  set: country
  features:
  - red barn
  - fields
  - cows
  - sheep
  - hens
  - horse
  - dog
  - windmill
  - road lamps
  - porch lamps
  - feast table
  - sky lanterns
  lights:
  - golden
  - dusk
  - night
media:
- role: golden_frame
  ref: media://sha256:3b225bb20034efadb6f30d13f8c4892bdae9f9437c2bdf46025b3dd184433bfd
  mime: image/png
  note: pilot shot sh08a, middle frame
- role: golden_frame
  ref: media://sha256:f27ca994d8a6221c51f5a9cebd67decab969ba11e2fd61f9b8b1855d9715814e
  mime: image/png
  note: pilot shot sh13c, night feast
kit_binding:
  path: remotion-composer/src/channels/goodseed/kit/engine.ts
  symbol: Film.country
  commit: 7aff63f
rights:
  source: owned
  license: Owner's own character, place and style design (cartoon-short-kit style pack), drawn in code by the GoodSeed
    kit. The kit's pen, head and face code (toon.ts) is MIT-licensed from github.com/mromidev/claude-animated-shorts.
  license_url_or_evidence: remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
  commercial_use: true
  attribution: Keep the MIT notice with the kit code
  commercial_clearance: pending
  clearance_needed:
  - Dated owner statement naming the cartoon-short-kit style-pack revision, what it was built from, and confirming
    no licence terms beyond MIT
  evidence:
  - remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/voice/narrator-jon/1/package.yaml
```yaml
schema_version: '1'
ref: goodseed:voice:narrator-jon@1
identity_change: false
summary: Channel narrator. ElevenLabs Jon, warm and grounded storyteller.
design:
  tags_allowed:
  - '[quietly]'
  - '[warmly]'
  - '[softly]'
  - '[gently]'
media:
- role: audition
  ref: media://sha256:8456172387b0904823e6617a08d4a6b82cf859f530a62e8f8abdc49a52c9abf9
  mime: audio/mpeg
  note: pilot narration line s01
voice:
  provider: elevenlabs
  voice_id: MFZUKuGQUsGJPQjTS4wC
  model: eleven_v3
  settings:
    stability: 0.5
    similarity_boost: 0.8
    style: 0.25
  consent_and_license: ElevenLabs voice library voice. NEEDS VERIFICATION by the owner against the current ElevenLabs
    terms for their plan
rights:
  source: licensed
  license: ElevenLabs voice library voice; terms depend on the owner's ElevenLabs plan
  commercial_use: true
  commercial_clearance: pending
  clearance_needed:
  - Dated copy or link of the ElevenLabs terms for the owner's plan at the time the pilot audio was made
  - Any conditions specific to the Jon voice (attribution, commercial publication)
  restrictions: Do not approve until the evidence above is recorded
provenance:
  project_id: the-road-home
  source: Pilot narration generated with ElevenLabs in Nov 2026
  audio_reference: 'media store: pilot narration line s01 (see media)'
```
