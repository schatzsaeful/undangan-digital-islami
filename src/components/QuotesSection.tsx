import React from "react";
import { Sparkles } from "lucide-react";
import { SectionDivider, RubElHizb } from "./IslamicOrnaments";
import { ScrollReveal } from "./ScrollReveal";

const ISLAMIC_QUOTES = [
  {
    icon: Sparkles,
    arabic: "إِذَا تَزَوَّجَ الْعَبْدُ فَقَدِ اسْتَكْمَلَ نِصْفَ الدِّينِ، فَلْيَتَّقِ اللَّهَ فِي النِّصْفِ الْبَاقِي",
    translation:
      "“Jika seorang hamba telah menikah, maka ia telah menyempurnakan separuh dari agamanya. Maka hendaklah ia bertakwa kepada Allah untuk separuh yang tersisa.”",
    source: "HR. Baihaqi dalam Syu'abul Iman (Hadits Shahih)",
  },
];

export function QuotesSection() {
  return (
    <section className="py-16 px-4 max-w-4xl mx-auto" id="nasihat">
      <ScrollReveal animation="fade-up">
        <SectionDivider
          title="Mutiara Sunnah & Doa"
          subtitle="Untaian kalam nubuwah dalam membina mahligai rumah tangga sakinah"
        />
      </ScrollReveal>

      <div className="max-w-xl mx-auto mt-10">
        {ISLAMIC_QUOTES.map((item, index) => {
          const Icon = item.icon;
          return (
            <ScrollReveal
              key={index}
              animation="fade-up"
              delay={120}
              className="w-full flex flex-col"
            >
              <div className="p-6 sm:p-8 rounded-3xl glass-card ornate-border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl group text-center">
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-gold-100/70 border border-gold-300 flex items-center justify-center text-gold-700 mx-auto mb-5 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>

                  <p className="font-arabic text-xl sm:text-2xl leading-loose text-islamic-emerald font-semibold text-center mb-4">
                    {item.arabic}
                  </p>

                  <p className="text-xs sm:text-sm text-islamic-forest/90 leading-relaxed font-sans italic mb-5">
                    {item.translation}
                  </p>
                </div>

                <div className="pt-3 border-t border-gold-200/60 flex items-center justify-center gap-2">
                  <RubElHizb className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-gold-700 tracking-wide font-sans">
                    {item.source}
                  </span>
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}

