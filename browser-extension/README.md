# Open in Pear Desktop (Chrome extension)

Sends YouTube Music links from Chrome (or any Chromium browser: Edge, Brave,
Opera, Vivaldi) to the Pear Desktop app.

## Requirements

- A Pear Desktop build that includes the `youtubemusic://open?url=` handler
  (branch `feat/open-yt-links` or a Fork Release build).
- Launch Pear Desktop **once** after installing it, so it registers the
  `youtubemusic://` protocol with the OS.

## Install

1. Unzip `pear-desktop-extension.zip` to a folder you will keep (Chrome loads
   it from there; don't delete it afterwards).
2. Open `chrome://extensions` (Edge: `edge://extensions`, Brave:
   `brave://extensions`).
3. Turn on **Developer mode** (top-right toggle; in Edge it's in the left
   sidebar).
4. Click **Load unpacked** and select the unzipped folder (the one containing
   `manifest.json`).
5. Optional: click the puzzle-piece icon and pin **Open in Pear Desktop** so
   the on/off toggle is visible.

## Use

- **Automatic:** opening any `music.youtube.com` link (watch, playlist,
  browse, channel, search...) hands it to Pear Desktop.
  - The first time, Chrome asks *"Open Pear Desktop?"*. Tick the **Always
    allow ... to open links of this type** box and click **Open**.
  - The browser tab stays where it was (or blank for a new tab); close it.
- **Right-click a YouTube / YouTube Music link** → *Open link in Pear Desktop*.
  Regular `youtube.com` / `youtu.be` links are converted to YouTube Music.
- **Right-click on a YouTube page** → *Open this page in Pear Desktop*.
- **Toolbar button** toggles automatic opening. When it's off, the badge shows
  `OFF` and links stay in the browser (the right-click items still work).
- **Right-click on a YouTube Music page** → *Keep this tab in the browser*
  stops that tab from redirecting until it's closed.

## Uninstall

`chrome://extensions` → **Open in Pear Desktop** → **Remove**.

## Troubleshooting

- **Nothing happens / "no app to open this link":** launch Pear Desktop once
  so it registers the protocol, then try again.
- **App opens but doesn't navigate:** your Pear Desktop build is older than
  the `open?url=` handler; update it.
- **Chrome never asks / always blocks:** check
  `chrome://settings/content/protocolHandlers` and the site's settings for
  `music.youtube.com`.
