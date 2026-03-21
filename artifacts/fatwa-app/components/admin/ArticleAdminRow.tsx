"use client";

import Link from "next/link";
import { ExternalLink, Pencil } from "lucide-react";
import { useState } from "react";
import { toggleArticleAction } from "@/lib/server-actions";

interface Article {
  id: number;
  question: string;
  slug: string;
  isPublished: boolean;
  isDisabled: boolean;
}

interface Props {
  article: Article;
}

export default function ArticleAdminRow({ article }: Props) {
  const [isPublished, setIsPublished] = useState(article.isPublished);
  const [isDisabled, setIsDisabled] = useState(article.isDisabled);
  const [loading, setLoading] = useState(false);

  const toggle = async (field: "published" | "disabled", value: boolean) => {
    setLoading(true);
    const result = await toggleArticleAction(article.id, field, value);
    if (result.success) {
      if (field === "published") setIsPublished(value);
      if (field === "disabled") setIsDisabled(value);
    }
    setLoading(false);
  };

  return (
    <tr className={`${isDisabled ? "opacity-50" : ""} hover:bg-muted/30 transition-colors`}>
      <td className="px-4 py-3 max-w-xs">
        <p className="line-clamp-2 text-foreground text-sm">{article.question}</p>
      </td>
      <td className="px-4 py-3 text-center">
        <button
          onClick={() => toggle("published", !isPublished)}
          disabled={loading}
          aria-label={isPublished ? "إلغاء النشر" : "نشر"}
          className={`relative w-10 h-5 rounded-full transition-colors ${isPublished ? "bg-green-500" : "bg-muted-foreground/30"}`}
        >
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${isPublished ? "right-0.5" : "left-0.5"}`} />
        </button>
      </td>
      <td className="px-4 py-3 text-center">
        <button
          onClick={() => toggle("disabled", !isDisabled)}
          disabled={loading}
          aria-label={isDisabled ? "إظهار" : "إخفاء"}
          className={`relative w-10 h-5 rounded-full transition-colors ${isDisabled ? "bg-red-500" : "bg-muted-foreground/30"}`}
        >
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${isDisabled ? "right-0.5" : "left-0.5"}`} />
        </button>
      </td>
      <td className="px-4 py-3 text-center">
        <Link href={`/admin/articles/${article.id}`} className="text-muted-foreground hover:text-primary mr-2">
          <Pencil className="w-4 h-4 mx-auto" />
        </Link>
      </td>
      <td className="px-4 py-3 text-center">
        <Link href={`/fatwas/${article.slug}`} target="_blank" className="text-muted-foreground hover:text-primary">
          <ExternalLink className="w-4 h-4 mx-auto" />
        </Link>
      </td>
    </tr>
  );
}
