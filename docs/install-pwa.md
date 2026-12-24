# Install Divide & Conquer as an app

Divide & Conquer runs as a Progressive Web App (PWA): one tap on the Home Screen or in your dock, full-screen landscape, fully offline after the first open. No store, no account.

## Turn on GitHub Pages (one-time, by the repo owner)

The workflow is already committed. The owner of `liaotao11-art/divideandconquer` goes to the repo's **Settings → Pages**, and under **Source** picks **GitHub Actions**. The next push to `main` or `claude/jolly-ride-042p8z` deploys the site.

*Note:* GitHub Pages on a private repo needs GitHub Pro or Team. For a free plan, make the repo public (its contents are the HTML game and these docs, nothing secret), or switch the host to **Cloudflare Pages**, **Netlify** or **Vercel** — each is free, picks the branch from GitHub and gives an `https://` URL in a few minutes.

Once Pages is on, the app lives at:

```
https://liaotao11-art.github.io/divideandconquer/
```

(The slug is the repo name. Exact URL shows on the Pages settings page after the first deploy.)

## Install on a computer (Chrome, Edge, Brave)

1. Open the URL above.
2. In the address bar, click the **install** icon (a small monitor with a down-arrow), or open the three-dot menu → **Install Divide & Conquer**.
3. The game opens as a standalone window with its own icon in the dock or taskbar.
4. Play it once online so the service worker caches the file. From then on it opens with no network.

## Install on iPad (Safari)

1. Open the URL in **Safari** (not another browser — iOS only installs PWAs from Safari).
2. Tap the **share** button (box with up-arrow).
3. Choose **Add to Home Screen**.
4. Name it **Divide & Conquer** (that's the default) → **Add**.
5. Tap the new icon on the Home Screen. It opens full-screen in landscape, with no browser chrome.
6. Play it once online so the service worker caches the file. From then on it opens with no network.

Apple's quirk: iOS has sometimes evicted PWA data after about two weeks of inactivity. Recent iOS has relaxed this but it's not guaranteed. **Export** a save (save panel → Export) after a long session if you'd miss it.

## Update to a new build

The service worker checks for a newer HTML every time you open the app with a network. When one is there, the next open uses it. To force a reload sooner, close and reopen the app with the network on.

## Uninstall

- **Computer**: open the game, three-dot menu in the app's own window → **Uninstall Divide & Conquer**.
- **iPad**: long-press the Home Screen icon → **Delete App** (same as any app).

## Troubleshooting

- **The service worker didn't register.** Make sure the page is served over `https://`, not opened as a local `file://`. The `file://` path still works for playing; it just can't install as a PWA.
- **The install button isn't there in Chrome.** The page needs one visit of at least 30 seconds to meet Chrome's install heuristics. Wait, or go to the menu directly.
- **iPad shows Safari chrome after Add to Home Screen.** Reload the page once before adding; the `apple-mobile-web-app-capable` meta tag only takes effect on a fresh load.
- **Saves don't appear on my other device.** Each install has its own storage. Use the **Export** / **Import** buttons in the save panel to move saves between devices.
