# Auto HD for Sketchy

**Stop picking video quality every time you open a lesson.** This free extension automatically selects the highest resolution your Sketchy player offers. If your choices are Auto, 360p and 556p, it picks 556p.

| Your browser | Download | What to do next |
| --- | --- | --- |
| Firefox on a computer | [**Download for Firefox (.xpi)**](https://github.com/aldehydic/Auto-HD-for-Sketchy/releases/download/v1.7.0/Auto-HD-for-Sketchy-Firefox-1.7.0.xpi) | [Install in Firefox](#firefox) |
| Chrome on a computer | [**Download for Chrome (.zip)**](https://github.com/aldehydic/Auto-HD-for-Sketchy/releases/download/v1.7.0/Auto-HD-for-Sketchy-Chrome-1.7.0.zip) | [Install in Chrome](#chrome) |

Use the link for your browser above. You can skip GitHub’s green **Code** button and the **Source code** downloads. You still need access to the Sketchy lesson.

## Firefox

[Firefox Add-ons listing](https://addons.mozilla.org/en-US/firefox/addon/6ac0f2b1959c45a49089/) — pending Mozilla review. The page may be unavailable until approval. You can install the Mozilla-signed Firefox download above now.

1. Click **Download for Firefox** above in Firefox 140 or newer.
2. If Firefox asks to install the extension, click **Add**. If it saves the file instead, type `about:addons` in the address bar, press Enter, click the gear → **Install Add-on From File**, and choose the downloaded **.xpi** file. Open the .xpi directly without extracting it.
3. Allow access to the Sketchy sites when prompted. Reload your lesson and press Play.

## Chrome

> 🦀 “You’ll never get me five dollars, Google! Ag ag ag ag!”

This is a manual install for desktop Chrome 111 or newer. No Chrome Web Store account or programming tools needed.

1. Click **Download for Chrome** above. Find the ZIP in Downloads.
2. **Extract it first.** On Windows, right-click → **Extract All**. On Mac, double-click the ZIP. Move the extracted folder somewhere you will keep it, such as Documents.
3. Type `chrome://extensions` in Chrome’s address bar and press Enter.
4. Turn on **Developer mode** at the top right. Click **Load unpacked** at the top left.
5. Select the **folder containing manifest.json**. If you see another folder inside, open it until you see that file. Select the folder itself.
6. Reload your Sketchy lesson and press Play. Keep the extracted folder on your computer.

To update Chrome later, replace the files in that same folder with the new download, then click the circular reload arrow on the extension card at `chrome://extensions`.

## Changing quality during a lesson

Choose **Auto** or a lower resolution in the player whenever you want. The extension leaves your choice alone for that lesson, even if you switch tabs or the menu rebuilds. The next lesson starts at the highest available quality again. To reapply the highest quality immediately, switch **Prefer highest quality** off and back on.

The extension reacts when the player loads a video or builds its quality menu. It no longer checks quality every 2.5 seconds. The live readout runs only while the popup is open.

## How do I know it works?

Click the paintbrush while a lesson is playing. The popup shows the current video height and playback state, refreshed every second while open. If the player has selected 720p but is still showing buffered 360p video, the readout stays at 360p until the picture changes.

Open the video’s quality menu after a few seconds. The highest available resolution should be selected. Some lessons top out below HD. The extension cannot create higher resolutions, unlock lessons or download videos.

**One popup, two themes.** It follows your browser’s light or dark appearance automatically. Both examples below show the same 556p playback with the switch on.

![Light and dark views of the same 556p video](preview.png)

**Video buffering?** Choose **Auto** in the player. To keep automatic selection off for future lessons, turn off **Prefer highest quality** in the extension popup.

**Still on Auto?** Check that the extension has access to the Sketchy site, reload the page and start playback. Some embedded players may be unsupported. [Report a problem](https://github.com/aldehydic/Auto-HD-for-Sketchy/issues) with your browser version and the quality options you see. Leave out account details, course material and lesson links.

## Privacy

The extension reads video controls on Sketchy pages under sketchy.com and sketchymedical.com and saves one on/off setting locally. Playback status and resolution stay in the browser and are never saved. It makes no network requests of its own and includes no tracking or analytics.

## For developers

Firefox source is in `auto-hd-for-sketchy/`. Chrome source is in `chrome/`. Both folders are ready to load without a build step. Run the Firefox tests with Node.js and Mozilla web-ext from the repository root.

    node tests/players.cjs
    node tests/regression.cjs
    web-ext lint -s auto-hd-for-sketchy

For the Chrome smoke test, install playwright-core and its Chromium browser, then run `node tests/chrome.cjs`. The test uses a temporary profile and simulated lesson pages. Live course compatibility can vary.

[MIT license](LICENSE).
