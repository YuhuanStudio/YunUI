// What Swift has of each component. Every prop is named once:
//   has    the generated look, or the Swift view, takes it
//   hand   behaviour: written once in Swift, where the component is put to use
//   later  not in Swift yet
//   web    has no meaning in SwiftUI, or SwiftUI has its own way
// `index.mjs` fails when YunUI has a prop that isn't here, or no longer has one that is.
const same = { asChild: "SwiftUI's own labels and styles", id: "SwiftUI's own identity" };

export const coverage = {
    Button: { from: ["primitives/button.tsx", "Button"], used: "YunButtonStyle", has: ["variant", "size"], later: ["loading"], web: { asChild: same.asChild }, values: { variant: { accent: "the same as primary", brand: "an accent is chosen for the whole app", link: "later", default: "primary", red: "destructive" }, size: { icon: "IconButton", "icon-lg": "IconButton" } } },
    Badge: { from: ["primitives/badge.tsx", "Badge"], used: "YunBadge", has: ["variant", "size", "icon"], later: ["onRemove", "removeLabel"], values: { variant: { secondary: "default", destructive: "error" } } },
    Switch: { from: ["primitives/switch.tsx", "Switch"], used: "YunSwitch", has: ["variant", "size", "checked"], hand: ["disabled", "onCheckedChange"], web: { id: same.id, label: "accessibilityLabel" } },
    DetailRow: { from: ["patterns/detail-row.tsx", "DetailRow"], used: "YunDetailRow", has: ["label", "value", "tone", "mono"], hand: ["title"], later: ["copyValue", "labels", "maxLines"] },
    SelectTrigger: { from: ["primitives/custom-select.tsx", "CustomSelect"], used: "YunSelect", has: ["placeholder"], hand: ["options", "value", "onChange", "disabled"], later: ["searchable", "onSearch", "searchDebounceMs", "loading", "onLoadMore", "hasMore"] },
    Alert: { from: ["primitives/alert.tsx", "Alert"], has: ["variant", "title"], hand: ["onDismiss", "dismissLabel", "kindLabel"], later: ["icon", "meta", "actions", "titleInline"], values: { variant: { accent: "later" } } },
    EmptyState: { from: ["primitives/empty-state.tsx", "EmptyState"], has: ["size", "title", "description"], later: ["icon", "action"], values: { size: { compact: "later" } } },
    StatusPill: { from: ["patterns/status-pill.tsx", "StatusPill"], has: ["label", "value", "tone", "dot", "flat"], hand: ["help"], later: ["icon", "valueMinCh"], web: { asChild: same.asChild } },
    StatCard: { from: ["patterns/stat-card.tsx", "StatCard"], has: ["label", "value", "subtext"], later: ["icon", "trend", "tone", "wrapSubtext", "compact", "delay"], web: { inline: "no effect since 0.3.0", valueFirst: "no effect since 0.3.0" } },
    SettingRow: { from: ["patterns/setting-row.tsx", "SettingRow"], has: ["title", "description", "control"], later: ["stack", "divider"] },
    Checkbox: { from: ["primitives/checkbox.tsx", "Checkbox"], has: ["checked"], hand: ["disabled", "onCheckedChange"], web: { id: same.id } },
    Card: { from: ["primitives/card.tsx", "Card"], has: [], later: ["hover"] },
    Kbd: { from: ["primitives/kbd.tsx", "Kbd"], has: [] },
    Chip: { from: ["primitives/chip.tsx", "Chip"], has: ["pressed"], web: { asChild: same.asChild } },
    IconButton: { from: ["primitives/icon-button.tsx", "IconButton"], has: ["size", "pressed", "icon"], hand: ["label", "tooltip"], later: ["tone"] },
    ToolCall: { from: ["ai/tool-call.tsx", "ToolCall"], has: ["title", "summary", "status"], hand: ["open", "defaultOpen", "onOpenChange", "onApprove", "onDeny", "onRetry", "labels"], later: ["duration", "index", "input", "mark", "maxLines", "output", "outputContent", "reason"], values: { status: { running: "moves: by hand", approval: "later" } } },
    ThinkingBlock: { from: ["ai/thinking-block.tsx", "ThinkingBlock"], has: ["doneLabel"], hand: ["open", "defaultOpen", "onOpenChange", "isStreaming", "labels"], later: ["content", "steps", "selectedStepId", "onStepSelect", "renderContent"] },
    SidebarItem: { from: ["primitives/nav-item.tsx", "NavItem"], has: ["label", "icon", "active"], hand: ["onClick", "href", "open", "defaultOpen", "onOpenChange", "title"], later: ["action", "chevron", "depth", "expanded", "hiddenLabel", "items", "itemsFooter", "running", "runningLabel"] },
    Tooltip: { from: ["primitives/tooltip.tsx", "TooltipContent"], has: [] },
    Disclosure: { from: ["patterns/disclosure-card.tsx", "DisclosureCard"], has: ["title"], hand: ["open", "defaultOpen", "onOpenChange", "children"], later: ["summary"] },
    TextField: { from: ["primitives/input.tsx", "Input"], has: [], later: ["error", "icon", "prefix", "suffix", "unit", "clearable", "clearLabel"] },
};
/** Looks that are part of another component. */
export const partOf = { SelectRow: "SelectTrigger" };
