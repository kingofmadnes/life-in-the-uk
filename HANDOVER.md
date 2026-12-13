# Handover — Life in the UK: Test Prep (iOS)

Updated 2026-11-23. Bundle ID `com.kingofmadnes.lifeintheuk`. Capacitor 8 app,
Xcode project at `ios/App/App.xcodeproj` (SPM, no workspace).

---

## 1. App Store status and rejection reasons

- [x] **Rejected: version 1.0 (build 1) under Guideline 2.1(b)**, covering the
      in-app purchase and App Tracking Transparency. Per the owner, Apple also
      flagged **"references to subscriptions"** and could not find the ATT prompt
      on iPad. App Store Connect side is done (owner, 2026-11-23).
- [x] **History:** around 2026-10-16 the app was moved from a yearly
      auto-renewable subscription with a 3-day free trial
      (`com.kingofmadnes.lifeintheuk.path.annual`) to a single non-consumable,
      following App Store feedback. The leftover subscription wording dates from
      that model. Apple's exact text from that round was not saved either.
- [ ] **Paste Apple's full wording here** from App Store Connect → the app →
      **App Review**, so the reply can answer it point by point.

---

## 2. Already fixed

- [x] **Subscription wording removed.** The paywall's lead line and price line
      said "No subscription, nothing renews" in all 15 languages; each now keeps
      only its first, already-reviewed sentence ("Pay once to unlock the path and
      remove ads." / "One payment of {p}."). The support page FAQ ("Is there a
      subscription?", "Is there a free trial?") and the marketing page line were
      reworded too. No subscription, trial or renewal wording is left in the app
      or on the public pages.
- [x] **Product ID matches App Store Connect:** `com.kingofmadnes.lifeintheuk.unlock`
      (the IAP already exists there and is permanent), in the JS bridge, the
      Swift plugin, `LifeInTheUK.storekit`, `MONETISATION.md`, `PROJECT.md` and
      the README.
- [x] **StoreKit plugin was never registered.** Every purchase call failed with
      "StoreKit plugin is not implemented on ios", so the paywall never showed a
      price. `SceneDelegate.swift` now creates `StoreKitViewController`, which
      registers the plugin at launch.
- [x] **Local StoreKit test file was never loaded.** The scheme's path to
      `LifeInTheUK.storekit` was wrong. It is now correct, and the file is listed
      in the Xcode project (outside any target).
- [x] **Paywall no longer goes blank.** It shows the App Store's localised price
      once the product loads, or "Price unavailable, please try again later." with
      a **Try again** button. Both new strings are translated into all 15 languages.
- [x] **Purchase outcomes handled:** success unlocks, cancel says nothing,
      failure and pending (Ask to Buy) each show a message.
- [x] **Unlock survives relaunch:** StoreKit entitlements are read on every
      launch; Settings has its own Restore purchase button.
- [x] **Build number bumped to 2.**
- [x] **Verified in the simulator, run from Xcode:** the price loads and the
      StoreKit sheet shows "Path Unlock, £3.99, one-time charge". (Checked with
      the previous product ID; the ID change itself is a string swap.)
- [ ] **Not yet verified:** completing the test purchase, relaunching, and
      Restore, with the new product ID.

All 109 tests, the web build, the iOS build and `npx cap sync ios` pass.

---

## 3. Still left before resubmitting

### Code (can be done in a session)
- [x] **Real AdMob IDs in Release builds only.** `LIVE` follows the build: an
      Xcode run (Debug) serves Google's test units, an Archive (Release) serves the
      real ones. Verified from the built Info.plists (`CAPACITOR_DEBUG` is `true`
      in Debug, empty in Release). App ID
      `ca-app-pub-3527173535512943~9103327684` in `Info.plist`; banner
      `…/7972536850` and interstitial `…/5269070634` in `src/ads/ads.js`.
- [x] **`SESSION-NOTES.md` refreshed** to the one-time unlock.

### App Store Connect (owner only)
- [ ] **Check the store listing for subscription wording too:** description,
      promotional text, keywords, "What's New", and the IAP's own display name
      and description. The rejection may have come from metadata, not only the app.
- [ ] **Paid Applications Agreement** shows **Active**.
- [x] **In-app purchase exists:** `com.kingofmadnes.lifeintheuk.unlock`.
      Confirm it is a **Non-Consumable**, £3.99, with a paywall screenshot for review.
- [ ] **Attach the IAP to the app version** (In-App Purchases section). A first
      IAP must be submitted together with a build.
- [ ] **App Privacy labels** cover: email address (account), purchases, device
      identifier for advertising, and usage/advertising data from AdMob.
- [ ] **Screenshots:** none may show the old subscription paywall. Required for
      iPhone 6.9" and iPad 13".
- [ ] **Review notes:** a one-time non-consumable; the ATT prompt appears on
      first launch over the login screen on iPhone and iPad; Restore
      is in Settings → Restore purchase; unofficial, not affiliated with the Home
      Office; guest mode works without an account. Reply to the rejection in
      App Review saying the subscription references were removed.
- [ ] **Support URL and privacy policy URL** point at the published pages:
      `https://settlecitizen.app/support.html` and `/privacy.html` (the old
      github.io URLs redirect there; see section 6).
- [ ] **Archive** build 2 in Xcode → upload → select it on the version → submit.

### AdMob / ATT
- [x] **App registered in AdMob** with a Banner and an Interstitial unit.
- [x] **ATT moved to launch (Apple could not find it on iPad).** It used to wait
      until after sign-in and the free-tier check. Now `native.js` runs consent
      and the ATT prompt straight after the splash, before the login screen; the
      request waits until UIKit reports the app active (`@capacitor/app`) and
      retries once if iOS drops it. The Google Mobile Ads SDK only starts afterwards, in `ready()`.
- [x] **Verified on a fresh install, iOS 26.3 simulators:** with the app
      uninstalled and permissions reset, the ATT prompt appears by itself over
      the login screen on iPhone 17 Pro, iPhone 17 Pro Max and iPad Air 11", with no ad or SDK
      requests made before it (only the UMP consent check).
- [ ] **ATT on iOS 27 (iPhone and iPad): not tested.** This Mac only has Xcode
      26.3 (iOS 26.2 SDK, iOS 26.3 simulators). Needs Xcode 27 or a real device
      on iOS 27.
- [x] **app-ads.txt** is published at `https://settlecitizen.app/app-ads.txt`
      (`public/app-ads.txt`, publisher `pub-3527173535512943`). It goes live
      once the DNS step in section 6 is done. Then set the developer website to
      `https://settlecitizen.app` in App Store Connect and Play Console so AdMob
      can find the file.
- [ ] **Link the store listing in AdMob** after launch.

---

## 4. Version and build

- Version **1.0** (`MARKETING_VERSION`)
- Build **2** (`CURRENT_PROJECT_VERSION`)

---

## 5. Blockers and open questions

- [ ] **The App Review demo account is the owner account.** `cccvhmd2001@gmail.com`
      signs in (checked 2026-11-23), but `OWNER_EMAIL` in `src/entitlement.js`
      makes it always "paid": no paywall, no price, no purchase button, no ads.
      A reviewer signed in with it cannot review the IAP. Either give Apple a
      separate demo account, or tell them in the review notes to use "Continue
      without an account", which is the free tier and shows the paywall.
- [x] **Website wording fixed and live** (2026-11-23): support, privacy and
      marketing pages, plus the stray `/public/` copies on GitHub Pages, contain
      no subscription, trial, yearly, annual or renewal wording.

- [ ] **Apple's exact rejection text** — only "references to subscriptions" is known.
- [ ] **iOS 27 testing** needs Xcode 27 or an iOS 27 device.
- [ ] **Store listing, screenshots and privacy labels:** checked for subscription
      wording and complete? Not visible from the repo.

---

## 6. Website and custom domain (settlecitizen.app)

Updated 2026-12-13.

- [x] **The site moved to the domain root.** GitHub Pages serves the `gh-pages`
      branch at `settlecitizen.app`. Deploy the **website** with `npm run build:web`
      (base `/`, adds AdSense, see below). Do **not** pass `--base=/life-in-the-uk/`
      any more. Native builds always
      used `/`, so Capacitor is unchanged.
- [x] **`public/CNAME`** (`settlecitizen.app`) and **`public/app-ads.txt`** ship
      in every build, so each deploy keeps them at the root of `gh-pages`.
- [x] **Pages custom domain set** through the REST API (`PUT /repos/kingofmadnes/life-in-the-uk/pages`,
      `cname=settlecitizen.app`). `kingofmadnes.github.io/life-in-the-uk/*` now
      301-redirects to `settlecitizen.app/*`.
- [x] **Deployed** (gh-pages `c63059b`). The stray `/public/*.html` copies are
      kept, refreshed, in case a store listing links to them.
- [x] **DNS done** (Namecheap: GitHub Pages A/AAAA records, `www` CNAME).
- [x] **HTTPS live and enforced** (2026-12-13). The certificate covers
      `settlecitizen.app` and `www`, auto-renews, and currently expires
      2027-03-13. It was only issued after clearing and re-setting the custom
      domain. `/`, `/privacy.html`, `/support.html`, `/app-ads.txt` and
      `/delete-account.html` all return 200. http, www and the old github.io
      links 301 to `https://settlecitizen.app/...`.
- [x] **Fallback user site `kingofmadnes.github.io`** (separate public repo
      `kingofmadnes/kingofmadnes.github.io`, Pages from `main`, no custom domain).
      The iOS App Store listing still uses github.io URLs, so AdMob's crawler
      looks for `https://kingofmadnes.github.io/app-ads.txt` at the host root.
      This repo serves that file (same publisher line) and an `index.html` that
      redirects to `https://settlecitizen.app/`. `/life-in-the-uk/*` is still
      served by this repo's Pages and keeps redirecting to settlecitizen.app.
      **Once the next iOS version switches the listing URLs to settlecitizen.app,
      leave this repo in place as a fallback.** Don't delete it: old links and
      cached crawler entries may still use it. Update its app-ads.txt too if the
      publisher line ever changes.
- [x] **AdSense on the website** (2026-12-13, publisher `ca-pub-3527173535512943`):
      - `public/ads.txt` holds the same line as `app-ads.txt`. Both return 200 at
        `https://settlecitizen.app/`.
      - The AdSense `<script>` tag is in the `<head>` of marketing, support,
        privacy and delete-account (static, in `public/`).
      - `index.html` gets the tag **only in the web build** (`npm run build:web`,
        i.e. `--mode web`, through `adsenseForWeb` in `vite.config.js`). The
        plain `npm run build` is what `npx cap sync` copies into iOS and Android,
        and it has no AdSense tag. **After deploying the website, run a plain
        `npm run build` before any `cap sync`**, or the native apps would load
        AdSense.
      - Premium accounts: the tag starts with `pauseAdRequests=1`.
        `src/ads/webAds.js` resumes requests only after Firebase reports who is
        signed in and the account is not premium (`isPremiumAccount` in
        `src/entitlement.js`, the same list native treats as "paid"). For premium
        accounts the script file still downloads (the tag has to be in the HTML
        for verification), but no ad requests are made, and the `no-ads` class
        hides anything already shown. This was checked in Chrome: a paused page
        makes no `/pagead/ads` request; a signed-out one does.
      - **Gap:** the web can't see an App Store or Play purchase (the unlock
        belongs to the Apple ID or Google account, not Firebase), so people who
        bought the unlock still get ads on the website.
      - The privacy policy now covers AdSense on the website (it used to say the
        website had no ads); last updated 13 December 2026.
