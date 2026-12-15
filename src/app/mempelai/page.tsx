"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Send,
  Copy,
  Check,
  ExternalLink,
  ArrowLeft,
  Users,
  MessageCircle,
  Sparkles,
  Trash2,
  Share2,
  CheckCircle2,
  HelpCircle,
  XCircle,
  UserCheck,
  RefreshCw,
  Search,
  Settings,
  RotateCcw,
  Save,
  CheckCircle,
  Info,
  Palette,
  Lock,
} from "lucide-react";
import { invitationConfig } from "@/config/invitation";
import { RubElHizb } from "@/components/IslamicOrnaments";
import { db } from "@/lib/firebase";
import { copyToClipboardSafe } from "@/lib/clipboard";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";

interface SavedGuest {
  id: string;
  name: string;
  phone: string;
  url: string;
  createdAt: string;
  sent: boolean;
}

interface FirestoreWish {
  id: string;
  name: string;
  status: "hadir" | "ragu" | "tidak_hadir";
  pax: number;
  message: string;
  timestamp: string;
}

const DEFAULT_FORMAL_TEMPLATE = `Assalamu'alaikum Warahmatullahi Wabarakatuh

{sapaan}
*{nama}*

Tanpa mengurangi rasa hormat, dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta'ala, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara Walimatul 'Urs putra-putri kami:

*${invitationConfig.groom.fullName}*
&
*${invitationConfig.bride.fullName}*

Insya Allah acara akan diselenggarakan pada:
🗓️ *Hari/Tanggal:* {tanggal}
⏰ *Waktu:* {waktu}
📍 *Tempat:* {lokasi}

Informasi detail mengenai rangkaian acara, denah lokasi, serta konfirmasi kehadiran (RSVP) dapat diakses melalui tautan undangan digital berikut:
👉 {link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu kepada kedua mempelai.

Semoga Allah Subhanahu Wa Ta'ala meridhoi niat suci ini dan membalas segala kebaikan Bapak/Ibu/Saudara/i. Aamiin Ya Rabbal 'Alamin.

Wassalamu'alaikum Warahmatullahi Wabarakatuh.

Kami yang berbahagia,
*Keluarga Besar Bpk. ${invitationConfig.groom.fatherName} & Bpk. ${invitationConfig.bride.fatherName}*
*${invitationConfig.groom.nickName} & ${invitationConfig.bride.nickName}*`;

const DEFAULT_FRIENDLY_TEMPLATE = `Assalamu'alaikum Warahmatullahi Wabarakatuh ✨

Halo *{nama}*,

Alhamdulillah, dengan memohon ridho dan berkah Allah SWT, kami bermaksud menyelenggarakan acara pernikahan kami (Walimatul 'Urs):

*${invitationConfig.groom.fullName}*
&
*${invitationConfig.bride.fullName}*

🗓️ *Hari/Tgl:* {tanggal}
⏰ *Waktu:* {waktu}
📍 *Lokasi:* {lokasi}

Detail acara, petunjuk arah lokasi, serta konfirmasi kehadiran (RSVP) dapat dilihat melalui tautan undangan berikut:
👉 {link}

Kehadiran serta doa restumu sangat bermakna dan menjadi kebahagiaan bagi kami. Terima kasih banyak ya! 🙏

Wassalamu'alaikum Warahmatullahi Wabarakatuh.

Salam hangat,
*${invitationConfig.groom.nickName} & ${invitationConfig.bride.nickName}*`;

const PLACEHOLDER_TAGS = [
  { tag: "{nama}", desc: "Nama Tamu" },
  { tag: "{sapaan}", desc: "Sapaan Hormat" },
  { tag: "{link}", desc: "Tautan Undangan Tamu" },
  { tag: "{tanggal}", desc: "Hari & Tanggal" },
  { tag: "{waktu}", desc: "Waktu Acara" },
  { tag: "{lokasi}", desc: "Nama & Alamat Tempat" },
  { tag: "{mempelai}", desc: "Nama Singkat Mempelai" },
];

const PORTAL_PIN = "191226"; // Tanggal Walimatul 'Urs 19-12-26

