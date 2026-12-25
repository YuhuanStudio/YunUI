// How `Accordion` and `FAQ` look. They share this and nothing else: `FAQ` is on marketing pages and opens itself,
// without Radix. Not exported from the package.
export const accordionBox = "divide-y divide-hairline overflow-hidden rounded-2xl border border-border bg-card *:mt-0!";
export const accordionHeading = "m-0 flex";
export const accordionRow = "flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-medium [&>*]:min-w-0 [&>svg]:transition-[color,transform] hover:[&>svg]:text-foreground focus-ring-inset disabled:cursor-not-allowed disabled:opacity-50 [&[data-state=open]>svg]:rotate-180";
export const accordionAnswerInk = "text-sm text-muted-foreground";
export const accordionAnswer = "px-4 pb-4 leading-relaxed";
