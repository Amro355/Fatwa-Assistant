import type { Metadata } from "next";
import FavoritesList from "@/components/FavoritesList";

export const metadata: Metadata = {
  title: "المفضلة",
};

export default function FavoritesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-foreground mb-6">الفتاوى المحفوظة</h1>
      <FavoritesList />
    </div>
  );
}
