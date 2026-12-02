# 10 - Publishing and Analytics Subsystem (design)

> **Superseded in part by doc 11 (agreed Claude/ChatGPT decisions D13, D14; see `_consult/agreement-ledger.md`).** This document remains the research record for the YouTube APIs, quotas, OAuth and recovery design. Where it differs from doc 11, doc 11 wins:
> - Phase 1 has NO publisher or analytics code: export bundle, owner uploads in YouTube Studio, video id recorded afterwards.
> - Any later publisher, auth helper, ledger or analytics collector lives OUTSIDE `tools/` (e.g. `studio/owner/`), is never registry-discoverable, and runs from an owner-controlled install with credentials unavailable to the agent. The `tools/publishers/youtube_*.py` and `tools/analytics/*.py` placements below are therefore rejected; their internal designs (state machine, reconciliation, quota accounting, Reporting API jobs) carry over.
> - The analytics review is owner-triggered per release cycle, not on a calendar schedule.


Status: design draft. Access date for all sources: 2026-12-01. Policy facts are taken from doc 03 (`research/03-youtube-requirements-and-compliance.md`); source numbers in brackets refer to the Sources list at the end of this document.
Labels: [VERIFIED] official source read today; [REPORTED] secondary; [ASSUMPTION]; [HYPOTHESIS]; [UNVERIFIED] not checked this session; [DESIGN] our proposal.

---

## 1. Starting point in the repo [VERIFIED by reading the code]

- `tools/publishers/export_bundle.py` (`ExportBundle`, tier PUBLISH, capability `publish`, provider `local`) packages a render plus metadata into `projects/<id>/exports/` and returns a `publish_log` with `status: "exported"`. Its docstring already plans "A networked publisher (e.g. a YouTube uploader) ... as a separate `provider` under the same `publish` capability."
- `schemas/artifacts/publish_log.schema.json`: `version` const `"1.0"`, `entries[]` with `platform`, `status` (`published|exported|failed|draft|pending_review`), `url`, `video_id`, `visibility` (`public|private|unlisted`), `export_path`, `timestamp`, `metadata_used` (title, description, hashtags, chapters), `error`; `additionalProperties: false`. No channel, schedule, MFK, synthetic-media or idempotency fields.
- Pipelines end in a `publish` stage with `checkpoint_required: true` and `human_approval_default: true`; `lib/checkpoint.py` refuses `completed` on a gated stage without `human_approved=True`.
- Secrets load from `.env` via `lib/env_loader.py` (does not override variables already set). No per-channel credential mechanism. `.gitignore` already ignores `.youtube-token.json`, `gcp-*.json`, service-account files.
- `decision_log.json` and `cost_log.json` are written without locks or atomic writes; checkpoints are atomic. The publisher must not copy that pattern.
- `requirements.txt` already has `google-auth`; it does not have `google-api-python-client` or `google-auth-oauthlib`.
- `AGENT_GUIDE.md`: "Python = tools + persistence. No orchestration logic, creative decisions, review logic, or checkpoint policy in Python code." So the tools are mechanical; the publish-director skill decides; the human approves.

---

## 2. Key policy constraints that shape the design

| Constraint | Source | Design consequence |
|---|---|---|
| Exactly one API project per API client; must not mask access | Developer Policies III.D.1.c, III.D.2.b [VERIFIED] [5] | ONE Google Cloud project, ONE OAuth client for the OpenMontage publisher, serving all three channels. No per-channel projects to multiply quota. |
| No automated uploads or other actions without the user's "prior specific and express consent"; insert/update/delete actions must be identified and consented to before execution; visibility changes must be shown and expressly instructed | III.I.2, III.E.3.d, III.E.3.f [VERIFIED] [5] | Every write call is tied to a human approval of an exact payload (section 9). Agent cannot change visibility on its own. |
| Default quota 10,000 units/day for general methods + separate buckets of 100 `videos.insert` and 100 `search.list` calls/day; reset midnight PT | [VERIFIED] [1][2] | Budget in section 6. Never use `search.list` for idempotency. |
| Uploads from unaudited projects are no longer private-locked (2026-11-02); omitted `privacyStatus` now defaults to public | [VERIFIED] [3][4] | No audit needed for normal volume. Uploader always sends `privacyStatus` explicitly; refuses to run without it. |
| `publishAt` only with `private` and never-published videos; past date publishes immediately | [VERIFIED] [4] | Validate `publishAt` > now + safety margin (e.g. 30 min) before upload. |
| `hasPaidProductPlacement` no longer defaults to false (2026-11-16); MFK fields only change when sent (2026-10-15) | [VERIFIED] [3] | Send `selfDeclaredMadeForKids`, `containsSyntheticMedia`, `hasPaidProductPlacement` explicitly every time. |
| Shorts custom thumbnail only after `processingStatus == succeeded` | [VERIFIED] [6] | Thumbnail step polls processing first. |
| "Testing" OAuth apps with External user type get refresh tokens that expire in 7 days; 100 refresh tokens per account per client; unused 6 months expires | [VERIFIED] [7] | Set consent screen to "In production" or expect re-auth every 7 days; handle `invalid_grant` as a first-class state. |
| Desktop app client; loopback redirect; PKCE; OOB and custom schemes unsupported; no incremental auth for installed apps; user may grant a subset of scopes | [VERIFIED] [8] | Use `InstalledAppFlow.run_local_server()`; verify granted scopes after consent. |
| API data storage: refresh or delete after 30 days; Analytics API data may be kept longer but authorization re-verified every 30 days; delete within 7 days of revocation; restrictions on "derived data or metrics" | III.E.4, III.D.2.c [VERIFIED] [5] | Metrics store records `auth_verified_at`; a monthly job re-verifies tokens; purge procedure on revocation. Derived-metrics clause is an open question (section 13). |

