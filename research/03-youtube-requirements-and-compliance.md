# 03 - YouTube Requirements and Compliance

Status: research draft. Access date for every source: 2026-12-01 unless stated otherwise.
Scope: three English-language faceless animated channels run by one operator (horror/mystery, Christian/biblical cartoon storytelling, science/history/"what if" documentary), AI-assisted production through OpenMontage, Shorts and long-form.

Evidence labels:
- [VERIFIED] read on an official Google/YouTube or provider page on the access date. Number in brackets = entry in Sources.
- [REPORTED] stated by a secondary source (labelled) or by an official page only indirectly.
- [ASSUMPTION] our working assumption; needs confirmation.
- [HYPOTHESIS] an inference to test.
- [UNVERIFIED] could not be checked in this session (rate limit or page not reachable). Do not build on it until checked.

Most Google Help pages show no "last updated" date; only a "(c)2026 Google" footer. Where no date is shown, the source list says "no date shown".

---

## 0. What changed recently (read this first)

These changes landed in the last 12 months and overturn older guidance that is still common in blogs and in model training data.

| Date | Change | Effect on us | Label |
|---|---|---|---|
| 2025-07-15 | "Repetitious content" renamed "inauthentic content"; clarified to include "repetitive or mass-produced" content | AI templated series is the main demonetization risk | [VERIFIED] [3] |
| 2025-12-04 | `videos.insert` cost dropped from about 1,600 units to about 100 units | Quota is no longer the bottleneck for uploads | [VERIFIED] [13] |
| 2026-06-01 | Granular quota buckets: `videos.insert` and `search.list` each get their own bucket; other methods share the 10,000-unit bucket | Budget uploads and "other calls" separately | [VERIFIED] [11][13] |
| 2026-06-03 | New `videos.batchGetStats` method, 1 unit, own bucket (10,000 units/day default) | Cheap public stats polling | [VERIFIED] [13] |
| 2026-07-07 | `brandPartner` part on videos | Not needed now | [VERIFIED] [13] |
| 2026-08-27 | View counting aligned across formats; YPP terms now say "qualified Shorts views" and "qualified watch hours"; monetization stays on engaged views | Track `engagedViews`, not only `views` | [VERIFIED] [13] |
| 2026-09-14 | Max thumbnail size via API raised from 2 MB to 50 MB | Old 2 MB guidance is obsolete | [VERIFIED] [13][16] |
| 2026-10-15 | `selfDeclaredMadeForKids` / `madeForKids` only change when explicitly sent | Always send MFK explicitly anyway | [VERIFIED] [13] |
| 2026-11-02 | Uploads from unverified (unaudited) API projects are NO LONGER locked to private. Reverses the 2020-07-28 policy. If no privacy status is sent, the default is now **public** | The audit is no longer needed to publish publicly. The uploader must ALWAYS send `privacyStatus` explicitly or an AI-driven upload could go public by accident | [VERIFIED] [10][12][13] |
| 2026-11-03 | `thumbnails.set` supports custom thumbnails for Shorts after processing completes; `shortsAspectRatio` property added | Shorts thumbnails can be automated; must wait for `processingStatus = succeeded` | [VERIFIED] [13][16] |
| 2026-11-16 | `paidProductPlacementDetails.hasPaidProductPlacement` no longer defaults to false; must be set explicitly. Co-views counted in public view counts | Send it explicitly (false) on every insert | [VERIFIED] [13] |
| 2027-02-01 (upcoming) | YPP update: new-applicant thresholds double (1,000 subs + 8,000 watch hours/365 days or 20M Shorts views/90 days); Shorts Creator Pool earnings require 10M qualified Shorts views in last 90 days; new "active channel" rules; terms must be accepted by 2027-01-31 | New channels launched now will almost certainly be judged under the 2027 thresholds | [VERIFIED] [1][2] |

---

## 1. YouTube Partner Program (YPP) eligibility

### 1.1 Current (until 2027-01-31) [VERIFIED] [1]
Full YPP (ad revenue) - either path:
- 1,000 subscribers + 4,000 qualified public long-form watch hours in the last 12 months, or
- 1,000 subscribers + 10 million qualified public Shorts views in the last 90 days.
Watch hours from Shorts in the Shorts Feed do not count toward the 4,000 hours.

Other requirements [VERIFIED] [1]: follow channel monetization policies; live in a YPP country/region; no active Community Guidelines strikes; 2-Step Verification on the Google Account; access to advanced features; one active AdSense for YouTube account linked.

### 1.2 From 2027-02-01 [VERIFIED] [2]
- New applicants: 1,000 subscribers + 8,000 qualified watch hours in last 365 days, or 1,000 subscribers + 20M qualified Shorts views in last 90 days. Existing YPP members are not affected.
- Lower tier (fan funding, Creator Partnerships, Shopping) unchanged: 500 subscribers + 3,000 watch hours in last year, or 500 subscribers + 3M Shorts views in last 90 days. (The [1] page itself no longer lists the lower tier; [2] does.)
- Shorts Creator Pool: to earn in a month, a creator needs 10M qualified Shorts views over the last 90 days. Missing it does not remove the channel from YPP or affect long-form earnings.
- "Active channel": any one of 1,000 qualified watch hours in 365 days, 1M qualified Shorts views in 90 days, or 2 long-form videos or 5 Shorts uploaded every 90 days. 90-day window to restore.
- Accept updated terms in Studio by 2027-01-31 or stop earning from affected features on 2027-02-01.
- Premium Lite expands; Premium Lite revenue pool 60% of net subscription revenue, Premium views 30% pool (as stated in [2]).

Secondary sources disagree on some Shorts details (e.g. a "1 million" figure); the official page [2] is authoritative. [REPORTED, blog: searchenginejournal, vidiq - not used for decisions]

