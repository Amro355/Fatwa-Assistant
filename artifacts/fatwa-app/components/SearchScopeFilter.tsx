"use client";

import { useRouter } from "next/navigation";
import { Search, BookOpen, MessageCircle, Tag, ScrollText, BookMarked } from "lucide-react";
import type { SearchScope } from "@/lib/queries";
import type { ComponentType } from "react";

const SCOPE_OPTIONS: {
  value: SearchScope;
  label: string;
  desc: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { value: "all",      label: "الكل",       desc: "البحث في جميع الحقول",   icon: Search },
  { value: "title",    label: "العناوين",    desc: "عناوين الفتاوى فقط",     icon: BookOpen },
  { value: "question", label: "الأسئلة",     desc: "نص السؤال فقط",           icon: MessageCircle },
  { value: "category", label: "التصنيفات",   desc: "أسماء التصنيفات فقط",     icon: Tag },
  { value: "answer",   label: "الإجابات",    desc: "نص الإجابة فقط",          icon: ScrollText },
  { value: "sources",  label: "المصادر",     desc: "المراجع والمصادر فقط",    icon: BookMarked },
];

interface Props {
  currentScope: SearchScope;
  currentQuery: string;
}

export default function SearchScopeFilter({ currentScope, currentQuery }: Props) {
  const router = useRouter();

  function selectScope(newScope: SearchScope) {
    const params = new URLSearchParams();
    if (currentQuery) params.set("q", currentQuery);
    params.set("scope", newScope);
    params.set("page", "1");
    router.push(`/search?${params.toString()}`);
  }

  return (
    <div>
      <p className="text-xs text-muted-foreground mb-2 font-medium">نطاق البحث:</p>
      <div className="flex flex-wrap gap-2">
        {SCOPE_OPTIONS.map(({ value, label, desc, icon: Icon }) => {
          const isActive = currentScope === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => selectScope(value)}
              title={desc}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium cursor-pointer select-none transition-all min-h-[36px] ${
                isActive
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-card text-foreground border-border hover:border-primary/60 hover:bg-primary/5"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
