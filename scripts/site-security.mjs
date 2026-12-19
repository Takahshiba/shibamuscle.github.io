import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const ADSENSE_CLIENT_ID = "ca-pub-2819086765117537";
const ANALYTICS_ID = "G-D9K58THBFM";
const appVersion = createHash("sha256").update(readFileSync("app.js")).digest("hex").slice(0, 10);
const tagManager = "https://www.googletagmanager.com";
const adsense = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";

export const adSlotScript = `
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        `;

export function scriptHash(code) {
    return `'sha256-${createHash("sha256").update(code).digest("base64")}'`;
}

// GitHub Pages serves the same document to every visitor. Hash only the trusted
// templates here, never scripts discovered in the assembled page or source data.
export function pageSecurity({ ads, redirectTo, file, nested, layout = "" }) {
    if (redirectTo && redirectTo !== "/" && !/^(kg|lb)_[a-z0-9-]+\.html$/.test(redirectTo)) {
        throw new Error(`Unexpected redirect target for ${file}`);
    }
    const redirect = redirectTo
        ? `window.location.replace(${JSON.stringify(redirectTo)} + window.location.search + window.location.hash);`
        : "";
    const app = `${nested ? "../" : ""}app.js?v=${appVersion}`;
    if (layout && !/^[a-z0-9-]+\.js\?v=[a-f0-9]{12}$/.test(layout)) throw new Error("Unexpected layout asset");
    const assets = layout ? [`${nested ? "../" : ""}assets/layout/${layout}`, app] : [app];
    // Dynamic scripts with async=false load in parallel and execute in order.
    // Only these build-time paths participate in the trusted page bootstrap.
    // Keep the UI independent of extensions that filter advertising or analytics code.
    const appLoader = redirect ? "" :
        `for(const src of ${JSON.stringify(assets)}){const s=document.createElement("script");s.async=false;s.src=src;document.head.append(s)}`;
    const bootstrap = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${ANALYTICS_ID}');
      (() => {
        function load(src, anonymous = false) {
          const script = document.createElement("script");
          script.async = true;
          if (anonymous) script.crossOrigin = "anonymous";
          script.src = src;
          document.head.append(script);
        }
        load("${tagManager}/gtag/js?id=${ANALYTICS_ID}");${ads ? `
        load("${adsense}?client=${ADSENSE_CLIENT_ID}", true);` : ""}
      })();
    `.trim().replace(/\s*\n\s*/g, "");

    // Hosts are a fallback for browsers without strict-dynamic. AdSense loads
    // its own frames and measurement resources from variable HTTPS origins.
    const scripts = [scriptHash(bootstrap), "'strict-dynamic'", "'self'", `${tagManager}/gtag/js`];
    scripts.push(scriptHash(redirect || appLoader));
    if (ads) scripts.push(scriptHash(adSlotScript), adsense);
    const policy = [
        "default-src 'none'",
        `base-uri ${file === "404.html" ? "'self'" : "'none'"}`,
        "object-src 'none'",
        "form-action 'none'",
        "upgrade-insecure-requests",
        `script-src ${scripts.join(" ")}`,
        "script-src-attr 'none'",
        "manifest-src 'self'",
        "font-src 'self' https://fonts.gstatic.com",
        ads ? "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'" : "style-src 'self' https://fonts.googleapis.com",
        ...(file === "index.html" ? ["style-src-attr 'unsafe-inline'"] : []),
        ...(ads ? [
            "frame-src https:",
            "img-src 'self' https: data: blob:",
            "connect-src 'self' https:",
            "worker-src 'self' blob:"
        ] : [
            "frame-src 'none'",
            "worker-src 'none'",
            `img-src 'self' ${tagManager} https://*.google-analytics.com`,
            // The Google tag sends a separate measurement request here even on pages without ads.
            `connect-src 'self' ${tagManager} https://*.google-analytics.com https://*.analytics.google.com https://*.google.com https://stats.g.doubleclick.net/g/collect`
        ])
    ].join("; ");
    return { policy, appLoader, bootstrap, redirect };
}
