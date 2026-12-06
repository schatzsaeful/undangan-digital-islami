export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  logo?: string;
  qrCodeUrl?: string;
}

export interface StoryItem {
  year: string;
  title: string;
  description: string;
}

export interface EventDetail {
  title: string;
  date: string; // e.g. "Ahad, 12 Desember 2026"
  isoDate: string; // ISO format for countdown "2026-12-12T08:00:00"
  time: string; // "08.00 - 10.00 WIB"
  locationName: string;
  address: string;
  mapsUrl: string;
  calendarUrl: string;
}

export interface InvitationConfig {
  meta: {
    title: string;
    description: string;
    ogImage: string;
    url: string;
  };
  audio: {
    src: string;
    title: string;
    artist: string;
  };
  quranVerse: {
    arabic: string;
    translation: string;
    surah: string;
  };
  groom: {
    fullName: string;
    nickName: string;
    fatherName: string;
    motherName: string;
    orderInFamily: string; // "Putra pertama dari"
    photo: string;
    instagram?: string;
  };
  bride: {
    fullName: string;
    nickName: string;
    fatherName: string;
    motherName: string;
    orderInFamily: string; // "Putri kedua dari"
    photo: string;
    instagram?: string;
  };
  events: {
    akad: EventDetail;
    resepsi: EventDetail;
  };
  mainDate: string; // Target ISO date for countdown
  stories: StoryItem[];
  galleries: {
    url: string;
    caption: string;
  }[];
  bankAccounts: BankAccount[];
  physicalGiftAddress: {
    recipient: string;
    phone: string;
    address: string;
  };
  adabWalimah: {
    title: string;
    description: string;
    icon: string;
  }[];
}

export const invitationConfig: InvitationConfig = {
  meta: {
    title: "Walimatul 'Urs | Heri & Asri",
    description: "Undangan Pernikahan Islami Modern & Elegan - Heri Rahmat Susanto & Asri Agustini",
    ogImage: "https://walimatulurs-heri-asri.vercel.app/images/og-banner.jpg",
    url: "https://walimatulurs-heri-asri.vercel.app",
  },
  audio: {
    // Royalty-free peaceful instrumental acoustic melody served directly from public folder
    src: "/audio/backsound.mp3",
    title: "Kisah Kasih Menuju Ridho Ilahi",
    artist: "Harmoni Cinta Islami",
  },
  quranVerse: {
    arabic: "وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗ اِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ",
    translation:
      "\"Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.\"",
    surah: "QS. Ar-Rum: 21",
  },
  groom: {
    fullName: "Heri Rahmat Susanto, S.Sos., M.Pd., Gr.",
    nickName: "Heri",
    fatherName: "Darsono",
    motherName: "Suminem",
    orderInFamily: "Putra dari",
    photo: "/images/groom-avatar.png",
    instagram: "https://instagram.com",
  },
  bride: {
    fullName: "Asri Agustini, S.Pd.",
    nickName: "Asri",
    fatherName: "(Alm) Moh. Topan",
    motherName: "(Alm) Karwati",
    orderInFamily: "Putri bungsu dari",
    photo: "/images/bride-avatar.png",
    instagram: "https://instagram.com",
  },
  mainDate: "2026-12-19T10:00:00",
  events: {
    akad: {
      title: "Akad Nikah",
      date: "Sabtu, 12 Desember 2026",
      isoDate: "2026-12-12T08:00:00",
      time: "08.00 - 10.00 WIB",
      locationName: "Gedung Bapermin",
      address: "Jl. Pramuka, No. 16, Majalengka Kulon, Majalengka",
      mapsUrl: "https://maps.google.com/?q=Gedung+Bapermin+Majalengka",
      calendarUrl: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Akad+Nikah+Heri+%26+Asri&dates=20261212T010000Z/20261212T030000Z&details=Akad+Nikah+Heri+Rahmat+Susanto+%26+Asri+Agustini&location=Gedung+Bapermin,+Majalengka",
    },
    resepsi: {
      title: "Walimatul 'Urs",
      date: "Sabtu, 19 Desember 2026",
      isoDate: "2026-12-19T10:00:00",
      time: "10.00 - 15.00 WIB",
      locationName: "Halaman Masjid Al-Furqon",
      address: "Jl. Situ Indah Baru, RT.04/RW.08, Kel. Cigending, Kec. Ujungberung, Kota Bandung",
      mapsUrl: "https://maps.app.goo.gl/Dxb6wLtW9KBDuMEA7",
      calendarUrl: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Walimatul+'Urs+Heri+%26+Asri&dates=20261219T030000Z/20261219T080000Z&details=Walimatul+'Urs+Heri+Rahmat+Susanto+%26+Asri+Agustini&location=Halaman+Masjid+Al-Furqon,+Ujungberung,+Bandung",
    },
  },
  stories: [],
  galleries: [],
  bankAccounts: [
    {
      bankName: "Bank BRI",
      accountNumber: "0132 0115 9029 504",
      accountHolder: "Heri Rahmat Susanto",
      logo: "BRI",
    },
    {
      bankName: "Bank BJB",
      accountNumber: "0148279977100",
      accountHolder: "Heri Rahmat Susanto",
      logo: "BJB",
    },
    {
      bankName: "Bank Syariah Indonesia (BSI)",
      accountNumber: "7293854828",
      accountHolder: "Asri Agustini",
      logo: "BSI",
    },
  ],
  physicalGiftAddress: {
    recipient: "Heri Rahmat Susanto",
    phone: "083829276534",
    address: "Jl. Cigending (Gg. Janaka II), No. 156, RT.05/RW.08, Kel. Cigending, Kec. Ujungberung, Bandung 40611",
  },
  adabWalimah: [
    {
      title: "Mendoakan Pengantin",
      description: "Mendoakan keberkahan: 'Barakallahu laka wa baraka 'alaika wa jama'a bainakuma fii khoir.'",
      icon: "HeartHandshake",
    },
    {
      title: "Berbusana Menutup Aurat",
      description: "Mengenakan busana yang sopan, rapi, dan menutup aurat sesuai syariat Islam.",
      icon: "Shirt",
    },
    {
      title: "Adab Makan & Minum",
      description: "Makan dan minum sambil duduk, menggunakan tangan kanan, serta tidak berlebihan (mubazir).",
      icon: "Utensils",
    },
    {
      title: "Menjaga Pandangan & Adab",
      description: "Menjaga sopan santun serta menghormati sesama tamu undangan dengan penuh ukhuwah.",
      icon: "Users",
    },
  ],
};

