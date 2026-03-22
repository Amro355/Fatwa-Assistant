"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteResearchAction } from "@/lib/server-actions";
import { Trash2, Loader2 } from "lucide-react";

interface Props {
  id: number;
  title: string;
}

export default function DeleteResearchButton({ id, title }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }

    startTransition(async () => {
      await deleteResearchAction(id);
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      title={`حذف: ${title}`}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors ${
        confirming
          ? "bg-red-600 text-white hover:bg-red-700"
          : "border border-border text-destructive hover:bg-red-50 dark:hover:bg-red-950/30"
      }`}
    >
      {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
      {confirming ? "تأكيد الحذف" : "حذف"}
    </button>
  );
}
