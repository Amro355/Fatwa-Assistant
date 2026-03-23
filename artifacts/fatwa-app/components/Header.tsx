"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Search, BookOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

export default function Header({ siteName }: { siteName: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setMenuOpen(false);
    }
  }

  return (
    <header className="bg-primary text-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl shrink-0">
            <BookOpen className="w-6 h-6" />
            <span className="hidden sm:inline">{siteName}</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:flex">
            <div className="flex w-full bg-white/10 rounded-lg overflow-hidden border border-white/20">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن فتوى..."
                className="flex-1 bg-transparent px-4 py-2 text-white placeholder-white/60 outline-none text-sm"
              />
              <button type="submit" className="px-3 py-2 hover:bg-white/10 transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="hover:text-accent transition-colors">الرئيسية</Link>
            <Link href="/categories" className="hover:text-accent transition-colors">التصنيفات</Link>
            <Link href="/search" className="hover:text-accent transition-colors">البحث</Link>
            <Link href="/research" className="hover:text-accent transition-colors">الأبحاث</Link>
            <Link href="/books" className="hover:text-accent transition-colors">كتب الشيخ</Link>
            <Link href="/favorites" className="hover:text-accent transition-colors">المفضلة</Link>
            <Link href="/about" className="hover:text-accent transition-colors">عن الموسوعة</Link>
            <ThemeToggle />
          </nav>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="القائمة"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden mt-3 pb-3 border-t border-white/20 pt-3 space-y-3">
            <form onSubmit={handleSearch} className="flex">
              <div className="flex w-full bg-white/10 rounded-lg overflow-hidden border border-white/20">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن فتوى..."
                  className="flex-1 bg-transparent px-4 py-2 text-white placeholder-white/60 outline-none text-sm"
                />
                <button type="submit" className="px-3 py-2 hover:bg-white/10">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
            <nav className="flex flex-col gap-1 text-sm font-medium">
              <Link href="/" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">الرئيسية</Link>
              <Link href="/categories" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">التصنيفات</Link>
              <Link href="/search" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">البحث</Link>
              <Link href="/research" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">الأبحاث</Link>
              <Link href="/books" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">كتب الشيخ</Link>
              <Link href="/favorites" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">المفضلة</Link>
              <Link href="/about" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">عن الموسوعة</Link>
              <Link href="/contact" onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-accent border-b border-white/10">تواصل معنا</Link>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-white/70 text-xs">تغيير المظهر</span>
                <ThemeToggle />
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
