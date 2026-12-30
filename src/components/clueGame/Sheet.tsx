// The bottom drawer the game's sheets sit in (cc Drawer): backdrop, title with an X, scrolling body, and a footer for
// the sheet's own action (X, Escape or a tap outside closes it). `before`: a mark or button ahead of the title, `detail`: a line under it.
import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { backdropMotion, drawerUpMotion, useOverlayPresence } from '@/lib/motion';
import { useEscapeKey } from './useEscapeKey';

/** A section label inside a sheet (cc Menu label: XS, medium). */
export const LABEL = 'm-0 text-xs font-medium uppercase text-neutral-7';
/** A one-line notice in a sheet: ruled out, released, a lost heart. */
export const NOTICE = 'm-0 flex items-start gap-xs rounded-s px-s py-xs text-s';

export function Sheet({ title, onClose, children, footer, before, detail }: {
  title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; before?: ReactNode; detail?: ReactNode;
}) {
  useEscapeKey(onClose);
  const titleId = useId();
  const presence = useOverlayPresence();
  return (
    <div className="fixed inset-0 z-[8200] flex items-end justify-center" {...presence} aria-labelledby={titleId} onClick={onClose}>
      <motion.div className="absolute inset-0 bg-neutral-10-transparent" aria-hidden="true" {...backdropMotion} />
      <motion.div className="pointer-events-auto relative flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-m bg-neutral-1 text-s text-neutral-10 shadow-m" onClick={event => event.stopPropagation()} {...drawerUpMotion}>
        <div className={`flex items-center gap-xxs pr-s pt-s ${before ? 'pl-s' : 'pl-l'}`}>
          {before}
          <div className="flex min-w-0 flex-1 flex-col gap-xxs">
            <h2 id={titleId} className="m-0 flex items-center gap-xs text-m font-medium">{title}</h2>
            {detail}
          </div>
          <button type="button" onClick={onClose} className="btn btn-icon ml-xxs shrink-0 bg-neutral-3 text-neutral-10" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-l pt-s ${footer ? 'pb-s' : 'pb-[max(var(--space-l),env(safe-area-inset-bottom))]'}`}>
          {children}
        </div>
        {footer && (
          <div className="flex gap-xs px-l pb-[max(var(--space-m),env(safe-area-inset-bottom))] pt-s shadow-[inset_0_1px_0_0_var(--neutral-4)]">
            {footer}
          </div>
        )}
      </motion.div>
    </div>
  );
}
