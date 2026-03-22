import { parseSources } from "@/lib/arabic-utils";

interface SourcesListProps {
  sources: string;
}

export default function SourcesList({ sources }: SourcesListProps) {
  const items = parseSources(sources);

  if (items.length === 0) return null;

  if (items.length === 1) {
    return (
      <p className="text-muted-foreground text-sm leading-relaxed">
        {items[0]}
      </p>
    );
  }

  return (
    <ol
      dir="rtl"
      className="list-none space-y-2.5 text-sm text-muted-foreground"
    >
      {items.map((item, index) => (
        <li
          key={index}
          className="leading-relaxed border-r-2 border-primary/20 pr-3 py-0.5"
        >
          {item}
        </li>
      ))}
    </ol>
  );
}
