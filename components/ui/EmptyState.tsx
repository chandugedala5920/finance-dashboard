import { SearchX } from "lucide-react";

interface Props {
  message?: string;
  description?: string;
}

export default function EmptyState({
  message = "No transactions found",
  description = "Try adjusting your filters or add a new transaction.",
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[hsl(var(--surface-tertiary))] flex items-center justify-center mb-4">
        <SearchX className="w-6 h-6 text-[hsl(var(--text-muted))]" />
      </div>
      <p className="text-sm font-medium text-[hsl(var(--text))] mb-1">{message}</p>
      <p className="text-xs text-[hsl(var(--text-muted))] max-w-xs">{description}</p>
    </div>
  );
}