Architecture consequence [HYPOTHESIS]: for faceless Shorts, 10M qualified Shorts views per 90 days per channel is a high bar. Long-form watch hours (8,000) are the realistic monetization path for the documentary and horror channels; Shorts act mainly as discovery. The analytics loop must track qualified watch hours and qualified Shorts views per channel against these thresholds.

### 1.3 Revenue sharing
- Shorts: creators keep 45% of their allocated Creator Pool revenue regardless of music use; pool is split with music licensing by track count (no music = all to Creator Pool; one track = half; two = one third); creator allocation is by share of engaged views per country. Excluded: non-original Shorts (unedited clips, reuploads), artificial views, Shorts that violate advertiser-friendly guidelines. Premium: 45% of net Premium revenue allocated to Shorts views. Shorts over one minute with claimed content are blocked and cannot be monetized. [VERIFIED] [4]
- Shorts views count only from the date the Shorts Monetization Module is accepted. [VERIFIED] [4]
- Long-form: after accepting the Watch Page Monetization Module, YouTube pays 55% of net revenue from ads on public videos on the watch page. [VERIFIED via official-page excerpt returned by search; page itself not opened] [25]. Whether 55% changes on 2027-02-01: [2] does not say it changes.
- Mid-roll ads: available on monetized videos 8 minutes or longer; Studio upload default can enable them. [VERIFIED] [26] Design implication: documentary and horror long-form should target >= 8 min where the story supports it (not padded, because padding hurts retention and inauthentic-content risk).
- Design implication [HYPOTHESIS]: Shorts with zero licensed music do not dilute the pool; with our own AI music (not a YouTube-licensed track) the music split does not apply because it is only for music from YouTube's licensed catalog. Confirm: [ASSUMPTION].

---

## 2. Inauthentic content and reused content (the biggest risk for an AI studio)

### 2.1 Inauthentic content (renamed 2025-07-15) [VERIFIED] [3]
- The notice says the policy is renamed from "repetitious content" to "inauthentic content" and clarifies that it "includes content that is repetitive or mass-produced".
- Defined as content that "looks like it's made with a template, or that may feel repetitive to viewers after watching several videos in a row."
- Allowed: same intro and outro if the bulk differs; a series where each video has a distinct "storyline, focus, or concept".
- Not allowed (examples): "Image slideshows, templated storylines, or scrolling text with minimal or no narrative, commentary, or educational value"; "AI-generated content made with generic or unoriginal templates giving the impression of mass production"; "Videos where characters are put in the same situation over and over again with the same outcome".
- The policy is assessed at channel level: content should not be "mass-produced, generic, repetitive, or manipulative".
- The page does not mention text-to-speech. AI narration is therefore not itself prohibited; what matters is whether the video has narrative, commentary or educational value and is not templated. [VERIFIED absence] [3]

### 2.2 Reused content [VERIFIED] [3]
- Content repurposed from YouTube or elsewhere without "significant original commentary, substantive modifications, or educational or entertainment value".
- Not allowed includes "Content that exclusively features readings of other materials you did not originally create". This matters for:
  - Bible channel: a straight AI reading of scripture text (even public-domain KJV) over images is exposed. Retell, dramatize, add commentary, context and original structure.
  - Horror channel: narrating existing creepypastas/Reddit stories verbatim is exposed on both reused-content and copyright grounds. Use original stories or licensed ones with substantial adaptation.
  - Documentary channel: public-domain archival clips need original narration and analysis.
- "This policy applies even if you have permission from the original creator." Separate from copyright.

### 2.3 Architecture consequences [HYPOTHESIS]
- Applied per channel, so each channel's whole catalog is judged. Build variety into the pipeline: different structures, hooks, scene vocabularies and outcomes per episode; avoid a single fixed template per channel.
- Add a pre-publish "originality" review item in the human gate: distinct storyline, real narrative/educational value, not a reading of third-party text, not a near-duplicate of the last N uploads on that channel (compare titles, script embeddings, thumbnails).
- Keep provenance (scripts, prompts, edit decisions) per video; this is evidence if a reviewer questions originality on YPP appeal.

---

## 3. Altered or synthetic content disclosure [VERIFIED] [5]

Required when content "seems realistic". Must disclose GenAI content that:
- makes a real person appear to say or do something they did not;
- alters footage of a real event or place;
- generates a realistic scene that did not occur;
- creates music that is the main focus of the video.

Not required:
- clearly unrealistic content, e.g. "an AI-generated missile animation in a fully animated video", fantasy, a unicorn ride;
- minor aesthetic edits; caption creation; upscaling; cloning your own voice for voice-overs;
- production assistance: AI used for script, outline, thumbnail, title, infographic, ideas.

Where the label appears: video player for AI music or photorealistic content; expanded description for non-music AI audio or non-photorealistic/animated AI content. YouTube may auto-apply a label (its own GenAI tools, C2PA metadata, or detection); labels applied after manual review cannot be changed. Repeated non-disclosure can lead to a forced label, removal or YPP suspension. "Disclosing AI content alone won't limit a video's audience or impact its eligibility to earn money." [VERIFIED] [5]

API: `status.containsSyntheticMedia` (boolean, settable on insert/update) [VERIFIED] [10][12]; added 2024-10-30 [VERIFIED] [13].

