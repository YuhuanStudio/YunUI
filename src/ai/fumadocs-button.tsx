/**
 * Button styles shaped like fumadocs' own `buttonVariants`, so a docs site can
 * drop this in where it expects that API.
 *
 * The classes are YunUI's registered theme colours, NOT `fd-*`. The `fd-*`
 * family is only declared inside YunUI's true-black scope, never as `@theme`
 * entries, so Tailwind generates no `bg-fd-primary` / `hover:bg-fd-accent` /
 * `ring-fd-ring` utility at all in a consumer that has not separately installed
 * fumadocs' theme — this whole exported API rendered unstyled outside the docs
 * site. Verified against the built stylesheets before and after.
 */
import { cva, type VariantProps } from 'class-variance-authority';

// Named, as the sizes below are, so the built d.ts prints them by name: an inferred union prints in checker order,
// which varied across identical builds (dist/ai.d.ts) and failed CI's "dist reproduces" by chance.
export type FumadocsButtonVariant = 'primary' | 'outline' | 'ghost' | 'secondary';

const variants: Record<FumadocsButtonVariant, string> = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary/80 disabled:bg-muted disabled:text-soft',
  outline: 'border border-border hover:bg-hover hover:text-foreground',
  ghost: 'hover:bg-hover hover:text-foreground',
  secondary:
    'border border-border bg-muted text-soft hover:bg-hover hover:text-foreground',
};

export type FumadocsButtonSize = 'sm' | 'icon' | 'icon-sm' | 'icon-xs';

const sizes: Record<FumadocsButtonSize, string> = {
  sm: 'gap-1 px-3 py-1.5 text-xs',
  icon: 'p-1.5 [&_svg]:size-5',
  'icon-sm': 'p-1.5 [&_svg]:size-4.5',
  'icon-xs': 'p-1 [&_svg]:size-4',
};

export const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-50 focus-ring',
  {
    variants: {
      variant: variants,
      // fumadocs use `color` instead of `variant`
      color: variants,
      size: sizes,
    },
  },
);

/** Variant props for {@link buttonVariants}: `variant`/`color` (primary, outline, ghost, secondary) and `size` (sm, icon, icon-sm, icon-xs). */
export type ButtonProps = VariantProps<typeof buttonVariants>;
