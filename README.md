# Auto HD for Sketchy

A Firefox extension that selects the highest available resolution on supported Sketchy lesson players. If a lesson offers Auto, 360p and 556p, it chooses 556p. It checks again when the player resets or you return to the tab.

![Light and dark settings popups](preview.png)

## Using it

Open a lesson you have access to and start playback. The toolbar switch is on by default. For a slower connection, turn it off and choose Auto in the player or reload the lesson. Higher resolutions can use more data. This extension cannot add resolutions, unlock lessons or download videos.

## Privacy

The extension stores one local preference. It reads player controls on HTTPS pages and matching frames under sketchy.com and sketchymedical.com. It makes no network requests of its own and includes no analytics.

## Development

Use a separate Firefox 140+ test profile. Open about:debugging#/runtime/this-firefox, click Load Temporary Add-on and select auto-hd-for-sketchy/manifest.json. Reload the lesson after granting site access.

Run these commands from the repository root with Node.js and Mozilla web-ext installed.

    node tests/players.cjs
    node tests/regression.cjs
    web-ext lint -s auto-hd-for-sketchy
    web-ext build -s auto-hd-for-sketchy

The tests simulate players, menus and local storage. When reporting a problem, include the Firefox version, quality labels and observed behavior. Please omit account information, lesson URLs and course material.

Independent project, unaffiliated with Sketchy. [MIT license](LICENSE).
