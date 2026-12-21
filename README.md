[![TIDE Community Edition. One photo, a full product story.](docs/hero.webp)](https://manuel-512.github.io/tide-community/)

# TIDE Community Edition

**[Try Playground ↗](https://manuel-512.github.io/tide-community/) · [简体中文](README.zh-CN.md) · [Download ZIP](https://github.com/manuel-512/tide-community/archive/refs/heads/main.zip) · [Quick start](#run-locally) · [Docker](#docker) · [Optional AI](#optional-ai) · [TIDE Cloud ↗](https://video-studio.qichucloud.cn/?utm_source=github&utm_medium=referral&utm_campaign=ce_launch&utm_content=nav_en) · [MIT](LICENSE)**

**One product photo in. Four listing images, a detail page and a six-second clip out.**

Drop in a photo, write two selling points and pick a palette. TIDE carries the same design across your store listing and social video. Try the built-in speaker with no account, API key or npm dependencies.

**[Open the Playground →](https://manuel-512.github.io/tide-community/)** Pick the speaker, camera or perfume bottle, or drop in your own photo. No install or sign-in. Your images stay in your browser.

![Four layouts made from one photo](docs/shots.webp)

**Want to show your product in different settings?** [See TIDE Cloud examples ↗](https://video-studio.qichucloud.cn/?utm_source=github&utm_medium=referral&utm_campaign=ce_launch&utm_content=readme_en) for AI scenes, hosted assets and publishing workflows. The cloud interface is in Chinese. The community editor works independently.

### Inside the studio

![TIDE's image-set editor showing an orange speaker, six palettes and four linked layouts](docs/studio-en.webp)

## Run locally

Download the full community editor for a local asset library, prompt presets and optional model calls. The Playground only keeps the current session. Download your work before leaving.

Use Node.js 22.13+ and a current desktop browser. [Download the ZIP](https://github.com/manuel-512/tide-community/archive/refs/heads/main.zip) and extract it, open a terminal in the folder containing `server.mjs` and run

```sh
npm start
```

On Windows you can also double-click [start-windows.cmd](start-windows.cmd).

Open [127.0.0.1:4310](http://127.0.0.1:4310/). No install or build step is needed. Press Ctrl+C in the terminal to stop.

1. Select **ZIP** to export the four example shots immediately.
2. Drop a PNG, JPEG or WebP onto the product card. A transparent cutout works best. Edit the title, tagline, brand and two selling points.
3. Pick a palette and aspect ratio. Switch to **Detail page** for a long PNG, or **Video** to preview motion and export with the tab in the foreground.
4. Choose **Save to library** for a rendered result. In **Library**, save the source separately or reuse any saved image.

## One input, three exports

<table>
<tr>
<td width="34%"><img src="docs/motion.gif" width="320" alt="A reduced looping preview of the six-second speaker clip"></td>
<td>

**Image set** · Download an individual PNG or all four in a ZIP. Choose 1080 × 1080, 1080 × 1350 or 1080 × 1920.

**Detail page** · Export a 1080 × 3240 PNG with a hero, a feature panel and a product close-up.

**Short clip** · Three animated layouts, about six seconds, silent. The browser selects MP4 or WebM. Encoding support and frame rate vary by device.

The GIF here is a reduced preview. All examples use the [included original model](art/speaker.py) and local rendering.

</td>
</tr>
</table>

## Docker

Run from the repository root with Docker Compose.

```sh
docker compose up --build
```

On Windows you can also double-click [start-windows.cmd](start-windows.cmd).

Open [127.0.0.1:4310](http://127.0.0.1:4310/). The first build needs the Node base image. Run `docker compose down` to stop. The supplied configuration publishes to loopback only. Keep the port mapping unchanged. There is no multi-user authentication.

## Optional AI

The **AI tools** panel can store prompt presets without a key. To enable inference, copy `.env.example` to `.env` locally, set `TIDE_FAL_KEY` and restart Node or recreate the Compose service. Never share that file.

| Action | External service | Input |
| --- | --- | --- |
| Image edit | [FLUX.1 Kontext Pro](https://fal.ai/models/fal-ai/flux-pro/kontext/api) | Source image and prompt |
| Image to video | [Wan 2.2](https://fal.ai/models/fal-ai/wan/v2.2-a14b/image-to-video/api) | Source image and prompt |

After confirmation, the browser re-encodes the source with its long edge capped at 1600 px. The local server makes a [synchronous request](https://fal.ai/docs/documentation/model-apis/inference/synchronous) using your key and retrieves the result. Provider fees, data handling and usage terms apply. An interrupted request may still incur charges. Check the provider dashboard before retrying. Review generated details, lettering and claims against the original.

## Data and scope

```mermaid
flowchart LR
    A[Product photo] --> B[Browser editor]
    B --> C[PNG / ZIP / video]
    B --> D[Browser library]
    B -->|Confirm AI request| E[Local Node server]
    E -->|Image and prompt| F[fal.ai]
    F --> E --> D
```

- Source uploads accept PNG, JPEG or WebP up to 12 MiB and 32 megapixels. Local layouts preserve the photo background. The close-up crops intentionally.
- Saved media uses IndexedDB. Presets and language use local storage. Everything is scoped to this browser profile and origin. Saving an original also preserves its metadata. Export backups before clearing site data. Unsaved edits disappear on reload.
- Local mode has no analytics, external fonts or online inference. For data boundaries and reporting, read [Security](SECURITY.md).

| Area | Community Edition | [TIDE Cloud ↗](https://video-studio.qichucloud.cn/?utm_source=github&utm_medium=referral&utm_campaign=ce_launch&utm_content=compare_en) |
| --- | --- | --- |
| Creation | Local templates and optional user-funded models | Managed production workflows |
| Storage | Single browser profile | Hosted workspaces |
| Publishing | Download files for manual posting | Account and publishing workflows |
| Operations | Self-hosted, no payment system | Cloud scheduling, model routing, billing and administration |

This independent repository contains the local studio only. It does not connect to a commercial TIDE account. See [architecture and checks](docs/development.md) to extend the renderer.

## License

[MIT](LICENSE) covers this code and its original sample artwork. The license grants no trademark rights. You are responsible for your input materials, marketing claims and compliance with any external model terms.
