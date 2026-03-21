"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useState } from "react";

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
    try {
      const res = await fetch("/api/admin/articles/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: article.id, field, value }),
      });
      if (res.ok) {
        if (field === "published") setIsPublished(value);
        if (field === "disabled") setIsDisabled(value);
      }
    } catch {}
    setLoading(false);
  };

  return (
    <tr className={`${isDisabled ? "opacity-50" : ""} hover:bg-muted/30 transition-colors`}>
      <td className="px-4 py-3 max-w-xs">
        <p className="line-clamp-2 text-foreground">{article.question}</p>
      </td>
      <td className="px-4 py-3 text-center">
        <button
          onClick={() => toggle("published", !isPublished)}
          disabled={loading}
          className={`w-10 h-5 rounded-full transition-colors ${isPublished ? "bg-green-500" : "bg-muted-foreground/30"}`}
        >
          <span className={`block w-4 h-4 rounded-full bg-white mx-auto transition-transform ${isPublished ? "translate-x-2.5" : "-translate-x-2.5"}`} />
        </button>
      </td>
      <td className="px-4 py-3 text-center">
        <button
          onClick={() => toggle("disabled", !isDisabled)}
          disabled={loading}
          className={`w-10 h-5 rounded-full transition-colors ${isDisabled ? "bg-red-500" : "bg-muted-foreground/30"}`}
        >
          <span className={`block w-4 h-4 rounded-full bg-white mx-auto transition-transform ${isDisabled ? "translate-x-2.5" : "-translate-x-2.5"}`} />
        </button>
      </td>
      <td className="px-4 py-3 text-center">
        <Link href={`/fatwas/${article.slug}`} target="_blank" className="text-muted-foreground hover:text-primary">
          <ExternalLink className="w-4 h-4 mx-auto" />
        </Link>
      </td>
    </tr>
  );
}
