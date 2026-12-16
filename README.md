# Auto HD for Sketchy

**Stop picking video quality every time you open a lesson.** This free extension automatically selects the highest resolution your Sketchy player offers. If your choices are Auto, 360p and 556p, it picks 556p.

| Your browser | Download | What to do next |
| --- | --- | --- |
| Firefox on a computer | [**Download for Firefox (.xpi)**](https://github.com/aldehydic/Auto-HD-for-Sketchy/releases/download/v1.5.1/Auto-HD-for-Sketchy-Firefox-1.5.1.xpi) | [Install in Firefox](#firefox) |
| Chrome on a computer | [**Download for Chrome (.zip)**](https://github.com/aldehydic/Auto-HD-for-Sketchy/releases/download/v1.5.1/Auto-HD-for-Sketchy-Chrome-1.5.1.zip) | [Install in Chrome](#chrome) |

Use the link for your browser above. You can skip GitHub’s green **Code** button and the **Source code** downloads. You still need access to the Sketchy lesson.

## Firefox

[Firefox Add-ons listing](https://addons.mozilla.org/en-US/firefox/addon/6ac0f2b1959c45a49089/) — pending Mozilla review. The page may be unavailable until approval. You can install the Mozilla-signed Firefox download above now.

1. Click **Download for Firefox** above in Firefox 140 or newer.
2. If Firefox asks to install the extension, click **Add**. If it saves the file instead, type `about:addons` in the address bar, press Enter, click the gear → **Install Add-on From File**, and choose the downloaded **.xpi** file. Open the .xpi directly without extracting it.
3. Allow access to the Sketchy sites when prompted. Reload your lesson and press Play.

## Chrome

This is a manual install for desktop Chrome 111 or newer. No Chrome Web Store account or programming tools needed.

1. Click **Download for Chrome** above. Find the ZIP in Downloads.
2. **Extract it first.** On Windows, right-click → **Extract All**. On Mac, double-click the ZIP. Move the extracted folder somewhere you will keep it, such as Documents.
3. Type `chrome://extensions` in Chrome’s address bar and press Enter.
4. Turn on **Developer mode** at the top right. Click **Load unpacked** at the top left.
5. Select the **folder containing manifest.json**. If you see another folder inside, open it until you see that file. Select the folder itself.
6. Reload your Sketchy lesson and press Play. Keep the extracted folder on your computer.

To update Chrome later, replace the files in that same folder with the new download, then click the circular reload arrow on the extension card at `chrome://extensions`.

## How do I know it works?

Open the video’s quality menu after a few seconds. The highest available resolution should be selected. Some lessons top out below HD. The extension cannot create higher resolutions, unlock lessons or download videos.

![Toolbar switch in light and dark themes](preview.png)

**Video buffering?** Click the puzzle piece in your browser toolbar, open Auto HD for Sketchy, turn off **Prefer highest quality**, then choose **Auto** in the player or reload. Higher resolutions use more data.

**Still on Auto?** Check that the extension has access to the Sketchy site, reload the page and start playback. Some embedded players may be unsupported. [Report a problem](https://github.com/aldehydic/Auto-HD-for-Sketchy/issues) with your browser version and the quality options you see. Leave out account details, course material and lesson links.

## Privacy

The extension reads video controls on Sketchy pages under sketchy.com and sketchymedical.com and saves one on/off setting locally. It makes no network requests of its own and includes no tracking or analytics.

## For developers

Firefox source is in `auto-hd-for-sketchy/`. Chrome source is in `chrome/`. Both folders are ready to load without a build step. Run the Firefox tests with Node.js and Mozilla web-ext from the repository root.

    node tests/players.cjs
    node tests/regression.cjs
    web-ext lint -s auto-hd-for-sketchy

For the Chrome smoke test, install playwright-core and its Chromium browser, then run `node tests/chrome.cjs`. The test uses a temporary profile and simulated lesson pages. Live course compatibility can vary.

Independent project, unaffiliated with Sketchy. [MIT license](LICENSE).
