"use client";

// Own parts with the markup, attributes and animation hooks of Radix's Collapsible, which cost fifteen components and
// a forced layout for each shut section. The types are still Radix's, so what hosts pass does not change.
import type * as Primitive from '@radix-ui/react-collapsible';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { useIsomorphicLayoutEffect } from '../lib/motion-env';
import { cn } from '../lib/cn';
import { chain, useKeptRef, useOpenState } from '../lib/lazy-overlay';
import { Chevron } from './parts';

export type CollapsibleProps = Primitive.CollapsibleProps;
export type CollapsibleContentProps = Primitive.CollapsibleContentProps;
export type CollapsibleTriggerProps = Primitive.CollapsibleTriggerProps & {
  /** `line` is the quiet form: small words and a chevron that turns. With `asChild` it gives the look and no chevron. */
  variant?: 'line';
};

const lineClass =
  'inline-flex min-h-7 max-w-full items-center gap-1 rounded-full px-2 text-start text-2xs text-muted-foreground transition-colors duration-(--dur-fast) hover:text-foreground pointer-coarse:min-h-11 disabled:pointer-events-none disabled:opacity-50 focus-ring-inset';

type State = { open: boolean; toggle: () => void; contentId: string; disabled: boolean | undefined };
const CollapsibleContext = React.createContext<State | null>(null);
function useCollapsible(part: string) {
  const state = React.useContext(CollapsibleContext);
  if (!state) throw new Error(`\`${part}\` must be used within \`Collapsible\``);
  return state;
}

const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(
  ({ open: openProp, defaultOpen, onOpenChange, disabled, asChild, ...props }, ref) => {
    const [open, , toggle] = useOpenState(openProp, defaultOpen, onOpenChange);
    const contentId = `radix-${React.useId()}`;
    const Comp = asChild ? Slot : 'div';
    return (
      <CollapsibleContext.Provider value={{ open, toggle, contentId, disabled }}>
        <Comp data-state={open ? 'open' : 'closed'} data-disabled={disabled ? '' : undefined} {...props} ref={ref} />
      </CollapsibleContext.Provider>
    );
  },
);
Collapsible.displayName = 'Collapsible';

const CollapsibleTrigger = React.forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(({ asChild, variant, className, children, ...props }, ref) => {
  const { open, toggle, contentId, disabled } = useCollapsible('CollapsibleTrigger');
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      type="button"
      aria-controls={open ? contentId : undefined}
      aria-expanded={open}
      data-state={open ? 'open' : 'closed'}
      data-disabled={disabled ? '' : undefined}
      disabled={disabled}
      {...props}
      className={variant === 'line' ? cn(lineClass, className) : className}
      ref={ref}
      onClick={chain(props.onClick, toggle)}
    >
      {variant === 'line' && !asChild ? (
        <>
          {children}
          <Chevron open={open} />
        </>
      ) : (
        children
      )}
    </Comp>
  );
});
CollapsibleTrigger.displayName = 'CollapsibleTrigger';


/**
 * The body without a look of its own: `Accordion` animates its own way. `animation` is named only once the section has
 * opened or shut: not on the first draw.
 * @internal
 */
const CollapsibleBody = React.forwardRef<HTMLDivElement, CollapsibleContentProps & { animation?: string }>(
  ({ children, asChild, forceMount, className, style, animation, ...props }, ref) => {
    const { open, contentId, disabled } = useCollapsible('CollapsibleContent');
    // still in the page while it closes
    const [present, setPresent] = React.useState(open);
    // force mounted it is always there, shown, with its children: the host's classes say how it shuts
    const shown = !!forceMount || open || present;
    // The closing animation is named only once there is something to close: not on the first draw, open or shut.
    const initial = React.useRef(open);
    const moved = React.useRef(false);
    if (open !== initial.current) moved.current = true;
    const node = React.useRef<HTMLDivElement>(null);
    const size = React.useRef({ height: 0, width: 0 });
    const drawn = React.useRef(false);
    const styles = React.useRef<{ transitionDuration: string; animationName: string } | undefined>(undefined);
    const [, again] = React.useReducer((n: number) => n + 1, 0);

    useIsomorphicLayoutEffect(() => {
      const element = node.current;
      const first = !drawn.current;
      drawn.current = true;
      // shut from the start: nothing to measure, and measuring would force a layout for every closed section
      if (!element || (!forceMount && !open && !present)) return;
      styles.current ??= { transitionDuration: element.style.transitionDuration, animationName: element.style.animationName };
      element.style.transitionDuration = '0s';
      element.style.animationName = 'none';
      // An open section does not play its entrance, and needs no size yet: it is measured when it shuts. Nothing is
      // read here, so a page of open sections costs no layout of its own.
      if (first && (open || forceMount)) return;
      const box = element.getBoundingClientRect();
      const changed = box.height !== size.current.height || box.width !== size.current.width;
      size.current = { height: box.height, width: box.width };
      element.style.transitionDuration = styles.current.transitionDuration;
      element.style.animationName = styles.current.animationName;
      // the size goes into the style before this is painted
      if (changed) again();
      if (open) return setPresent(true);
      if (forceMount) return setPresent(false);
      const computed = getComputedStyle(element);
      const name = computed.animationName || 'none';
      if (name === 'none' || computed.display === 'none') return setPresent(false);
      const ended = (event: AnimationEvent) => {
        if (event.target === element && name.includes(event.animationName)) setPresent(false);
      };
      element.addEventListener('animationend', ended);
      element.addEventListener('animationcancel', ended);
      return () => {
        element.removeEventListener('animationend', ended);
        element.removeEventListener('animationcancel', ended);
      };
    }, [open]);

    const { height, width } = size.current;
    const Comp = asChild ? Slot : 'div';
    return (
      <Comp
        data-state={open ? 'open' : 'closed'}
        data-disabled={disabled ? '' : undefined}
        id={contentId}
        hidden={!shown}
        {...props}
        className={cn(className, moved.current && animation) || undefined}
        ref={useKeptRef(node, ref)}
        style={{
          '--radix-collapsible-content-height': height ? `${height}px` : undefined,
          '--radix-collapsible-content-width': width ? `${width}px` : undefined,
          ...style,
        } as React.CSSProperties}
      >
        {shown ? children : null}
      </Comp>
    );
  },
);
CollapsibleBody.displayName = 'CollapsibleContent';

const CollapsibleContent = React.forwardRef<HTMLDivElement, CollapsibleContentProps>(({ className, ...props }, ref) => (
  <CollapsibleBody
    ref={ref}
    {...props}
    // the classes go before the host's, as they always have
    className={cn('overflow-hidden', className)}
    animation="data-[state=closed]:animate-fd-collapsible-up data-[state=open]:animate-fd-collapsible-down"
  />
));
CollapsibleContent.displayName = 'CollapsibleContent';

export { Collapsible, CollapsibleTrigger, CollapsibleContent, CollapsibleBody };