---

## 3. Accounts, channels, project, credentials

### 3.1 Google account ownership [DESIGN, ASSUMPTION-based]
Options:
- A. One dedicated studio Google Account (not the owner's personal Gmail) owning three channels (Brand Account channels). One login, one 2SV setup. Risk: one compromise exposes all three channels.
- B. Three separate Google Accounts, one per channel. Better blast-radius isolation; more 2SV/passkey admin; three AdSense links still go to one AdSense account per payee [UNVERIFIED].
- Recommended: A for owners plus channel permissions, with strong security (passkey + hardware security key, no SMS-only 2SV), and the owner's personal account added as a secondary Owner/Manager via channel permissions for recovery. Revisit B if a channel's content risk (e.g. horror) is judged likely to attract strikes. Channel permissions are the current mechanism; Brand Account channels must migrate to channel permissions before granting access; Manager role "Can create, upload, publish, and delete content"; invitations expire after 30 days [VERIFIED, doc 03 source 39]. YouTube recommends 2-Step Verification with a passkey as the second step against phishing [VERIFIED, doc 03 source 40]. Whether OAuth by a Manager (not Owner) account can upload via the API to that channel: [UNVERIFIED] - test; authorizing as the Owner is the safe default.
- Whichever account authorizes OAuth, the token is bound to the channel picked on the consent/account chooser. The tool must verify `channels.list(mine=true)` returns the expected `channel_id` after every auth and before every upload, and refuse on mismatch. [DESIGN]

### 3.2 Google Cloud project [DESIGN]
- One project, e.g. `openmontage-publisher`, with YouTube Data API v3, YouTube Analytics API and YouTube Reporting API enabled. Required by III.D.1.c. [VERIFIED rule] [5]
- One OAuth client of type "Desktop app" [VERIFIED] [8].
- Consent screen: External user type, publishing status "In production" to avoid 7-day refresh expiry [VERIFIED behaviour] [7]. Whether YouTube scopes are "sensitive" and trigger Google app verification for production apps, and what the unverified-app user cap is: [UNVERIFIED]. For a single operator authorizing their own accounts, the expected path is to click through the "unverified app" warning [ASSUMPTION]. Alternative if verification is enforced: stay in Testing and re-auth every 7 days (the tool must then surface expiry clearly).

### 3.3 Scopes and two-token model [DESIGN]
Per channel, two separate grants under the same client:
- `publish` token: `youtube.upload` (videos.insert, thumbnails.set [VERIFIED] [6][9]) + `youtube.force-ssl` (captions.insert [VERIFIED] [10]; playlistItems.insert accepts `youtubepartner`, `youtube` or `youtube.force-ssl` [VERIFIED] [15]). Note: `youtube.force-ssl` is described as "See, edit, and permanently delete your YouTube videos, ratings, comments and captions" [VERIFIED] [16]. The scope cannot prevent deletes, so the tool code must (section 9).
- `analytics` token: `youtube.readonly`, `yt-analytics.readonly`, and later `yt-analytics-monetary.readonly` once monetized [VERIFIED scope names] [16]. Used by unattended collectors. A leaked analytics token cannot upload or delete.
After consent, compare granted scopes to requested scopes (granular consent [VERIFIED] [8]); refuse if missing.

### 3.4 Token storage on Windows 11 + WSL2 [DESIGN]
- Location: WSL ext4 filesystem, outside the repo: `~/.config/openmontage/youtube/<channel_key>/{publish,analytics}.token.enc`, directory mode 0700, files 0600. Never under `/mnt/c` (Windows drvfs does not enforce POSIX modes by default) and never under the repo.
- Client secret JSON (`client_secret_desktop.json`): same directory. For installed apps Google treats the client secret as non-confidential [VERIFIED: "cannot keep secrets confidential"] [8], but keep it out of git anyway.
- Encryption: tokens are bearer credentials that allow uploads. Encrypt at rest with a symmetric key (e.g. `cryptography` Fernet / AES-GCM). Key source, in order:
  1. Windows DPAPI via Windows Credential Manager, retrieved from WSL by calling `powershell.exe` (ties the key to the Windows user login), or
  2. Linux keyring if a Secret Service is running (often absent in WSL), or
  3. a passphrase prompt at session start held only in memory.
  [HYPOTHESIS: DPAPI from WSL via powershell.exe is practical; prototype before committing.]
- Env: `.env` holds only non-secret pointers: `OPENMONTAGE_YT_CONFIG_DIR`, and per channel the expected `channel_id`. `lib/env_loader.py` not-overriding behaviour is fine.
- Add to `.gitignore`: `*.token.enc`, `client_secret*.json`, `studio/**/secrets/`.

### 3.5 Channel config [DESIGN]
`studio/channels/<channel_key>/publish.yaml` (non-secret, committed or local per owner preference):

```yaml
channel_key: horror            # internal key, not the public channel name
youtube_channel_id: UCxxxxxxxx  # verified against channels.list(mine=true)
token_dir: ~/.config/openmontage/youtube/horror
audience_policy: not_made_for_kids    # or made_for_kids; Bible channel decided once (doc 03 s4)
synthetic_media_rule: per_video_required   # no default: human decides each upload
default_privacy: private
default_category_id: "24"       # placeholder; check videoCategories.list
default_language: en
default_playlists: {shorts: PLxxx, longform: PLyyy}
notify_subscribers: true
publish_windows_local: ["Tue 17:00", "Thu 17:00", "Sat 15:00"]   # seeded, then tuned by analytics
timezone: Europe/Warsaw         # owner's tz for UI; API uses UTC ISO 8601
max_uploads_per_day: 3
```

---

## 4. Components (OpenMontage conventions) [DESIGN]

| Path | Class / kind | capability / provider | Purpose |
|---|---|---|---|
| `tools/publishers/youtube_auth.py` | CLI + helper (not agent-callable for consent) | - | `python -m tools.publishers.youtube_auth login --channel horror --grant publish` runs loopback OAuth with PKCE, verifies channel id and scopes, writes encrypted token. `status` shows expiry/health. |
| `tools/publishers/youtube_publisher.py` | `YouTubePublisher(BaseTool)` | `publish` / `youtube` | Executes an approved `publish_plan`: resumable upload, thumbnail, captions, playlist, verification. Writes ledger + publish_log. `idempotency_key_fields = ["channel_key","video_sha256","plan_id"]`, `resume_support` set, `side_effects` declares network upload. |
| `tools/publishers/youtube_ledger.py` | library | - | SQLite ledger (WAL) per channel: state machine, locks, quota accounting. |
| `tools/analytics/youtube_analytics.py` | `YouTubeAnalyticsCollector(BaseTool)` | `analytics` / `youtube` | Pulls Analytics API per-video metrics and retention curves on a schedule; writes `metrics_snapshot` rows. Read-only token. |
| `tools/analytics/youtube_reporting.py` | `YouTubeReachReports(BaseTool)` | `analytics` / `youtube_reporting` | Creates Reporting API jobs once; downloads daily `channel_reach_basic_a1` (impressions, CTR) and `channel_basic_a3`; loads into snapshots. |
| `tools/analytics/channel_insights.py` | `ChannelInsights(BaseTool)` | `analytics` / `local` | Aggregates snapshots into a `channel_insights` artifact for the research/proposal stages. |
| `schemas/artifacts/publish_plan.schema.json` | new | - | The exact payload the human approves. |
| `schemas/artifacts/publish_log.schema.json` | extend to v1.1 | - | Add optional fields (section 8). |
| `schemas/artifacts/metrics_snapshot.schema.json`, `channel_insights.schema.json` | new | - | Analytics data model. |
| `skills/pipelines/*/publish-director.md` | update | - | Produce `publish_plan`, run compliance checklist (doc 03 s12), present for approval, then call `youtube_publisher` only after approval. |
| `skills/meta/analytics-review.md` | new | - | Owner-triggered loop per release cycle: read insights, propose topic/script/thumbnail/time adjustments for human review. |

Dependencies: `google-api-python-client`, `google-auth-oauthlib`, `google-auth-httplib2` (or requests transport), `cryptography`. (Not installed; proposal only.)

---

## 5. Upload flow

### 5.1 States (ledger) [DESIGN]
`planned -> approved -> upload_started(session_uri, bytes_sent) -> uploaded(video_id) -> processing -> processed -> thumbnail_set -> captions_set -> playlisted -> verified(scheduled|private|unlisted|public) ; any -> failed(retryable|fatal) ; any -> deferred_quota ; any -> auth_required`

Each transition is written to SQLite in a transaction BEFORE the next network call (write-ahead intent) and after the response (result). `publish_log.json` is regenerated from the ledger with atomic write (temp file + `os.replace`) and validated against the schema.

### 5.2 Sequence diagram

```mermaid
sequenceDiagram
    autonumber
    actor Human
    participant PD as publish-director (agent skill)
    participant CP as lib/checkpoint
    participant PUB as youtube_publisher (BaseTool)
    participant LED as ledger (SQLite, per channel)
    participant OA as Google OAuth
    participant YT as YouTube Data API v3

    PD->>PD: build publish_plan (metadata, privacy, publishAt, MFK, synthetic, files, sha256)
    PD->>CP: checkpoint awaiting_human (publish_plan)
    Human->>CP: approve exact plan (plan_hash recorded)
    PD->>PUB: execute(plan_id)
    PUB->>LED: acquire channel lock; check plan_hash == approved hash
    PUB->>LED: lookup idempotency_key
    alt already uploaded (video_id in ledger)
        PUB->>YT: videos.list(id) verify exists
        PUB-->>PD: resume at next incomplete step
    else upload_started with session_uri
        PUB->>YT: PUT session_uri, Content-Range bytes */size (status query)
        YT-->>PUB: 308 Range (resume) or 200/201 (done, video resource)
    else no record
        PUB->>YT: reconcile: uploads playlist + videos.list tags for om-key marker
        PUB->>LED: write upload_started (intent)
    end
    PUB->>OA: refresh access token (publish grant)
    OA-->>PUB: access token or invalid_grant
    PUB->>YT: channels.list(mine=true) == expected channel_id
    PUB->>YT: videos.insert resumable (privacyStatus explicit, publishAt, selfDeclaredMadeForKids, containsSyntheticMedia, hasPaidProductPlacement, tags incl. om-key)
    PUB->>LED: save session_uri, then chunks + bytes_sent
    YT-->>PUB: 200/201 video resource (video_id)
    PUB->>LED: uploaded(video_id)  [first write after success]
    loop until processingStatus succeeded/failed (backoff)
        PUB->>YT: videos.list(part=status,processingDetails)
    end
    PUB->>YT: thumbnails.set(video_id)
    PUB->>YT: captions.insert(SRT)
    PUB->>YT: playlistItems.insert(series playlist)
    PUB->>YT: videos.list(status) read back privacy, publishAt, madeForKids
    PUB->>LED: verified; quota units recorded
    PUB-->>PD: publish_log v1.1 entry (status published/scheduled)
    PD->>Human: report URL, schedule, any MFK/label mismatch
```

### 5.3 Resumable upload and recovery
- Use the resumable protocol (`MediaFileUpload(resumable=True, chunksize=8-32 MiB)` in google-api-python-client) [ASSUMPTION about library behaviour; `videos.insert` sample uses `uploadType=resumable` [VERIFIED indirectly] [9]].
- Persist the session URI immediately after the initiation request. On crash, query status by sending an empty PUT with `Content-Range: bytes */<total>`; 308 Resume Incomplete with `Range` tells how many bytes were received; if the upload had already completed, the API returns the same response as at completion (i.e. the video resource with its id) [VERIFIED] [14]. This status query is the primary crash-recovery path and closes most of the double-upload window as long as the session URI was persisted before the first byte was sent.
- "each resumable session URI has a finite lifetime and eventually expires"; an expired session returns 404 and the upload must start again from the beginning [VERIFIED] [14]. Exact lifetime not stated [UNVERIFIED]. On 404 the tool must run reconciliation (5.4) before any new upload, because the earlier session may have completed.
- Retry: 500/502/503/504 and connection errors with exponential backoff and jitter (e.g. 1s, 2s, 4s ... cap 64s, max 8 attempts) resuming from the server-reported offset. 4xx other than 408/429 are fatal for that step. [DESIGN]

### 5.4 Idempotency (never double-upload) [DESIGN + HYPOTHESIS]
The dangerous window: the upload completed on YouTube, but the process died before writing `video_id` to the ledger.
1. Idempotency key = `sha256(channel_key + video_sha256 + plan_id)`; short form `om-<12 hex>`.
2. Marker: include the short key as a tag on insert (tags are returned to the owner by `videos.list part=snippet`; tags count against the 500-char limit [VERIFIED] [4]). Tags are not displayed on the watch page [ASSUMPTION]. Do not put it in the description (visible).
3. Reconciliation before any new upload for a key that has no `video_id`: read the channel uploads playlist (`channels.list part=contentDetails` -> `relatedPlaylists.uploads`, then `playlistItems.list` for the most recent 50 items, 1 unit per page [VERIFIED costs] [1]) and `videos.list part=snippet,status` for those ids (1 unit per call, up to 50 ids [ASSUMPTION on batch size]) and match the marker tag. If found, adopt that `video_id` and continue at the next step. [HYPOTHESIS: private and scheduled videos appear in the owner's uploads playlist when queried with the owner's token - must be tested on a sandbox channel.]
4. Secondary match: `fileDetails.fileName` (owner-only [VERIFIED] [4]) if the API preserves our filename `om-<key>.mp4` [UNVERIFIED].
5. Never use `search.list` (own 100/day bucket, and search index lag). [VERIFIED bucket] [1]
6. If reconciliation is inconclusive (e.g. processing not yet indexed), stop with `needs_human_reconcile` rather than upload again. Duplicate risk beats nothing: a human checks Studio.
7. Post-upload steps are individually idempotent: thumbnails.set and playlist membership are checked (`playlistItems.list` by playlist and videoId) before insert; captions via `captions.list` (50 units) only if the ledger lacks a caption id.

### 5.5 Per-channel serialization [DESIGN]
- One lock per channel: `fcntl.flock` on `~/.config/openmontage/youtube/<channel>/publish.lock` (WSL ext4 supports it) plus SQLite `BEGIN IMMEDIATE` for state changes. Two agents cannot upload to the same channel simultaneously; different channels can run in parallel, but quota is project-wide so a global quota table is shared (section 6).
- Lock records pid, host, start time; stale lock (pid dead) is broken only by a human command.

### 5.6 Quota exhaustion mid-batch [DESIGN]
- Pre-flight: compute planned units for the batch (section 6) against today's local counter (reset at midnight PT [VERIFIED] [2]); refuse to start a video whose full step set does not fit, or schedule its expensive tail (captions 400) for the next day.
- On `403 quotaExceeded` (or `uploadLimitExceeded`/rate-limit reasons [UNVERIFIED exact reasons]): mark current step `deferred_quota` with `resume_after = next midnight PT`, stop all calls in that bucket, keep the rest of the batch planned. Upload bucket and general bucket are tracked separately.
- Important ordering: if a video is uploaded but captions/thumbnail are deferred, and `publishAt` would pass before they run, the tool must warn the human (a scheduled video would go live without its thumbnail). Option: upload private without `publishAt`, then set `publishAt` (videos.update, 50 units) only after all steps succeed. Recommended default for long-form. [DESIGN]

### 5.7 Token refresh failure and revoked consent [DESIGN]
- `invalid_grant` on refresh (revoked, 7-day Testing expiry, 6-month inactivity, token limit) [VERIFIED causes] [7]: set channel state `auth_required`, stop, never fall back to another channel's token, print `youtube_auth login --channel X`. Analytics collector does the same for its own grant.
- If consent was revoked by the user from the Google security page: Developer Policies require deleting stored API data within the stated windows (7 days via our own revoke command, 30 days via security page) [VERIFIED] [5]. Provide `youtube_auth revoke --channel X --purge` that revokes the token and deletes that channel's stored analytics snapshots (keep our own production records: scripts, renders, publish plans, which are not API data). [DESIGN; the boundary of "API data" is an ASSUMPTION]
- Health check at session start: refresh each token, `channels.list(mine=true)`, compare channel id, report days until expected expiry if Testing mode.

---

## 6. Quota budget

Planned volume: 3 channels x about 5 uploads/week = about 15 uploads/week (about 2-3/day, peaks maybe 6/day).

Per-video units (general bucket) [costs VERIFIED] [1]:

| Call | Units | Count | Subtotal |
|---|---|---|---|
| videos.insert | upload bucket, 1 call | 1 | (upload bucket) |
| channels.list (identity check) | 1 | 1 | 1 |
| playlistItems.list + videos.list (reconcile) | 1 + 1 | 1 each | 2 |
| videos.list (processing polls) | 1 | ~20 | 20 |
| thumbnails.set | 50 | 1 | 50 |
| captions.insert | 400 | 1 | 400 |
| playlistItems.list (membership check) | 1 | 1 | 1 |
| playlistItems.insert | 50 | 1-2 (series + "all Shorts") | 50-100 |
| videos.update (set publishAt after steps) | 50 | 0-1 | 0-50 |
| videos.list (final read-back) | 1 | 1 | 1 |
| Total | | | about 525-625 |

- Typical day (3 videos): about 1,900 units of 10,000; 3 of 100 upload calls.
- Peak day (6 videos): about 3,750 units.
- Theoretical max at default quota: about 16 full videos/day (captions dominate; without captions about 45/day). The upload bucket (100/day) is not the constraint.
- Analytics collection: Analytics API and Reporting API are separate APIs with their own quotas [ASSUMPTION; quotas not checked this session]; public stats via `videos.batchGetStats` cost 1 unit in their own bucket [VERIFIED] [3].
- Conclusion: default quota is enough; no audit/extension needed. Keep a 30% safety margin; hard cap 7,000 units/day in the tool. [DESIGN]

---

## 7. Analytics: API choice [DESIGN based on VERIFIED capabilities]

| Need | API | Why |
|---|---|---|
| Per-video views, engagedViews, watch time, avg view duration/percentage, likes, comments, shares, subs gained/lost, playlist adds | YouTube Analytics API (`reports.query`) | Targeted queries per video and date range [VERIFIED] [11] |
| Retention curve | Analytics API, `audienceWatchRatio`, `relativeRetentionPerformance` by `elapsedVideoTimeRatio` | [VERIFIED] [11] |
| Thumbnail impressions and CTR | Reporting API `channel_reach_basic_a1` (`video_thumbnail_impressions`, `video_thumbnail_impressions_ctr`) | Not on the Analytics API metrics page; only in reach reports [VERIFIED] [12] |
| Traffic sources, devices at bulk | Reporting API `channel_traffic_source_a3`, `channel_device_os_a3` or Analytics API dimensions | [VERIFIED report ids] [12] |
| Revenue, CPM | Analytics API `estimatedRevenue`, `cpm`, etc. (monetary scope), month-end adjusted | [VERIFIED] [11] |
| Public counters for all videos cheaply | Data API `videos.batchGetStats` | [VERIFIED] [3] |

Use both: Reporting API jobs created once per channel at launch (reports are retrievable within 48 hours of job creation; first report is for the job's start day; reports stay available 60 days, historical-data reports 30 days; backfill reports replace earlier data and must be re-ingested; track processed report ids and use `createdAfter`) [VERIFIED] [17]. Create the jobs on day one even before there is traffic, because new jobs receive only some historical data (depth not stated in the docs [UNVERIFIED]) and those historical reports expire after 30 days. Analytics API for per-video snapshots at fixed ages. Download daily and keep raw CSVs locally.

### 7.1 Data model [DESIGN]
Store: `studio/analytics/analytics.db` (SQLite, WAL) + JSON artifacts for agent consumption.

```
video            (video_id PK, channel_key, project_id, plan_id, format[short|long],
                  published_at, duration_s, topic, series, hook_type, thumbnail_variant,
                  title, title_pattern, script_id, music_provider, made_for_kids,
                  contains_synthetic_media)
metrics_snapshot (video_id, captured_at, age_hours, source[analytics_api|reporting_api|batch_stats],
                  window_start, window_end,
                  views, engaged_views, watch_minutes, avg_view_duration_s, avg_view_pct,
                  likes, comments, shares, subs_gained, subs_lost, playlist_adds,
                  impressions, impressions_ctr, est_revenue, cpm,
                  auth_verified_at, PRIMARY KEY(video_id, captured_at, source))
retention_point  (video_id, captured_at, elapsed_ratio, audience_watch_ratio, relative_retention)
traffic_source   (video_id, date, source_type, views, watch_minutes)
channel_daily    (channel_key, date, views, engaged_views, watch_minutes, subs_net,
                  qualified_watch_hours_365d, qualified_shorts_views_90d)   -- YPP progress
reach_daily      (video_id, date, impressions, ctr)                         -- from reach reports
raw_report_file  (job_id, report_type, date, path, sha256, downloaded_at)
```
Snapshot schedule per video: T+24h, T+72h, T+7d, T+28d, then monthly; retention at T+7d and T+28d.
`metrics_snapshot.schema.json` mirrors the row; `channel_insights.schema.json` holds the derived findings with evidence counts.
Compliance: `auth_verified_at` updated monthly (30-day re-verification) [VERIFIED rule] [5]; purge on revoke.

---

## 8. publish_plan and publish_log changes [DESIGN]

`publish_plan` (new artifact, the thing the human approves): `plan_id`, `channel_key`, `youtube_channel_id`, `video_path`, `video_sha256`, `thumbnail_path`, `captions_path`, `title`, `description`, `tags`, `category_id`, `default_language`, `privacy_status` (required, no default), `publish_at` (nullable, UTC ISO 8601), `notify_subscribers`, `self_declared_made_for_kids` (required), `contains_synthetic_media` (required, with `synthetic_media_reason`), `has_paid_product_placement` (required), `playlist_ids`, `compliance_checklist` (doc 03 s12 items with pass/fail and notes), `asset_licences_ok` (bool, from asset_manifest), `plan_hash` (sha256 of canonical JSON).

`publish_log` v1.1: keep v1.0 fields; allow `version` in `["1.0","1.1"]`; add optional entry fields `channel_key`, `channel_id`, `plan_id`, `plan_hash`, `idempotency_key`, `scheduled_publish_at`, `made_for_kids` (as read back), `contains_synthetic_media`, `steps` (array of `{name, status, at, quota_units, error}`), `quota_units_total`, `approval_ref` (checkpoint id), and status values `scheduled`, `uploading`, `deferred_quota`, `auth_required`, `needs_human_reconcile`. Update `export_bundle` and skills only where they hand-build entries.

---

## 9. Human gate: what the agent may never do alone [DESIGN, required by Developer Policies III.E.3.d/f and III.I.2 [5]]

Hard rules enforced in tool code (not only in skills):
1. No write call without an approved `publish_plan` whose `plan_hash` matches the checkpoint approval (`human_approved=True` on the publish stage). Any change to the plan (title, time, privacy, MFK, synthetic flag, files) invalidates approval.
2. Never set `public` or `unlisted` immediately unless the approved plan says so; default action is private upload + approved `publishAt`.
3. Never change visibility, `publishAt`, MFK or synthetic-media flags of an EXISTING video. Separate `youtube_admin` command, run by the human only.
4. No delete methods in the agent-callable tool at all (videos.delete, captions.delete, playlistItems.delete, playlists.delete).
5. Never post or delete comments, likes, or community posts.
6. Never set `selfDeclaredMadeForKids` to a value that differs from the channel's `audience_policy` without explicit human override field.
7. Never perform OAuth consent, token revoke, or switch a channel's token; `youtube_auth` is interactive and human-run.
8. Never request a quota extension or change Cloud project settings.
9. Never upload if any asset licence is not commercial_ok for a monetized channel, or if the compliance checklist has an unresolved fail.

Allowed autonomously: read-only analytics collection; dry-run validation of a plan (lengths, bytes, file checks, quota estimate); resuming an already-approved plan after a crash (same `plan_hash`).

---

## 10. Feedback loop

```mermaid
flowchart TD
    A[Published videos] --> B[Collectors: Analytics API per-video snapshots<br/>Reporting API reach + traffic daily<br/>batchGetStats public counters]
    B --> C[(analytics.db: video, metrics_snapshot,<br/>retention_point, reach_daily, channel_daily)]
    C --> D[channel_insights tool:<br/>per channel, compare by topic, hook, length,<br/>thumbnail variant, title pattern, publish hour;<br/>normalize by video age; min sample size]
    D --> E[channel_insights artifact<br/>findings + evidence counts + confidence]
    E --> F{Human review per release cycle}
    F -->|accept| G[Update channel playbook:<br/>topic backlog weights, hook patterns,<br/>retention fixes at drop points,<br/>thumbnail style, publish windows]
    F -->|reject / needs more data| D
    G --> H[research + proposal stages read playbook<br/>when picking next topics and scripts]
    H --> I[publish-director proposes title/thumbnail/time<br/>within playbook, human approves]
    I --> A
    C --> J[YPP progress tracker:<br/>qualified watch hours 365d, Shorts views 90d,<br/>activity rule 2 long / 5 Shorts per 90d]
    J --> F
```

Rules [DESIGN]:
- Compare like with like: same channel, same format, same age (e.g. 7-day values). Shorts and long-form never mixed.
- Minimum sample before a finding becomes a playbook change (e.g. at least 5 videos per arm); report effect size, not just ranking.
- Retention: map retention drops (`audienceWatchRatio` slope by `elapsedVideoTimeRatio`) back to script beats via the edit decisions timeline, so the script stage gets concrete "viewers leave at the 0:42 reveal" feedback.
- Anti-template guard: the loop must not converge every video on one winning template (inauthentic-content risk, doc 03 s2). Keep an explicit exploration share (e.g. 30% of uploads try a new structure/topic family).
- Thumbnail A/B: YouTube Studio's native test feature is not exposed in the Data API to our knowledge [UNVERIFIED]; run it manually and record the variant in `video.thumbnail_variant`.
- Derived-metrics clause (III.E.4.h) may restrict what we compute and store; see open questions.

---

## 11. Build vs reuse

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| google-api-python-client + google-auth-oauthlib (official) | Official, supports resumable `MediaFileUpload`, discovery-based so new fields (e.g. `containsSyntheticMedia`, `paidProductPlacementDetails`) work without library release; `google-auth` already in requirements; Python matches tools/ | We write the state machine, idempotency, locking ourselves (we would anyway) | Recommended [DESIGN] |
| Raw HTTP with `requests` + google-auth | Full control of resumable protocol | More code, re-implement chunk/retry logic | Fallback only for upload step if library resume proves awkward |
| Open-source CLI uploaders (e.g. tokland/youtube-upload in Python, porjo/youtubeuploader in Go) [REPORTED, maintenance status and support for 2025-2026 fields UNVERIFIED] | Quick start | No ledger/idempotency, single-token assumptions, may lag new required fields (paid placement, synthetic media, Shorts thumbnails), foreign process boundary, must vet licence | Not recommended; useful as reference only |
| Browser automation of YouTube Studio | Access to Studio-only features | Fragile, likely against ToS for automation, credential risk | Rejected |

---

## 12. Implementation order [DESIGN]
1. Schemas: `publish_plan`, `publish_log` v1.1, `metrics_snapshot`, `channel_insights`.
2. `youtube_auth` (login/status/revoke) + encrypted token store + channel config.
3. `youtube_ledger` + dry-run validator (no network).
4. `youtube_publisher` against a throwaway test channel: private uploads only; crash-injection tests at each state (kill after upload completes, before ledger write) to prove reconciliation.
5. Thumbnail/captions/playlist steps; quota accounting.
6. Analytics collectors, then insights tool and the per-release-cycle review skill.

## 13. Open questions
1. Are YouTube scopes "sensitive", forcing Google OAuth app verification before "In production" status? If yes, accept re-auth every 7 days in Testing (Google policy) or go through verification. [UNVERIFIED]
2. Derived-metrics clause [VERIFIED text] [5]: API clients "must not (i) replace API Data with similar, independently calculated data, or (ii) access or use API Data to create new or derived data or metrics"; since 2026-06-01 extra allowances exist only for audited developers who applied via the quota extension form. Does this bind a private single-user analysis of the operator's own channel data? [UNVERIFIED interpretation]. Conservative design until clarified: store raw API values unchanged; keep comparisons (rankings, averages across videos) ephemeral in the review report rather than persisted as new metrics; never present computed values as YouTube metrics; consider applying for an audit with an "analytics" use case if the loop becomes central.
3. Do private/scheduled videos appear in the owner's uploads playlist immediately after insert (needed for reconciliation)? Test.
4. Resumable session URI lifetime (guide only says "finite lifetime") [UNVERIFIED].
5. Analytics API and Reporting API quotas [UNVERIFIED].
6. One owner account (A) vs three accounts (B): owner's risk tolerance.
7. Bible channel audience policy (general vs MFK) - owner decision required before first upload (doc 03 s4).

---

## Sources

All accessed 2026-12-01. "No date shown" = page shows only a (c)2026 Google footer.

1. Quota calculator / Determine quota cost - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/determine_quota_cost - no date shown.
2. Quota and compliance audits - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits - no date shown.
3. YouTube Data API revision history - Google for Developers. https://developers.google.com/youtube/v3/revision_history - entries 2025-12-04 to 2026-11-16 used.
4. Videos resource - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/videos - no date shown.
5. YouTube API Services - Developer Policies - Google for Developers. https://developers.google.com/youtube/terms/developer-policies - no date shown; III.L effective 2026-06-01.
6. Thumbnails: set - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/thumbnails/set - no date shown.
7. Using OAuth 2.0 to Access Google APIs (refresh token expiration) - Google for Developers. https://developers.google.com/identity/protocols/oauth2 - no date shown.
8. OAuth 2.0 for Mobile & Desktop Apps (YouTube) - Google for Developers. https://developers.google.com/youtube/v3/guides/auth/installed-apps - no date shown.
9. Videos: insert - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/videos/insert - no date shown.
10. Captions: insert - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/captions/insert - no date shown.
11. YouTube Analytics API - Metrics - Google for Developers. https://developers.google.com/youtube/analytics/metrics - no date shown.
12. YouTube Reporting API - Channel reports - Google for Developers. https://developers.google.com/youtube/reporting/v1/reports/channel_reports - no date shown.
13. YouTube Reporting API overview - Google for Developers. https://developers.google.com/youtube/reporting - no date shown.
14. Resumable Uploads - YouTube Data API guide, Google for Developers. https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol - no date shown.
15. PlaylistItems: insert - YouTube Data API, Google for Developers. https://developers.google.com/youtube/v3/docs/playlistItems/insert - no date shown.
16. OAuth 2.0 Scopes for Google APIs - Google for Developers. https://developers.google.com/identity/protocols/oauth2/scopes - no date shown.
17. YouTube Reporting API - Get Bulk Data Reports - Google for Developers. https://developers.google.com/youtube/reporting/v1/reports - no date shown.
