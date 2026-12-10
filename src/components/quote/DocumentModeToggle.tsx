import { MotionButton } from "./motion";

export const DOCUMENT_MODES = ["Single-Page Quotation", "Multi-Page Proposal"] as const;
export type DocumentMode = (typeof DOCUMENT_MODES)[number];

export function DocumentModeToggle({ value, onChange }: { value: DocumentMode; onChange: (mode: DocumentMode) => void }) {
  return (
    <div className="mb-4 inline-flex max-w-full flex-wrap rounded-lg border border-border bg-card p-1 shadow-card" role="group" aria-label="Document mode">
      {DOCUMENT_MODES.map((mode) => {
        const active = value === mode;
        return (
          <MotionButton
            key={mode}
            type="button"
            variant="unstyled"
            size="unstyled"
            aria-pressed={active}
            onClick={() => onChange(mode)}
            className={`rounded-md px-3 py-2 text-left text-xs font-semibold sm:text-sm ${active ? "bg-gradient-brand text-brand-foreground shadow-brand" : "text-muted-foreground hover:text-foreground"}`}
          >
            {mode}
          </MotionButton>
        );
      })}
    </div>
  );
}



