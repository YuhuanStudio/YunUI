// =====================================================
// SHARED UI COMPONENTS: the core barrel, one file per component
// Built with Radix UI, Lucide Icons, Framer Motion
// =====================================================

"use client";

// Re-export Modal component
export { Modal } from "./modal";
export { Sheet } from "./sheet";
export { Checkbox } from "./checkbox";
export type { CheckboxProps } from "./checkbox";

// Re-export ConfirmModal components
export {
    ConfirmModal,
    DeleteConfirmModal,
    RegenerateConfirmModal,
    type ConfirmModalVariant,
} from "./confirm-modal";

export { cn } from "../lib/cn";
export { Button } from "./button";
export { Input } from "./input";
export { Textarea } from "./textarea";
export { PasswordInput } from "./password-input";
export { NumberInput, type NumberInputProps } from "./number-input";
export { Field, type FieldProps, type FieldLabels, type FieldControlProps } from "./field";
export { useFieldControl, type FieldControlOptions } from "../lib/field-context";
export { Kbd } from "./kbd";
export { SkipLink, type SkipLinkProps } from "./skip-link";
export { SearchInput } from "./search-input";
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "./card";
export { Badge } from "./badge";
export { Separator } from "./separator";
export { Alert } from "./alert";
export type { ErrorDetailsLabels } from "./error-details";
export { Tag } from "./tag";
export { Chip, StatusIndicator } from "./chip";
export { type InlineStatusKind, InlineStatus } from "./inline-status";
export { InlineCode } from "./inline-code";
export { Steps } from "./steps";
export { Dialog, DialogTrigger, DialogPortal, DialogClose, DialogOverlay, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./dialog";
export { Select, SelectValue, SelectGroup, SelectTrigger, SelectContent, SelectItem, SelectLabel, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton } from "./select";
export { Slider } from "./slider";
export { Progress } from "./progress";
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./tabs";
export { Avatar, AvatarImage, AvatarFallback } from "./avatar";
export { AvatarGroup } from "./avatar-group";
export { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "./tooltip";
export { Skeleton } from "./skeleton";
export { Spinner } from "./spinner";
export { PageLoader } from "./page-loader";
export { EmptyState } from "./empty-state";
export { fadeIn, staggerContainer, staggerItem } from "./motion-presets";
export { IconButton } from "./icon-button";
export { Pressable } from "./pressable";
export { type LabelProps, Label } from "./label";
export { DropdownMenu, DropdownMenuTrigger, DropdownMenuGroup, DropdownMenuPortal, DropdownMenuSub, DropdownMenuRadioGroup, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSearch, type DropdownMenuSearchProps } from "./dropdown-menu";
export { ContextMenu, type ContextMenuProps } from "./context-menu";
export { HoverCard, HoverCardTrigger, HoverCardContent, type HoverCardProps } from "./hover-card";
export { Tree, moveTreeNodes, type TreeProps, type TreeNode, type TreeMove, type TreeLabels } from "./tree";

// =====================================================
// RE-EXPORT COMBOBOX
// =====================================================

export { Combobox } from "./combobox";
export type { ComboboxOption } from "./combobox";

// =====================================================
// RE-EXPORT NEW PRIMITIVES (accordion, radio-group, layout, table, breadcrumb, pagination)
// =====================================================

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "./accordion";
export { RadioGroup, RadioGroupItem } from "./radio-group";
export { Flex, Grid, Column, Row, Stack } from "./layout";
export type { FlexProps, GridProps, SpacingScale, GridCount } from "./layout";
export {
    Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption,
    Thead, Tbody, Tfoot, Tr, Th, Td,
} from "./table";
export {
    Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
    BreadcrumbSeparator, BreadcrumbPage, BreadcrumbEllipsis,
} from "./breadcrumb";
export { Pagination, type PaginationProps } from "./pagination";
export { Calendar, calendarDay, type CalendarProps, type CalendarLabels, type CalendarDay } from "./calendar";
export { DatePicker, type DatePickerProps, type DateRangePickerProps, type DateRange, type DateRangePreset, type DatePickerLabels } from "./date-picker";
export { CopyButton, type CopyButtonProps, type CopyButtonLabels } from "./copy-button";
export { CopyField, type CopyFieldProps, type CopyFieldLabels } from "./copy-field";
export { useCopy, type CopyState } from "../lib/use-copy";
export { copyToClipboard } from "../lib/clipboard";
export { confirm, ConfirmHost, type ConfirmOptions } from "./confirm";
export { RelativeTime, type RelativeTimeProps } from "./relative-time";
export { formatDate, formatDateTime, formatShortDate, formatLongDate, formatRelativeTime } from "../lib/format-date";
export { JsonInput, type JsonInputProps, type JsonInputLabels, type JsonIssue, type JsonState } from "./json-input";
export type { JsonErrorCode, JsonPath } from "../lib/json-check";
