# Major Release Quality Audit — TOEIC Dictionary v2.95.89

## Review status

Candidate batch is committed on the active `candidate` branch; release acceptance remains pending exact-SHA Validate re-test. Base candidate SHA: 1e935a582ab95a69864f131b35c41e314513485e. This report distinguishes source review from CI, Pages deployment and physical-device acceptance.

## Finding addressed

The v2.95.88 startup recovery checked release markers, JSON parseability and vocabulary shard counts. Those checks did not establish the identity of the raw response bytes. A stale/cross-release JSON file containing the same number of records could still pass count validation.

## Remediation

The prepared v2.95.89 source adds a manifest integrity map for all 44 ./data/*.json runtime files in Service Worker REQUIRED, excluding data/manifest.json to avoid self-reference. Values are the Git tree's blob SHA-1s. The app computes the same Git Blob hash from the fetched response bytes, validates the initial response before parsing, and bypasses the Service Worker cache once on mismatch. If the fresh response still differs, initialization fails with the exact file path.

## Regression coverage added

- Exact integrity-map equality with the Service Worker runtime JSON inventory.
- Raw-byte SHA-1 recomputation against every local runtime data file.
- Same-length payload mutation produces a different Git Blob SHA-1.
- Runtime loader calls manifest-backed verification before parsing; Service Worker cache revision is advanced to friendly-study-v4.

## Additional startup defect found and fixed

The reported `tiles is not iterable` error came from `refreshPracticeModeAvailability()`: `$()` uses `querySelector()` and returns a single element, but the function iterated it and called `.some()` on another `$()` result. Both selectors now use `$$()` which returns an array from `querySelectorAll()`. Regression tests cover both collection operations. No saved progress or setting values are changed.

## Protected boundaries

No vocabulary/question payload, canonical vocabulary ID/headword, relation, question ID, choice ID, answer key, score calculation, Mock approval status, IndexedDB v1 schema or migration was changed. The provisional weighted curriculum-build index remains 84.88%; no new learning-progress percentage is claimed.

## Verification and acceptance

- Predecessor CI: candidate 1e935a582ab95a69864f131b35c41e314513485e, Validate run [46413646387](https://github.com/vuphuc1996/Toeic/actions/runs/46413646387), completed successfully with 975 Python tests. This does not validate the prepared v2.95.89 source.
- New candidate CI: pending until the exact prepared commit is attached to candidate.
- Pages isolation: candidate Pages run [46413644630](https://github.com/vuphuc1996/Toeic/actions/runs/46413644630) completed as a non-preview deployment. Publishing source must be verified as main before updating candidate to prevent unintended production publishing.
- FullSource packaging: not generated in this batch.
- Installed PWA / offline propagation / physical devices: unverified.
- Production main: untouched and not accepted.
- Candidate Pages: run [46566404414](https://github.com/vuphuc1996/Toeic/actions/runs/46566404414) passed on SHA `ff80c02fbb08cfa27cdc2b674298353f52a4949b`.
- Candidate Validate: run [46566405403](https://github.com/vuphuc1996/Toeic/actions/runs/46566405403) ran 980 tests (979 PASS, 1 FAIL). The only failure was a stale v2.95.88 app-info assertion; the test now reads the expected version from `data/manifest.json`. Fresh exact-SHA validation pending.