- [ ] **AdSense consent (owner):** UK and EEA visitors need a Google-certified
      consent banner for personalised ads. Turn on AdSense → Privacy & messaging
      → European regulations message; it runs through the same tag, with no code
      change. Auto ads (or ad units) also have to be switched on in AdSense
      before any ads appear.
- [x] **Study guide at `/guide/`** (2026-12-13), for AdSense approval and search
      traffic. 13 static pages, about 11,800 words. All written from the
      handbook notes and question bank in this repo; the test format page was
      checked against gov.uk on 2026-12-13.
      - **Source lives in `scripts/guide/`**: `pages/*.html` (one article body
        each, with a JSON metadata comment on top) and `guide.css`. Run
        `node scripts/guide/build.mjs`, which writes `public/guide/*.html`,
        `public/sitemap.xml` and `public/robots.txt` and prints word counts.
        Commit both the source and the output. The Vite build only copies
        `public/`; it doesn't run the script. Edit the source, never the
        generated files.
      - Each page has its own title and meta description, one `<h1>`, a
        canonical URL, Open Graph tags and the AdSense tag. There are no manual
        ad units (Auto ads). The App Store button uses `id6812408995`.
      - **Linked from** `marketing.html` (hero and footer), the web sign-in screen
        (web only) and the Settings footer in the app. The four static pages
        now have canonical tags, because gh-pages also serves copies under
        `/public/`.
      - **Re-check** `guide/test-format-and-booking.html` against gov.uk whenever
        fees or rules change, and update its "Last checked" date.
- [ ] **Firebase authorized domains:** add `settlecitizen.app` (Authentication →
      Settings), or Google sign-in on the website fails.
- [ ] **Update store URLs** (privacy, support, account deletion, marketing) in
      App Store Connect and Play Console to `https://settlecitizen.app/...`.
