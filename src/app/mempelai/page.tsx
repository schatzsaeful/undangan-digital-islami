"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Palette,
  Lock,
  Phone,
  Pencil,
  Plus,
  X,
  ChevronDown,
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
  category?: string;
  tone?: "formal" | "friendly";
  url: string;
  createdAt: string;
  sent: boolean;
  isPreset?: boolean;
}

const DEFAULT_CATEGORIES = [
  "Teman",
  "Guru & KPM",
  "Sekolah",
  "MDT",
  "FKDT - MDT",
  "Alumni",
  "Anak-anak",
  "Other",
] as const;

const SALUTATION_OPTIONS = [
  "Yth. Bapak/Ibu/Saudara/i:",
  "Yth. Ustadz/Ustadzah:",
  "Yth. Guru Kami:",
  "Kepada Sahabatku:",
  "Yth. Rekan Kerja:",
  "Yth. Keluarga Besar:",
] as const;

interface LuxurySelectOption {
  value: string;
  label: string;
}

interface LuxurySelectProps {
  value: string;
  onChange: (val: string) => void;
  options: LuxurySelectOption[];
  icon?: React.ReactNode;
  size?: "sm" | "md";
  align?: "left" | "right";
  className?: string;
}

function LuxurySelect({
  value,
  onChange,
  options,
  icon,
  size = "md",
  align = "left",
  className = "",
}: LuxurySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0];

  return (
    <div
      ref={containerRef}
      className={`relative ${isOpen ? "z-50" : "z-10"} ${className}`}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full luxury-input flex items-center justify-between gap-2 text-left font-medium ${
          size === "sm"
            ? "px-3 py-1.5 rounded-xl text-xs"
            : "px-3.5 py-2.5 rounded-xl text-sm"
        } ${
          isOpen
            ? "border-gold-500 ring-4 ring-gold-400/20 bg-white"
            : ""
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {icon && (
            <span className="shrink-0 text-gold-600 flex items-center">
              {icon}
            </span>
          )}
          <span className="truncate text-islamic-emerald font-semibold">
            {selectedOption?.label ?? value}
          </span>
        </span>

        <span
          className={`shrink-0 inline-flex items-center justify-center rounded-lg bg-gold-100/85 border border-gold-300/80 text-gold-800 transition-transform duration-200 ${
            size === "sm" ? "w-5 h-5" : "w-6 h-6"
          } ${isOpen ? "rotate-180 bg-gold-200/90" : ""}`}
        >
          <ChevronDown className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} />
        </span>
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={`absolute ${
            align === "right" ? "right-0 min-w-[210px]" : "left-0 right-0"
          } mt-1.5 luxury-dropdown-menu rounded-2xl p-1.5 max-h-60 overflow-y-auto space-y-0.5 animate-fade-in`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-all ${
                  size === "sm" ? "text-xs" : "text-xs sm:text-sm"
                } ${
                  isSelected
                    ? "bg-islamic-emerald text-gold-200 font-semibold shadow-sm"
                    : "text-islamic-emerald hover:bg-gold-100/75 font-medium"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-gold-300 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const PRESET_GUEST_GROUPS: Array<{
  category: string;
  defaultTone: "formal" | "friendly";
  names: string[];
}> = [
  {
    category: "Teman",
    defaultTone: "friendly",
    names: ["Alfa", "Teguh", "Sahrul", "Syifa", "Opik"],
  },
  {
    category: "Guru & KPM",
    defaultTone: "formal",
    names: ["Kang Rasyid (Ocid)", "Kang Aziz"],
  },
  {
    category: "Sekolah",
    defaultTone: "formal",
    names: ["Bu Hj. Kokom Komalawati"],
  },
  {
    category: "MDT",
    defaultTone: "formal",
    names: [
      "PTK MDT Al-Furqon",
      "Wawa",
      "Hanifah",
      "Kak Oza & Suami",
      "Savaranti",
      "Orang tua santri MDT Al-Furqon",
      "Bibi Al-Farizi",
      "Wanda",
      "Dede",
    ],
  },
  {
    category: "FKDT - MDT",
    defaultTone: "formal",
    names: [
      "Kang Agus",
      "A Arif",
      "A Imam",
      "DPAC-DPRa FKDT Ujungberung",
      "Rahmat",
    ],
  },
  {
    category: "Alumni",
    defaultTone: "friendly",
    names: [
      "Ia",
      "Lulu",
      "Hamdan",
      "Zaka",
      "Fauzan",
      "Ilham",
      "Putih",
      "KKN 35",
      "RCI 2018",
      "Purna ROHIS 14-15",
    ],
  },
  {
    category: "Anak-anak",
    defaultTone: "friendly",
    names: ["Alumni ROHIS BU (SMK)", "Alumni ROHIS BU (SMP)", "Rindiani"],
  },
  {
    category: "Other",
    defaultTone: "friendly",
    names: ["Ferdi", "A Bani", "Dedeh"],
  },
];

function generateGuestSlug(name: string): string {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (!trimmed) return "Tamu_Undangan";
  const withUnderscores = trimmed.replace(/ /g, "_");
  return encodeURIComponent(withUnderscores)
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29")
    .replace(/\.$/, "%2E");
}

function buildPresetGuests(originUrl: string): SavedGuest[] {
  const list: SavedGuest[] = [];
  PRESET_GUEST_GROUPS.forEach((group, gIdx) => {
    group.names.forEach((guestName, nIdx) => {
      const id = `preset-${gIdx + 1}-${nIdx + 1}`;
      list.push({
        id,
        name: guestName,
        phone: "",
        category: group.category,
        tone: group.defaultTone,
        url: `${originUrl}/to/${generateGuestSlug(guestName)}`,
        createdAt: "Daftar Bawaan",
        sent: false,
        isPreset: true,
      });
    });
  });
  return list;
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
  const [guestCategory, setGuestCategory] = useState<string>("Teman");
  const [salutation, setSalutation] = useState("Yth. Bapak/Ibu/Saudara/i:");
  const [tone, setTone] = useState<"formal" | "friendly">("formal");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [history, setHistory] = useState<SavedGuest[]>([]);
  const [baseUrl, setBaseUrl] = useState("https://walimatulurs-heri-asri.vercel.app");

  // Guest List Filter, Inline Phone Edit & Bulk Import State
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all");
  const [guestSearch, setGuestSearch] = useState("");
  const [editingPhoneId, setEditingPhoneId] = useState<string | null>(null);
  const [editingPhoneValue, setEditingPhoneValue] = useState("");
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkImportText, setBulkImportText] = useState("");
  const [bulkImportCategory, setBulkImportCategory] = useState<string>("Teman");
  const [deletedPresetIds, setDeletedPresetIds] = useState<string[]>([]);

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
      const currentOrigin = window.location.origin;
      setBaseUrl(currentOrigin);

      // Check session unlock state
      try {
        if (sessionStorage.getItem("walimah_portal_unlocked") === "true") {
          setIsUnlocked(true);
        }
      } catch {
        // ignore
      }

      // Load Guest History & Merge Preset Guests
      try {
        const rawDeleted = localStorage.getItem("walimah_deleted_preset_ids");
        const deletedIds: string[] = rawDeleted ? JSON.parse(rawDeleted) : [];
        setDeletedPresetIds(deletedIds);

        const savedHistoryRaw = localStorage.getItem("walimah_guest_history");
        const savedList: SavedGuest[] = savedHistoryRaw ? JSON.parse(savedHistoryRaw) : [];

        const presets = buildPresetGuests(currentOrigin);
        const savedById = new Map(savedList.map((g) => [g.id, g]));
        const savedByNameLower = new Map(
          savedList.map((g) => [g.name.trim().toLowerCase(), g])
        );

        // Keep non-preset custom guests first, followed by merged presets
        const customGuests = savedList
          .filter((g) => !presets.some((p) => p.id === g.id || p.name.trim().toLowerCase() === g.name.trim().toLowerCase()))
          .map((g) => ({
            ...g,
            url: `${currentOrigin}/to/${generateGuestSlug(g.name)}`,
          }));

        const mergedPresets: SavedGuest[] = [];
        for (const preset of presets) {
          if (deletedIds.includes(preset.id)) continue;
          const existing =
            savedById.get(preset.id) ||
            savedByNameLower.get(preset.name.trim().toLowerCase());
          if (existing) {
            mergedPresets.push({
              ...preset,
              ...existing,
              id: preset.id,
              category: existing.category || preset.category,
              tone: existing.tone || preset.tone,
              url: `${currentOrigin}/to/${generateGuestSlug(existing.name || preset.name)}`,
              isPreset: true,
            });
          } else {
            mergedPresets.push(preset);
          }
        }

        const combined = [...customGuests, ...mergedPresets];
        setHistory(combined);
        localStorage.setItem("walimah_guest_history", JSON.stringify(combined));
      } catch {
        setHistory(buildPresetGuests(currentOrigin));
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

  const slug = guestName.trim() ? generateGuestSlug(guestName) : "Nama_Tamu";
  const invitationUrl = `${baseUrl}/to/${slug}`;

  // Parse template with live dynamic placeholders (using callback to prevent $ pattern bugs)
  const formatMessageForGuest = (
    targetName: string,
    targetUrl: string,
    targetTone: "formal" | "friendly" = tone,
    targetSalutation: string = salutation
  ) => {
    const formattedGuest = targetName.trim() || "[Nama Tamu]";
    const currentTemplate = templates[targetTone];
    const lokasiFull = `${invitationConfig.events.resepsi.locationName} (${invitationConfig.events.resepsi.address})`;
    const mempelaiShort = `${invitationConfig.groom.nickName} & ${invitationConfig.bride.nickName}`;

    return currentTemplate
      .replace(/{nama}/g, () => formattedGuest)
      .replace(/{sapaan}/g, () => targetSalutation)
      .replace(/{link}/g, () => targetUrl)
      .replace(/{tanggal}/g, () => invitationConfig.events.resepsi.date)
      .replace(/{waktu}/g, () => invitationConfig.events.resepsi.time)
      .replace(/{lokasi}/g, () => lokasiFull)
      .replace(/{mempelai}/g, () => mempelaiShort);
  };

  const messageText = formatMessageForGuest(guestName, invitationUrl, tone, salutation);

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

  const recordToHistory = (markSent: boolean, forceUpdatePhone = false) => {
    const trimmedName = guestName.trim();
    if (!trimmedName) return;

    const existingIndex = history.findIndex(
      (h) =>
        h.url === invitationUrl ||
        h.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (existingIndex >= 0) {
      const updated = [...history];
      const currentItem = updated[existingIndex];
      updated[existingIndex] = {
        ...currentItem,
        phone: forceUpdatePhone || phone.trim() ? phone.trim() : currentItem.phone,
        category: guestCategory || currentItem.category,
        tone,
        url: invitationUrl,
        sent: markSent ? true : currentItem.sent,
      };
      saveHistoryToStorage(updated);
      return;
    }

    const newGuest: SavedGuest = {
      id: Date.now().toString(),
      name: trimmedName,
      phone: phone.trim(),
      category: guestCategory,
      tone,
      url: invitationUrl,
      createdAt: new Intl.DateTimeFormat("id-ID", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date()),
      sent: markSent,
    };

    saveHistoryToStorage([newGuest, ...history]);
  };

  const openWhatsAppUrl = (rawPhone: string, textToSend: string) => {
    const encoded = encodeURIComponent(textToSend);

    let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "62" + cleanPhone.slice(1);
    } else if (cleanPhone.startsWith("8")) {
      cleanPhone = "62" + cleanPhone;
    }

    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;

    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      window.location.href = url;
    }
  };

  const handleSendWhatsApp = () => {
    recordToHistory(true);
    openWhatsAppUrl(phone, messageText);
  };

  const handleDirectSendGuest = (item: SavedGuest) => {
    const updated = history.map((h) =>
      h.id === item.id ? { ...h, sent: true } : h
    );
    saveHistoryToStorage(updated);

    const guestTone = item.tone || tone;
    const text = formatMessageForGuest(item.name, item.url, guestTone, salutation);
    openWhatsAppUrl(item.phone || "", text);
  };

  const handleStartEditPhone = (item: SavedGuest) => {
    setEditingPhoneId(item.id);
    setEditingPhoneValue(item.phone || "");
  };

  const handleSaveInlinePhone = (id: string) => {
    const cleanedInput = editingPhoneValue.trim();
    const targetGuest = history.find((h) => h.id === id);
    const updated = history.map((item) =>
      item.id === id ? { ...item, phone: cleanedInput } : item
    );
    saveHistoryToStorage(updated);

    if (
      targetGuest &&
      guestName.trim().toLowerCase() === targetGuest.name.trim().toLowerCase()
    ) {
      setPhone(cleanedInput);
    }

    setEditingPhoneId(null);
    setEditingPhoneValue("");
  };

  const handleBulkImport = () => {
    const lines = bulkImportText.split(/\r?\n/);
    let currentCat = bulkImportCategory || "Teman";
    const updated = [...history];
    let addedCount = 0;

    const nowFormatted = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date());

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      // Category header lines starting with * (e.g. *Teman or *Bolo")
      if (trimmed.startsWith("*")) {
        const rawCat = trimmed.replace(/^\*+/, "").replace(/["']+$/, "").trim();
        if (rawCat) {
          currentCat = /^bolo$/i.test(rawCat) ? "Teman" : rawCat;
        }
        continue;
      }

      // Strip leading numbering/bullets and stray leading dots
      let cleanedLine = trimmed
        .replace(/^[\s\u2007]*(?:\d+[\.\)]\s*|[-•]\s*)?(?:\.\s*)?/, "")
        .trim();
      if (!cleanedLine) continue;

      // Extract optional trailing phone number (e.g. "Nama - 08123456789")
      let parsedPhone = "";
      const phoneMatch = cleanedLine.match(
        /^(.*?)\s*[-|,]\s*(\+?62[\d\s-]{8,16}|08[\d\s-]{7,15})\s*$/
      );
      if (phoneMatch && phoneMatch[1].trim()) {
        cleanedLine = phoneMatch[1].trim();
        parsedPhone = phoneMatch[2].replace(/\s+/g, "").trim();
      }

      const existingIdx = updated.findIndex(
        (h) => h.name.trim().toLowerCase() === cleanedLine.toLowerCase()
      );
      const guestUrl = `${baseUrl}/to/${generateGuestSlug(cleanedLine)}`;
      const autoTone: "formal" | "friendly" =
        currentCat === "Guru & KPM" ||
        currentCat === "Sekolah" ||
        currentCat === "FKDT - MDT"
          ? "formal"
          : "friendly";

      if (existingIdx >= 0) {
        updated[existingIdx] = {
          ...updated[existingIdx],
          phone: parsedPhone || updated[existingIdx].phone,
          category: currentCat || updated[existingIdx].category,
          url: guestUrl,
        };
      } else {
        addedCount += 1;
        updated.unshift({
          id: `custom-${Date.now()}-${addedCount}`,
          name: cleanedLine,
          phone: parsedPhone,
          category: currentCat,
          tone: autoTone,
          url: guestUrl,
          createdAt: nowFormatted,
          sent: false,
        });
      }
    }

    saveHistoryToStorage(updated);
    setBulkImportText("");
    setShowBulkImport(false);
  };

  const persistDeletedPresetIds = (ids: string[]) => {
    setDeletedPresetIds(ids);
    try {
      localStorage.setItem("walimah_deleted_preset_ids", JSON.stringify(ids));
    } catch {
      // ignore
    }
  };

  const handleRestorePresets = () => {
    persistDeletedPresetIds([]);
    const presets = buildPresetGuests(baseUrl);
    const existingIds = new Set(history.map((h) => h.id));
    const existingNames = new Set(
      history.map((h) => h.name.trim().toLowerCase())
    );
    const missingPresets = presets.filter(
      (p) =>
        !existingIds.has(p.id) &&
        !existingNames.has(p.name.trim().toLowerCase())
    );
    saveHistoryToStorage([...history, ...missingPresets]);
  };

  const handleDeleteHistory = (id: string) => {
    const target = history.find((h) => h.id === id);
    if (target?.isPreset && !deletedPresetIds.includes(id)) {
      persistDeletedPresetIds([...deletedPresetIds, id]);
    }
    const updated = history.filter((h) => h.id !== id);
    saveHistoryToStorage(updated);
  };

  const toggleSentStatus = (id: string) => {
    const updated = history.map((item) =>
      item.id === id ? { ...item, sent: !item.sent } : item
    );
    saveHistoryToStorage(updated);
  };

  // Guest Categories & Filtering
  const availableCategories = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES,
      ...history.map((h) => h.category).filter((c): c is string => Boolean(c)),
    ])
  );

  const filteredGuests = history.filter((item) => {
    const itemCat = item.category || "Other";
    const matchesCat =
      selectedCategoryFilter === "all" || itemCat === selectedCategoryFilter;
    const q = guestSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      (item.phone && item.phone.toLowerCase().includes(q)) ||
      itemCat.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const sentGuestsCount = history.filter((h) => h.sent).length;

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
              className="w-full text-center tracking-[0.4em] font-mono text-lg py-3 px-4 rounded-xl luxury-input"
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
              <div className="relative z-20 p-5 sm:p-6 rounded-3xl glass-card border border-gold-300 shadow-sm space-y-4">
                <h2 className="font-serif text-base sm:text-lg font-bold text-islamic-emerald flex items-center gap-2 border-b border-gold-200 pb-3">
                  <span className="w-7 h-7 rounded-xl bg-gold-100 border border-gold-300 flex items-center justify-center text-gold-700 shrink-0">
                    <Users className="w-4 h-4" />
                  </span>
                  <span>Data Tamu Undangan</span>
                </h2>

                {/* Guest Name Input */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Nama Tamu / Keluarga <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Contoh: Bapak H. Ahmad &amp; Keluarga"
                    className="w-full px-4 py-2.5 rounded-xl text-sm luxury-input"
                  />
                  <p className="text-[11px] text-islamic-forest/65 mt-1 italic">
                    Otomatis muncul di kartu sampul dan buku tamu digital mereka.
                  </p>
                </div>

                {/* Custom Styled Category Selector */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Kategori Tamu
                  </label>
                  <LuxurySelect
                    value={guestCategory}
                    onChange={setGuestCategory}
                    icon={<Users className="w-3.5 h-3.5" />}
                    options={availableCategories.map((cat) => ({
                      value: cat,
                      label: cat,
                    }))}
                  />
                </div>

                {/* Custom Styled Salutation Selector */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Sapaan Penghormatan
                  </label>
                  <LuxurySelect
                    value={salutation}
                    onChange={setSalutation}
                    icon={<Sparkles className="w-3.5 h-3.5" />}
                    options={SALUTATION_OPTIONS.map((sal) => ({
                      value: sal,
                      label: sal,
                    }))}
                  />
                </div>

                {/* Optional Phone Number */}
                <div>
                  <label className="block text-xs font-bold text-islamic-emerald uppercase tracking-wider mb-1.5 font-sans">
                    Nomor WhatsApp Tamu (Opsional)
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Phone className="w-3.5 h-3.5 text-gold-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm luxury-input"
                      />
                    </div>
                    {guestName.trim() && (
                      <button
                        type="button"
                        onClick={() => recordToHistory(false, true)}
                        title="Simpan tamu / perbarui nomor telepon ke Daftar Tamu"
                        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-islamic-emerald hover:bg-islamic-deep text-gold-200 border border-gold-400/50 text-xs font-semibold shadow-sm transition-all active:scale-95"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Simpan</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-islamic-forest/65 mt-1 italic">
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
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                        tone === "formal"
                          ? "bg-islamic-emerald text-gold-200 border-gold-400 shadow-sm"
                          : "bg-white/95 text-islamic-forest border-gold-300 hover:bg-gold-50 hover:border-gold-400"
                      }`}
                    >
                      {tone === "formal" && <Check className="w-3.5 h-3.5 text-gold-300" />}
                      <span>Resmi / Santun</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTone("friendly")}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                        tone === "friendly"
                          ? "bg-islamic-emerald text-gold-200 border-gold-400 shadow-sm"
                          : "bg-white/95 text-islamic-forest border-gold-300 hover:bg-gold-50 hover:border-gold-400"
                      }`}
                    >
                      {tone === "friendly" && <Check className="w-3.5 h-3.5 text-gold-300" />}
                      <span>Akrab / Teman</span>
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
                    className="w-full p-3.5 rounded-xl luxury-input font-sans text-xs leading-relaxed resize-y"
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-islamic-emerald hover:bg-islamic-deep text-gold-200 border border-gold-400/50 font-semibold text-xs shadow-sm transition-all active:scale-95"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Perubahan</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetTemplate}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-gold-50 hover:bg-gold-100 text-islamic-emerald border border-gold-300 font-semibold text-xs shadow-sm transition-all active:scale-95"
                      title="Kembalikan ke template default"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-gold-700" />
                      <span className="hidden sm:inline">Reset Default</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Link Info Box */}
              <div className="relative z-10 p-4 sm:p-5 rounded-3xl glass-card ornate-border space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-islamic-emerald uppercase tracking-wider">
                    Tautan Khusus Tamu
                  </p>
                  <span className="text-[10px] font-semibold text-gold-800 bg-gold-100/80 px-2 py-0.5 rounded-full border border-gold-300/70">
                    Link Personal
                  </span>
                </div>
                <div className="flex items-center gap-2 overflow-hidden bg-white px-3 py-2 rounded-xl border border-gold-300/90 shadow-sm">
                  <span className="font-mono text-xs text-gold-800 truncate flex-1 select-all">
                    {invitationUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="shrink-0 p-1.5 rounded-lg bg-gold-100 hover:bg-gold-200 text-gold-800 border border-gold-300/60 transition-colors"
                    title="Salin Tautan"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-gold-50 border border-gold-300 text-xs font-semibold text-islamic-emerald shadow-sm transition-all active:scale-95"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gold-700" />}
                    <span>{copiedLink ? "Link Tersalin!" : "Salin Link"}</span>
                  </button>

                  <a
                    href={invitationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl bg-islamic-emerald hover:bg-islamic-deep border border-gold-400/50 text-xs font-semibold text-gold-200 shadow-sm transition-all active:scale-95"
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
                    <span className="w-7 h-7 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <span className="font-serif font-bold text-base sm:text-lg text-islamic-emerald">
                      Pratinjau Pesan WhatsApp
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-gold-800 bg-gold-100 px-2.5 py-0.5 rounded-full border border-gold-300">
                    {tone === "formal" ? "Format Resmi" : "Format Akrab"}
                  </span>
                </div>

                {/* WhatsApp Chat Preview Card */}
                <div className="rounded-2xl border border-gold-300/80 text-left relative overflow-hidden shadow-sm font-sans mb-4">
                  {/* Mock WhatsApp Header */}
                  <div className="bg-emerald-gradient px-4 py-2.5 flex items-center justify-between border-b border-gold-400/30">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gold-gradient text-islamic-emerald font-serif font-extrabold text-xs flex items-center justify-center border border-gold-200 shadow-sm shrink-0">
                        H&amp;A
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gold-100 truncate">
                          {guestName.trim() || "Calon Tamu Undangan"}
                        </p>
                        <p className="text-[10px] text-emerald-200/85 truncate">
                          {phone.trim() ? `WhatsApp • ${phone.trim()}` : "Pratinjau Pesan Undangan"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-gold-200 bg-white/10 px-2 py-0.5 rounded-full border border-gold-300/30 shrink-0">
                      {guestCategory}
                    </span>
                  </div>

                  {/* Chat Bubble Area */}
                  <div className="p-3.5 sm:p-5 wa-chat-surface">
                    <div className="bg-white p-3.5 sm:p-4 rounded-2xl rounded-tl-none border border-amber-900/10 shadow-sm text-xs sm:text-sm text-islamic-emerald whitespace-pre-line leading-relaxed max-w-xl max-h-[340px] overflow-y-auto">
                      {messageText}
                      <div className="flex items-center justify-end gap-1 mt-2 pt-1.5 border-t border-gold-100 text-[10px] text-islamic-forest/60 select-none">
                        <span>Siap dikirim</span>
                        <Check className="w-3 h-3 text-sky-500 -mr-1.5" />
                        <Check className="w-3 h-3 text-sky-500" />
                      </div>
                    </div>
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
              <div className="p-5 sm:p-6 rounded-3xl glass-card border border-gold-300 shadow-sm space-y-4">
                <div className="space-y-3 border-b border-gold-200 pb-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-gold-100 border border-gold-300 flex items-center justify-center text-gold-700 shrink-0">
                        <Users className="w-4 h-4" />
                      </span>
                      <div>
                        <span className="font-serif font-bold text-base sm:text-lg text-islamic-emerald">
                          Daftar Tamu ({history.length})
                        </span>
                        <span className="ml-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Terkirim: {sentGuestsCount}/{history.length}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowBulkImport((prev) => !prev)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gold-100 hover:bg-gold-200 text-gold-900 border border-gold-300 text-[11px] font-semibold shadow-sm transition-all active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{showBulkImport ? "Tutup Import" : "Tambah Massal"}</span>
                      </button>

                      {deletedPresetIds.length > 0 && (
                        <button
                          type="button"
                          onClick={handleRestorePresets}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-gold-50 text-islamic-emerald border border-gold-300 text-[11px] font-semibold shadow-sm transition-all active:scale-95"
                          title="Kembalikan daftar 38 tamu bawaan yang terhapus"
                        >
                          <RotateCcw className="w-3 h-3 text-gold-700" />
                          <span>Muat Bawaan</span>
                        </button>
                      )}

                      {history.length > 0 &&
                        (confirmClearHistory ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const allPresetIds = buildPresetGuests(baseUrl).map((p) => p.id);
                                persistDeletedPresetIds(allPresetIds);
                                saveHistoryToStorage([]);
                                setConfirmClearHistory(false);
                              }}
                              className="text-[11px] bg-rose-600 hover:bg-rose-700 text-white border border-rose-700 px-3 py-1.5 rounded-xl font-semibold shadow-sm transition-colors"
                            >
                              Yakin Hapus?
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearHistory(false)}
                              className="text-[11px] bg-white hover:bg-gold-50 text-islamic-forest border border-gold-300 px-2.5 py-1.5 rounded-xl font-semibold transition-colors"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmClearHistory(true)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50/80 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold transition-all active:scale-95"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Hapus Semua</span>
                          </button>
                        ))}
                    </div>
                  </div>

                  {/* Visual Delivery Progress Bar */}
                  {history.length > 0 && (
                    <div className="w-full h-1.5 rounded-full bg-gold-100 overflow-hidden border border-gold-200/70">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((sentGuestsCount / history.length) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Bulk Import Drawer */}
                {showBulkImport && (
                  <div className="relative z-30 p-4 rounded-2xl bg-gradient-to-b from-white to-islamic-ivory border-2 border-gold-300 shadow-md space-y-3 animate-fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-xs font-bold text-islamic-emerald uppercase tracking-wider">
                        Tambah Banyak Tamu Sekaligus
                      </p>
                      <LuxurySelect
                        size="sm"
                        align="right"
                        value={bulkImportCategory}
                        onChange={setBulkImportCategory}
                        options={availableCategories.map((cat) => ({
                          value: cat,
                          label: `Kategori: ${cat}`,
                        }))}
                        className="w-full sm:w-48"
                      />
                    </div>
                    <p className="text-[11px] text-islamic-forest/75 leading-relaxed">
                      Tempel daftar nama (1 baris 1 nama). Mendukung judul kategori dengan tanda{" "}
                      <code className="luxury-code-chip">*Kategori</code> dan opsional nomor HP dengan pemisah{" "}
                      <code className="luxury-code-chip">Nama - 0812xxx</code>.
                    </p>
                    <textarea
                      rows={5}
                      value={bulkImportText}
                      onChange={(e) => setBulkImportText(e.target.value)}
                      placeholder={"*Teman\n1. Budi - 081234567890\n2. Siti"}
                      className="w-full p-3 rounded-xl luxury-input text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowBulkImport(false)}
                        className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-gold-50 text-islamic-forest border border-gold-300 text-xs font-semibold transition-colors"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkImport}
                        disabled={!bulkImportText.trim()}
                        className="px-4 py-1.5 rounded-xl bg-islamic-emerald hover:bg-islamic-deep disabled:opacity-50 text-gold-200 border border-gold-400/50 text-xs font-semibold shadow-sm transition-all"
                      >
                        Tambahkan ke Daftar
                      </button>
                    </div>
                  </div>
                )}

                {/* Search & Category Filter Pills */}
                {history.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-gold-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={guestSearch}
                        onChange={(e) => setGuestSearch(e.target.value)}
                        placeholder="Cari nama tamu, kategori, atau nomor telepon..."
                        className="w-full pl-9 pr-8 py-2 rounded-xl luxury-input text-xs"
                      />
                      {guestSearch && (
                        <button
                          type="button"
                          onClick={() => setGuestSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gold-100 hover:bg-gold-200 text-gold-900 flex items-center justify-center transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCategoryFilter("all")}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                          selectedCategoryFilter === "all"
                            ? "bg-islamic-emerald text-gold-200 border-gold-400 shadow-sm"
                            : "bg-white text-islamic-forest border-gold-300 hover:bg-gold-50"
                        }`}
                      >
                        Semua ({history.length})
                      </button>
                      {availableCategories.map((cat) => {
                        const count = history.filter(
                          (h) => (h.category || "Other") === cat
                        ).length;
                        if (count === 0) return null;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategoryFilter(cat)}
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                              selectedCategoryFilter === cat
                                ? "bg-islamic-emerald text-gold-200 border-gold-400 shadow-sm"
                                : "bg-white text-islamic-forest border-gold-300 hover:bg-gold-50"
                            }`}
                          >
                            {cat} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredGuests.length === 0 ? (
                  <div className="py-8 px-4 text-center text-xs text-islamic-forest/70 rounded-2xl bg-white/70 border border-dashed border-gold-300">
                    {history.length === 0 ? (
                      <>
                        <p className="font-semibold text-islamic-emerald">Belum ada daftar tamu undangan.</p>
                        <p className="mt-1">Ketik nama tamu di samping atau klik Muat Bawaan.</p>
                      </>
                    ) : (
                      <p>Tidak ada tamu yang cocok dengan pencarian / kategori ini.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                    {filteredGuests.map((item) => {
                      const isEditingPhone = editingPhoneId === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`p-3 rounded-2xl border text-xs transition-all space-y-2 ${
                            item.sent
                              ? "bg-emerald-50/45 border-emerald-300/80 shadow-sm"
                              : "bg-gradient-to-b from-white to-islamic-ivory border-gold-200/90 shadow-sm hover:border-gold-400"
                          }`}
                        >
                          <div className="flex items-start sm:items-center justify-between gap-2.5">
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => toggleSentStatus(item.id)}
                                className={`mt-0.5 sm:mt-0 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                                  item.sent
                                    ? "bg-emerald-600 border-emerald-700 text-white shadow-sm"
                                    : "border-gold-300 bg-gold-50/60 text-transparent hover:border-emerald-500 hover:bg-emerald-50"
                                }`}
                                title={item.sent ? "Tandai Belum Terkirim" : "Tandai Sudah Terkirim"}
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p
                                    className={`font-semibold break-words ${
                                      item.sent ? "text-islamic-forest/70 line-through" : "text-islamic-emerald"
                                    }`}
                                  >
                                    {item.name}
                                  </p>
                                  {item.category && (
                                    <span className="px-2 py-0.5 rounded-full bg-gold-100/85 text-gold-900 border border-gold-300/75 text-[10px] font-semibold">
                                      {item.category}
                                    </span>
                                  )}
                                  {item.sent && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 border border-emerald-300/80 text-[10px] font-semibold">
                                      Terkirim
                                    </span>
                                  )}
                                </div>

                                {/* Phone display or Add/Edit trigger */}
                                {!isEditingPhone && (
                                  <div className="flex flex-wrap items-center gap-2 mt-1">
                                    {item.phone ? (
                                      <button
                                        type="button"
                                        onClick={() => handleStartEditPhone(item)}
                                        className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-lg transition-colors"
                                        title="Klik untuk ubah nomor telepon"
                                      >
                                        <Phone className="w-3 h-3 text-emerald-600" />
                                        <span>{item.phone}</span>
                                        <Pencil className="w-2.5 h-2.5 text-emerald-600 ml-0.5" />
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => handleStartEditPhone(item)}
                                        className="inline-flex items-center gap-1 text-[11px] font-medium text-gold-800 hover:text-islamic-emerald bg-gold-50/90 hover:bg-gold-100 border border-dashed border-gold-300 px-2 py-0.5 rounded-lg transition-colors"
                                      >
                                        <Phone className="w-3 h-3 text-gold-700" />
                                        <span>+ Tambah No. Telepon</span>
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleDirectSendGuest(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700/50 font-semibold text-[11px] shadow-sm transition-all active:scale-95"
                                title={
                                  item.phone
                                    ? `Kirim WhatsApp ke ${item.phone}`
                                    : "Kirim via WhatsApp (pilih kontak di WA)"
                                }
                              >
                                <Send className="w-3 h-3" />
                                <span className="hidden sm:inline">WA</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setGuestName(item.name);
                                  setPhone(item.phone || "");
                                  if (item.category) setGuestCategory(item.category);
                                  if (item.tone) setTone(item.tone);
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-gold-100 hover:bg-gold-200 text-gold-900 border border-gold-300/80 font-semibold text-[11px] transition-all active:scale-95"
                                title="Muat ke pratinjau editor"
                              >
                                Pilih
                              </button>
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-xl bg-gold-50/80 hover:bg-gold-100 text-islamic-emerald border border-gold-200/90 transition-colors"
                                title="Buka Undangan Tamu"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteHistory(item.id)}
                                className="p-1.5 rounded-xl bg-rose-50/70 hover:bg-rose-100 text-rose-600 hover:text-rose-700 border border-rose-200/70 transition-colors"
                                title="Hapus Tamu"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Inline Phone Number Editor */}
                          {isEditingPhone && (
                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2 border-t border-gold-200/70 animate-fade-in">
                              <div className="relative flex-1 min-w-[180px]">
                                <Phone className="w-3.5 h-3.5 text-gold-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                  type="tel"
                                  value={editingPhoneValue}
                                  onChange={(e) => setEditingPhoneValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleSaveInlinePhone(item.id);
                                    } else if (e.key === "Escape") {
                                      setEditingPhoneId(null);
                                    }
                                  }}
                                  placeholder="Contoh: 081234567890 (kosongkan untuk hapus)"
                                  autoFocus
                                  className="w-full pl-8 pr-3 py-1.5 rounded-xl luxury-input text-xs"
                                />
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleSaveInlinePhone(item.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-islamic-emerald hover:bg-islamic-deep text-gold-200 border border-gold-400/50 font-semibold text-[11px] shadow-sm transition-colors"
                                >
                                  <Save className="w-3 h-3" />
                                  <span>Simpan No.</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPhoneId(null);
                                    setEditingPhoneValue("");
                                  }}
                                  className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-gold-50 text-islamic-forest border border-gold-300 font-semibold text-[11px] transition-colors"
                                >
                                  Batal
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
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
                <Search className="w-3.5 h-3.5 text-gold-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchRsvp}
                  onChange={(e) => setSearchRsvp(e.target.value)}
                  placeholder="Cari nama atau ucapan..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl luxury-input text-xs"
                />
                {searchRsvp && (
                  <button
                    type="button"
                    onClick={() => setSearchRsvp("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gold-100 hover:bg-gold-200 text-gold-900 flex items-center justify-center transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* List of RSVP Guest Messages */}
            <div className="space-y-3">
              {isLoadingRsvp ? (
                <div className="py-12 text-center text-xs text-islamic-forest/70 glass-card rounded-2xl border border-gold-200">
                  <RefreshCw className="w-5 h-5 mx-auto mb-2 animate-spin text-gold-600" />
                  <p>Memuat rekapitulasi data RSVP dari Firestore...</p>
                </div>
              ) : filteredWishes.length === 0 ? (
                <div className="py-12 text-center text-xs text-islamic-forest/70 glass-card rounded-2xl border border-gold-200">
                  <p>Tidak ada data konfirmasi kehadiran yang sesuai filter.</p>
                </div>
              ) : (
                filteredWishes.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 rounded-2xl glass-card border border-gold-200/90 shadow-sm hover:border-gold-400 transition-all flex items-start gap-3.5"
                  >
                    <div className="w-9 h-9 rounded-2xl bg-islamic-emerald text-gold-200 border border-gold-400/60 font-serif font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {(item.name || "T").trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="space-y-1.5 flex-1 min-w-0">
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

                      <p className="text-xs text-islamic-forest/90 italic leading-relaxed font-sans whitespace-pre-line pl-3 border-l-2 border-gold-300">
                        &ldquo;{item.message}&rdquo;
                      </p>

                      <p className="text-[10px] text-islamic-forest/55 font-sans">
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
              <div className="p-6 sm:p-7 rounded-3xl glass-card ornate-border shadow-sm flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-gold-900 bg-gold-100 px-3 py-1 rounded-full border border-gold-300 uppercase tracking-wider">
                      Klasik &amp; Megah
                    </span>
                    <span className="text-xs text-gold-700 font-mono font-semibold">Template 01</span>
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
                    <span className="text-xs font-semibold text-islamic-forest/75">Palet:</span>
                    <span className="w-5 h-5 rounded-full bg-[#0B2B26] ring-2 ring-gold-300/80 shadow-sm" title="Emerald" />
                    <span className="w-5 h-5 rounded-full bg-[#163832] ring-2 ring-gold-300/80 shadow-sm" title="Forest" />
                    <span className="w-5 h-5 rounded-full bg-[#C59325] ring-2 ring-gold-300/80 shadow-sm" title="Gold" />
                    <span className="w-5 h-5 rounded-full bg-[#FDFBF7] ring-2 ring-gold-300/80 shadow-sm" title="Ivory" />
                  </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    href="/template/emerald-gold"
                    target="_blank"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-islamic-emerald hover:bg-islamic-deep border border-gold-400/50 text-gold-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm text-center active:scale-95"
                  >
                    <span>Coba Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Card Template 2 */}
              <div className="p-6 sm:p-7 rounded-3xl glass-card border-2 border-emerald-600/45 shadow-md flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-3.5 right-3.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold uppercase tracking-wider shadow-sm">
                  Baru
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300 uppercase tracking-wider">
                      Modern &amp; Romantis
                    </span>
                    <span className="text-xs text-emerald-700 font-mono font-semibold pr-12">Template 02</span>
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
                    <span className="text-xs font-semibold text-islamic-forest/75">Palet:</span>
                    <span className="w-5 h-5 rounded-full bg-[#4A6354] ring-2 ring-emerald-300/80 shadow-sm" title="Sage Olive" />
                    <span className="w-5 h-5 rounded-full bg-[#7D9D8B] ring-2 ring-emerald-300/80 shadow-sm" title="Soft Sage" />
                    <span className="w-5 h-5 rounded-full bg-[#B57E70] ring-2 ring-emerald-300/80 shadow-sm" title="Dusty Rose" />
                    <span className="w-5 h-5 rounded-full bg-[#FAF7F2] ring-2 ring-emerald-300/80 shadow-sm" title="Linen Cream" />
                  </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    href="/template/sage-botanical"
                    target="_blank"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#4A6354] hover:bg-[#394E42] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm text-center active:scale-95"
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
