# Fuck Consent Popups

Chrome extension that automatically removes annoying consent/cookie popups.

## Features

- **Auto-blocking** of known consent frameworks (CookieBot, OneTrust, Didomi, TrustArc, Quantcast, and 15+ others)
- **Nuke Popups** — aggressively remove all suspicious elements on demand
- **Fix Scroll** — restore page scrolling when sites block it
- **MutationObserver** — catches dynamically injected popups
- **Extensible rules** — easily add support for new frameworks

## Installation

1. Clone/download this repo
2. Open `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the `fck-consent` folder

## Usage

Click the extension icon:

| Button | Action |
|--------|--------|
| **Nuke Popups** | Aggressively remove all popup-like elements |
| **Fix Scroll** | Restore page scrolling |
| **Auto Mode** | Toggle automatic blocking on/off |

## Adding Rules

Edit `rules/consent-rules.js`:

```js
{
  name: "MyFramework",
  selectors: ["#popup-id", ".popup-class"],
  overlaySelectors: [".overlay-class"],
  scrollLockClasses: ["body-no-scroll"]
}
```

## Supported Frameworks

CookieBot, OneTrust, Quantcast, Didomi, TrustArc, CookieLaw, Osano, Cookie Notice, GDPR Cookie Consent, Complianz, Termly, Klaro, Iubenda, Cookie Consent by Insites, Usercentrics, Admiral, Sourcepoint, Google Funding Choices
