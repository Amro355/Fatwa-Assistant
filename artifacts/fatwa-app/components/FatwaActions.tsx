"use client";

import { Copy, Share2, Heart } from "lucide-react";
import { useState, useEffect } from "react";

interface Props {
  articleId: number;
  question: string;
  answer: string;
  sources?: string | null;
}

export default function FatwaActions({ articleId, question, answer, sources }: Props) {
  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const favorites: number[] = JSON.parse(localStorage.getItem("fatwa_favorites") ?? "[]");
    setIsFavorite(favorites.includes(articleId));
  }, [articleId]);

  const handleCopy = async () => {
    const parts = [`السؤال:\n${question}`, `الجواب:\n${answer}`];
    if (sources?.trim()) parts.push(`المصدر:\n${sources.trim()}`);
    await navigator.clipboard.writeText(parts.join("\n\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: question, text: answer, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  const handleFavorite = () => {
    const favorites: number[] = JSON.parse(localStorage.getItem("fatwa_favorites") ?? "[]");
    let updated: number[];
    if (isFavorite) {
      updated = favorites.filter((id) => id !== articleId);
    } else {
      updated = [...favorites, articleId];
    }
    localStorage.setItem("fatwa_favorites", JSON.stringify(updated));
    setIsFavorite(!isFavorite);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        onClick={handleCopy}
        className="flex items-center gap-2 min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
        title="نسخ الفتوى"
      >
        <Copy className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">
          {copied ? "تم النسخ!" : "نسخ الفتوى"}
        </span>
        {copied && <span className="sm:hidden text-xs">✓</span>}
      </button>

      <button
        onClick={handleShare}
        className="flex items-center gap-2 min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
        title="مشاركة"
      >
        <Share2 className="w-4 h-4 shrink-0" />
        {shared ? "تم النسخ!" : "مشاركة"}
      </button>

      <button
        onClick={handleFavorite}
        className={`flex items-center gap-2 min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2 text-sm rounded-lg border transition-colors ${
          isFavorite
            ? "border-red-400 bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400"
            : "border-border hover:bg-muted"
        }`}
        title={isFavorite ? "محفوظ في المفضلة" : "حفظ في المفضلة"}
      >
        <Heart className={`w-4 h-4 shrink-0 ${isFavorite ? "fill-current" : ""}`} />
        <span className="hidden sm:inline">
          {isFavorite ? "محفوظ في المفضلة" : "حفظ في المفضلة"}
        </span>
      </button>
    </div>
  );
}
