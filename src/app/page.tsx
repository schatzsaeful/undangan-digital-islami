"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { invitationConfig } from "@/config/invitation";
import { Cover } from "@/components/Cover";
import { AudioPlayer, AudioPlayerHandle } from "@/components/AudioPlayer";
import { HeroSection } from "@/components/HeroSection";
import { CountdownTimer } from "@/components/CountdownTimer";
import { QuickNav } from "@/components/QuickNav";
import { CoupleSection } from "@/components/CoupleSection";
import { EventSection } from "@/components/EventSection";
import { QuotesSection } from "@/components/QuotesSection";
import { GiftSection } from "@/components/GiftSection";
import { RsvpGuestbook } from "@/components/RsvpGuestbook";
import { ClosingSection } from "@/components/ClosingSection";
import { BottomNav } from "@/components/BottomNav";
import { ScrollProgress } from "@/components/ScrollProgress";
import { GoldenStardust } from "@/components/GoldenStardust";
import { SageBotanicalInvitation } from "@/components/templates/sage-botanical/SageBotanicalInvitation";
import { ThemePreviewBar } from "@/components/theme/ThemePreviewBar";

function InvitationContent() {
  const searchParams = useSearchParams();
  const guestName = searchParams.get("to") || searchParams.get("tamu") || searchParams.get("u") || "";
  const themeParam = searchParams.get("theme") || "";

  const [isCoverOpen, setIsCoverOpen] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioPlayerRef = useRef<AudioPlayerHandle | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = isCoverOpen ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCoverOpen]);

  const handleOpenInvitation = () => {
    audioPlayerRef.current?.playNow();
    setIsCoverOpen(true);
    setIsPlayingAudio(true);
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  };

  const handleToggleAudio = () => {
    setIsPlayingAudio((prev) => !prev);
  };

  // If theme is specifically requested as emerald
  if (themeParam === "emerald") {
    return (
      <div className="relative min-h-screen islamic-pattern">
        <ThemePreviewBar currentTheme="emerald-gold" />

        {/* Interactive Cover Modal / Curtain */}
        <Cover
          guestName={guestName}
          groomNick={invitationConfig.groom.nickName}
          brideNick={invitationConfig.bride.nickName}
          weddingDate={invitationConfig.events.resepsi.date}
          isOpen={isCoverOpen}
          onOpen={handleOpenInvitation}
        />

        {/* Luxury Scroll Reading Progress & Ambient Stardust */}
        {isCoverOpen && (
          <>
            <ScrollProgress />
            <GoldenStardust />
          </>
        )}

        {/* Preloaded Floating Audio Controller */}
        <AudioPlayer
          ref={audioPlayerRef}
          src={invitationConfig.audio.src}
          isPlaying={isPlayingAudio}
          onTogglePlay={handleToggleAudio}
          onPlayingChange={setIsPlayingAudio}
          startTime={invitationConfig.audio.startTime}
          showButton={isCoverOpen}
        />

        {/* Main Invitation Sections */}
        <main className="transition-opacity duration-700 ease-in-out">
          {/* Hero Section */}
          <HeroSection
            groom={invitationConfig.groom}
            bride={invitationConfig.bride}
            mainDateFormatted={invitationConfig.events.resepsi.date}
          />

          {/* Countdown Timer */}
          <CountdownTimer
            targetDate={invitationConfig.mainDate}
            calendarUrl={invitationConfig.events.resepsi.calendarUrl}
          />

          {/* Quick Section Navigation Shortcuts */}
          <QuickNav />

          {/* Bride & Groom Details */}
          <CoupleSection
            groom={invitationConfig.groom}
            bride={invitationConfig.bride}
            quranVerse={invitationConfig.quranVerse}
          />

          {/* Event Schedule (Akad & Resepsi) */}
          <EventSection
            akad={invitationConfig.events.akad}
            resepsi={invitationConfig.events.resepsi}
          />

          {/* Mutiara Sunnah & Hadits Pernikahan */}
          <QuotesSection />

          {/* Digital Envelope & Gifts */}
          <GiftSection
            bankAccounts={invitationConfig.bankAccounts}
            physicalGiftAddress={invitationConfig.physicalGiftAddress}
          />

          {/* RSVP & Digital Guestbook */}
          <RsvpGuestbook initialGuestName={guestName} />

          {/* Closing & Family Blessings */}
          <ClosingSection
            groom={invitationConfig.groom}
            bride={invitationConfig.bride}
          />
        </main>

        {/* Sticky Bottom Navigation Dock */}
        {isCoverOpen && <BottomNav />}
      </div>
    );
  }

  // Default view on this preview branch: Sage Botanical & Romantic Editorial
  return (
    <div className="relative min-h-screen">
      <ThemePreviewBar currentTheme="sage-botanical" />
      <SageBotanicalInvitation guestName={guestName} />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-islamic-emerald text-gold-400 font-serif">
          <div className="text-center">
            <p className="font-arabic text-3xl mb-3">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            <p className="text-sm tracking-widest text-gold-200">Memuat Undangan...</p>
          </div>
        </div>
      }
    >
      <InvitationContent />
    </Suspense>
  );
}

