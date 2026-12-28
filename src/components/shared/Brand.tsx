export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3" aria-label="LeadPilot AI">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-primary/30 bg-primary-soft text-primary shadow-glow">
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
          <path d="M5 22 15.5 5 26 22h-6l-4.5-8-5 8H5Z" fill="currentColor" />
          <path d="M11 25h15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="whitespace-nowrap text-xl font-bold tracking-[-.055em] text-ink">
          LeadPilot <span className="text-primary">AI</span>
        </span>
      )}
    </div>
  );
}
