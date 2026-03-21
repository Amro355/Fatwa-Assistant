"use client";

import { Copy, Share2, Heart } from "lucide-react";
import { useState, useEffect } from "react";

interface Props {
  articleId: number;
  question: string;
  answer: string;
}

export default function FatwaActions({ articleId, question, answer }: Props) {
  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const favorites: number[] = JSON.parse(localStorage.getItem("fatwa_favorites") ?? "[]");
    setIsFavorite(favorites.includes(articleId));
  }, [articleId]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`${question}\n\n${answer}`);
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
    <div className="flex items-center gap-3 flex-wrap">
      <button
        onClick={handleCopy}
        className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
      >
        <Copy className="w-4 h-4" />
        {copied ? "تم النسخ!" : "نسخ الفتوى"}
      </button>
      <button
        onClick={handleShare}
        className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
      >
        <Share2 className="w-4 h-4" />
        {shared ? "تم النسخ!" : "مشاركة"}
      </button>
      <button
        onClick={handleFavorite}
        className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg border transition-colors ${
          isFavorite
            ? "border-red-400 bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400"
            : "border-border hover:bg-muted"
        }`}
      >
        <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
        {isFavorite ? "محفوظ في المفضلة" : "حفظ في المفضلة"}
      </button>
    </div>
  );
}
