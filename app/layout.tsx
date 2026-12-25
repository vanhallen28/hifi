import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Plus_Jakarta_Sans } from "next/font/google";
import { getContent, getAdSettings } from "@/lib/data";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-jakarta",
});

const SITE_URL = "https://www.internetbandung.com";
const GSC_CODE: string = "";       // kode verifikasi Search Console (metode HTML tag). "" kalau pakai DNS.

const FALLBACK_TITLE = "hifi — Internet rumah tanpa drama";
const FALLBACK_DESC = "Internet rumah fiber & 5G. Ngebut buat seisi rumah, tanpa drama. Cek coverage & langganan lewat WhatsApp.";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const title = content.extra.seo?.title?.trim() || FALLBACK_TITLE;
  const description = content.extra.seo?.description?.trim() || FALLBACK_DESC;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: { title, description, url: SITE_URL, siteName: "hifi", locale: "id_ID", type: "website" },
    twitter: { card: "summary_large_image", title, description },
    ...(GSC_CODE ? { verification: { google: GSC_CODE } } : {}),
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Pixel & tag dikelola dari admin -> modul Iklan & Ads (hanya master)
  const ads = await getAdSettings();
  const gtagId = ads.ga4_id || ads.google_ads_id;

  return (
    <html lang="id" className={jakarta.variable}>
      <body>
        {/* Google Tag Manager (noscript) */}
        {ads.gtm_id ? (
          <noscript>
            <iframe src={`https://www.googletagmanager.com/ns.html?id=${ads.gtm_id}`}
              height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
          </noscript>
        ) : null}

        {children}

        {/* Google Analytics 4 / Google Ads (gtag.js) */}
        {gtagId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} strategy="afterInteractive" />
            <Script id="gtag-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                ${ads.ga4_id ? `gtag('config', '${ads.ga4_id}');` : ""}
                ${ads.google_ads_id ? `gtag('config', '${ads.google_ads_id}');` : ""}
              `}
            </Script>
          </>
        ) : null}

        {/* Google Tag Manager */}
        {ads.gtm_id ? (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${ads.gtm_id}');`}
          </Script>
        ) : null}

        {/* Meta Pixel */}
        {ads.meta_pixel ? (
          <>
            <Script id="fb-pixel" strategy="afterInteractive">
              {`
                !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
                n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,
                'script','https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${ads.meta_pixel}');
                fbq('track', 'PageView');
              `}
            </Script>
            <noscript>
              <img height="1" width="1" style={{ display: "none" }} alt=""
                src={`https://www.facebook.com/tr?id=${ads.meta_pixel}&ev=PageView&noscript=1`} />
            </noscript>
          </>
        ) : null}

        {/* TikTok Pixel */}
        {ads.tiktok_pixel ? (
          <Script id="tiktok-pixel" strategy="afterInteractive">
            {`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript";n.async=!0;n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};ttq.load('${ads.tiktok_pixel}');ttq.page();}(window,document,'ttq');`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
