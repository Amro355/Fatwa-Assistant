"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, ExternalLink, Trash2 } from "lucide-react";
import { getFavoriteArticles } from "@/lib/server-actions";

interface FatwaItem {
  id: number;
  question: string;
  slug: string;
}

export default function FavoritesList() {
  const [favorites, setFavorites] = useState<FatwaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      const ids: number[] = JSON.parse(localStorage.getItem("fatwa_favorites") ?? "[]");
      if (ids.length === 0) {
        setLoading(false);
        return;
      }
      try {
        const data = await getFavoriteArticles(ids);
        setFavorites(data);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const handleRemoveClick = (id: number) => {
    if (confirmId === id) {
      const ids: number[] = JSON.parse(localStorage.getItem("fatwa_favorites") ?? "[]");
      const updated = ids.filter((i) => i !== id);
      localStorage.setItem("fatwa_favorites", JSON.stringify(updated));
      setFavorites((prev) => prev.filter((f) => f.id !== id));
      setConfirmId(null);
    } else {
      setConfirmId(id);
      setTimeout(() => setConfirmId((prev) => (prev === id ? null : prev)), 3000);
    }
  };

  if (loading) {
    return <p className="text-muted-foreground text-sm">جارٍ التحميل...</p>;
  }

  if (favorites.length === 0) {
    return (
      <div className="text-center py-20">
        <Heart className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
        <p className="text-muted-foreground">لا توجد فتاوى محفوظة بعد.</p>
        <Link href="/fatwas" className="mt-4 inline-block text-primary text-sm hover:underline">
          استعراض الفتاوى
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {favorites.map((f) => (
        <div key={f.id} className="flex items-start justify-between gap-4 p-4 border border-border rounded-xl bg-card">
          <Link
            href={`/fatwas/${f.slug}`}
            className="flex-1 text-foreground hover:text-primary transition-colors text-sm leading-relaxed line-clamp-2"
          >
            {f.question}
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <Link href={`/fatwas/${f.slug}`} className="text-muted-foreground hover:text-primary">
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              onClick={() => handleRemoveClick(f.id)}
              title={confirmId === f.id ? "اضغط مرة أخرى للتأكيد" : "حذف من المفضلة"}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all ${
                confirmId === f.id
                  ? "bg-red-600 text-white"
                  : "text-muted-foreground hover:text-destructive"
              }`}
            >
              {confirmId === f.id ? (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  تأكيد الحذف
                </>
              ) : (
                <Heart className="w-4 h-4 fill-current text-red-400" />
              )}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
