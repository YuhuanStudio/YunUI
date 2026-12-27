'use client';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { cn } from '../lib/cn';
import { chain, ElementProxy, useKeptRef, useLatch, useOpenState } from '../lib/lazy-overlay';
import { panelClass } from './parts';

// A shut popover is its trigger and nothing else: see `lib/lazy-overlay`.

type AnchorElement = React.ComponentRef<typeof PopoverPrimitive.Anchor>;
type Virtual = React.ComponentProps<typeof PopoverPrimitive.Anchor>['virtualRef'];
type State = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  trigger: React.RefObject<HTMLButtonElement | null>;
  anchor: React.RefObject<AnchorElement | null>;
  virtual: React.RefObject<Virtual>;
  contentId: string;
  modal: boolean | undefined;
  /** Set below the Radix root, once it is built: the parts there are Radix's own. */
  hosted: boolean;
};
const PopoverContext = React.createContext<State | null>(null);
function usePopover(part: string) {
  const popover = React.useContext(PopoverContext);
  if (!popover) throw new Error(`\`${part}\` must be used within \`Popover\``);
  return popover;
}

function Popover({ children, open: openProp, defaultOpen, onOpenChange, modal = false }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const [open, setOpen, toggle] = useOpenState(openProp, defaultOpen, onOpenChange);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const anchor = React.useRef<AnchorElement>(null);
  const virtual = React.useRef<Virtual>(undefined);
  const contentId = `radix-${React.useId()}`;
  return (
    <PopoverContext.Provider value={{ open, setOpen, toggle, trigger, anchor, virtual, contentId, modal, hosted: false }}>
      {children}
    </PopoverContext.Provider>
  );
}

function PopoverHost({ popover, children }: { popover: State; children: React.ReactNode }) {
  const [, again] = React.useReducer((n: number) => n + 1, 0);
  const anchored = popover.anchor.current !== null;
  const virtual = popover.virtual.current;
  // an anchor that comes or goes beside an open popover
  React.useEffect(() => {
    if (anchored !== (popover.anchor.current !== null)) again();
  });
  return (
    <PopoverPrimitive.Root open={popover.open} onOpenChange={popover.setOpen} modal={popover.modal}>
      <PopoverPrimitive.Trigger asChild>
        <ElementProxy element={popover.trigger} />
      </PopoverPrimitive.Trigger>
      {virtual ? (
        <PopoverPrimitive.Anchor virtualRef={virtual} />
      ) : anchored ? (
        <PopoverPrimitive.Anchor asChild>
          <ElementProxy element={popover.anchor} />
        </PopoverPrimitive.Anchor>
      ) : null}
      <PopoverContext.Provider value={{ ...popover, hosted: true }}>{children}</PopoverContext.Provider>
    </PopoverPrimitive.Root>
  );
}

const PopoverTrigger = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>
>(({ asChild, ...props }, ref) => {
  const popover = usePopover('PopoverTrigger');
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      type="button"
      aria-haspopup="dialog"
      aria-expanded={popover.open}
      aria-controls={popover.open ? popover.contentId : undefined}
      data-state={popover.open ? 'open' : 'closed'}
      {...props}
      ref={useKeptRef(popover.trigger, ref)}
      onClick={chain(props.onClick, popover.toggle)}
    />
  );
});
PopoverTrigger.displayName = 'PopoverTrigger';

const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
    /** Where the panel is drawn instead of `<body>`: a shadow root, a fullscreen element. */
    container?: Element | DocumentFragment | null;
  }
>(({ className, align = 'center', sideOffset = 4, container, ...props }, ref) => {
  const popover = React.useContext(PopoverContext);
  const lazy = !!popover && !popover.hosted;
  const wanted = useLatch(lazy && (popover.open || !!props.forceMount));
  const content = (
    <PopoverPrimitive.Portal container={container as HTMLElement | null | undefined}>
      <PopoverPrimitive.Content
        ref={ref}
        // the trigger is ours, so this has to say the name it points at
        id={popover?.contentId}
        align={align}
        sideOffset={sideOffset}
        side="bottom"
        className={cn(
          panelClass, 'origin-(--radix-popover-content-transform-origin) overflow-y-auto max-h-(--radix-popover-content-available-height) min-w-[240px] max-w-[calc(100vw-1rem)] p-3 text-sm outline-none motion-pop',
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
  // outside a `Popover` of ours, or already under the Radix root
  if (!lazy) return content;
  return wanted ? <PopoverHost popover={popover}>{content}</PopoverHost> : null;
});
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

const PopoverClose = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Close>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Close>
>(({ asChild, ...props }, ref) => {
  const popover = React.useContext(PopoverContext);
  // inside the content Radix has it; beside the trigger there is no Radix root to ask
  if (!popover || popover.hosted) return <PopoverPrimitive.Close ref={ref} asChild={asChild} {...props} />;
  const Comp = asChild ? Slot : 'button';
  return <Comp type="button" {...props} ref={ref} onClick={chain(props.onClick, () => popover.setOpen(false))} />;
});
PopoverClose.displayName = 'PopoverClose';

const PopoverAnchor = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Anchor>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Anchor>
>(({ asChild, virtualRef, ...props }, ref) => {
  const popover = React.useContext(PopoverContext);
  const lazy = !!popover && !popover.hosted;
  const none = React.useRef<AnchorElement>(null);
  const kept = useKeptRef(popover?.anchor ?? none, ref);
  if (!lazy) return <PopoverPrimitive.Anchor ref={ref} asChild={asChild} virtualRef={virtualRef} {...props} />;
  popover.virtual.current = virtualRef;
  if (virtualRef) return null;
  const Comp = asChild ? Slot : 'div';
  return <Comp {...props} ref={kept} />;
});
PopoverAnchor.displayName = 'PopoverAnchor';

export { Popover, PopoverTrigger, PopoverContent, PopoverClose, PopoverAnchor };