export default function MempelaiPortalPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<"generator" | "rsvp" | "theme">("generator");

  // Generator State
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [salutation, setSalutation] = useState("Yth. Bapak/Ibu/Saudara/i:");
  const [tone, setTone] = useState<"formal" | "friendly">("formal");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [history, setHistory] = useState<SavedGuest[]>([]);
  const [baseUrl, setBaseUrl] = useState("https://walimatulurs-heri-asri.vercel.app");

  // WhatsApp Templates Customization State
  const [templates, setTemplates] = useState<{
    formal: string;
    friendly: string;
  }>({
    formal: DEFAULT_FORMAL_TEMPLATE,
    friendly: DEFAULT_FRIENDLY_TEMPLATE,
  });
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // RSVP Recap State
  const [wishes, setWishes] = useState<FirestoreWish[]>([]);
  const [isLoadingRsvp, setIsLoadingRsvp] = useState(true);
  const [rsvpFilter, setRsvpFilter] = useState<"all" | "hadir" | "ragu" | "tidak_hadir">("all");
  const [searchRsvp, setSearchRsvp] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);

      // Check session unlock state
      try {
        if (sessionStorage.getItem("walimah_portal_unlocked") === "true") {
          setIsUnlocked(true);
        }
      } catch {
        // ignore
      }

      // Load Guest History
      try {
        const savedHistory = localStorage.getItem("walimah_guest_history");
        if (savedHistory) {
          setHistory(JSON.parse(savedHistory));
        }
      } catch {
        // ignore
      }

      // Load Custom WhatsApp Templates
      try {
        const savedTemplates = localStorage.getItem("walimah_custom_wa_templates");
        if (savedTemplates) {
          const parsed = JSON.parse(savedTemplates);
          setTemplates({
            formal: parsed.formal || DEFAULT_FORMAL_TEMPLATE,
            friendly: parsed.friendly || DEFAULT_FRIENDLY_TEMPLATE,
          });
        }
      } catch {
        // ignore
      }
    }

    // Connect to Firestore real-time for RSVP Recap
    if (db) {
      try {
        const q = query(collection(db, "wishes"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            const list: FirestoreWish[] = snapshot.docs.map((doc) => {
              const data = doc.data();
              return {
                id: doc.id,
                name: data.name || "Tamu Undangan",
                status: data.status || "hadir",
                pax: data.pax || 1,
                message: data.message || "",
                timestamp: data.createdAt?.toDate
                  ? new Intl.DateTimeFormat("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(data.createdAt.toDate())
                  : "Baru saja",
              };
            });
            setWishes(list);
            setIsLoadingRsvp(false);
          },
          (error) => {
            console.warn("Firestore listener error in portal:", error);
            setIsLoadingRsvp(false);
          }
        );
        return () => unsubscribe();
      } catch (err) {
        console.error("Error setting up Firestore listener:", err);
        setIsLoadingRsvp(false);
      }
    } else {
      setIsLoadingRsvp(false);
    }
  }, []);

  const saveHistoryToStorage = (updated: SavedGuest[]) => {
    setHistory(updated);
    try {
      localStorage.setItem("walimah_guest_history", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSaveTemplate = () => {
    try {
      localStorage.setItem("walimah_custom_wa_templates", JSON.stringify(templates));
      setSaveSuccessMsg(true);
      setTimeout(() => setSaveSuccessMsg(false), 3000);
    } catch (err) {
      console.error("Failed to save custom templates:", err);
    }
  };

  const handleResetTemplate = () => {
    const defaultVal = tone === "formal" ? DEFAULT_FORMAL_TEMPLATE : DEFAULT_FRIENDLY_TEMPLATE;
    const updated = {
      ...templates,
      [tone]: defaultVal,
    };
    setTemplates(updated);
    try {
      localStorage.setItem("walimah_custom_wa_templates", JSON.stringify(updated));
      setSaveSuccessMsg(true);
      setTimeout(() => setSaveSuccessMsg(false), 3000);
    } catch {
      // ignore
    }
  };

  const insertPlaceholderTag = (tag: string) => {
    const current = templates[tone];
    const updated = current + ` ${tag}`;
    setTemplates({
      ...templates,
      [tone]: updated,
    });
  };

  const generateSlug = (name: string) => {
    const cleaned = name
      .trim()
      .replace(/&/g, "dan")
      .replace(/[^a-zA-Z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return cleaned || "Tamu-Undangan";
  };

  const slug = guestName.trim() ? generateSlug(guestName) : "Nama-Tamu";
  const invitationUrl = `${baseUrl}/to/${slug}`;

  // Parse template with live dynamic placeholders (using callback to prevent $ pattern bugs)
  const formatMessage = () => {
    const formattedGuest = guestName.trim() || "[Nama Tamu]";
    const currentTemplate = templates[tone];
    const lokasiFull = `${invitationConfig.events.resepsi.locationName} (${invitationConfig.events.resepsi.address})`;
    const mempelaiShort = `${invitationConfig.groom.nickName} & ${invitationConfig.bride.nickName}`;

    return currentTemplate
      .replace(/{nama}/g, () => formattedGuest)
      .replace(/{sapaan}/g, () => salutation)
      .replace(/{link}/g, () => invitationUrl)
      .replace(/{tanggal}/g, () => invitationConfig.events.resepsi.date)
      .replace(/{waktu}/g, () => invitationConfig.events.resepsi.time)
      .replace(/{lokasi}/g, () => lokasiFull)
      .replace(/{mempelai}/g, () => mempelaiShort);
  };

  const messageText = formatMessage();

  const handleCopyLink = async () => {
    const ok = await copyToClipboardSafe(invitationUrl);
    if (ok) {
      setCopiedLink(true);
      recordToHistory(false);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleCopyText = async () => {
    const ok = await copyToClipboardSafe(messageText);
    if (ok) {
      setCopiedText(true);
      recordToHistory(false);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  const recordToHistory = (markSent: boolean) => {
    if (!guestName.trim()) return;

    const existingIndex = history.findIndex((h) => h.url === invitationUrl);
    if (existingIndex >= 0) {
      if (markSent) {
        const updated = [...history];
        updated[existingIndex].sent = true;
        saveHistoryToStorage(updated);
      }
      return;
    }

    const newGuest: SavedGuest = {
      id: Date.now().toString(),
      name: guestName.trim(),
      phone: phone.trim(),
      url: invitationUrl,
      createdAt: new Intl.DateTimeFormat("id-ID", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date()),
      sent: markSent,
    };

    saveHistoryToStorage([newGuest, ...history]);
  };

  const handleSendWhatsApp = () => {
    recordToHistory(true);
    const encoded = encodeURIComponent(messageText);

    let cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "62" + cleanPhone.slice(1);
    } else if (cleanPhone.startsWith("8")) {
      cleanPhone = "62" + cleanPhone;
    }

    let url = "";
    if (cleanPhone) {
      url = `https://wa.me/${cleanPhone}?text=${encoded}`;
    } else {
      url = `https://api.whatsapp.com/send?text=${encoded}`;
    }

    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      window.location.href = url;
    }
  };

  const handleDeleteHistory = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    saveHistoryToStorage(updated);
  };

  const toggleSentStatus = (id: string) => {
    const updated = history.map((item) =>
      item.id === id ? { ...item, sent: !item.sent } : item
    );
    saveHistoryToStorage(updated);
  };

  // RSVP Statistics Calculations
  const totalRsvp = wishes.length;
  const hadirList = wishes.filter((w) => w.status === "hadir");
  const raguList = wishes.filter((w) => w.status === "ragu");
  const tidakHadirList = wishes.filter((w) => w.status === "tidak_hadir");

  const totalHadirCount = hadirList.length;
  const totalHadirPax = hadirList.reduce((acc, curr) => acc + (curr.pax || 1), 0);
  const totalRaguCount = raguList.length;
  const totalRaguPax = raguList.reduce((acc, curr) => acc + (curr.pax || 1), 0);
  const totalTidakHadirCount = tidakHadirList.length;

  const filteredWishes = wishes.filter((w) => {
    const matchesFilter = rsvpFilter === "all" || w.status === rsvpFilter;
    const matchesSearch =
      !searchRsvp.trim() ||
      w.name.toLowerCase().includes(searchRsvp.toLowerCase()) ||
      w.message.toLowerCase().includes(searchRsvp.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === PORTAL_PIN) {
      setIsUnlocked(true);
      setPinError(false);
      try {
        sessionStorage.setItem("walimah_portal_unlocked", "true");
      } catch {
        // ignore
      }
    } else {
      setPinError(true);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-islamic-ivory text-islamic-emerald flex items-center justify-center p-4 islamic-pattern">
        <div className="w-full max-w-md p-7 sm:p-8 rounded-3xl glass-card ornate-border shadow-xl text-center space-y-5 animate-fade-up">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-islamic-emerald text-gold-300 flex items-center justify-center shadow-md border border-gold-400/50">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
              Akses Terbatas
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-islamic-emerald">
              Portal Khusus Mempelai
            </h1>
            <p className="text-xs text-islamic-forest/75 leading-relaxed">
              Masukkan PIN keamanan untuk mengelola undangan WhatsApp dan melihat rekapitulasi RSVP tamu.
            </p>
          </div>

          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError(false);
              }}
              placeholder="Masukkan PIN (6 digit)"
              className="w-full text-center tracking-[0.4em] font-mono text-lg py-3 px-4 rounded-xl border border-gold-300 bg-white text-islamic-emerald focus:outline-none focus:ring-2 focus:ring-gold-500 shadow-sm"
              autoFocus
            />

            {pinError && (
              <p className="text-xs text-rose-600 font-medium animate-fade-in">
                PIN tidak sesuai. Silakan coba lagi.
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-6 rounded-full bg-gold-gradient hover:bg-gold-gradient-shine text-islamic-emerald font-bold text-sm tracking-wide shadow-md transition-all active:scale-95 shimmer-btn"
            >
              Buka Portal Mempelai
            </button>
          </form>

          <div className="pt-2 border-t border-gold-200/70">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-islamic-forest/75 hover:text-islamic-emerald transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Halaman Undangan</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-islamic-ivory text-islamic-emerald p-3.5 sm:p-6 md:p-8 islamic-pattern pb-20">
      <div className="max-w-5xl mx-auto">
        {/* Top Navigation Bar (Mobile Friendly Flex Wrap) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6 sm:mb-8">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-islamic-emerald hover:text-gold-700 bg-white/95 hover:bg-white border border-gold-300 px-4 py-2.5 rounded-full shadow-sm transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Lihat Tampilan Tamu</span>
          </Link>

          <div className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-gold-gradient text-islamic-emerald text-xs font-bold border border-gold-400 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-islamic-emerald animate-pulse" />
            <span>Portal Khusus Mempelai</span>
          </div>
        </div>

        {/* Portal Header Card */}
        <div className="p-5 sm:p-8 rounded-3xl glass-card ornate-border text-center mb-6 sm:mb-8 shadow-md">
          <RubElHizb className="w-7 h-7 sm:w-8 sm:h-8 text-gold-500 mx-auto mb-2.5" />
          <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-extrabold text-islamic-emerald mb-2">
            Portal Mempelai: Heri &amp; Asri
          </h1>
          <p className="text-xs sm:text-sm text-islamic-forest/80 font-sans max-w-2xl mx-auto leading-relaxed">
            Kelola penyebaran tautan undangan tamu ke WhatsApp, sesuaikan template pesan sesuai selera, serta pantau konfirmasi kehadiran secara real-time.
          </p>

          {/* Tab Selector (Mobile Friendly Full Width Grid) */}
          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:justify-center sm:gap-3 mt-6">
            <button
              onClick={() => setActiveTab("generator")}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all shadow-sm ${
                activeTab === "generator"
                  ? "bg-islamic-emerald text-gold-200 border border-gold-400 scale-[1.02] sm:scale-105"
                  : "bg-white/80 text-islamic-forest border border-gold-300 hover:bg-white"
              }`}
            >
              <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Kirim Undangan</span>
            </button>

            <button
              onClick={() => setActiveTab("rsvp")}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all shadow-sm ${
                activeTab === "rsvp"
                  ? "bg-islamic-emerald text-gold-200 border border-gold-400 scale-[1.02] sm:scale-105"
                  : "bg-white/80 text-islamic-forest border border-gold-300 hover:bg-white"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Rekap RSVP ({totalRsvp})</span>
            </button>

            <button
              onClick={() => setActiveTab("theme")}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all shadow-sm ${
                activeTab === "theme"
                  ? "bg-islamic-emerald text-gold-200 border border-gold-400 scale-[1.02] sm:scale-105"
                  : "bg-white/80 text-islamic-forest border border-gold-300 hover:bg-white"
              }`}
            >
              <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Tema Desain</span>
            </button>
          </div>
        </div>

        {/* ================= TAB 1: GENERATOR & TEMPLATE ================= */}
        {activeTab === "generator" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 animate-fade-up">
            {/* Left Column: Guest Data Form & Template Settings */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-5 sm:p-6 rounded-3xl glass-card border border-gold-300 shadow-sm space-y-4">
                <h2 className="font-serif text-base sm:text-lg font-bold text-islamic-emerald flex items-center gap-2 border-b border-gold-200 pb-3">
                  <Users className="w-5 h-5 text-gold-600" />
                  <span>Data Tamu Undangan</span>
                </h2>

                {/* Guest Name Input */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Nama Tamu / Keluarga <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Contoh: Bapak H. Ahmad &amp; Keluarga"
                    className="w-full px-4 py-2.5 rounded-xl border border-gold-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 shadow-sm text-islamic-emerald"
                  />
                  <p className="text-[11px] text-islamic-forest/60 mt-1 italic">
                    Otomatis muncul di kartu sampul dan buku tamu digital mereka.
                  </p>
                </div>

                {/* Salutation Selector */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Sapaan Penghormatan
                  </label>
                  <select
                    value={salutation}
                    onChange={(e) => setSalutation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gold-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 shadow-sm text-islamic-emerald"
                  >
                    <option value="Yth. Bapak/Ibu/Saudara/i:">Yth. Bapak/Ibu/Saudara/i:</option>
                    <option value="Yth. Ustadz/Ustadzah:">Yth. Ustadz/Ustadzah:</option>
                    <option value="Yth. Guru Kami:">Yth. Guru Kami:</option>
                    <option value="Kepada Sahabatku:">Kepada Sahabatku:</option>
                    <option value="Yth. Rekan Kerja:">Yth. Rekan Kerja:</option>
                    <option value="Yth. Keluarga Besar:">Yth. Keluarga Besar:</option>
                  </select>
                </div>

                {/* Optional Phone Number */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Nomor WhatsApp Tamu (Opsional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-4 py-2.5 rounded-xl border border-gold-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 shadow-sm text-islamic-emerald"
                  />
                  <p className="text-[11px] text-islamic-forest/60 mt-1 italic">
                    Bila diisi, tombol kirim langsung membuka chat ke nomor tersebut.
                  </p>
                </div>

                {/* Tone / Format Selection */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Pilihan Format Template
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTone("formal")}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        tone === "formal"
                          ? "bg-islamic-emerald text-gold-200 border-islamic-deep shadow-sm"
                          : "bg-white text-islamic-forest border-gold-300 hover:bg-gold-50"
                      }`}
                    >
                      Resmi / Santun
                    </button>
                    <button
                      type="button"
                      onClick={() => setTone("friendly")}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        tone === "friendly"
                          ? "bg-islamic-emerald text-gold-200 border-islamic-deep shadow-sm"
                          : "bg-white text-islamic-forest border-gold-300 hover:bg-gold-50"
                      }`}
                    >
                      Akrab / Teman
                    </button>
                  </div>
                </div>

                {/* Template Editor Accordion Toggle */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingTemplate(!isEditingTemplate)}
                    className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-gold-50 hover:bg-gold-100/80 border border-gold-300 text-gold-900 font-semibold text-xs transition-all shadow-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Settings className="w-4 h-4 text-gold-700" />
                      <span>{isEditingTemplate ? "Tutup Editor Template" : "Edit / Kustomisasi Template Ini"}</span>
                    </span>
                    <span className="text-[11px] bg-gold-200/60 px-2 py-0.5 rounded-full font-mono">
                      {tone === "formal" ? "Resmi" : "Akrab"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Template Editor Drawer (Visible when toggled) */}
              {isEditingTemplate && (
                <div className="p-5 rounded-3xl bg-white border-2 border-gold-400 shadow-md space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-gold-200 pb-2">
                    <span className="text-xs font-bold text-islamic-emerald uppercase tracking-wider font-sans">
                      Edit Teks Template ({tone === "formal" ? "Resmi" : "Akrab"})
                    </span>
                    <span className="text-[10px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Tersimpan Otomatis
                    </span>
                  </div>

                  <p className="text-[11px] text-islamic-forest/70 font-sans leading-relaxed">
                    Gunakan placeholder di bawah untuk menyisipkan data tamu secara dinamis:
                  </p>

                  {/* Placeholder Tags Chips */}
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {PLACEHOLDER_TAGS.map((item) => (
                      <button
                        key={item.tag}
                        type="button"
                        onClick={() => insertPlaceholderTag(item.tag)}
                        title={`Sisipkan ${item.desc}`}
                        className="px-2 py-1 rounded-lg bg-gold-100/80 hover:bg-gold-200 text-gold-900 font-mono text-[10px] border border-gold-300/80 transition-all hover:scale-105 active:scale-95"
                      >
                        + {item.tag}
                      </button>
                    ))}
                  </div>

                  {/* Template Textarea */}
                  <textarea
                    rows={9}
                    value={templates[tone]}
                    onChange={(e) =>
                      setTemplates({
                        ...templates,
                        [tone]: e.target.value,
                      })
                    }
                    className="w-full p-3 rounded-xl border border-gold-300 bg-gold-50/20 font-sans text-xs text-islamic-emerald leading-relaxed focus:outline-none focus:ring-2 focus:ring-gold-500 resize-y shadow-inner"
                  />

                  {saveSuccessMsg && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-center gap-2 animate-fade-in">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Template berhasil disimpan di memori perangkat ini!</span>
                    </div>
                  )}

                  {/* Editor Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSaveTemplate}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-sm transition-all active:scale-95"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Perubahan</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetTemplate}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition-all active:scale-95"
                      title="Kembalikan ke template default"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Reset Default</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Link Info Box */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gold-500/10 border border-gold-300 space-y-3">
                <p className="text-xs font-bold text-islamic-emerald uppercase tracking-wider">
                  Tautan Khusus Tamu:
                </p>
                <div className="flex items-center gap-2 overflow-hidden bg-white px-3 py-2 rounded-xl border border-gold-300/80 shadow-sm">
                  <span className="font-mono text-xs text-gold-800 truncate flex-1 select-all">
                    {invitationUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="shrink-0 p-1.5 rounded-lg bg-gold-100 hover:bg-gold-200 text-gold-800 transition-colors"
                    title="Salin Tautan"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-gold-50 border border-gold-300 text-xs font-semibold text-islamic-emerald shadow-sm transition-all"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? "Link Tersalin!" : "Salin Link"}</span>
                  </button>

                  <a
                    href={invitationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl bg-white hover:bg-gold-50 border border-gold-300 text-xs font-semibold text-islamic-emerald shadow-sm transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Pratinjau</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: WhatsApp Live Preview & Actions */}
            <div className="lg:col-span-7 space-y-5">
              <div className="p-5 sm:p-6 rounded-3xl glass-card border border-gold-300 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-gold-200 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-emerald-600" />
                    <span className="font-serif font-bold text-base sm:text-lg text-islamic-emerald">
                      Pratinjau Pesan WhatsApp
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-gold-700 bg-gold-100 px-2.5 py-0.5 rounded-full border border-gold-300">
                    {tone === "formal" ? "Format Resmi" : "Format Akrab"}
                  </span>
                </div>

                {/* WhatsApp Chat Preview Card */}
                <div className="p-3.5 sm:p-5 rounded-2xl bg-[#EFEAE2] border border-[#D1D7DB] text-left relative overflow-hidden shadow-inner font-sans mb-4">
                  <div className="bg-white p-3.5 sm:p-4 rounded-xl rounded-tl-none shadow-sm text-xs sm:text-sm text-gray-800 whitespace-pre-line leading-relaxed max-w-xl max-h-[360px] overflow-y-auto">
                    {messageText}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleSendWhatsApp}
                    className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm tracking-wide shadow-md shadow-emerald-700/20 transition-all hover:scale-[1.01] active:scale-95 shimmer-btn min-h-[44px]"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim via WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-gold-gradient hover:bg-gold-gradient-shine text-islamic-emerald font-bold text-xs sm:text-sm tracking-wide shadow-md shadow-gold-500/20 transition-all hover:scale-[1.01] active:scale-95 min-h-[44px]"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" />
                        <span>Teks Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-islamic-emerald" />
                        <span>Salin Semua Teks</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Guest Management / History Table */}
              <div className="p-5 sm:p-6 rounded-3xl glass-card border border-gold-300 shadow-sm">
                <div className="flex items-center justify-between border-b border-gold-200 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gold-600" />
                    <span className="font-serif font-bold text-base sm:text-lg text-islamic-emerald">
                      Daftar Tamu Dibuat ({history.length})
                    </span>
                  </div>

                  {history.length > 0 && (
                    confirmClearHistory ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            saveHistoryToStorage([]);
                            setConfirmClearHistory(false);
                          }}
                          className="text-[11px] bg-red-600 text-white px-2.5 py-1 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                        >
                          Yakin Hapus?
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearHistory(false)}
                          className="text-[11px] text-gray-500 hover:text-gray-700 px-1.5 py-1"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClearHistory(true)}
                        className="text-[11px] text-red-600 hover:underline flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus Semua</span>
                      </button>
                    )
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="py-8 text-center text-xs text-islamic-forest/60">
                    <p>Belum ada riwayat undangan yang dibuat.</p>
                    <p className="mt-1">Ketik nama tamu di samping untuk mulai membuat tautan.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl bg-white border border-gold-200 flex items-center justify-between gap-2.5 text-xs shadow-sm hover:border-gold-300 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => toggleSentStatus(item.id)}
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                              item.sent
                                ? "bg-emerald-500 border-emerald-600 text-white"
                                : "border-gray-300 text-transparent hover:border-emerald-400"
                            }`}
                            title={item.sent ? "Tandai Belum Terkirim" : "Tandai Sudah Terkirim"}
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`font-semibold truncate ${
                                item.sent ? "text-gray-500 line-through" : "text-islamic-emerald"
                              }`}
                            >
                              {item.name}
                            </p>
                            <p className="text-[10px] text-islamic-forest/60 truncate">
                              {item.phone ? `${item.phone} • ` : ""}
                              {item.createdAt}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-gray-100 hover:bg-gold-100 text-gray-700 hover:text-gold-800 transition-colors"
                            title="Buka Undangan"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setGuestName(item.name);
                              if (item.phone) setPhone(item.phone);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-gold-100 hover:bg-gold-200 text-gold-900 font-medium text-[11px] transition-colors"
                          >
                            Pilih
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHistory(item.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: RSVP RECAP ================= */}
        {activeTab === "rsvp" && (
          <div className="space-y-6 animate-fade-up">
            {/* 4 Summary Stat Cards (Mobile Optimized Grid) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
              {/* Total Responses */}
              <div className="p-4 sm:p-5 rounded-2xl glass-card border border-gold-300 text-center shadow-sm">
                <p className="text-[11px] sm:text-xs text-islamic-forest font-semibold uppercase tracking-wider">
                  Total Respons
                </p>
                <p className="font-serif text-2xl sm:text-4xl font-extrabold text-islamic-emerald my-1">
                  {totalRsvp}
                </p>
                <p className="text-[10px] sm:text-[11px] text-islamic-forest/60">Tamu Mengisi</p>
              </div>

              {/* Pasti Hadir */}
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/90 border border-emerald-300 text-center shadow-sm">
                <div className="flex items-center justify-center gap-1 text-emerald-800 mb-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">Insya Allah Hadir</span>
                </div>
                <p className="font-serif text-2xl sm:text-4xl font-extrabold text-emerald-900 my-1">
                  {totalHadirCount}
                </p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-emerald-800">
                  {totalHadirPax} Porsi / Pax
                </p>
              </div>

              {/* Ragu-Ragu */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-300 text-center shadow-sm">
                <div className="flex items-center justify-center gap-1 text-amber-800 mb-0.5">
                  <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">Masih Ragu</span>
                </div>
                <p className="font-serif text-2xl sm:text-4xl font-extrabold text-amber-900 my-1">
                  {totalRaguCount}
                </p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-amber-800">
                  {totalRaguPax} Estimasi Pax
                </p>
              </div>

              {/* Berhalangan */}
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/90 border border-rose-300 text-center shadow-sm">
                <div className="flex items-center justify-center gap-1 text-rose-800 mb-0.5">
                  <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">Berhalangan</span>
                </div>
                <p className="font-serif text-2xl sm:text-4xl font-extrabold text-rose-900 my-1">
                  {totalTidakHadirCount}
                </p>
                <p className="text-[10px] sm:text-[11px] text-rose-700/70">Kirim Doa</p>
              </div>
            </div>

            {/* Filter & Search Bar (Mobile Friendly Scrollable Pills & Full Width Input) */}
            <div className="p-4 sm:p-5 rounded-2xl glass-card border border-gold-300 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap">
                <button
                  onClick={() => setRsvpFilter("all")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    rsvpFilter === "all"
                      ? "bg-islamic-emerald text-white shadow-sm"
                      : "bg-white text-islamic-forest border border-gold-300 hover:bg-gold-50"
                  }`}
                >
                  Semua ({totalRsvp})
                </button>
                <button
                  onClick={() => setRsvpFilter("hadir")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    rsvpFilter === "hadir"
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  Hadir ({totalHadirCount})
                </button>
                <button
                  onClick={() => setRsvpFilter("ragu")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    rsvpFilter === "ragu"
                      ? "bg-amber-600 text-white shadow-sm"
                      : "bg-white text-amber-800 border border-amber-300 hover:bg-amber-50"
                  }`}
                >
                  Ragu ({totalRaguCount})
                </button>
                <button
                  onClick={() => setRsvpFilter("tidak_hadir")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    rsvpFilter === "tidak_hadir"
                      ? "bg-rose-700 text-white shadow-sm"
                      : "bg-white text-rose-800 border border-rose-300 hover:bg-rose-50"
                  }`}
                >
                  Berhalangan ({totalTidakHadirCount})
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={searchRsvp}
                  onChange={(e) => setSearchRsvp(e.target.value)}
                  placeholder="Cari nama atau ucapan..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-gold-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-gold-500 shadow-sm text-islamic-emerald"
                />
                <Search className="w-3.5 h-3.5 text-gold-600 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* List of RSVP Guest Messages */}
            <div className="space-y-3">
              {isLoadingRsvp ? (
                <div className="py-12 text-center text-xs text-islamic-forest/60">
                  <RefreshCw className="w-5 h-5 mx-auto mb-2 animate-spin text-gold-600" />
                  <p>Memuat rekapitulasi data RSVP dari Firestore...</p>
                </div>
              ) : filteredWishes.length === 0 ? (
                <div className="py-12 text-center text-xs text-islamic-forest/60 glass-card rounded-2xl border border-gold-200">
                  <p>Tidak ada data konfirmasi kehadiran yang sesuai filter.</p>
                </div>
              ) : (
                filteredWishes.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-gold-200 shadow-sm hover:border-gold-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
                  >
                    <div className="space-y-1.5 flex-1 w-full">
                      <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
                        <span className="font-serif font-bold text-sm text-islamic-emerald">
                          {item.name}
                        </span>
                        {item.status === "hadir" && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-300">
                            Insya Allah Hadir ({item.pax} Orang)
                          </span>
                        )}
                        {item.status === "ragu" && (
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-semibold px-2.5 py-0.5 rounded-full border border-amber-300">
                            Masih Ragu ({item.pax} Orang)
                          </span>
                        )}
                        {item.status === "tidak_hadir" && (
                          <span className="text-[10px] bg-rose-100 text-rose-800 font-semibold px-2.5 py-0.5 rounded-full border border-rose-300">
                            Berhalangan Hadir
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-islamic-forest/85 italic leading-relaxed font-sans whitespace-pre-line">
                        &ldquo;{item.message}&rdquo;
                      </p>

                      <p className="text-[10px] text-islamic-forest/50 font-sans">
                        Diterima: {item.timestamp}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: PILIHAN TEMA & DESAIN ================= */}
        {activeTab === "theme" && (
          <div className="space-y-8 animate-fade-up">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-xs uppercase tracking-widest text-gold-600 font-bold bg-gold-100 px-3 py-1 rounded-full border border-gold-300">
                Pilihan Konsep Estetika
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-islamic-emerald">
                Pilihan Desain Undangan Anda
              </h2>
              <p className="text-xs sm:text-sm text-islamic-forest/80 leading-relaxed">
                Anda dapat mencoba langsung kedua konsep desain di bawah ini dari HP Anda, membandingkan nuansa visualnya, dan menentukan mana yang paling sesuai dengan tema pernikahan Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {/* Card Template 1 */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white border border-gold-300 shadow-sm flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-300 uppercase tracking-wider">
                      Klasik &amp; Megah
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Template 01</span>
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-xl text-islamic-emerald">
                      Royal Emerald &amp; Gold
                    </h3>
                    <p className="text-xs text-islamic-forest/75 mt-1 leading-relaxed">
                      Warna hijau botol tua berpadu dengan kilau emas metalik dan ornamen islami bintang Rub El Hizb.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-islamic-forest/70">Warna:</span>
                    <span className="w-5 h-5 rounded-full bg-[#0B2B26] border border-slate-200" title="Emerald" />
                    <span className="w-5 h-5 rounded-full bg-[#163832] border border-slate-200" title="Forest" />
                    <span className="w-5 h-5 rounded-full bg-[#C59325] border border-slate-200" title="Gold" />
                    <span className="w-5 h-5 rounded-full bg-[#FDFBF7] border border-slate-200" title="Ivory" />
                  </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    href="/template/emerald-gold"
                    target="_blank"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-islamic-emerald hover:bg-islamic-deep text-gold-200 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm text-center"
                  >
                    <span>Coba Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Card Template 2 */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white border-2 border-emerald-500/50 shadow-md flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold uppercase tracking-wider">
                  Baru
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300 uppercase tracking-wider">
                      Modern &amp; Romantis
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Template 02</span>
                  </div>

                  <div>
                    <h3 className="font-serif italic font-bold text-xl text-[#253B30]">
                      Sage Botanical Editorial
                    </h3>
                    <p className="text-xs text-[#5C6D64] mt-1 leading-relaxed">
                      Nuansa dedaunan eucalyptus dan olive yang sejuk, amplop surat berserat linen, dan stempel lilin (wax seal) romantis.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-islamic-forest/70">Warna:</span>
                    <span className="w-5 h-5 rounded-full bg-[#4A6354] border border-slate-200" title="Sage Olive" />
                    <span className="w-5 h-5 rounded-full bg-[#7D9D8B] border border-slate-200" title="Soft Sage" />
                    <span className="w-5 h-5 rounded-full bg-[#B57E70] border border-slate-200" title="Dusty Rose" />
                    <span className="w-5 h-5 rounded-full bg-[#FAF7F2] border border-slate-200" title="Linen Cream" />
                  </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    href="/template/sage-botanical"
                    target="_blank"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#4A6354] hover:bg-[#394E42] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm text-center"
                  >
                    <span>Coba Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Link to Full Showcase */}
            <div className="text-center pt-2">
              <Link
                href="/template/katalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-gold-300 hover:border-gold-500 text-islamic-emerald text-xs font-bold shadow-sm transition hover:scale-105"
              >
                <Sparkles className="w-4 h-4 text-gold-600" />
                <span>Buka Katalog Lengkap &amp; Perbandingan Desain</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