Per channel decision rule [HYPOTHESIS based on [5]]:
- Christian cartoon channel: stylized cartoon, not realistic: disclosure generally not required. Required if a realistic AI scene depicting events as real is used (e.g. photoreal "archaeological footage").
- Horror channel: stylized animation: not required. Photorealistic AI "found footage", realistic fake news clips, or realistic depiction of a real place with invented events: REQUIRED. When in doubt, disclose (no monetization penalty).
- Documentary channel: highest exposure. Realistic AI reconstructions of historical events, real places or real people (e.g. a realistic AI scene of a historical figure speaking): REQUIRED. Diagrams, stylized 3D, Remotion graphics: not required.
- AI music that is the main focus of the video (e.g. a music-only Short): required. Background AI music under narration: not listed as requiring disclosure. [ASSUMPTION] - the page lists "AI-generated music" in examples; conservative option is to disclose whenever AI music is prominent.
- The ElevenLabs voice is not "your own voice cloned", but narration in a fictional/animated video is not a realistic depiction of a real person; no disclosure required unless the voice imitates a real person. [HYPOTHESIS]

The uploader must take `contains_synthetic_media` as a required field from the human-approved metadata (no default), and the publish-director must justify the value.

---

## 4. Made for Kids (MFK) / COPPA - critical for the Christian cartoon channel

### 4.1 What triggers MFK [VERIFIED] [6]
Content is child-directed if children (under 13 in the US) are the primary audience, or a "mixed audience" where children are one intended audience. Factors: subject matter (e.g. preschool education); intended or actual audience including metadata; child actors; "animated characters or cartoon figures" that appeal to children; language meant for children; play-acting, simple songs, games, early education; "Songs, stories, or poems for children"; advertising aimed at children. "Just because your content may include some of these factors does not automatically mean it's made for kids." "Animated content that appeals to everyone" is an example of general-audience content. Creators carry the legal responsibility ("it is your legal responsibility to comply with COPPA"); "Do not rely on our systems to set your audience for you." The page does not give FTC penalty figures. Consult legal counsel if unsure.

### 4.2 What MFK turns off [VERIFIED] [7]
On MFK watch pages: autoplay on home, cards and end screens, video watermarks, channel memberships, comments, donate button, live chat, merchandise and ticketing, notifications, personalized advertising, miniplayer, Super Chat/Stickers, saving to playlists or Watch Later. On MFK channels: memberships, notifications, posts, comments.
Monetization: "we don't serve personalized ads on kids content, as required by ... COPPA" and this "may result in a decrease in revenue for some creators" (no figure given) [VERIFIED] [27]. MFK content must be appropriate for a family audience to monetize [VERIFIED] [8].

Setting and enforcement [VERIFIED] [27]:
- Audience can be set at channel level (applies to all existing and future content) or per video.
- Setting audience is "required as part of a settlement with the US Federal Trade Commission (FTC) and NY Attorney General"; regardless of location, every creator must declare it. "If you fail to set your audience accurately, you may face compliance issues with the FTC or other authorities, and we may take action on your YouTube account."
- "we may override your audience setting choice in cases of error or abuse." YouTube uses machine learning to find content clearly directed at young audiences.
- The same page still says the audience tool will come to the API "in the near future" (stale text); the API already has `status.selfDeclaredMadeForKids` [VERIFIED] [10][12]. The page carries no FTC penalty figures; FTC civil penalty amounts were not checked in this session [UNVERIFIED].

