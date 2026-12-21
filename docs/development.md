# Development and verification

## Map

| File | Responsibility |
| --- | --- |
| [server.mjs](../server.mjs) | Loopback HTTP server, public files, request checks and job serialization |
| [provider.mjs](../provider.mjs) | Model identifiers, input checks and limited media downloads |
| [web/app.js](../web/app.js) | Bilingual editor, upload, prompts, playback and export |
| [web/studio.js](../web/studio.js) | Canvas layouts, timeline, PNG encoding and MediaRecorder |
| [web/library.js](../web/library.js) | IndexedDB, download links and ZIP store writer |
| [art/speaker.py](../art/speaker.py) | Optional Blender source for the sample speaker |
| [scripts/audit.mjs](../scripts/audit.mjs) | Local Git file, index and history preflight |

The renderer works in logical units at a width of 1080. The same panel functions render thumbnails, full exports, stacked detail panels and motion frames. Keep the bottom of a close-up intentionally cropped and check opaque photos alongside transparent product cutouts. Browser fonts and codecs affect the final render.

## Check a full checkout

```sh
npm ci --offline --ignore-scripts
npm test
npm run audit:repo
docker compose config --quiet
```

The tests inject a local request function for both model paths. They never need a provider key. The media response checks validate dispatch and file signatures, not model output quality. A live inference request costs money and is outside the test suite.

The preflight expects Git history and inspects non-ignored files, tracked files, the index and commits reachable from local refs. It flags common credentials and private paths without printing matched values. For a release, also inspect the final archive and run an independent scanner such as Gitleaks against the tree and history. Review binary metadata and images manually. No scanner proves absence of secrets.

## Browser replay

Use a clean profile. Keep all test files outside the repository.

| Check | Expected result |
| --- | --- |
| Desktop 1440 × 900 and mobile 390 × 844 | No horizontal page overflow. Language switches and the canvas stays visible. |
| ZIP from default speaker | Four readable PNGs, each 1080 × 1080 |
| Change palette and aspect | 1080 × 1350 and 1080 × 1920 PNGs |
| Detail page | Three panels in one 1080 × 3240 PNG |
| Video | Playback and a silent clip of approximately six seconds on a compatible browser |
| Library | Save, reload, reuse, download and delete an image |
| AI disabled | Presets persist, paid generation stays disabled |
| Mock AI | Consent required, result appears in the library, upstream errors stay private |

## Rebuild the example

Blender and FFmpeg are only needed to rebuild the bundled artwork. From the project root, choose an output directory you control and run the following with a writable image path.

```sh
blender --background --factory-startup --python-exit-code 1 --python art/speaker.py -- /path/to/speaker.png
ffmpeg -i /path/to/speaker.png -c:v libwebp -quality 94 -map_metadata -1 web/speaker.webp
```

The supplied art is an original modeled sample. The gallery and motion preview illustrate the local renderer. No external AI service is used to produce these examples.
