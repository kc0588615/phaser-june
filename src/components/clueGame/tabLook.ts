// cc Tabs' look, for the journal's views and the globe's tabs. The one that is on is heavier and ringed too, so it isn't
// told by its shade alone.
export const TAB_BAR = 'flex gap-xxs rounded-m bg-neutral-3 p-xxs';

export const tabLook = (isOn: boolean): string =>
  `min-h-[40px] flex-1 cursor-pointer rounded-s px-s text-s ${isOn ? 'bg-neutral-1 font-heavy text-neutral-10 shadow-[inset_0_0_0_1px_var(--control-edge)]' : 'font-medium text-neutral-7 hover:text-neutral-10'}`;
