"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Content, Pkg, Extra, AdSettings, AdCampaign } from "@/lib/types";

type Lead = { id: string; created_at: string; name: string; whatsapp: string; address: string; city: string; paket: string };

// Normalisasi daftar gambar hero → bentuk {image,page}. Tahan format lama (string[]).
type RawSlide = string | { image?: string; page?: number };
function normHeroSlides(raw: unknown): { image: string; page: number }[] {
  const arr: RawSlide[] = Array.isArray(raw) ? raw : [];
  return arr.map((s, i) => (typeof s === "string" ? { image: s, page: i + 1 } : { image: s.image || "", page: Number(s.page) || i + 1 }));
}

/* ---------- icons ---------- */
const IcHome = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg>);
const IcImage = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>);
const IcTag = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7.2-7.2a2 2 0 0 1-.6-1.4V4a1 1 0 0 1 1-1h8a2 2 0 0 1 1.4.6l7.4 7.4a2 2 0 0 1 0 2.4z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>);
const IcGear = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>);
const IcExternal = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><path d="M15 3h6v6M10 14 21 3" /></svg>);
const IcLogout = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></svg>);
const IcCheck = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>);
const IcEye = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>);
const IcWA = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 0 1 12.6-11.3" /></svg>);
const IcGrid = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 2v20M2 12h20" /></svg>);
const IcInfo = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>);
const IcList = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>);
const IcMap = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>);
const IcCols = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="18" rx="1" /><rect x="14" y="3" width="7" height="18" rx="1" /></svg>);
const IcUsers = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>);
const IcAds = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h2l3.3 3.3a1 1 0 0 0 1.7-.7V7.4a1 1 0 0 0-1.7-.7L6 10H4a1 1 0 0 0-1 1z" /><path d="M15.5 8.5a4 4 0 0 1 0 7M18.5 5.5a8 8 0 0 1 0 13" /></svg>);

const rupiah = (n: number) => "Rp" + (Number(n) || 0).toLocaleString("id-ID");
const ICON_OPTS = [
  { v: "zap", label: "Petir" }, { v: "wifi", label: "WiFi" }, { v: "shield", label: "Perisai" },
  { v: "headset", label: "Headset" }, { v: "star", label: "Bintang" }, { v: "check", label: "Centang" },
  { v: "pin", label: "Pin" }, { v: "wa", label: "WhatsApp" },
];
const selStyle: React.CSSProperties = { width: "100%", padding: "11px 12px", borderRadius: "12px", border: "1.5px solid #e7ddd5", background: "#fff", font: "inherit", color: "inherit" };

type Panel = "home" | "hero" | "paket" | "konten" | "coverage" | "footer" | "leads" | "ads" | "set";
const TITLES: Record<Panel, [string, string]> = {
  home: ["Ringkasan", "Selamat datang kembali, Admin."],
  hero: ["Hero", "Slider, teks, widget & form pendaftaran."],
  paket: ["Paket & Harga", "Judul bagian + brosur paket."],
  konten: ["Konten Halaman", "Benefit, langkah, statistik, testimoni & CTA."],
  coverage: ["Coverage & Kota", "Judul coverage + daftar kota."],
  footer: ["Footer", "Deskripsi, kolom tautan & copyright."],
  leads: ["Pendaftar / Leads", "Data pelanggan yang mengisi form."],
  ads: ["Iklan & Ads", "Pixel/tag & kampanye — khusus master."],
  set: ["Pengaturan", "Nomor WhatsApp, promo & lainnya."],
};

function highlight(head: string, hl: string) {
  const h = head || ""; const key = (hl || "").trim();
  if (!key) return <>{h}</>;
  const i = h.toLowerCase().indexOf(key.toLowerCase());
  if (i < 0) return <>{h}</>;
  return (<>{h.slice(0, i)}<span className="hl">{h.slice(i, i + key.length)}</span>{h.slice(i + key.length)}</>);
}

