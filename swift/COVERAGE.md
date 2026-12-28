<!-- Written by index.mjs from coverage.mjs. -->
# What Swift has of YunUI

In use: the public view that draws with the generated look. Where there is none, the look is ready and compared with the web's, and waits for its view.

| Component | In use | Has | By hand | Not yet |
| --- | --- | --- | --- | --- |
| Button | `YunButtonStyle` | `variant`, `size` | — | `loading` |
| Badge | `YunBadge` | `variant`, `size`, `icon` | — | `onRemove`, `removeLabel` |
| Switch | `YunSwitch` | `variant`, `size`, `checked` | `disabled`, `onCheckedChange` | — |
| DetailRow | `YunDetailRow` | `label`, `value`, `tone`, `mono` | `title` | `copyValue`, `labels`, `maxLines` |
| SelectTrigger | `YunSelect` | `placeholder` | `options`, `value`, `onChange`, `disabled` | `searchable`, `onSearch`, `searchDebounceMs`, `loading`, `onLoadMore`, `hasMore` |
| Alert | — | `variant`, `title` | `onDismiss`, `dismissLabel`, `kindLabel` | `icon`, `meta`, `actions`, `titleInline` |
| EmptyState | — | `size`, `title`, `description` | — | `icon`, `action` |
| StatusPill | — | `label`, `value`, `tone`, `dot`, `flat` | `help` | `icon`, `valueMinCh` |
| StatCard | — | `label`, `value`, `subtext` | — | `icon`, `trend`, `tone`, `wrapSubtext`, `compact`, `delay` |
| SettingRow | — | `title`, `description`, `control` | — | `stack`, `divider` |
| Checkbox | — | `checked` | `disabled`, `onCheckedChange` | — |
| Card | — | — | — | `hover` |
| Kbd | — | — | — | — |
| Chip | — | `pressed` | — | — |
| IconButton | — | `size`, `pressed`, `icon` | `label`, `tooltip` | `tone` |
| ToolCall | — | `title`, `summary`, `status` | `open`, `defaultOpen`, `onOpenChange`, `onApprove`, `onDeny`, `onRetry`, `labels` | `duration`, `index`, `input`, `mark`, `maxLines`, `output`, `outputContent`, `reason` |
| ThinkingBlock | — | `doneLabel` | `open`, `defaultOpen`, `onOpenChange`, `isStreaming`, `labels` | `content`, `steps`, `selectedStepId`, `onStepSelect`, `renderContent` |
| SidebarItem | — | `label`, `icon`, `active` | `onClick`, `href`, `open`, `defaultOpen`, `onOpenChange`, `title` | `action`, `chevron`, `depth`, `expanded`, `hiddenLabel`, `items`, `itemsFooter`, `running`, `runningLabel` |
| Tooltip | — | — | — | — |
| Disclosure | — | `title` | `open`, `defaultOpen`, `onOpenChange`, `children` | `summary` |
| TextField | — | — | — | `error`, `icon`, `prefix`, `suffix`, `unit`, `clearable`, `clearLabel` |