### 4.3 Analysis for the Bible channel [HYPOTHESIS]
- Cartoon style + Bible stories + simple language + friendly characters scores on several factors (animated characters, stories for children, language). If the scripts, thumbnails, titles ("for kids", "kids Bible stories") or narration target children, it is MFK and must be marked so. This is a legal (COPPA) duty, not a choice to optimize revenue.
- To be legitimately general-audience: write for adults and teens (theological depth, historical context, mature tone, adult narrator voice, no "kids" framing in metadata, no nursery-style songs, character design that is stylized but not toddler-oriented), and keep it consistent across the catalog. Violent biblical episodes (flood, Goliath, crucifixion) must still meet advertiser-friendly limits.
- Decide this ONE time, before the first upload, and record it in the channel config as `audience_policy: general | mfk`. Recommended: pick a lane per channel and do not mix; if a kids line is wanted, make it a separate channel set to MFK at channel level.
- MFK videos lose comments, end screens, cards, notifications and playlist saving: the series/playlist funnel and the analytics feedback loop are much weaker for MFK content. Comment-based topic mining is impossible.
- The horror channel must never be MFK; the advertiser guidelines put "Characters aimed to scare kids ... or adult horror characters" in limited/no ads for kids-styled content [VERIFIED] [8]. Avoid cartoon styles that read as kids content for horror (risk of misclassification plus "frightening content aimed at kids").
- API: send `status.selfDeclaredMadeForKids` explicitly on every insert [VERIFIED] [10][12][13]; read back `status.madeForKids` after processing because YouTube may override it, and alert the human if it differs. [HYPOTHESIS that override can happen: supported by "madeForKids ... may be derived from selfDeclaredMadeForKids" [12] and [6] statement that YouTube's systems may also set it.]

---

## 5. Advertiser-friendly content guidelines [VERIFIED] [8]

No dedicated horror or religion section; judged under violence, shocking content, hateful content (religion is a protected group), controversial issues, profanity, and family content.

- Violence: full ads for fleeting scripted violence where injuries are mostly indiscernible; limited ads for "Dramatized violence that results in serious injury where the aftermath or impact is visible and present"; no ads for ultra-graphic violence.
- Shocking: full ads for light or moderately shocking content obscured or in documentary context; limited for unobscured or dramatized gore; no ads when "the whole purpose of the video is to shock" with little context.
- Religion: full ads for referencing protected groups or criticizing opinions in a non-hurtful manner; limited for potentially offensive content used for education/documentary; no ads for hate, disparagement or implying inferiority of a protected group.
- Controversial issues (suicide, self-harm, abuse, abortion): full ads for non-graphic dramatized content; limited for artistic/documentary representation; no ads for graphic depictions or child abuse as main topic. Graphic thumbnails push to limited.
- Profanity: moderate profanity in title/thumbnail = limited; extreme profanity/slurs = no ads.
- Kids-styled content: adult themes = limited; "Characters aimed to scare kids ... adult horror characters" and gore = limited/no ads.
- Thumbnails and titles are assessed too; graphic thumbnails demote otherwise fine videos.

Per channel:
- Horror: imply rather than show; keep gore off screen and off thumbnails; avoid self-harm/suicide as the focal theme or treat it non-graphically; avoid child victims as main topic.
- Christian: crucifixion, martyrdom, plagues, battles: stylized, no visible wounds; avoid disparaging other religions (hate policy); no political endorsement framing.
- Documentary: war/disaster topics allowed in educational context; avoid sensational graphic thumbnails; sensitive-events rule (currently the Ukraine war entry dated 2022-03-23 makes exploiting/condoning content ineligible).
- Self-certification rating in Studio: [UNVERIFIED in this session] - not available via API to our knowledge [ASSUMPTION].

---

## 6. Copyright, Content ID, music and SFX

- Reused content is separate from copyright enforcement [VERIFIED] [3]. Shorts over one minute with claimed content are blocked and cannot be monetized [VERIFIED] [4].
- Content ID is available only to copyright owners who "own exclusive rights to a substantial body of original material that is frequently uploaded to YouTube"; claimants who repeatedly make erroneous claims can lose access [VERIFIED] [28]. We will not qualify or apply; the risk is being claimed by others.
- Royalty-free music from the YouTube Audio Library "won't receive a Content ID claim"; Shorts may use most Shorts Audio Library songs for up to 90 seconds in a 3-minute Short; Shorts longer than one minute with an active Content ID claim are blocked [VERIFIED] [29].
- AI music and Content ID [HYPOTHESIS, not verified on an official page]: AI generators are non-exclusive ("Google may generate the same or similar content for others" [VERIFIED, Gemini API terms] [32]; OpenAI: "output may not be unique" [VERIFIED] [31]). If another user of the same service distributes a similar track through a distributor that registers it in Content ID, our video can be claimed. Mitigations: keep generation receipts (provider, model, prompt, timestamp, account, plan tier, file hash) per track in asset_manifest; never distribute our AI tracks to streaming services through aggregators that register Content ID; prefer YouTube Audio Library for Shorts; dispute claims with receipts.
- ElevenLabs Music (Music Terms, last updated 2026-10-09) [VERIFIED] [30]: Exhibit A "Music Commercial Rights Table" by plan. Media rights on every plan: "All online and offline commercial use permitted, except film, TV, radio, and Studio Games" (Enterprise: all). Free plan: downloads "Not permitted", attribution required ("denote Eleven Music when distributing"), streaming distribution prohibited. Starter: 30 min/month download, streaming distribution prohibited, no attribution. Creator and above: streaming distribution permitted. Free to Pro are "For Individual Use Only"; Scale under 10 employees; Business under 50. Music libraries and model resale prohibited. Users are "responsible for complying with that platform's policies on the disclosure of AI-generated content". Note the general ElevenLabs Terms (non-EEA, last updated 2026-10-09) say Free users "may only use the Services for non-commercial purposes"; Paid users may use them commercially [VERIFIED] [33]. Conclusion: use at least a paid plan for voice and SFX, and Starter or higher for music synced into YouTube videos (Creator+ only if music is also released to streaming platforms). An EEA/UK resident is governed by a different ElevenLabs ToS version [VERIFIED that it exists] [33]; the owner should read the version for their residence.
- Google Lyria (Gemini API): all generated audio carries an imperceptible SynthID audio watermark [VERIFIED] [34]. Relevance: YouTube says it may auto-label content its systems detect as AI-generated [VERIFIED] [5]; whether SynthID triggers YouTube labels is [UNVERIFIED]. Output ownership: "Google won't claim ownership over that content" [VERIFIED] [32]. Unpaid quota: Google uses submitted content and responses to improve products [VERIFIED] [32] - use paid tier for production.
- SFX: covered by the general ElevenLabs Terms (paid plan for commercial use) [VERIFIED] [33]; no separate SFX terms checked.

## 7. Commercial licensing of AI asset providers

Not legal advice; terms change often (several were updated in Sep-Oct 2026). Re-read before launch and record the version date per asset.

| Provider | Key terms found | Label |
|---|---|---|
| ElevenLabs (TTS, SFX, voice) | Terms (non-EEA) last updated 2026-10-09: Free users "may only use the Services for non-commercial purposes"; Paid users "may use the Services for commercial purposes"; both subject to the Prohibited Use Policy; "as between you and ElevenLabs, you retain all rights in and to your Output"; ElevenLabs gets a licence to use your Content to improve services | [VERIFIED] [33] |
| ElevenLabs Music | See section 6 (plan table; Starter+ to download; Free needs attribution and no download) | [VERIFIED] [30] |
| OpenAI (images, Sora, TTS) | Terms of Use effective 2026-01-01: you own Output; OpenAI assigns its rights in Output to you; output may not be unique | [VERIFIED] [31] (usage policies not re-read) |
| Google Gemini API (Imagen, Veo, Lyria, Gemini TTS) | Gemini API Additional Terms: "Google won't claim ownership over that content"; Google may generate similar content for others; unpaid services (AI Studio, free quota) content is used to improve Google products; Lyria audio carries SynthID | [VERIFIED] [32][34]; page shows no date. Generative AI Prohibited Use Policy not re-read [UNVERIFIED] |
| Runway | Terms of Use last updated 2026-10-23: "The Company does not claim ownership of any of your Inputs or Outputs"; "does not restrict your commercial use of your Outputs"; Inputs and Outputs may be used to train Runway models; apps built on the API must show "Powered by Runway" (applies to apps for end users, not to videos) | [VERIFIED] [35] |
| Kling | Official terms page did not render for scripted fetch (JS app) | [UNVERIFIED] - read in browser; check commercial use per plan and free-tier watermark |
| fal.ai | Terms last updated 2026-09-08: fal makes no claim that Output is original/non-infringing; underlying models are third-party. fal's FLUX.1 [dev] model page states "suitable for personal and commercial use" | [VERIFIED] [36][37] - see FLUX row: fal's marketing statement is not a licence grant; confirm in fal's model-specific terms whether fal holds a commercial licence covering its hosted [dev] endpoint [UNVERIFIED] |
| FLUX.1 [dev] weights (BFL) | Non-Commercial License v1.1.1. Weights usable only for "Non-Commercial Purposes"; "use (a) for revenue-generating activity ... is not a Non-Commercial Purpose". Outputs: "You may use Output for any purpose (including for commercial purposes)" except training competing models; requires content filtering or review of Output and AI disclosure where required by law; commercial licence via bfl.ai | [VERIFIED] [38] |

Interpretation [HYPOTHESIS]: running FLUX.1 [dev] locally (or via a host without a BFL commercial licence) to make assets for a monetized channel is a revenue-generating use of the model, even though the Output clause allows commercial use of outputs. Treat self-hosted [dev] (and Kontext [dev]) as NOT allowed for the monetized channels unless a BFL commercial licence is bought; use BFL API (FLUX Pro/FLUX.2 paid), a host that documents a commercial licence, or a permissively licensed model (FLUX.1 [schnell] is commonly reported as Apache-2.0 [REPORTED, not verified today]).

Architecture consequence: add `licence` fields to every generated asset in asset_manifest (provider, model, plan tier, terms URL, terms version/access date, commercial_ok). Block publish if any asset in a monetized channel has `commercial_ok != true`.

---

## 8. Upload, metadata, thumbnails, captions, scheduling

Uploads [VERIFIED] [9]: default max length 15 minutes; verified (phone) accounts can upload longer. Max file size 256 GB or 12 hours, whichever is less. Verification by SMS or automated voice call.
API: `videos.insert` max 256 GB; MIME `video/*`, `application/octet-stream` [VERIFIED] [10].

Metadata limits (videos resource) [VERIFIED] [12]:
- `snippet.title`: max 100 characters; no `<` or `>`.
- `snippet.description`: max 5,000 bytes (bytes, not characters: multi-byte characters count more); no `<` or `>`. Chapters via timestamps such as `00:00`.
- `snippet.tags`: max 500 characters total; commas count; tags with spaces count implied quotes.
- `snippet.categoryId` required on snippet updates; `defaultLanguage`, `defaultAudioLanguage`; `localizations` keyed by BCP-47.
- `status.privacyStatus`: private/public/unlisted; defaults to public if omitted [VERIFIED] [12][13].
- `status.publishAt`: only when the video is private and never published; on update `privacyStatus` must be sent as private; a past date publishes immediately; ISO 8601 [VERIFIED] [12]. Error `invalidPublishAt` [VERIFIED] [10].
- `notifySubscribers` parameter, default true [VERIFIED] [10].
- `paidProductPlacementDetails.hasPaidProductPlacement` must now be set explicitly [VERIFIED] [13].

Thumbnails [VERIFIED] [15][16]:
- Custom thumbnails require a verified account.
- Recommended 3840x2160 for videos, 2160x3840 for Shorts; min width 640 px (videos) / min height 640 px (Shorts); 16:9 / 9:16; JPG or PNG; max 50 MB on desktop and API (was 2 MB until 2026-09-14).
- API `thumbnails.set`: about 50 units; `image/jpeg`, `image/png`, `application/octet-stream`; for Shorts only after `processingDetails.processingStatus == succeeded`.
- Thumbnails must follow Community Guidelines; violations can cause a strike; repeated offences can remove thumbnail privileges for 30 days.

Captions [VERIFIED] [17][18]:
- Accepted formats include SRT, SBV/SUB, MPsub, LRC, CAP, SAMI, RealText, WebVTT, TTML, DFXP, and SCC for broadcast-style. SRT is the safe default (OpenMontage already produces SRT).
- `captions.insert`: 400 units; scopes `youtube.force-ssl` or `youtubepartner`; max 100 MB; `snippet.name` max 150 chars; `sync` parameter deprecated. Timing information required (2024-03-13 revision note [13]).

Shorts: as of the 2026-08-27 revision, Shorts view counting aligned with long-form [13]. Shorts can be up to 3 minutes (the Shorts music page refers to "a 3 minute Short") [VERIFIED indirectly] [29]. Since 2025-12-08, square-or-taller videos over one minute from Official Artist Channels are classified as Shorts [VERIFIED] [29] (not relevant to us, but shows the classification is by aspect ratio and length).

## 9. Channel permissions, Brand Accounts, security

[VERIFIED] [39]:
- Channel permissions grant access without sharing the Google Account. Roles include Owner (everything, incl. deleting the channel and managing permissions; cannot transfer ownership to other users) and Manager ("Can create, upload, publish, and delete content", manage permissions in Studio); further roles (Editor, Viewer, etc.) listed on the page.
- "If you have a Brand Account, switch to channel permissions"; a Brand Account channel must first migrate to channel permissions before granting access this way. Invitations expire after 30 days.
[VERIFIED] [40] (YouTube safety tips, "How to Prevent Hijacking"):
- Turn on 2-Step Verification "and choosing a passkey as the second verification method to get the strongest protection against phishing".
- Scan downloads for malware; turn on Enhanced Safe Browsing (encrypted files can bypass antivirus scans).
- Do not reply to offers of "Marketing assistance that requires channel access", "Passwords to open encrypted files", free crypto; Google/YouTube staff do not ask for passwords.
- Owner and Manager can upload and change content; grant carefully. Delete connected apps you do not need.
- 2-Step Verification is required for YPP [VERIFIED] [1].
- OAuth tokens grant upload/delete rights (`youtube.force-ssl` is described as "See, edit, and permanently delete your YouTube videos, ratings, comments and captions" [VERIFIED] [41]); store encrypted (see doc 10). The OpenMontage OAuth client appears under the account's connected apps; it must be the only third-party app with YouTube scopes.

## 10. YouTube Data API v3

Quota [VERIFIED] [11][14]:
- Default: 10,000 units/day shared by "all other endpoints", plus separate buckets of 100 `videos.insert` calls and 100 `search.list` calls per day. Reset at midnight Pacific Time.
- Costs: `videos.insert` 1 call in the upload bucket (revision note describes the upload as "approximately 100 units", 2025-12-04 [13]; the cost page now expresses it as calls in its own bucket); `videos.update` 50; `videos.list` 1; `videos.delete` 50; `thumbnails.set` 50; `captions.insert` 400; `captions.update` 450; `captions.list` 50; `playlistItems.insert` 50; `playlistItems.list` 1; `playlists.insert` 50; `playlists.list` 1; `channels.list` 1; `search.list` 1 call in its bucket; `videos.batchGetStats` 1 unit in own bucket.
- Quota extension: submit "YouTube API Services - Audit and Quota Extension Form"; an audit of compliance with Terms of Service and Developer Policies is required first; no timing stated; periodic audits may follow (Periodic Audit Form). [VERIFIED] [14]
- Unverified projects: no longer restricted to private (since 2026-11-02). No audit needed to publish public/unlisted within default quota. [VERIFIED] [10][13][14]

Developer Policies (apply to private single-operator tools too: "API Client" is any software you develop that uses YouTube API Services; no internal-use exemption stated) [VERIFIED] [19]:
- "you must create exactly one (1) API Project for that API Client" and must not use one project for multiple API clients (III.D.1.c). Consequence: ONE Google Cloud project for the OpenMontage publisher across all three channels. Splitting into three projects to triple quota is not allowed (masking access, III.D.2.b).
- "you must not automate or trigger views, uploads, comments, likes, dislikes, or other actions ... without the user's prior specific and express consent" (III.I.2). Insert/update/delete actions must be clearly identified and the user "must expressly consent to those actions prior to their actual execution" (III.E.3.d). Visibility changes must be clearly shown and must not change without express instruction (III.E.3.f). This makes the OpenMontage human approval gate a compliance requirement, not just a workflow preference.
- Data storage: non-authorized statistics max 30 days; other authorized data delete or refresh after 30 days; YouTube Analytics API data may be stored longer but authorization must be re-verified every 30 days; derived metrics are restricted (III.E.4.h, with allowances limited to audited developers, III.L effective 2026-06-01). Revocation: delete within 7 days. [VERIFIED] [19]
- Display a link to YouTube ToS and require agreement to a privacy policy (III.A.1-2). For a personal tool, include both in the tool's README/first-run screen. [VERIFIED requirement] [19]; how strictly this is enforced for unaudited personal projects [UNVERIFIED].

OAuth [VERIFIED] [20][21]:
- Desktop app client type; loopback IP redirect on a random port; OOB and custom URI schemes not supported; always PKCE S256; incremental authorization not supported for installed apps; users may grant only some scopes, so check granted scopes.
- Refresh tokens stop working if: revoked; unused for six months; account exceeds max live tokens; 100 refresh tokens per Google Account per OAuth client ID (older ones silently invalidated); time-based access expires; admin restriction; and a project with External user type in "Testing" publishing status gets refresh tokens that expire in 7 days (unless scopes are only name/email/profile).
- Scopes [VERIFIED] [41]: `auth/youtube` "Manage your YouTube account"; `auth/youtube.readonly` "View your YouTube account"; `auth/youtube.force-ssl` "See, edit, and permanently delete your YouTube videos, ratings, comments and captions"; `auth/youtubepartner` (assets, content owners); `auth/yt-analytics.readonly` "View YouTube Analytics reports for your YouTube content"; `auth/yt-analytics-monetary.readonly` "View monetary and non-monetary YouTube Analytics reports". `youtube.upload` is accepted by `videos.insert` and `thumbnails.set` [VERIFIED] [10][16]; `captions.insert` needs `youtube.force-ssl` or `youtubepartner` [VERIFIED] [18]; `playlistItems.insert` (50 units) needs `youtubepartner`, `youtube` or `youtube.force-ssl` [VERIFIED] [42]. Whether YouTube scopes are classed "sensitive" (requiring Google app verification to move to "In production") [UNVERIFIED].
- Data API v3 resumable upload [VERIFIED] [43]: status of an interrupted upload is queried with an empty PUT and `Content-Range: bytes */CONTENT_LENGTH`; 308 Resume Incomplete with a `Range` header gives bytes received; if the upload already completed, the API returns the same response as at completion; retry 500/502/503/504; "each resumable session URI has a finite lifetime and eventually expires"; an expired session returns 404 and the upload must restart from the beginning.

## 11. YouTube Analytics API and Reporting API

Analytics API metrics [VERIFIED] [22]: `views` (includes co-views), `engagedViews`, `redViews`, `estimatedMinutesWatched`, `averageViewDuration`, `averageViewPercentage`, likes/dislikes/comments/shares, `subscribersGained/Lost`, `videosAddedToPlaylists`, retention (`audienceWatchRatio`, `relativeRetentionPerformance`, `startedWatching`, `stoppedWatching`, `totalSegmentImpressions`, with dimension `elapsedVideoTimeRatio`), card metrics, playlist metrics, revenue (`estimatedRevenue`, `estimatedAdRevenue`, `estimatedRedPartnerRevenue`, `cpm`, `playbackBasedCpm`, `monetizedPlaybacks`, `adImpressions`, `grossRevenue`; subject to month-end adjustment). Thumbnail impressions/CTR do NOT appear on the Analytics API metrics page [VERIFIED absence].

Reporting API [VERIFIED] [23][24]: scheduled jobs produce daily bulk reports (each covering one 24-hour period), downloaded asynchronously. Reach reports `channel_reach_basic_a1` and `channel_reach_combined_a1` contain `video_thumbnail_impressions` and `video_thumbnail_impressions_ctr` - the only API source for impressions and CTR. Latest versions of basic/traffic/device/etc. reports add `engaged_views`. Reports are CSV, one per 24-hour period in Pacific time; available for 60 days after generation; historical data generated for a new job is available for 30 days; first reports can be retrieved within 48 hours of creating a job (the first report is for the day the job was scheduled); backfill reports replace earlier data; resource metadata must be refreshed or deleted after 30 days per Developer Policies [VERIFIED] [44].

Developer Policies derived-data clause [VERIFIED] [19]: "Your API Clients must not (i) replace API Data with similar, independently calculated data, or (ii) access or use API Data to create new or derived data or metrics." Since 2026-06-01, additional allowances for derived metrics and storing statistical data exist only for "audited developers with analytics use cases that have explicitly applied for permission ... through the standard quota extension request". This is in tension with an analytics feedback loop (doc 10, open question 2).

## 12. Compliance checklist

### Pre-launch (once per channel)
- [ ] Google Account per channel ownership decided (see doc 10); 2-Step Verification on, passkey or security key added, recovery phone/email set. [1]
- [ ] Channel phone-verified (unlocks >15 min uploads and custom thumbnails). [9][15]
- [ ] Audience setting decided and set at channel level. Christian channel: written decision `general` vs `mfk` with rationale against the factors in [6]; horror: not MFK; documentary: not MFK unless a kids line.
- [ ] Per-channel format diversity plan to avoid "inauthentic content" (different structures/outcomes, no fixed template). [3]
- [ ] Provider terms verified and recorded for every AI service and plan tier in use; FLUX dev weights not used for monetized output unless licensed. [section 7]
- [ ] ElevenLabs on a paid plan (Free = non-commercial; Music Free = no downloads, attribution); Gemini/Lyria/Veo on paid tier; Kling terms read in a browser. [30][32][33]
- [ ] Reporting API reach jobs created on day one per channel (new jobs get some historical data, but how far back is not stated, and those reports expire after 30 days). [44]
- [ ] One Google Cloud project for the publisher; OAuth consent screen set to "In production" (avoid 7-day refresh expiry) or accept re-auth every 7 days. [19][21]
- [ ] Privacy policy and YouTube ToS link in the tool's docs/first-run. [19]
- [ ] Planning assumes 2027 YPP thresholds and 2027-01-31 terms acceptance for any channel already in YPP. [2]

### Per upload
- [ ] Original storyline/value; not a reading of third-party text; not a near-duplicate of recent uploads. [3]
- [ ] Synthetic media decision recorded (`containsSyntheticMedia`), with rule from section 3. [5]
- [ ] `selfDeclaredMadeForKids` explicit; read back `madeForKids` after processing. [12][13]
- [ ] `privacyStatus` explicit (never rely on default public); `publishAt` only with private. [12][13]
- [ ] `hasPaidProductPlacement` explicit. [13]
- [ ] Title <= 100 chars, description <= 5,000 bytes, tags <= 500 chars, no `<`/`>`. [12]
- [ ] Thumbnail JPG/PNG, <= 50 MB, >= 640 px, no graphic gore/profanity (advertiser + Community Guidelines). [8][15][16]
- [ ] Captions SRT with timing. [17][18]
- [ ] Every asset has licence record with commercial_ok = true. [section 7]
- [ ] Horror: violence implied, not graphic in first seconds or thumbnail. Christian: no disparagement of other faiths; violence stylized. Documentary: realistic reconstructions disclosed. [5][8]
- [ ] Human approval recorded for the exact action (upload, visibility, schedule time). [19]

### Periodic
- [ ] After each release batch (owner-defined review cycle): check Studio for claims, AI labels applied by YouTube, MFK overrides, limited-ads icons; review analytics snapshots.
- [ ] Monthly: re-read this doc's "recently changed" sources (API revision history, YPP pages); re-verify token health; delete/refresh stored API data older than 30 days where required. [13][19]
- [ ] Every 90 days: activity rule (2 long-form or 5 Shorts per 90 days) and YPP progress per channel. [2]
- [ ] Yearly: re-check provider terms; security review of accounts and channel permissions.

---

## Sources

All accessed 2026-12-01. "No date shown" = page shows only a (c)2026 Google footer.

1. YouTube Partner Program overview & eligibility - YouTube Help, Google. https://support.google.com/youtube/answer/72851 - no date shown (mentions 2027-02-01 update).
2. Changes to the YouTube Partner Program - YouTube Help, Google. https://support.google.com/youtube/answer/12843009 - no date shown; describes changes effective 2027-02-01.
3. YouTube channel monetization policies - YouTube Help, Google. https://support.google.com/youtube/answer/1311392 - includes 2025-07-15 update notice.
4. YouTube Shorts monetization policies / revenue sharing - YouTube Help, Google. https://support.google.com/youtube/answer/12504220 - no date shown.
5. Disclosing use of altered or synthetic content - YouTube Help, Google. https://support.google.com/youtube/answer/14328491 - no date shown.
6. Determining if your content is made for kids - YouTube Help, Google. https://support.google.com/youtube/answer/9528076 - no date shown.
7. Watching "made for kids" content (features unavailable) - YouTube Help, Google. https://support.google.com/youtube/answer/9632097 - no date shown.
8. Advertiser-friendly content guidelines - YouTube Help, Google. https://support.google.com/youtube/answer/6162278 - no date shown (contains 2022-03-23 sensitive event note).
9. Upload videos longer than 15 minutes - YouTube Help, Google. https://support.google.com/youtube/answer/71673 - no date shown.
10. Videos: insert - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/videos/insert - no date shown.
11. Quota calculator / Determine quota cost - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/determine_quota_cost - no date shown.
12. Videos resource - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/videos - no date shown.
13. YouTube Data API revision history - Google for Developers. https://developers.google.com/youtube/v3/revision_history - entries dated 2024-03-12 through 2026-11-16.
14. Quota and compliance audits - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits - no date shown.
15. Add video thumbnails - YouTube Help, Google. https://support.google.com/youtube/answer/72431 - no date shown.
16. Thumbnails: set - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/thumbnails/set - no date shown.
17. Supported subtitle and closed caption files - YouTube Help, Google. https://support.google.com/youtube/answer/2734698 - no date shown.
18. Captions: insert - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/captions/insert - no date shown.
19. YouTube API Services - Developer Policies - Google for Developers. https://developers.google.com/youtube/terms/developer-policies - no date shown; section III.L effective 2026-06-01.
20. OAuth 2.0 for Mobile & Desktop Apps (YouTube Data API guide) - Google for Developers. https://developers.google.com/youtube/v3/guides/auth/installed-apps - no date shown.
21. Using OAuth 2.0 to Access Google APIs (refresh token expiration) - Google for Developers. https://developers.google.com/identity/protocols/oauth2 - no date shown.
22. YouTube Analytics API - Metrics - Google for Developers. https://developers.google.com/youtube/analytics/metrics - no date shown.
23. YouTube Reporting API - Channel reports - Google for Developers. https://developers.google.com/youtube/reporting/v1/reports/channel_reports - no date shown.
24. YouTube Reporting API overview - Google for Developers. https://developers.google.com/youtube/reporting - no date shown.

25. YouTube partner earnings overview - YouTube Help, Google. https://support.google.com/youtube/answer/72902 - no date seen; read via search-result excerpt only.
26. Manage mid-roll ad breaks in long videos - YouTube Help, Google. https://support.google.com/youtube/answer/6175006 - no date shown.
27. Set your channel or video's audience - YouTube Help, Google. https://support.google.com/youtube/answer/9527654 - no date shown.
28. How Content ID works - YouTube Help, Google. https://support.google.com/youtube/answer/2797370 - no date shown.
29. YouTube Shorts music / longer Shorts (blocked Shorts with Content ID claims) - YouTube Help, Google. https://support.google.com/youtube/answer/15424877 - no date shown; mentions 2025-12-08 change.
30. ElevenLabs Music Terms (Exhibit A, Music Commercial Rights Table) - ElevenLabs. https://elevenlabs.io/music-terms - last updated 2026-10-09.
31. OpenAI Terms of Use (Rest of World) - OpenAI. https://openai.com/policies/row-terms-of-use/ - published/effective 2026-01-01.
32. Gemini API Additional Terms of Service - Google AI for Developers. https://ai.google.dev/gemini-api/terms - no date shown.
33. ElevenLabs Terms of Service (non-EEA) - ElevenLabs. https://elevenlabs.io/terms-of-use - last updated 2026-10-09.
34. Music generation with Lyria (Gemini API docs) - Google AI for Developers. https://ai.google.dev/gemini-api/docs/music-generation - no date shown.
35. Runway Terms of Use Agreement - Runway AI, Inc. https://runwayml.com/terms-of-use - last updated 2026-10-23.
36. fal Terms of Service - Features & Labels, Inc. https://fal.ai/terms - last updated 2026-09-08.
37. fal-ai/flux/dev model page - fal. https://fal.ai/models/fal-ai/flux/dev - no date shown.
38. FLUX.1 [dev] Non-Commercial License v1.1.1 - Black Forest Labs (GitHub). https://raw.githubusercontent.com/black-forest-labs/flux/main/model_licenses/LICENSE-FLUX1-dev - no date shown.
39. Add or remove access to your YouTube channel with channel permissions - YouTube Help, Google. https://support.google.com/youtube/answer/9481328 - no date shown.
40. Safety tips and resources for YouTube creators (How to prevent hijacking) - YouTube Help, Google. https://support.google.com/youtube/answer/2802848 - no date shown.
41. OAuth 2.0 Scopes for Google APIs - Google for Developers. https://developers.google.com/identity/protocols/oauth2/scopes - no date shown.
42. PlaylistItems: insert - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/playlistItems/insert - no date shown.
43. Resumable Uploads - YouTube Data API guide, Google for Developers. https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol - no date shown.
44. YouTube Reporting API - Get Bulk Data Reports - Google for Developers. https://developers.google.com/youtube/reporting/v1/reports - no date shown.

Not verified this session (open): Kling terms (JS-only page), Google Generative AI Prohibited Use Policy, OpenAI usage policies, FTC COPPA penalty amounts, whether YouTube scopes are "sensitive" for OAuth verification, Analytics/Reporting API quotas, self-certification availability via API.

Secondary sources seen in search results but NOT used for decisions [REPORTED]: Search Engine Journal, vidIQ, Outlierkit articles on 2027 YPP changes (2026).