export default function AdminApp({ initial, email }: { initial: Content; email: string }) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>("home");
  const [hero, setHero] = useState(initial.hero);
  const [pkgs, setPkgs] = useState<Pkg[]>(initial.packages);
  const [wa, setWa] = useState(initial.settings.wa);
  const [promo, setPromo] = useState(initial.settings.promo);
  const [hours, setHours] = useState(initial.settings.hours);
  const [extra, setExtra] = useState<Extra>(() => {
    const e = structuredClone(initial.extra);
    e.heroSlides = normHeroSlides(e.heroSlides);
    return e;
  });
  const [miniDur, setMiniDur] = useState<1 | 6 | 12>(1);
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const avatar = (email || "A").charAt(0).toUpperCase();
  const isMaster = (email || "").trim().toLowerCase() === "master@hifi.com";
  const upd = (fn: (e: Extra) => void) => setExtra((prev) => { const c = structuredClone(prev); fn(c); return c; });

  const setPkg = (i: number, patch: Partial<Pkg>) =>
    setPkgs((prev) => prev.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  const setPrice = (i: number, d: 1 | 6 | 12, v: string) =>
    setPkgs((prev) => prev.map((p, idx) => idx === i ? { ...p, price: { ...p.price, [d]: parseInt(v.replace(/[^0-9]/g, "")) || 0 } } : p));
  const setPopular = (i: number, on: boolean) =>
    setPkgs((prev) => prev.map((p, idx) => ({ ...p, pop: on ? idx === i : idx === i ? false : p.pop })));
  const addPkg = () => setPkgs((prev) => [...prev, { name: "Paket baru", speed: "100 Mbps", pop: false, price: { 1: 0, 6: 0, 12: 0 }, features: ["Fitur 1", "Fitur 2"] }]);
  const delPkg = (i: number) => setPkgs((prev) => prev.filter((_, idx) => idx !== i));

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 2600); };

  const uploadImage = async (file: File): Promise<string | null> => {
    if (file.size > 5 * 1024 * 1024) { showToast("Ukuran gambar maksimal 5MB"); return null; }
    try {
      const supabase = createClient();
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `img/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const up = await supabase.storage.from("media").upload(path, file, { cacheControl: "3600", upsert: false });
      if (up.error) { showToast("Upload gagal: " + up.error.message); return null; }
      return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
    } catch {
      showToast("Upload gagal — pastikan bucket 'media' sudah dibuat & publik.");
      return null;
    }
  };
  const uploadAward = async (i: number, file: File) => {
    const url = await uploadImage(file);
    if (url) { upd((c) => { c.awards.items[i].image = url; }); showToast("Logo terupload — klik Publish"); }
  };
  const uploadSlide = async (file: File) => {
    if ((extra.heroSlides || []).length >= 7) { showToast("Maksimal 7 gambar"); return; }
    setUploading(true);
    const url = await uploadImage(file);
    if (url) { upd((c) => { c.heroSlides = [...(c.heroSlides || []), { image: url, page: (c.heroSlides?.length || 0) + 1 }]; }); showToast("Gambar terupload — klik Publish"); }
    setUploading(false);
  };

  // Leads (Point 3)
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const loadLeads = async () => {
    setLeadsLoading(true);
    try {
      const sb = createClient();
      const { data } = await sb.from("leads").select("*").order("created_at", { ascending: false }).limit(500);
      setLeads((data as Lead[]) || []);
    } catch { /* tabel mungkin belum dibuat */ }
    setLeadsLoading(false);
  };
  const delLead = async (id: string) => {
    try {
      const sb = createClient();
      await sb.from("leads").delete().eq("id", id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
      showToast("Data dihapus");
    } catch { showToast("Gagal menghapus"); }
  };
  useEffect(() => { if (panel === "leads") loadLeads(); /* eslint-disable-next-line */ }, [panel]);

  // ===== Analitik dashboard (angka nyata + rentang tanggal) =====
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
  const [range, setRange] = useState<{ from: string; to: string }>({ from: fmt(daysAgo(29)), to: fmt(new Date()) });
  const [stats, setStats] = useState<{ visits: number; wa: number; leads: number }>({ visits: 0, wa: 0, leads: 0 });
  const [daily, setDaily] = useState<{ date: string; v: number; w: number }[]>([]);
  const [statsLoading, setStatsLoading] = useState(false);
  const statsReq = useRef(0);
  const setPreset = (n: number) => setRange({ from: fmt(daysAgo(n - 1)), to: fmt(new Date()) });

  const loadStats = async () => {
    const reqId = ++statsReq.current;
    setStatsLoading(true);
    try {
      const sb = createClient();
      const fromISO = new Date(range.from + "T00:00:00").toISOString();
      const toISO = new Date(range.to + "T23:59:59.999").toISOString();
      const [evRes, leadRes] = await Promise.all([
        sb.from("events").select("created_at,type").gte("created_at", fromISO).lte("created_at", toISO).order("created_at").limit(50000),
        sb.from("leads").select("id", { count: "exact", head: true }).gte("created_at", fromISO).lte("created_at", toISO),
      ]);
      if (reqId !== statsReq.current) return; // balapan request: abaikan hasil lama
      const evs = (evRes.data as { created_at: string; type: string }[]) || [];
      const byDay: Record<string, { v: number; w: number }> = {};
      const d0 = new Date(range.from + "T00:00:00"), d1 = new Date(range.to + "T00:00:00");
      for (let d = new Date(d0); d <= d1; d.setDate(d.getDate() + 1)) byDay[fmt(d)] = { v: 0, w: 0 };
      let visits = 0, wa = 0;
      for (const e of evs) {
        const key = (e.created_at || "").slice(0, 10);
        if (!byDay[key]) byDay[key] = { v: 0, w: 0 };
        if (e.type === "visit") { visits++; byDay[key].v++; }
        else if (e.type === "wa_click") { wa++; byDay[key].w++; }
      }
      setStats({ visits, wa, leads: leadRes.count || 0 });
      setDaily(Object.keys(byDay).sort().map((date) => ({ date, v: byDay[date].v, w: byDay[date].w })));
    } catch { if (reqId === statsReq.current) { setStats({ visits: 0, wa: 0, leads: 0 }); setDaily([]); } }
    if (reqId === statsReq.current) setStatsLoading(false);
  };

  // muat saat buka Ringkasan / ganti rentang
  useEffect(() => { if (panel === "home") loadStats(); /* eslint-disable-next-line */ }, [panel, range.from, range.to]);
  // realtime: event baru → segarkan (debounce 1,5 dtk)
  useEffect(() => {
    if (panel !== "home") return;
    let t: ReturnType<typeof setTimeout> | null = null;
    const sb = createClient();
    const ch = sb.channel("admin-events")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "events" }, () => {
        if (t) clearTimeout(t);
        t = setTimeout(() => { loadStats(); }, 1500);
      })
      .subscribe();
    return () => { if (t) clearTimeout(t); try { sb.removeChannel(ch); } catch { /* abaikan */ } };
    /* eslint-disable-next-line */
  }, [panel, range.from, range.to]);

  // ===== Iklan & Ads (khusus master@hifi.com) =====
  const [adSettings, setAdSettings] = useState<AdSettings>({ ga4_id: "", google_ads_id: "", google_ads_label: "", meta_pixel: "", gtm_id: "", tiktok_pixel: "" });
  const [adSaving, setAdSaving] = useState(false);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [adsLoading, setAdsLoading] = useState(false);
  const setAd = (patch: Partial<AdSettings>) => setAdSettings((p) => ({ ...p, ...patch }));

  const loadAds = async () => {
    setAdsLoading(true);
    try {
      const sb = createClient();
      const [sRes, cRes] = await Promise.all([
        sb.from("ad_settings").select("*").eq("id", 1).single(),
        sb.from("ad_campaigns").select("*").order("created_at", { ascending: false }).limit(200),
      ]);
      if (sRes.data) setAdSettings({
        ga4_id: sRes.data.ga4_id || "", google_ads_id: sRes.data.google_ads_id || "",
        google_ads_label: sRes.data.google_ads_label || "", meta_pixel: sRes.data.meta_pixel || "",
        gtm_id: sRes.data.gtm_id || "", tiktok_pixel: sRes.data.tiktok_pixel || "",
      });
      setCampaigns((cRes.data as AdCampaign[]) || []);
    } catch { /* tabel belum dibuat / bukan master */ }
    setAdsLoading(false);
  };
  useEffect(() => { if (panel === "ads" && isMaster) loadAds(); /* eslint-disable-next-line */ }, [panel]);

  const saveAdSettings = async () => {
    setAdSaving(true);
    try {
      const sb = createClient();
      const { error } = await sb.from("ad_settings").upsert({ id: 1, ...adSettings });
      if (error) showToast("Gagal: " + error.message);
      else showToast("Pixel & tag tersimpan — tayang di situs");
    } catch { showToast("Gagal menyimpan pixel & tag."); }
    setAdSaving(false);
  };
  const addCampaign = async () => {
    try {
      const sb = createClient();
      const { data, error } = await sb.from("ad_campaigns").insert({ name: "Kampanye baru", platform: "google", status: "draft" }).select().single();
      if (error) { showToast("Gagal menambah: " + error.message); return; }
      setCampaigns((prev) => [data as AdCampaign, ...prev]);
      showToast("Kampanye ditambahkan");
    } catch { showToast("Gagal menambah kampanye."); }
  };
  const setCamp = (i: number, patch: Partial<AdCampaign>) =>
    setCampaigns((prev) => prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  const saveCampaign = async (i: number) => {
    const c = campaigns[i];
    try {
      const sb = createClient();
      const { error } = await sb.from("ad_campaigns").update({
        platform: c.platform, name: c.name, status: c.status, objective: c.objective,
        budget: Number(c.budget) || 0, spend: Number(c.spend) || 0,
        start_date: c.start_date || null, end_date: c.end_date || null,
        landing_url: c.landing_url, utm_source: c.utm_source, utm_medium: c.utm_medium,
        utm_campaign: c.utm_campaign, utm_content: c.utm_content, notes: c.notes,
      }).eq("id", c.id);
      if (error) showToast("Gagal: " + error.message);
      else showToast("Kampanye tersimpan");
    } catch { showToast("Gagal menyimpan kampanye."); }
  };
  const delCampaign = async (i: number) => {
    const c = campaigns[i];
    try {
      const sb = createClient();
      await sb.from("ad_campaigns").delete().eq("id", c.id);
      setCampaigns((prev) => prev.filter((_, idx) => idx !== i));
      showToast("Kampanye dihapus");
    } catch { showToast("Gagal menghapus."); }
  };
  const utmUrl = (c: AdCampaign) => {
    const base = (c.landing_url || "").trim() || "https://www.internetbandung.com";
    const p = new URLSearchParams();
    if (c.utm_source) p.set("utm_source", c.utm_source);
    if (c.utm_medium) p.set("utm_medium", c.utm_medium);
    if (c.utm_campaign) p.set("utm_campaign", c.utm_campaign);
    if (c.utm_content) p.set("utm_content", c.utm_content);
    const qs = p.toString();
    return qs ? base + (base.includes("?") ? "&" : "?") + qs : base;
  };
  const copyText = (txt: string) => { try { navigator.clipboard?.writeText(txt); showToast("Disalin ke clipboard"); } catch { showToast("Gagal menyalin"); } };

  const publish = async () => {
    setSaving(true);
    const supabase = createClient();
    try {
      const cleanPkgs = pkgs.map((p, i) => ({
        name: p.name, speed: p.speed, is_popular: p.pop,
        price_1: p.price[1], price_6: p.price[6], price_12: p.price[12],
        features: p.features.map((f) => f.trim()).filter(Boolean), sort_order: i,
      }));
      const cleanExtra: Extra = structuredClone(extra);
      cleanExtra.trust = cleanExtra.trust.map((t) => t.trim()).filter(Boolean);
      cleanExtra.coverage.cities = cleanExtra.coverage.cities.map((c) => c.trim()).filter(Boolean);

      const heroRes = await supabase.from("hero").upsert({
        id: 1, badge: hero.badge, headline: hero.head, highlight: hero.hl, subheadline: hero.sub, cta_label: hero.cta,
      });
      const setRes = await supabase.from("site_settings").upsert({
        id: 1, wa_number: wa, promo_text: promo, hours, data: cleanExtra,
      });
      const delRes = await supabase.from("packages").delete().not("id", "is", null);
      const insRes = await supabase.from("packages").insert(cleanPkgs);

      const err = heroRes.error || setRes.error || delRes.error || insRes.error;
      setSaving(false);
      if (err) { showToast("Gagal menyimpan: " + err.message); return; }
      showToast("Perubahan tersimpan & tayang");
      router.refresh();
    } catch {
      setSaving(false);
      showToast("Gagal menyimpan — cek koneksi Supabase.");
    }
  };

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login"); router.refresh();
  };

  const navItem = (p: Panel, icon: ReactNode, label: string) => (
    <button className={"nav-item" + (panel === p ? " active" : "")} onClick={() => setPanel(p)}>{icon}{label}</button>
  );

  return (
    <div id="app">
      <div className="layout">
        <aside className="side">
          <div className="brand"><img src="/hifi-logo.svg" alt="indosat hifi fiber" style={{ height: 44, width: "auto", display: "block" }} /></div>
          {navItem("home", <IcHome />, "Ringkasan")}
          {navItem("hero", <IcImage />, "Hero")}
          {navItem("paket", <IcTag />, "Paket & Harga")}
          {navItem("konten", <IcList />, "Konten Halaman")}
          {navItem("coverage", <IcMap />, "Coverage & Kota")}
          {navItem("footer", <IcCols />, "Footer")}
          {navItem("leads", <IcUsers />, "Pendaftar")}
          {isMaster && navItem("ads", <IcAds />, "Iklan & Ads")}
          {navItem("set", <IcGear />, "Pengaturan")}
          <div className="side-foot">
            <a className="nav-item" href="/" target="_blank"><IcExternal />Lihat situs</a>
            <button className="nav-item" onClick={logout}><IcLogout />Keluar</button>
          </div>
        </aside>

        <div className="main">
          <div className="topbar">
            <div>
              <h1>{TITLES[panel][0]}</h1>
              <div className="sub">{TITLES[panel][1]}</div>
            </div>
            <div className="top-actions">
              <button className="btn btn-primary" onClick={publish} disabled={saving}>
                <IcCheck /> {saving ? "Menyimpan…" : "Publish perubahan"}
              </button>
              <div className="avatar">{avatar}</div>
            </div>
          </div>

          <div className="content">
            {/* HOME */}
            {panel === "home" && (
              <div className="panel active">
                {/* Kontrol rentang tanggal (kalender) */}
                <div className="range-bar">
                  <div className="range-presets">
                    <button className="rp" onClick={() => setPreset(1)}>Hari ini</button>
                    <button className="rp" onClick={() => setPreset(7)}>7 hari</button>
                    <button className="rp" onClick={() => setPreset(30)}>30 hari</button>
                    <button className="rp" onClick={() => setPreset(90)}>90 hari</button>
                  </div>
                  <div className="range-dates">
                    <input type="date" value={range.from} max={range.to} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} />
                    <span className="arrow">→</span>
                    <input type="date" value={range.to} min={range.from} max={fmt(new Date())} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} />
                    <button className="btn btn-soft" onClick={loadStats} disabled={statsLoading}>{statsLoading ? "Memuat…" : "⟳ Segarkan"}</button>
                  </div>
                </div>

                <div className="stat-grid">
                  <div className="stat-card"><div className="ic"><IcEye /></div><b>{statsLoading ? "…" : stats.visits.toLocaleString("id-ID")}</b><span>kunjungan</span></div>
                  <div className="stat-card"><div className="ic"><IcWA /></div><b>{statsLoading ? "…" : stats.wa.toLocaleString("id-ID")}</b><span>klik WhatsApp</span></div>
                  <div className="stat-card"><div className="ic"><IcUsers /></div><b>{statsLoading ? "…" : stats.leads.toLocaleString("id-ID")}</b><span>pendaftar (form)</span></div>
                  <div className="stat-card"><div className="ic"><IcTag /></div><b>{pkgs.length}</b><span>paket aktif</span></div>
                  <div className="stat-card"><div className="ic"><IcGrid /></div><b>{extra.coverage.cities.length}</b><span>kota coverage</span></div>
                </div>

                {/* Grafik tren harian */}
                <div className="box" style={{ marginBottom: "24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px", flexWrap: "wrap", gap: "8px" }}>
                    <h2 style={{ margin: 0 }}>Tren harian</h2>
                    <div className="chart-legend"><span className="lg v">Kunjungan</span><span className="lg w">Klik WA</span></div>
                  </div>
                  <div className="hint">Rentang {range.from} s/d {range.to}. Diperbarui otomatis saat ada aktivitas baru.</div>
                  {daily.length === 0 || daily.every((d) => d.v === 0 && d.w === 0) ? (
                    <p style={{ color: "#8a8290", padding: "18px 0", margin: 0 }}>Belum ada data pada rentang ini. Angka muncul saat ada kunjungan / klik WhatsApp. Pastikan tabel <b>events</b> sudah dibuat (lihat SQL yang disertakan).</p>
                  ) : (() => {
                    const max = Math.max(1, ...daily.map((x) => Math.max(x.v, x.w)));
                    return (
                      <div className="chart">
                        {daily.map((d) => (
                          <div className="col" key={d.date} title={`${d.date}\nKunjungan: ${d.v}\nKlik WA: ${d.w}`}>
                            <div className="bars">
                              <i className="bar v" style={{ height: Math.round((d.v / max) * 100) + "%" }}></i>
                              <i className="bar w" style={{ height: Math.round((d.w / max) * 100) + "%" }}></i>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                <div className="banner">
                  <IcInfo />
                  Angka <b>kunjungan</b>, <b>klik WhatsApp</b> &amp; <b>pendaftar</b> kini nyata — dihitung dari aktivitas pengunjung sesuai rentang tanggal. Pakai kalender di atas untuk menarik data ke belakang. Semua konten landing tetap bisa diedit lalu klik <b>Publish</b>.
                </div>
                <div className="quick">
                  <a onClick={() => setPanel("hero")}><div className="ic"><IcImage /></div><div><b>Edit Hero</b><p>Headline, subjudul, badge, tombol &amp; trust chips.</p></div></a>
                  <a onClick={() => setPanel("paket")}><div className="ic"><IcTag /></div><div><b>Paket &amp; Harga</b><p>Judul bagian + brosur paket.</p></div></a>
                  <a onClick={() => setPanel("konten")}><div className="ic"><IcList /></div><div><b>Konten Halaman</b><p>Benefit, langkah, statistik, testimoni, CTA.</p></div></a>
                  <a onClick={() => setPanel("coverage")}><div className="ic"><IcMap /></div><div><b>Coverage &amp; Kota</b><p>Judul + daftar kota.</p></div></a>
                  <a onClick={() => setPanel("footer")}><div className="ic"><IcCols /></div><div><b>Footer</b><p>Deskripsi, kolom tautan, copyright.</p></div></a>
                </div>
              </div>
            )}

            {/* HERO */}
            {panel === "hero" && (
              <div className="panel active">
                <div className="editor">
                  <div className="box">
                    <h2>Konten Hero</h2>
                    <div className="hint">Bagian paling atas landing page. Perubahan langsung terlihat di preview.</div>
                    <div className="field"><label>Badge / eyebrow</label>
                      <input value={hero.badge} onChange={(e) => setHero({ ...hero, badge: e.target.value })} /></div>
                    <div className="field"><label>Headline</label>
                      <input value={hero.head} onChange={(e) => setHero({ ...hero, head: e.target.value })} /></div>
                    <div className="field"><label>Kata yang di-highlight (magenta)</label>
                      <input value={hero.hl} onChange={(e) => setHero({ ...hero, hl: e.target.value })} /></div>
                    <div className="field"><label>Subjudul</label>
                      <textarea rows={3} value={hero.sub} onChange={(e) => setHero({ ...hero, sub: e.target.value })} /></div>
                    <div className="field"><label>Teks tombol utama</label>
                      <input value={hero.cta} onChange={(e) => setHero({ ...hero, cta: e.target.value })} /></div>
                    <div className="field"><label>Trust chips (satu per baris)</label>
                      <textarea rows={3} value={extra.trust.join("\n")} onChange={(e) => upd((c) => { c.trust = e.target.value.split("\n"); })} /></div>
                    <div className="field">
                      <label>Gambar hero — bisa beberapa (maksimal 7, geser otomatis)</label>
                      <div className="hint" style={{ margin: "0 0 10px" }}>Isi 1 gambar untuk banner statis, atau beberapa (maks 7) untuk slider otomatis. Atur urutan tampil lewat kolom <b>Halaman</b> (mis. gambar A = 1, gambar B = 2…). Kosong = tampil 1 gambar bawaan. Ideal 2880×886 px.</div>
                      {(extra.heroSlides || []).length > 0 && (
                        <div style={{ display: "flex", gap: "8px", alignItems: "center", margin: "0 0 4px", fontSize: ".78rem", color: "#a79fa9", fontWeight: 700 }}>
                          <span style={{ width: "100px", flex: "none" }}>Preview</span>
                          <span style={{ flex: 1 }}>URL gambar</span>
                          <span style={{ width: "92px", flex: "none" }}>Halaman</span>
                          <span style={{ width: "40px", flex: "none" }}></span>
                        </div>
                      )}
                      {(extra.heroSlides || []).map((s, i) => (
                        <div key={i} style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
                          <img src={s.image} alt="" style={{ width: "100px", height: "38px", objectFit: "cover", borderRadius: "8px", border: "1px solid #ece3db", flex: "none", background: "#f4ede7" }} />
                          <input style={{ flex: 1 }} value={s.image} onChange={(e) => upd((c) => { c.heroSlides[i].image = e.target.value; })} placeholder="URL gambar" />
                          <div style={{ flex: "none", width: "92px" }}>
                            <input type="number" min={1} max={7} value={s.page} title="Halaman / urutan tampil"
                              onChange={(e) => upd((c) => { c.heroSlides[i].page = parseInt(e.target.value) || 1; })} />
                          </div>
                          <button className="btn btn-danger" title="Hapus gambar" onClick={() => upd((c) => { c.heroSlides.splice(i, 1); })}>×</button>
                        </div>
                      ))}
                      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "4px" }}>
                        {(extra.heroSlides || []).length < 7 ? (
                          <>
                            <label className="btn btn-soft" style={{ display: "inline-flex", cursor: uploading ? "default" : "pointer" }}>
                              {uploading ? "Mengupload…" : "⬆ Upload gambar"}
                              <input type="file" accept="image/*" style={{ display: "none" }} disabled={uploading}
                                onChange={(e) => { const f = e.target.files?.[0]; e.currentTarget.value = ""; if (f) uploadSlide(f); }} />
                            </label>
                            <button className="btn btn-soft" onClick={() => upd((c) => { c.heroSlides = [...(c.heroSlides || []), { image: "", page: (c.heroSlides?.length || 0) + 1 }]; })}>+ Tambah via URL</button>
                          </>
                        ) : (<div className="hint" style={{ margin: 0 }}>Maksimal 7 gambar tercapai.</div>)}
                      </div>
                    </div>
                    <div className="field"><label>Durasi per slide (detik)</label>
                      <input type="number" min={2} value={extra.heroInterval} style={{ maxWidth: "140px" }}
                        onChange={(e) => upd((c) => { c.heroInterval = parseInt(e.target.value) || 5; })} /></div>
                    <div className="hint" style={{ marginTop: "-6px", marginBottom: "8px" }}>Banner tampil full-width. Nyalakan overlay di bawah bila gambarmu polos (tanpa teks bawaan).</div>
                    <div className="field"><label>Widget — judul (di atas kolom cari)</label>
                      <input value={extra.widget.label} onChange={(e) => upd((c) => { c.widget.label = e.target.value; })} /></div>
                    <div className="field"><label>Widget — placeholder kolom cari</label>
                      <input value={extra.widget.placeholder} onChange={(e) => upd((c) => { c.widget.placeholder = e.target.value; })} /></div>
                    <label className="switch" style={{ display: "flex", margin: "8px 0" }}>
                      <input type="checkbox" checked={extra.heroShowText} onChange={(e) => upd((c) => { c.heroShowText = e.target.checked; })} /><span className="track"></span>Tampilkan teks hero (judul &amp; subjudul)</label>
                    <label className="switch" style={{ display: "flex", margin: "8px 0" }}>
                      <input type="checkbox" checked={extra.heroShowWidget} onChange={(e) => upd((c) => { c.heroShowWidget = e.target.checked; })} /><span className="track"></span>Tampilkan widget cek coverage</label>
                    <label className="switch" style={{ display: "flex", margin: "8px 0" }}>
                      <input type="checkbox" checked={extra.heroShowTrust} onChange={(e) => upd((c) => { c.heroShowTrust = e.target.checked; })} /><span className="track"></span>Tampilkan trust chips</label>

                    <h2 style={{ marginTop: "22px" }}>Form pendaftaran (pop-up)</h2>
                    <div className="hint">Muncul saat pengunjung klik tombol &quot;{hero.cta || "Cek coverage"}&quot; di widget / coverage. Data masuk ke menu <b>Pendaftar</b>.</div>
                    <div className="field"><label>Judul form</label>
                      <input value={extra.leadForm.title} onChange={(e) => upd((c) => { c.leadForm.title = e.target.value; })} /></div>
                    <div className="field"><label>Subjudul form</label>
                      <textarea rows={2} value={extra.leadForm.sub} onChange={(e) => upd((c) => { c.leadForm.sub = e.target.value; })} /></div>
                    <div className="field"><label>Pesan sukses setelah kirim</label>
                      <textarea rows={2} value={extra.leadForm.success} onChange={(e) => upd((c) => { c.leadForm.success = e.target.value; })} /></div>
                  </div>
                  <div className="preview-wrap">
                    <div className="preview-label">Live preview</div>
                    <div className="frame">
                      <div className="frame-bar"><i></i><i></i><i></i><span className="url">internetbandung.com</span></div>
                      <div className="frame-body">
                        <div className="mh">
                          <span className="eyebrow">{hero.badge}</span>
                          <h3>{highlight(hero.head, hero.hl)}</h3>
                          <p>{hero.sub}</p>
                          <span className="cta">{hero.cta || "Cek coverage"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PAKET */}
            {panel === "paket" && (
              <div className="panel active">
                <div className="box" style={{ marginBottom: "18px" }}>
                  <h2>Judul bagian Paket</h2>
                  <div className="hint">Teks di atas daftar paket.</div>
                  <div className="field"><label>Eyebrow</label><input value={extra.packagesHead.eyebrow} onChange={(e) => upd((c) => { c.packagesHead.eyebrow = e.target.value; })} /></div>
                  <div className="field"><label>Judul</label><input value={extra.packagesHead.title} onChange={(e) => upd((c) => { c.packagesHead.title = e.target.value; })} /></div>
                  <div className="field"><label>Kata highlight</label><input value={extra.packagesHead.hl} onChange={(e) => upd((c) => { c.packagesHead.hl = e.target.value; })} /></div>
                  <div className="field"><label>Subjudul</label><input value={extra.packagesHead.sub} onChange={(e) => upd((c) => { c.packagesHead.sub = e.target.value; })} /></div>
                </div>
                <div className="editor">
                  <div className="box">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                      <h2 style={{ margin: 0 }}>Brosur Paket</h2>
                      <button className="btn btn-soft" onClick={addPkg}>+ Tambah paket</button>
                    </div>
                    <div className="hint">Kelola daftar paket, harga per durasi (1 / 6 / 12 bln), dan fitur.</div>
                    <div>
                      {pkgs.map((p, i) => (
                        <div className="pkg-edit" key={i}>
                          <div className="row1">
                            <div className="grow field" style={{ margin: 0 }}>
                              <label>Nama paket</label>
                              <input value={p.name} onChange={(e) => setPkg(i, { name: e.target.value })} />
                            </div>
                            <label className="switch" style={{ marginTop: "18px" }}>
                              <input type="checkbox" checked={p.pop} onChange={(e) => setPopular(i, e.target.checked)} />
                              <span className="track"></span>Populer
                            </label>
                          </div>
                          <div className="field"><label>Kecepatan</label>
                            <input value={p.speed} onChange={(e) => setPkg(i, { speed: e.target.value })} /></div>
                          <div className="two">
                            <div><span className="price-label">Harga 1 bln</span>
                              <input value={p.price[1]} onChange={(e) => setPrice(i, 1, e.target.value)} /></div>
                            <div><span className="price-label">Harga 6 bln</span>
                              <input value={p.price[6]} onChange={(e) => setPrice(i, 6, e.target.value)} /></div>
                            <div><span className="price-label">Harga 12 bln</span>
                              <input value={p.price[12]} onChange={(e) => setPrice(i, 12, e.target.value)} /></div>
                          </div>
                          <div className="field" style={{ marginTop: "12px" }}><label>Fitur (satu per baris)</label>
                            <textarea rows={4} value={p.features.join("\n")}
                              onChange={(e) => setPkg(i, { features: e.target.value.split("\n") })} /></div>
                          <button className="btn btn-danger" onClick={() => delPkg(i)}>Hapus paket</button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="preview-wrap">
                    <div className="preview-label">Live preview</div>
                    <div className="frame">
                      <div className="frame-bar"><i></i><i></i><i></i><span className="url">internetbandung.com/#paket</span></div>
                      <div className="frame-body">
                        <div className="mini-tabs">
                          {([1, 6, 12] as const).map((d) => (
                            <button key={d} className={miniDur === d ? "active" : ""} onClick={() => setMiniDur(d)}>{d} Bln</button>
                          ))}
                        </div>
                        <div className="mini-grid">
                          {pkgs.map((p, i) => (
                            <div className={"mini-pkg" + (p.pop ? " pop" : "")} key={i}>
                              {p.pop && <span className="b">Populer</span>}
                              <div className="n">{p.name}</div>
                              <div className="s">{p.speed}</div>
                              <div className="p">{rupiah(p.price[miniDur])}<span>/bln</span></div>
                              <ul>{p.features.map((f) => f.trim()).filter(Boolean).slice(0, 4).map((f, k) => (<li key={k}>{f}</li>))}</ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* KONTEN HALAMAN */}
            {panel === "konten" && (
              <div className="panel active">
                {/* Benefits */}
                <div className="box" style={{ marginBottom: "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>Benefit / Kenapa kami</h2>
                    <button className="btn btn-soft" onClick={() => upd((c) => { c.benefits.items.push({ icon: "zap", title: "Judul benefit", desc: "Deskripsi singkat." }); })}>+ Tambah kartu</button>
                  </div>
                  <div className="hint">Bagian keunggulan (grid kartu).</div>
                  <div className="two" style={{ marginTop: "6px" }}>
                    <div><span className="price-label">Eyebrow</span><input value={extra.benefits.eyebrow} onChange={(e) => upd((c) => { c.benefits.eyebrow = e.target.value; })} /></div>
                    <div><span className="price-label">Kata highlight</span><input value={extra.benefits.hl} onChange={(e) => upd((c) => { c.benefits.hl = e.target.value; })} /></div>
                  </div>
                  <div className="field"><label>Judul bagian</label><input value={extra.benefits.title} onChange={(e) => upd((c) => { c.benefits.title = e.target.value; })} /></div>
                  {extra.benefits.items.map((b, i) => (
                    <div className="pkg-edit" key={i}>
                      <div className="two">
                        <div><span className="price-label">Ikon</span>
                          <select style={selStyle} value={b.icon} onChange={(e) => upd((c) => { c.benefits.items[i].icon = e.target.value; })}>
                            {ICON_OPTS.map((o) => (<option key={o.v} value={o.v}>{o.label}</option>))}
                          </select></div>
                        <div><span className="price-label">Judul kartu</span><input value={b.title} onChange={(e) => upd((c) => { c.benefits.items[i].title = e.target.value; })} /></div>
                      </div>
                      <div className="field" style={{ marginTop: "12px" }}><label>Deskripsi</label>
                        <textarea rows={2} value={b.desc} onChange={(e) => upd((c) => { c.benefits.items[i].desc = e.target.value; })} /></div>
                      <button className="btn btn-danger" onClick={() => upd((c) => { c.benefits.items.splice(i, 1); })}>Hapus kartu</button>
                    </div>
                  ))}
                </div>

                {/* Steps */}
                <div className="box" style={{ marginBottom: "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>Cara berlangganan (langkah)</h2>
                    <button className="btn btn-soft" onClick={() => upd((c) => { c.steps.items.push({ title: "Langkah baru", desc: "Deskripsi." }); })}>+ Tambah langkah</button>
                  </div>
                  <div className="hint">Nomor langkah otomatis urut.</div>
                  <div className="two" style={{ marginTop: "6px" }}>
                    <div><span className="price-label">Eyebrow</span><input value={extra.steps.eyebrow} onChange={(e) => upd((c) => { c.steps.eyebrow = e.target.value; })} /></div>
                    <div><span className="price-label">Kata highlight</span><input value={extra.steps.hl} onChange={(e) => upd((c) => { c.steps.hl = e.target.value; })} /></div>
                  </div>
                  <div className="field"><label>Judul bagian</label><input value={extra.steps.title} onChange={(e) => upd((c) => { c.steps.title = e.target.value; })} /></div>
                  {extra.steps.items.map((s, i) => (
                    <div className="pkg-edit" key={i}>
                      <div className="field" style={{ margin: 0 }}><label>Langkah {i + 1} — judul</label><input value={s.title} onChange={(e) => upd((c) => { c.steps.items[i].title = e.target.value; })} /></div>
                      <div className="field" style={{ marginTop: "12px" }}><label>Deskripsi</label><textarea rows={2} value={s.desc} onChange={(e) => upd((c) => { c.steps.items[i].desc = e.target.value; })} /></div>
                      <button className="btn btn-danger" onClick={() => upd((c) => { c.steps.items.splice(i, 1); })}>Hapus langkah</button>
                    </div>
                  ))}
                </div>

                {/* Stats */}
                <div className="box" style={{ marginBottom: "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>Statistik</h2>
                    <button className="btn btn-soft" onClick={() => upd((c) => { c.stats.push({ value: "0", label: "label" }); })}>+ Tambah angka</button>
                  </div>
                  <div className="hint">Contoh: 25+ / kota terlayani.</div>
                  {extra.stats.map((s, i) => (
                    <div className="pkg-edit" key={i}>
                      <div className="two">
                        <div><span className="price-label">Angka</span><input value={s.value} onChange={(e) => upd((c) => { c.stats[i].value = e.target.value; })} /></div>
                        <div><span className="price-label">Label</span><input value={s.label} onChange={(e) => upd((c) => { c.stats[i].label = e.target.value; })} /></div>
                      </div>
                      <button className="btn btn-danger" onClick={() => upd((c) => { c.stats.splice(i, 1); })}>Hapus</button>
                    </div>
                  ))}
                </div>

                {/* Testimonial */}
                <div className="box" style={{ marginBottom: "18px" }}>
                  <h2>Testimoni</h2>
                  <div className="field"><label>Kutipan</label><textarea rows={3} value={extra.testimonial.quote} onChange={(e) => upd((c) => { c.testimonial.quote = e.target.value; })} /></div>
                  <div className="field"><label>Nama / atribusi</label><input value={extra.testimonial.author} onChange={(e) => upd((c) => { c.testimonial.author = e.target.value; })} /></div>
                </div>

                {/* CTA */}
                <div className="box">
                  <h2>CTA bawah</h2>
                  <div className="field"><label>Judul</label><input value={extra.cta.title} onChange={(e) => upd((c) => { c.cta.title = e.target.value; })} /></div>
                  <div className="field"><label>Subteks</label><textarea rows={2} value={extra.cta.sub} onChange={(e) => upd((c) => { c.cta.sub = e.target.value; })} /></div>
                </div>
              </div>
            )}

            {/* COVERAGE */}
            {panel === "coverage" && (
              <div className="panel active">
                <div className="box" style={{ maxWidth: "640px" }}>
                  <h2>Bagian Coverage</h2>
                  <div className="hint">Judul + daftar kota yang tampil sebagai tombol.</div>
                  <div className="two">
                    <div><span className="price-label">Eyebrow</span><input value={extra.coverage.eyebrow} onChange={(e) => upd((c) => { c.coverage.eyebrow = e.target.value; })} /></div>
                    <div><span className="price-label">Kata highlight</span><input value={extra.coverage.hl} onChange={(e) => upd((c) => { c.coverage.hl = e.target.value; })} /></div>
                  </div>
                  <div className="field"><label>Judul</label><input value={extra.coverage.title} onChange={(e) => upd((c) => { c.coverage.title = e.target.value; })} /></div>
                  <div className="field"><label>Subjudul</label><input value={extra.coverage.sub} onChange={(e) => upd((c) => { c.coverage.sub = e.target.value; })} /></div>
                  <div className="field"><label>Catatan kecil (sebelum tautan &quot;Chat kami&quot;)</label><input value={extra.coverage.note} onChange={(e) => upd((c) => { c.coverage.note = e.target.value; })} /></div>
                  <div className="field"><label>Daftar kota (satu per baris)</label>
                    <textarea rows={8} value={extra.coverage.cities.join("\n")} onChange={(e) => upd((c) => { c.coverage.cities = e.target.value.split("\n"); })} /></div>
                </div>
              </div>
            )}

            {/* FOOTER */}
            {panel === "footer" && (
              <div className="panel active">
                <div className="box" style={{ marginBottom: "18px", maxWidth: "640px" }}>
                  <h2>Footer umum</h2>
                  <div className="field"><label>Deskripsi singkat (di bawah logo)</label><textarea rows={2} value={extra.footer.desc} onChange={(e) => upd((c) => { c.footer.desc = e.target.value; })} /></div>
                  <div className="field"><label>Copyright</label><input value={extra.footer.copyright} onChange={(e) => upd((c) => { c.footer.copyright = e.target.value; })} /></div>
                </div>
                <div className="box" style={{ marginBottom: "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>Penghargaan</h2>
                    <button className="btn btn-soft" onClick={() => upd((c) => { c.awards.items.push({ image: "", label: "Nama penghargaan" }); })}>+ Tambah</button>
                  </div>
                  <div className="hint">Logo penghargaan tampil di atas footer. Upload gambar atau tempel URL. Kosongkan gambar untuk menyembunyikan item.</div>
                  <div className="field"><label>Judul bagian</label><input value={extra.awards.title} onChange={(e) => upd((c) => { c.awards.title = e.target.value; })} /></div>
                  {extra.awards.items.map((a, i) => (
                    <div className="pkg-edit" key={i}>
                      {a.image ? (<img src={a.image} alt="" style={{ height: "54px", marginBottom: "8px", display: "block" }} />) : null}
                      <label className="btn btn-soft" style={{ display: "inline-flex", cursor: "pointer", marginBottom: "8px" }}>
                        ⬆ Upload logo
                        <input type="file" accept="image/*" style={{ display: "none" }}
                          onChange={(e) => { const f = e.target.files?.[0]; e.currentTarget.value = ""; if (f) uploadAward(i, f); }} />
                      </label>
                      <div className="two">
                        <div><span className="price-label">URL gambar</span><input value={a.image} onChange={(e) => upd((c) => { c.awards.items[i].image = e.target.value; })} /></div>
                        <div><span className="price-label">Label (opsional)</span><input value={a.label} onChange={(e) => upd((c) => { c.awards.items[i].label = e.target.value; })} /></div>
                      </div>
                      <button className="btn btn-danger" onClick={() => upd((c) => { c.awards.items.splice(i, 1); })}>Hapus</button>
                    </div>
                  ))}
                </div>
                <div className="box">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>Kolom tautan</h2>
                    <button className="btn btn-soft" onClick={() => upd((c) => { c.footer.cols.push({ title: "Kolom baru", links: [{ label: "Tautan", url: "#" }] }); })}>+ Tambah kolom</button>
                  </div>
                  <div className="hint">URL boleh anchor (mis. #paket) atau tautan penuh (https://…). Tautan penuh otomatis buka tab baru.</div>
                  {extra.footer.cols.map((col, ci) => (
                    <div className="pkg-edit" key={ci}>
                      <div className="row1">
                        <div className="grow field" style={{ margin: 0 }}><label>Judul kolom</label><input value={col.title} onChange={(e) => upd((c) => { c.footer.cols[ci].title = e.target.value; })} /></div>
                        <button className="btn btn-danger" style={{ marginTop: "18px" }} onClick={() => upd((c) => { c.footer.cols.splice(ci, 1); })}>Hapus kolom</button>
                      </div>
                      {col.links.map((l, li) => (
                        <div className="two" key={li} style={{ marginTop: "10px" }}>
                          <div><span className="price-label">Label</span><input value={l.label} onChange={(e) => upd((c) => { c.footer.cols[ci].links[li].label = e.target.value; })} /></div>
                          <div><span className="price-label">URL</span>
                            <div style={{ display: "flex", gap: "6px" }}>
                              <input style={{ flex: 1 }} value={l.url} onChange={(e) => upd((c) => { c.footer.cols[ci].links[li].url = e.target.value; })} />
                              <button className="btn btn-danger" onClick={() => upd((c) => { c.footer.cols[ci].links.splice(li, 1); })}>×</button>
                            </div></div>
                        </div>
                      ))}
                      <button className="btn btn-soft" style={{ marginTop: "10px" }} onClick={() => upd((c) => { c.footer.cols[ci].links.push({ label: "Tautan", url: "#" }); })}>+ Tambah tautan</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LEADS */}
            {panel === "leads" && (
              <div className="panel active">
                <div className="box">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>Pendaftar / Leads ({leads.length})</h2>
                    <button className="btn btn-soft" onClick={loadLeads} disabled={leadsLoading}>{leadsLoading ? "Memuat…" : "⟳ Muat ulang"}</button>
                  </div>
                  <div className="hint">Data pelanggan yang mengisi form cek coverage. Terbaru di atas.</div>
                  {leads.length === 0 ? (
                    <p style={{ color: "#8a8290", padding: "20px 0" }}>{leadsLoading ? "Memuat…" : "Belum ada pendaftar. Pastikan tabel 'leads' sudah dibuat (lihat SQL yang disertakan)."}</p>
                  ) : (
                    <div style={{ overflowX: "auto" }}>
                      <table className="leads-tbl">
                        <thead><tr><th>Tanggal</th><th>Nama</th><th>WhatsApp</th><th>Kota</th><th>Paket</th><th>Alamat</th><th></th></tr></thead>
                        <tbody>
                          {leads.map((l) => (
                            <tr key={l.id}>
                              <td style={{ whiteSpace: "nowrap" }}>{new Date(l.created_at).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}</td>
                              <td>{l.name}</td>
                              <td style={{ whiteSpace: "nowrap" }}><a href={`https://wa.me/${(l.whatsapp || "").replace(/[^0-9]/g, "").replace(/^0/, "62")}`} target="_blank" rel="noopener">{l.whatsapp}</a></td>
                              <td>{l.city}</td>
                              <td>{l.paket}</td>
                              <td style={{ maxWidth: "220px" }}>{l.address}</td>
                              <td><button className="btn btn-danger" onClick={() => delLead(l.id)}>Hapus</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {/* IKLAN & ADS — khusus master */}
            {panel === "ads" && isMaster && (
              <div className="panel active">
                <div className="banner"><IcInfo /> Modul <b>Iklan &amp; Ads</b> hanya untuk akun <b>master@hifi.com</b>. Admin biasa tidak melihat menu ini.</div>

                <div className="box" style={{ maxWidth: "720px" }}>
                  <h2>Pixel &amp; Tag pelacakan</h2>
                  <div className="hint">Kode di bawah otomatis terpasang di seluruh halaman situs setelah disimpan. Kosongkan kolom untuk menonaktifkan salah satunya.</div>
                  <div className="two">
                    <div className="field"><label>Google Analytics 4</label><input value={adSettings.ga4_id} onChange={(e) => setAd({ ga4_id: e.target.value })} placeholder="G-XXXXXXXXXX" /></div>
                    <div className="field"><label>Google Ads ID</label><input value={adSettings.google_ads_id} onChange={(e) => setAd({ google_ads_id: e.target.value })} placeholder="AW-XXXXXXXXX" /></div>
                  </div>
                  <div className="two">
                    <div className="field"><label>Label konversi Google Ads (opsional)</label><input value={adSettings.google_ads_label} onChange={(e) => setAd({ google_ads_label: e.target.value })} placeholder="AbC-D_efG" /></div>
                    <div className="field"><label>Meta / Facebook Pixel ID</label><input value={adSettings.meta_pixel} onChange={(e) => setAd({ meta_pixel: e.target.value })} placeholder="1234567890123456" /></div>
                  </div>
                  <div className="two">
                    <div className="field"><label>Google Tag Manager</label><input value={adSettings.gtm_id} onChange={(e) => setAd({ gtm_id: e.target.value })} placeholder="GTM-XXXXXXX" /></div>
                    <div className="field"><label>TikTok Pixel ID</label><input value={adSettings.tiktok_pixel} onChange={(e) => setAd({ tiktok_pixel: e.target.value })} placeholder="CXXXXXXXXXXXXXXXXXX" /></div>
                  </div>
                  <button className="btn btn-primary" onClick={saveAdSettings} disabled={adSaving}>{adSaving ? "Menyimpan…" : "Simpan pixel & tag"}</button>
                </div>

                <div className="box" style={{ marginTop: "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                    <h2 style={{ margin: 0 }}>Kampanye iklan ({campaigns.length})</h2>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button className="btn btn-soft" onClick={loadAds} disabled={adsLoading}>{adsLoading ? "Memuat…" : "⟳ Muat ulang"}</button>
                      <button className="btn btn-primary" onClick={addCampaign}>+ Tambah kampanye</button>
                    </div>
                  </div>
                  <div className="hint">Catat kampanye Google / Meta / TikTok / lainnya: budget, status, jadwal, dan link UTM siap pakai untuk pelacakan.</div>
                  {campaigns.length === 0 ? (
                    <p style={{ color: "#8a8290", padding: "16px 0", margin: 0 }}>{adsLoading ? "Memuat…" : "Belum ada kampanye. Klik \u201c+ Tambah kampanye\u201d. Pastikan tabel ad_campaigns sudah dibuat (lihat migration-ads.sql)."}</p>
                  ) : campaigns.map((c, i) => (
                    <div className="camp" key={c.id}>
                      <div className="two">
                        <div className="field"><label>Nama kampanye</label><input value={c.name} onChange={(e) => setCamp(i, { name: e.target.value })} /></div>
                        <div className="field"><label>Platform</label>
                          <select style={selStyle} value={c.platform} onChange={(e) => setCamp(i, { platform: e.target.value })}>
                            <option value="google">Google Ads</option><option value="meta">Meta (FB/IG)</option><option value="tiktok">TikTok</option><option value="lainnya">Lainnya</option>
                          </select></div>
                      </div>
                      <div className="three">
                        <div className="field"><label>Status</label>
                          <select style={selStyle} value={c.status} onChange={(e) => setCamp(i, { status: e.target.value })}>
                            <option value="draft">Draft</option><option value="aktif">Aktif</option><option value="jeda">Jeda</option><option value="selesai">Selesai</option>
                          </select></div>
                        <div className="field"><label>Budget (Rp)</label><input type="number" value={c.budget} onChange={(e) => setCamp(i, { budget: Number(e.target.value) || 0 })} /></div>
                        <div className="field"><label>Terpakai (Rp)</label><input type="number" value={c.spend} onChange={(e) => setCamp(i, { spend: Number(e.target.value) || 0 })} /></div>
                      </div>
                      <div className="three">
                        <div className="field"><label>Mulai</label><input type="date" value={c.start_date || ""} onChange={(e) => setCamp(i, { start_date: e.target.value })} /></div>
                        <div className="field"><label>Selesai</label><input type="date" value={c.end_date || ""} onChange={(e) => setCamp(i, { end_date: e.target.value })} /></div>
                        <div className="field"><label>Objective</label><input value={c.objective} onChange={(e) => setCamp(i, { objective: e.target.value })} placeholder="mis. Leads / Traffic" /></div>
                      </div>
                      <div className="field"><label>Landing URL</label><input value={c.landing_url} onChange={(e) => setCamp(i, { landing_url: e.target.value })} /></div>
                      <div className="three">
                        <div className="field"><label>utm_source</label><input value={c.utm_source} onChange={(e) => setCamp(i, { utm_source: e.target.value })} placeholder="google" /></div>
                        <div className="field"><label>utm_medium</label><input value={c.utm_medium} onChange={(e) => setCamp(i, { utm_medium: e.target.value })} placeholder="cpc" /></div>
                        <div className="field"><label>utm_campaign</label><input value={c.utm_campaign} onChange={(e) => setCamp(i, { utm_campaign: e.target.value })} placeholder="promo-desember" /></div>
                      </div>
                      <div className="field"><label>Link UTM (tempel di iklan)</label>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <input readOnly value={utmUrl(c)} style={{ flex: 1 }} />
                          <button className="btn btn-soft" onClick={() => copyText(utmUrl(c))}>Salin</button>
                        </div></div>
                      <div className="field"><label>Catatan</label><textarea rows={2} value={c.notes} onChange={(e) => setCamp(i, { notes: e.target.value })} /></div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="btn btn-primary" onClick={() => saveCampaign(i)}>Simpan kampanye</button>
                        <button className="btn btn-danger" onClick={() => delCampaign(i)}>Hapus</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {panel === "set" && (
              <div className="panel active">
                <div className="box" style={{ maxWidth: "560px" }}>
                  <h2>Pengaturan umum</h2>
                  <div className="hint">Nomor WhatsApp jadi tujuan semua tombol utama di situs.</div>
                  <div className="field"><label>Nomor WhatsApp (format 62…)</label>
                    <input value={wa} onChange={(e) => setWa(e.target.value)} /></div>
                  <div className="field"><label>Teks promo bar</label>
                    <input value={promo} onChange={(e) => setPromo(e.target.value)} /></div>
                  <div className="field"><label>Jam operasional</label>
                    <input value={hours} onChange={(e) => setHours(e.target.value)} /></div>
                  <button className="btn btn-primary" onClick={publish} disabled={saving}>
                    {saving ? "Menyimpan…" : "Simpan pengaturan"}
                  </button>
                </div>
                <div className="box" style={{ maxWidth: "560px", marginTop: "18px" }}>
                  <h2>SEO (tampilan di Google &amp; social)</h2>
                  <div className="hint">Judul jadi teks tab browser &amp; judul hasil Google. Deskripsi jadi ringkasan di bawahnya. Kosongkan untuk pakai bawaan.</div>
                  <div className="field"><label>Judul SEO (idealnya ≤ 60 karakter)</label>
                    <input value={extra.seo.title} onChange={(e) => upd((c) => { c.seo.title = e.target.value; })} /></div>
                  <div className="field"><label>Deskripsi SEO (idealnya ≤ 160 karakter)</label>
                    <textarea rows={3} value={extra.seo.description} onChange={(e) => upd((c) => { c.seo.description = e.target.value; })} /></div>
                  <button className="btn btn-primary" onClick={publish} disabled={saving}>
                    {saving ? "Menyimpan…" : "Simpan SEO"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={"toast" + (toast ? " show" : "")}>
        <IcCheck /><span>{toast}</span>
      </div>
    </div>
  );
}
