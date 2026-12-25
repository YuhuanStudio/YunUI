"use client";

// Own parts with the markup, attributes and animation hooks of Radix's Collapsible, which cost fifteen components and
// a forced layout for each shut section. The types are still Radix's, so what hosts pass does not change.
import type * as Primitive from '@radix-ui/react-collapsible';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { cn } from '../lib/cn';
import { chain, useKeptRef, useOpenState } from '../lib/lazy-overlay';

export type CollapsibleProps = Primitive.CollapsibleProps;
export type CollapsibleContentProps = Primitive.CollapsibleContentProps;
export type CollapsibleTriggerProps = Primitive.CollapsibleTriggerProps;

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

const CollapsibleTrigger = React.forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(({ asChild, ...props }, ref) => {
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
      ref={ref}
      onClick={chain(props.onClick, toggle)}
    />
  );
});
CollapsibleTrigger.displayName = 'CollapsibleTrigger';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

const CollapsibleContent = React.forwardRef<HTMLDivElement, CollapsibleContentProps>(
  ({ children, asChild, forceMount, className, style, ...props }, ref) => {
    const { open, contentId, disabled } = useCollapsible('CollapsibleContent');
    // still in the page while it closes
    const [present, setPresent] = React.useState(open);
    const shown = open || present;
    // The closing animation is named only once there is something to close: not on the first draw, open or shut.
    const initial = React.useRef(open);
    const moved = React.useRef(false);
    if (open !== initial.current) moved.current = true;
    const node = React.useRef<HTMLDivElement>(null);
    const size = React.useRef({ height: 0, width: 0 });
    // an open section does not play its entrance: the animation is held off until the frame after it is drawn
    const held = React.useRef(open);
    const styles = React.useRef<{ transitionDuration: string; animationName: string } | undefined>(undefined);
    const [, again] = React.useReducer((n: number) => n + 1, 0);

    React.useEffect(() => {
      if (!held.current) return;
      const frame = requestAnimationFrame(() => { held.current = false; });
      return () => cancelAnimationFrame(frame);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const element = node.current;
      // shut from the start: nothing to measure, and measuring would force a layout for every closed section
      if (!element || (!open && !present)) return;
      styles.current ??= { transitionDuration: element.style.transitionDuration, animationName: element.style.animationName };
      element.style.transitionDuration = '0s';
      element.style.animationName = 'none';
      const box = element.getBoundingClientRect();
      const changed = box.height !== size.current.height || box.width !== size.current.width;
      size.current = { height: box.height, width: box.width };
      if (!held.current) {
        element.style.transitionDuration = styles.current.transitionDuration;
        element.style.animationName = styles.current.animationName;
      }
      if (open) {
        setPresent(true);
        if (changed) again();
        return;
      }
      const computed = getComputedStyle(element);
      const name = computed.animationName || 'none';
      if (name === 'none' || computed.display === 'none') {
        setPresent(false);
        return;
      }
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
        className={cn(
          'overflow-hidden',
          moved.current && 'data-[state=closed]:animate-fd-collapsible-up data-[state=open]:animate-fd-collapsible-down',
          className,
        )}
        ref={useKeptRef(node, ref)}
        style={{
          '--radix-collapsible-content-height': height ? `${height}px` : undefined,
          '--radix-collapsible-content-width': width ? `${width}px` : undefined,
          ...style,
        } as React.CSSProperties}
      >
        {/* force mounted it is drawn whether or not it shows, as Radix did only while open */}
        {shown ? children : asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? React.cloneElement(children, { children: undefined }) : null}
      </Comp>
    );
  },
);
CollapsibleContent.displayName = 'CollapsibleContent';

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
