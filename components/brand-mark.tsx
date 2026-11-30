export const MARK_TICKET =
  "M3 6.5h15.5a3 3 0 0 0 6 0H29a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5h-4.5a3 3 0 0 0-6 0H3A1.5 1.5 0 0 1 1.5 24V8A1.5 1.5 0 0 1 3 6.5z";
export const MARK_PERFORATION = "M21.5 11.6v8.8";
export const MARK_DOTS = "0.01 4.4";

export function BrandMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={MARK_TICKET} fill="currentColor" />
      <path
        d={MARK_PERFORATION}
        stroke="var(--color-ink, #fff)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={MARK_DOTS}
      />
    </svg>
  );
}

export function BrandLockup({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-fg">
      <BrandMark size={size} />
      <span className="text-lg font-semibold tracking-[-0.02em]">Stub</span>
    </span>
  );
}

export function OgMark({
  size,
  color = "#0f1729",
  hole = "#ffffff",
}: {
  size: number;
  color?: string;
  hole?: string;
}) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size}>
      <path d={MARK_TICKET} fill={color} />
      <circle cx="21.5" cy="11.6" r="1" fill={hole} />
      <circle cx="21.5" cy="16" r="1" fill={hole} />
      <circle cx="21.5" cy="20.4" r="1" fill={hole} />
    </svg>
  );
}
