import type { ReactNode } from "react";
import { Lock } from "lucide-react";

type AtlasCartridgeSlotProps = {
  id: string;
  kind: string;
  title: string;
  body: string;
  statusLabel: string;
  statusNote: string;
  buttonLabel: string;
  /**
   * Future public-safe viewer. Leave undefined while the slot is locked.
   * Only mount a viewer here after an owner-approved public-safe release (provisional filing 1047 gate).
   */
  viewer?: ReactNode;
};

/**
 * Modular bio-cartridge frame. Locked state renders structure only:
 * a generic empty viewport (no plot, no values) plus status text.
 */
export function AtlasCartridgeSlot({
  id,
  kind,
  title,
  body,
  statusLabel,
  statusNote,
  buttonLabel,
  viewer,
}: AtlasCartridgeSlotProps) {
  const locked = !viewer;
  return (
    <article
      data-atlas-slot={id}
      data-state={locked ? "locked" : "open"}
      className="flex flex-col overflow-hidden rounded-lg border border-border bg-card/40"
    >
      <div className="relative aspect-[16/10] border-b border-dashed border-border bg-muted/20">
        {viewer ?? (
          <>
            {/* Generic empty frame: faint grid + corner ticks. Carries no data. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 160 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full text-border"
            >
              <defs>
                <pattern id={`grid-${id}`} width="16" height="10" patternUnits="userSpaceOnUse">
                  <path d="M16 0H0V10" fill="none" stroke="currentColor" strokeWidth="0.4" />
                </pattern>
              </defs>
              <rect width="160" height="100" fill={`url(#grid-${id})`} opacity="0.7" />
              <path d="M6 14V6H14M146 6H154V14M154 86V94H146M14 94H6V86" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Lock className="h-6 w-6" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em]">{statusLabel}</span>
            </div>
          </>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{kind}</p>
        <h3 className="break-words text-lg font-semibold leading-snug sm:text-xl">{title}</h3>
        <p className="text-sm leading-6 text-muted-foreground">{body}</p>
        <p className="mt-auto text-xs text-muted-foreground">{statusNote}</p>
        <button
          type="button"
          disabled={locked}
          aria-disabled={locked}
          className="mt-1 inline-flex h-10 w-full items-center justify-center rounded-md border border-border px-4 text-sm font-medium text-muted-foreground disabled:cursor-not-allowed disabled:opacity-70 sm:w-fit"
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
