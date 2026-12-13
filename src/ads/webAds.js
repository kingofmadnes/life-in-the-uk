/* ============================================================
   WEB ADS (AdSense): website only, never the native apps.

   The AdSense tag is in index.html only in the website build (see
   adsenseForWeb in vite.config.js), and it starts with ad requests
   paused. This file resumes them once Firebase has said who is signed
   in, and only if that person is not a premium account
   (isPremiumAccount in entitlement.js, the same list the native apps
   treat as "paid"). If a premium account signs in after ads have
   loaded, requests pause again and the `no-ads` class hides what is
   already on the page.

   The native apps use AdMob through src/ads/ads.js instead.
   ============================================================ */

import { Capacitor } from "@capacitor/core";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase.js";
import { isPremiumAccount } from "../entitlement.js";

const CSS =
  "html.no-ads ins.adsbygoogle, html.no-ads .google-auto-placed" +
  " { display: none !important; }";

export function startWebAds() {
  if (Capacitor.isNativePlatform() || !window.__webAds) return;

  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  const apply = () => {
    const premium = isPremiumAccount();
    document.documentElement.classList.toggle("no-ads", premium);
    (window.adsbygoogle = window.adsbygoogle || []).pauseAdRequests = premium ? 1 : 0;
  };

  // Fires once on subscribe (restored session or null), then on every
  // sign-in and sign-out. Until then, requests stay paused.
  if (auth) onAuthStateChanged(auth, apply);
  else apply();
}
