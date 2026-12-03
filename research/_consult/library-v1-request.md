# Review request: approve the GoodSeed library v1 packages?

Facts:
- "GoodSeed" is a faceless YouTube channel: short cartoon Bible parables for a general audience (not Made for Kids). Monetization is planned. The pilot "The Road Home" (the Prodigal Son) is finished.
- Characters and places are drawn in code (a Remotion + three.js kit), not by image generation. The narrator is the ElevenLabs voice-library voice "Jon".
- Package rules (research/specs/library-package-spec.md): a package never changes after approval. Approval is an owner event tied to a sha256 fingerprint of its content. Episodes pin exact versions. "Deprecated" keeps old pins working; "revoked" blocks them.
- The owner looked at the review page (summaries and pilot frames) and said "for me it looks good". They asked you to review before approval is recorded.
- Kit code: toon.ts comes from github.com/mromidev/claude-animated-shorts (MIT). The notice is now kept with the kit. The overall look comes from the owner's own "cartoon-short-kit" style pack, which is built on that MIT repo. No other licence is known.

Questions:
1. For each package: APPROVE, APPROVE WITH CHANGES (list the exact changes), or HOLD (say why). Judge the content, format and rights record, not the art.
2. Is it fine to approve while two NEEDS VERIFICATION notes are open (ElevenLabs commercial-use terms for the owner's plan; the cartoon-short-kit licence)? If yes, how should the package record that? Remember: any edit after approval forces a new version.
3. What will episode 2 (a different parable, probably new characters) need that v1 lacks?
Keep it under 600 words.

## The five packages (package.yaml, as written)

### studio/channels/goodseed/library/character/daniel/1/package.yaml
```yaml
schema_version: "1"
ref: goodseed:character:daniel@1
identity_change: false
summary: The younger son in "The Road Home". Young man with messy brown hair and an amber hoodie; has worn and robe variants for the story's arc.
design:
  id: daniel
  display_name: Daniel
  role: lead
  body_type: adult
  palette: {skin: "#ffdcbc", top: "#e6a823", pants: "#34507e", shoes: "#f4f1ea", hair: "#4b2d1f"}
  wardrobe_variants: [DANIEL, DANIEL_WORN, DANIEL_ROBE]
  forbidden_changes: [hair color, amber hoodie in default look, bean-head proportions]
media:
  - {role: golden_frame, ref: "media://sha256:b06a5c12e19a96eed9d9dc4cab1ffbf0f12301efd0a1e0cc91ee8a4fef618a1c", mime: image/png, note: "pilot shot sh05b, middle frame"}
kit_binding: {path: remotion-composer/src/channels/goodseed/kit/cast.ts, symbol: DANIEL, commit: ef13597}
rights:
  source: owned
  license: Owner's original design, drawn in code by the GoodSeed kit. The kit's pen, head and face code (toon.ts) comes from github.com/mromidev/claude-animated-shorts under the MIT License (notice in remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md)
  license_url_or_evidence: remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
  commercial_use: true
  attribution: MIT notice kept with the kit code
  restrictions: NEEDS VERIFICATION by the owner that the cartoon-short-kit look itself (liraveil style pack) carries no other licence terms
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/character/father/1/package.yaml
```yaml
schema_version: "1"
ref: goodseed:character:father@1
identity_change: false
summary: The father in "The Road Home". Stout, grey-haired and bearded, in a navy cardigan over a cream shirt.
design:
  id: father
  display_name: Father
  role: lead
  body_type: stout
  palette: {skin: "#f7d0ad", top: "#2f4a82", shirt: "#f3e7cf", pants: "#6e4a2c", shoes: "#4a2e1c", hair: "#bdb9b1", beard: "#e3dfd7"}
  forbidden_changes: [grey hair and beard, navy cardigan, stout build]
media:
  - {role: golden_frame, ref: "media://sha256:5f1534bc523d38f32d282413043dc5eeba065c5ab961d5ae14f2dc6d4ea756d8", mime: image/png, note: "pilot shot sh02a, middle frame"}
kit_binding: {path: remotion-composer/src/channels/goodseed/kit/cast.ts, symbol: FATHER, commit: ef13597}
rights:
  source: owned
  license: Owner's original design, drawn in code by the GoodSeed kit. The kit's pen, head and face code (toon.ts) comes from github.com/mromidev/claude-animated-shorts under the MIT License (notice in remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md)
  license_url_or_evidence: remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
  commercial_use: true
  attribution: MIT notice kept with the kit code
  restrictions: NEEDS VERIFICATION by the owner that the cartoon-short-kit look itself (liraveil style pack) carries no other licence terms
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/element/verse-overlay/1/package.yaml
```yaml
schema_version: "1"
ref: goodseed:element:verse-overlay@1
identity_change: false
summary: The KJV scripture overlay. Lora italic lines on a soft dark shadow with no box, about 6 s, reference in Nunito amber caps, then the parable name as a closing reveal.
design:
  fonts: [Nunito 900, Lora italic 400/500]
  colors: {text: "#FFF8EC", reference: "#FFB84D"}
  style: soft
  hold_seconds: 6
media:
  - {role: golden_frame, ref: "media://sha256:e47ade017c16f1508e50d24dd9ae59d917990c0d3d36f063bc999f5f53b5a3d5", mime: image/png, note: "pilot verse overlay, full"}
kit_binding: {path: remotion-composer/src/channels/goodseed/kit/VerseOverlay.tsx, symbol: VerseOverlay}
rights:
  source: owned
  license: Owner's original design, drawn in code by the GoodSeed kit. The kit's pen, head and face code (toon.ts) comes from github.com/mromidev/claude-animated-shorts under the MIT License (notice in remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md)
  license_url_or_evidence: remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
  commercial_use: true
  attribution: MIT notice kept with the kit code
  restrictions: NEEDS VERIFICATION by the owner that the cartoon-short-kit look itself (liraveil style pack) carries no other licence terms
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/environment/estate/1/package.yaml
```yaml
schema_version: "1"
ref: goodseed:environment:estate@1
identity_change: false
summary: The father's prosperous country estate with a red barn, fields, livestock, a road with lanterns and a feast table. Used for home scenes.
design:
  set: country
  features: [red barn, fields, cows, sheep, hens, horse, dog, windmill, road lamps, porch lamps, feast table, sky lanterns]
  lights: [golden, dusk, night]
media:
  - {role: golden_frame, ref: "media://sha256:3b225bb20034efadb6f30d13f8c4892bdae9f9437c2bdf46025b3dd184433bfd", mime: image/png, note: "pilot shot sh08a, middle frame"}
  - {role: golden_frame, ref: "media://sha256:f27ca994d8a6221c51f5a9cebd67decab969ba11e2fd61f9b8b1855d9715814e", mime: image/png, note: "pilot shot sh13c, night feast"}
kit_binding: {path: remotion-composer/src/channels/goodseed/kit/engine.ts, symbol: "Film.country", commit: ef13597}
rights:
  source: owned
  license: Owner's original design, drawn in code by the GoodSeed kit. The kit's pen, head and face code (toon.ts) comes from github.com/mromidev/claude-animated-shorts under the MIT License (notice in remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md)
  license_url_or_evidence: remotion-composer/src/channels/goodseed/kit/THIRD_PARTY_NOTICES.md
  commercial_use: true
  attribution: MIT notice kept with the kit code
  restrictions: NEEDS VERIFICATION by the owner that the cartoon-short-kit look itself (liraveil style pack) carries no other licence terms
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```

### studio/channels/goodseed/library/voice/narrator-jon/1/package.yaml
```yaml
schema_version: "1"
ref: goodseed:voice:narrator-jon@1
identity_change: false
summary: Channel narrator. ElevenLabs Jon, warm and grounded storyteller.
design:
  tags_allowed: ["[quietly]", "[warmly]", "[softly]", "[gently]"]
media: []
voice:
  provider: elevenlabs
  voice_id: MFZUKuGQUsGJPQjTS4wC
  model: eleven_v3
  settings: {stability: 0.5, similarity_boost: 0.8, style: 0.25}
  consent_and_license: ElevenLabs voice library voice. NEEDS VERIFICATION by the owner against the current ElevenLabs terms for their plan
rights:
  source: licensed
  license: ElevenLabs terms for the owner's plan (NEEDS VERIFICATION)
  commercial_use: true
  restrictions: Check the plan's commercial-use terms before approving this package and before each release
provenance:
  project_id: the-road-home
  source: GoodSeed pilot, approved by the owner in Nov 2026
  golden_set: research/m1 (frames rendered offline through the kit, M2)
```
