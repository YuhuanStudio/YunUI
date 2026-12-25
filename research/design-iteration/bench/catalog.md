# Every exported component: 100 instances, CPU 4x, Chromium, ms (median of 7)

Command: `node build.mjs <out> && node run.mjs <out> catalog`. "plain" is the same DOM as plain React elements with the same classes.
A miss: mount over 2x plain, or a parent rerender with equal props over 2x plain and over 0.05 ms per instance.
Taken on a machine at load 20-30, after the IconButton change (IconButton, ToolbarItem rows below are current as of that run).
Listener and observer columns are per instance, window/document only.

| Component | nodes | mount | plain | rerender | plain | fibers/100 | listeners | observers | miss |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --- |
| ContextBreakdown | 25 | 281.8 | 82.2 | 105.5 | 1.3 | 701 | 0 | 1 | mount update |
| TimeSeriesChart | 34 | 236.9 | 57.0 | 77.8 | 2.0 | 601 | 0 | 1 | mount update |
| AgentLoading | 18 | 205.2 | 203.3 | 5.8 | 1.7 | 201 | 0 | 0 | update |
| AudioPlayer | 13 | 183.9 | 47.8 | 64.2 | 1.8 | 2601 | 0 | 1 | mount update |
| CodeDemo | 57 | 165.1 | 81.3 | 65.8 | 1.8 | 1101 | 0 | 1 | mount update |
| MetricChart | 37 | 161.7 | 57.8 | 16.7 | 1.6 | 701 | 0 | 2 | mount update |
| Slider | 5 | 152.2 | 15.4 | 57.1 | 1.5 | 2201 | 0 | 1 | mount update |
| SegmentedSelect | 5 | 145.6 | 11.9 | 79.0 | 1.2 | 3301 | 0 | 2 | mount update |
| SegmentedTray | 5 | 143.5 | 13.1 | 78.2 | 1.1 | 3301 | 0 | 2 | mount update |
| Segmented | 5 | 141.7 | 11.7 | 74.6 | 1.3 | 3201 | 0 | 2 | mount update |
| PaletteSwatches | 25 | 138.3 | 129.4 | 18.2 | 3.1 | 101 | 0 | 0 | update |
| AgentChat | 21 | 91.3 | 35.8 | 14.5 | 1.6 | 701 | 0 | 2 | mount update |
| SelectionActions | 30 | 90.7 | 90.4 | 16.3 | 1.8 | 901 | 1 | 1 | update |
| AgentTimeline | 25 | 80.2 | 63.5 | 4.8 | 1.2 | 301 | 0 | 0 |  |
| Marquee | 5 | 70.7 | 69.6 | 2.7 | 1.9 | 101 | 0 | 1 |  |
| DatePicker | 14 | 68.2 | 17.0 | 31.7 | 1.3 | 1701 | 0 | 1 | mount update |
| ChatComposer | 14 | 66.4 | 25.4 | 9.7 | 1.2 | 501 | 0 | 1 | mount update |
| ScrollArea | 4 | 64.5 | 8.7 | 10.0 | 1.4 | 1101 | 0 | 1 | mount update |
| ContextMeter | 11 | 64.1 | 17.3 | 28.8 | 1.7 | 1701 | 0 | 0 | mount update |
| RadioGroup | 1 | 62.5 | 4.5 | 30.1 | 0.9 | 1301 | 0 | 0 | mount update |
| MessageEditor | 5 | 61.2 | 12.4 | 4.0 | 1.4 | 301 | 0 | 0 | mount  |
| ColumnChart | 21 | 55.4 | 30.4 | 7.6 | 1.8 | 401 | 0 | 1 | update |
| AgentRunStatus | 12 | 54.8 | 48.2 | 4.5 | 1.5 | 201 | 0 | 0 |  |
| MotionNumber | 7 | 53.9 | 15.8 | 2.9 | 1.0 | 301 | 0 | 0 | mount  |
| DisclosureCard | 7 | 52.5 | 11.6 | 12.3 | 1.2 | 1501 | 0 | 0 | mount update |
| MarkdownRenderer | 3 | 49.6 | 5.0 | 1.5 | 0.7 | 101 | 0 | 0 | mount  |
| StepSlider | 12 | 47.3 | 40.8 | 5.0 | 1.3 | 101 | 0 | 1 |  |
| StatCard | 8 | 47.2 | 32.1 | 2.7 | 1.2 | 201 | 0 | 0 |  |
| Sidebar | 16 | 45.1 | 35.1 | 8.1 | 1.2 | 801 | 0 | 1 | update |
| Navbar | 15 | 42.9 | 28.6 | 43.4 | 1.6 | 1301 | 0 | 0 | update |
| MembershipCard | 10 | 42.2 | 39.3 | 3.0 | 2.1 | 101 | 0 | 0 |  |
| AgentPlan | 21 | 40.4 | 31.9 | 10.6 | 1.7 | 801 | 0 | 0 | update |
| ToolCallGroup | 10 | 40.4 | 31.0 | 7.4 | 1.4 | 701 | 0 | 0 | update |
| TextShimmer | 6 | 39.3 | 41.7 | 2.5 | 2.0 | 101 | 0 | 0 |  |
| AreaChart | 15 | 38.8 | 20.1 | 7.0 | 1.5 | 601 | 0 | 1 | update |
| Select | 1 | 36.3 | 11.6 | 7.7 | 1.3 | 1001 | 0 | 0 | mount update |
| ContentImage | 4 | 34.7 | 28.5 | 2.4 | 1.6 | 101 | 0 | 1 |  |
| BlockMath | 25 | 33.9 | 28.0 | 2.0 | 1.8 | 201 | 0 | 0 |  |
| CodeBlock | 13 | 33.9 | 21.1 | 8.7 | 1.4 | 801 | 0 | 2.83 | update |
| NavTabs | 4 | 33.7 | 9.2 | 1.7 | 1.2 | 101 | 0 | 1 | mount  |
| MermaidDiagram | 8 | 33.6 | 29.9 | 5.3 | 1.3 | 601 | 0 | 1 | update |
| BlogPagination | 14 | 32.5 | 26.6 | 8.1 | 2.1 | 601 | 0 | 0 | update |
| PageLoader | 8 | 31.5 | 26.5 | 5.5 | 1.5 | 601 | 0 | 0 | update |
| SegmentMeter | 25 | 31.5 | 31.7 | 5.3 | 3.0 | 101 | 0 | 0 |  |
| SimplePagination | 10 | 30.7 | 26.5 | 5.9 | 1.0 | 601 | 0 | 0 | update |
| MathRenderer | 23 | 30.1 | 26.3 | 1.7 | 1.1 | 101 | 0 | 0 |  |
| InlineMath | 23 | 30.0 | 25.9 | 1.8 | 1.9 | 201 | 0 | 0 |  |
| Combobox | 10 | 29.3 | 19.5 | 15.8 | 1.0 | 801 | 0 | 0 | update |
| MediaLoadingState | 7 | 28.6 | 24.6 | 4.5 | 1.3 | 601 | 0 | 0 |  |
| Pagination | 12 | 28.6 | 23.9 | 7.3 | 2.1 | 501 | 0 | 0 | update |
| NumberInput | 10 | 28.5 | 20.1 | 8.9 | 1.1 | 701 | 0 | 0 | update |
| MarketingHero | 4 | 26.9 | 22.3 | 2.8 | 1.3 | 101 | 0 | 0 |  |
| UsageDialog | 0 | 26.0 | 1.6 | 5.6 | 0.6 | 801 | 0 | 0 | mount update |
| PageLoadingState | 5 | 25.9 | 22.6 | 3.9 | 1.1 | 601 | 0 | 0 |  |
| FellowsBanner | 15 | 24.9 | 19.1 | 8.7 | 1.2 | 801 | 0 | 0 | update |
| Spinner | 4 | 24.7 | 22.0 | 3.4 | 1.2 | 401 | 0 | 0 |  |
| ThinkingBlock | 9 | 24.5 | 18.3 | 5.9 | 1.8 | 701 | 0 | 0 | update |
| MistakeCard | 15 | 23.9 | 20.4 | 6.2 | 1.0 | 701 | 0 | 0 | update |
| Accordion | 1 | 23.3 | 3.8 | 12.5 | 1.3 | 1201 | 0 | 0 | mount update |
| AccountLockedCard | 12 | 23.3 | 19.2 | 4.9 | 1.6 | 501 | 0 | 0 |  |
| ShortcutSheet | 0 | 23.1 | 2.1 | 3.7 | 0.2 | 801 | 0 | 0 | mount  |
| LiveNumber | 3 | 22.4 | 4.8 | 2.0 | 1.1 | 201 | 0 | 1 | mount  |
| CustomSelect | 5 | 22.0 | 9.2 | 12.7 | 1.0 | 501 | 0 | 0 | mount update |
| SearchInput | 9 | 22.0 | 17.2 | 6.5 | 1.2 | 601 | 0 | 0 | update |
| Picker | 5 | 21.4 | 9.3 | 11.0 | 1.2 | 401 | 0 | 0 | mount update |
| AvatarUploader | 11 | 20.8 | 16.9 | 6.9 | 2.1 | 501 | 0 | 0 | update |
| Skeleton | 1 | 20.4 | 18.1 | 1.5 | 1.2 | 101 | 0 | 0 |  |
| MessageVersions | 8 | 20.3 | 15.1 | 6.8 | 1.8 | 701 | 0 | 0 | update |
| BlogCard | 13 | 20.3 | 16.8 | 5.1 | 1.7 | 501 | 0 | 0 | update |
| ChatEmptyState | 12 | 20.1 | 15.3 | 5.8 | 1.3 | 601 | 0 | 0 | update |
| ReadingProgress | 7 | 20.1 | 13.3 | 3.9 | 1.4 | 301 | 2 | 0 |  |
| ShinyButton | 7 | 20.1 | 17.8 | 3.3 | 1.5 | 301 | 0 | 0 |  |
| ToolCall | 10 | 19.9 | 14.5 | 4.8 | 1.5 | 501 | 0 | 0 |  |
| JsonView | 7 | 19.8 | 12.6 | 5.3 | 1.5 | 501 | 0 | 0 | update |
| SectionHeading | 2 | 19.8 | 17.8 | 2.4 | 1.2 | 101 | 0 | 0 |  |
| PasswordInput | 7 | 19.7 | 13.8 | 5.4 | 0.5 | 401 | 0 | 0 | update |
| ChatMessageList | 7 | 19.1 | 11.5 | 4.7 | 1.3 | 401 | 0 | 1 |  |
| FeatureLockedState | 12 | 19.0 | 15.9 | 5.3 | 1.3 | 501 | 0 | 0 | update |
| MediaPageHeader | 12 | 18.7 | 15.4 | 5.1 | 1.2 | 501 | 0 | 0 | update |
| ChatMessage | 13 | 18.0 | 15.4 | 4.5 | 0.9 | 301 | 0 | 0 |  |
| ArtifactCard | 12 | 17.3 | 15.0 | 5.1 | 1.3 | 401 | 0 | 0 | update |
| Footer | 11 | 17.2 | 15.8 | 3.7 | 1.1 | 301 | 0 | 0 |  |
| Banner | 10 | 16.8 | 13.8 | 4.6 | 1.7 | 401 | 0 | 0 |  |
| MediaErrorState | 9 | 15.9 | 13.3 | 5.0 | 1.3 | 501 | 0 | 0 |  |
| ModelCard | 12 | 15.7 | 14.0 | 3.5 | 1.2 | 101 | 0 | 0 |  |
| ChatAttachment | 10 | 15.3 | 12.6 | 4.3 | 1.7 | 301 | 0 | 0 |  |
| Alert | 9 | 15.2 | 12.7 | 4.2 | 1.5 | 301 | 0 | 0 |  |
| SourceFavicon | 5 | 15.1 | 7.7 | 3.7 | 0.9 | 401 | 0 | 0 |  |
| CalloutBlock | 10 | 15.0 | 12.9 | 4.4 | 1.3 | 401 | 0 | 0 |  |
| Tooltip | 0 | 15.0 | 2.2 | 4.9 | 0.6 | 701 | 0 | 0 | mount  |
| Table | 2 | 14.9 | 6.3 | 2.8 | 1.3 | 201 | 0 | 3 | mount  |
| HugWidth | 2 | 13.8 | 3.9 | 1.8 | 0.9 | 101 | 0 | 1 | mount  |
| DropdownMenu | 0 | 13.7 | 1.9 | 9.8 | 0.8 | 701 | 1 | 0 | mount update |
| SettingRow | 4 | 13.6 | 11.9 | 1.7 | 1.2 | 101 | 0 | 0 |  |
| ModelEntity | 9 | 13.5 | 11.7 | 3.2 | 1.3 | 301 | 0 | 0 |  |
| PageErrorState | 7 | 13.3 | 10.7 | 4.5 | 1.2 | 501 | 0 | 0 |  |
| LinkRow | 6 | 13.0 | 10.1 | 3.5 | 1.0 | 401 | 0 | 0 |  |
| ActiveBadge | 6 | 12.9 | 10.4 | 4.2 | 1.4 | 401 | 0 | 0 |  |
| ArtifactKindTile | 8 | 12.8 | 9.5 | 4.0 | 1.4 | 501 | 0 | 0 |  |
| SessionItem | 4 | 12.8 | 12.8 | 1.6 | 1.2 | 101 | 0 | 0 |  |
| SettingsGroup | 4 | 12.5 | 13.0 | 1.4 | 1.4 | 101 | 0 | 0 |  |
| ViewOptions | 7 | 12.4 | 10.5 | 3.6 | 1.2 | 301 | 0 | 0 |  |
| BreadcrumbEllipsis | 6 | 11.8 | 9.8 | 3.7 | 1.8 | 301 | 0 | 0 |  |
| PullQuote | 5 | 11.8 | 9.1 | 2.9 | 1.5 | 301 | 0 | 0 |  |
| Progress | 2 | 11.7 | 7.5 | 5.2 | 1.8 | 601 | 0 | 0 | update |
| DetailRow | 3 | 11.5 | 6.6 | 1.5 | 1.2 | 101 | 0 | 1 |  |
| HoldButton | 3 | 11.3 | 6.8 | 3.1 | 0.9 | 101 | 0 | 0 |  |
| MessageEditButton | 4 | 11.0 | 8.2 | 3.7 | 1.4 | 401 | 0 | 0 |  |
| FeatureCard | 6 | 10.8 | 10.4 | 2.5 | 1.4 | 101 | 0 | 0 |  |
| DropdownMenuRadioGroup | 1 | 10.7 | 2.9 | 7.7 | 0.9 | 501 | 0 | 0 | mount update |
| Gauge | 5 | 10.7 | 10.0 | 2.4 | 1.0 | 101 | 0 | 0 |  |
| DeleteConfirmModal | 0 | 10.6 | 1.5 | 8.5 | 0.1 | 301 | 0 | 0 | mount update |
| StatusIslandNavRow | 5 | 10.5 | 9.4 | 3.1 | 1.2 | 301 | 0 | 0 |  |
| MetricBar | 7 | 10.4 | 10.3 | 2.5 | 1.7 | 101 | 0 | 0 |  |
| Steps | 6 | 10.3 | 8.8 | 2.5 | 1.4 | 101 | 0 | 0 |  |
| MetricHero | 7 | 10.0 | 9.9 | 2.2 | 1.0 | 101 | 0 | 0 |  |
| RegenerateConfirmModal | 0 | 9.9 | 1.7 | 8.2 | 0.8 | 301 | 0 | 0 | mount update |
| SparklineTip | 4 | 9.9 | 7.8 | 3.8 | 1.4 | 201 | 0 | 0 |  |
| ConnectedAccountRow | 7 | 9.6 | 9.2 | 2.4 | 1.3 | 201 | 0 | 0 |  |
| FellowBadge | 4 | 9.5 | 8.1 | 3.2 | 1.0 | 401 | 0 | 0 |  |
| Toaster | 1 | 9.5 | 2.8 | 7.8 | 0.9 | 201 | 1 | 0 | mount update |
| BackLink | 3 | 9.4 | 7.0 | 3.1 | 1.0 | 401 | 0 | 0 |  |
| NotificationBell | 4 | 9.3 | 8.0 | 3.1 | 1.5 | 401 | 0 | 0 |  |
| ScrollFade | 1 | 9.2 | 4.2 | 2.1 | 1.0 | 101 | 0 | 3 | mount  |
| ArtifactKindIcon | 6 | 9.1 | 7.3 | 3.4 | 1.7 | 301 | 0 | 0 |  |
| StatusIsland | 0 | 8.7 | 1.3 | 1.7 | 0.6 | 101 | 0 | 0 | mount  |
| StatusPill | 4 | 8.7 | 7.8 | 2.0 | 1.6 | 101 | 0 | 0 |  |
| BentoCard | 5 | 8.6 | 8.0 | 2.1 | 1.2 | 101 | 0 | 0 |  |
| Input | 3 | 8.6 | 7.2 | 2.3 | 1.1 | 101 | 0 | 0 |  |
| RankedList | 6 | 8.6 | 8.7 | 2.0 | 1.6 | 101 | 0 | 0 |  |
| AgentReply | 2 | 8.5 | 4.1 | 1.8 | 1.2 | 201 | 0 | 0 | mount  |
| ModelUsageRow | 6 | 8.5 | 7.0 | 2.0 | 1.0 | 101 | 0 | 0 |  |
| SegmentedBar | 5 | 8.5 | 6.9 | 2.7 | 0.9 | 101 | 0 | 0 |  |
| StateMessage | 4 | 8.2 | 7.3 | 2.2 | 1.6 | 101 | 0 | 0 |  |
| Textarea | 2 | 8.2 | 6.7 | 2.0 | 1.2 | 101 | 0 | 0 |  |
| SegmentedMultiSelect | 3 | 8.1 | 7.1 | 2.4 | 1.0 | 201 | 0 | 0 |  |
| AuthShell | 4 | 8.0 | 6.3 | 2.7 | 1.4 | 101 | 0 | 0 |  |
| Tabs | 1 | 8.0 | 3.3 | 2.9 | 1.2 | 301 | 0 | 0 | mount  |
| Separator | 1 | 7.9 | 7.2 | 1.5 | 1.0 | 101 | 0 | 0 |  |
| ChoiceCard | 4 | 7.9 | 6.7 | 1.7 | 1.1 | 101 | 0 | 0 |  |
| Collapsible | 1 | 7.8 | 3.5 | 2.8 | 1.0 | 301 | 0 | 0 | mount  |
| NotificationPanel | 4 | 7.8 | 7.7 | 1.5 | 1.0 | 101 | 0 | 0 |  |
| NavItem | 3 | 7.7 | 5.2 | 1.5 | 1.4 | 101 | 0 | 0 |  |
| InlineCitation | 2 | 7.7 | 6.1 | 2.5 | 1.1 | 201 | 0 | 0 |  |
| TableState | 4 | 7.6 | 7.4 | 2.8 | 1.6 | 201 | 0 | 0 |  |
| ConfirmModal | 0 | 7.5 | 1.5 | 5.9 | 0.2 | 201 | 0 | 0 | mount update |
| DropdownMenuLabel | 1 | 7.2 | 3.6 | 3.8 | 1.0 | 401 | 0 | 0 |  |
| MemoryGroup | 4 | 7.2 | 6.2 | 1.5 | 1.1 | 201 | 0 | 0 |  |
| EmptyState | 4 | 7.2 | 6.0 | 1.8 | 1.6 | 201 | 0 | 0 |  |
| Sheet | 0 | 7.2 | 1.9 | 1.7 | 0.7 | 101 | 0 | 0 | mount  |
| FileDropzone | 2 | 7.0 | 6.6 | 2.3 | 1.2 | 101 | 0 | 0 |  |
| ModelManagerCard | 6 | 7.0 | 7.7 | 2.1 | 1.4 | 101 | 0 | 0 |  |
| TableFooter | 1 | 7.0 | 6.5 | 1.5 | 1.1 | 101 | 0 | 0 |  |
| Modal | 0 | 6.9 | 1.0 | 5.6 | 0.6 | 201 | 0 | 0 | mount update |
| QuotaRow | 5 | 6.9 | 6.7 | 1.4 | 1.2 | 101 | 0 | 0 |  |
| ModelIcon | 3 | 6.8 | 5.5 | 2.3 | 1.3 | 401 | 0 | 0 |  |
| TooltipProvider | 0 | 6.7 | 1.4 | 1.5 | 0.8 | 301 | 0 | 0 | mount  |
| AnimatedNumber | 1 | 6.6 | 2.6 | 1.4 | 0.8 | 101 | 1 | 0 | mount  |
| DropdownMenuSeparator | 1 | 6.6 | 3.6 | 3.6 | 1.0 | 401 | 0 | 0 |  |
| ListItem | 2 | 6.6 | 5.7 | 1.4 | 1.0 | 101 | 0 | 0 |  |
| StableHeight | 2 | 6.6 | 3.6 | 1.2 | 1.1 | 101 | 0 | 1 |  |
| BlogPostHeader | 4 | 6.6 | 5.1 | 1.6 | 1.1 | 101 | 0 | 0 |  |
| ChatNudgeBubble | 0 | 6.6 | 1.3 | 26.8 | 0.1 | 301 | 1 | 1 | mount update |
| GroupLabel | 4 | 6.5 | 6.1 | 1.7 | 0.9 | 101 | 0 | 0 |  |
| Tag | 2 | 6.5 | 5.2 | 2.1 | 1.1 | 201 | 0 | 0 |  |
| Tfoot | 1 | 6.5 | 5.9 | 1.5 | 1.0 | 101 | 0 | 0 |  |
| Button | 1 | 6.4 | 4.3 | 2.4 | 1.0 | 101 | 0 | 0 |  |
| Dialog | 0 | 6.4 | 2.4 | 2.3 | 0.6 | 201 | 0 | 0 | mount  |
| LiveBar | 2 | 6.4 | 4.7 | 1.9 | 1.1 | 101 | 0 | 0 |  |
| PageEmptyState | 4 | 6.4 | 6.2 | 2.2 | 1.0 | 201 | 0 | 0 |  |
| Popover | 0 | 6.4 | 2.0 | 2.1 | 0.6 | 401 | 0 | 0 | mount  |
| SkeletonSwap | 2 | 6.3 | 6.2 | 1.3 | 0.9 | 101 | 0 | 0 |  |
| StatusIslandHeader | 4 | 6.3 | 5.7 | 1.4 | 1.2 | 101 | 0 | 0 |  |
| Switch | 2 | 6.3 | 5.7 | 1.9 | 1.1 | 101 | 0 | 0 |  |
| IconButton | 2 | 6.2 | 4.8 | 1.7 | 1.4 | 101 | 0 | 0 |  |
| PageHeader | 4 | 6.2 | 5.9 | 1.5 | 0.9 | 101 | 0 | 0 |  |
| MemoryItem | 4 | 6.1 | 5.7 | 1.8 | 1.2 | 101 | 0 | 0 |  |
| Avatar | 1 | 6.0 | 4.1 | 2.6 | 1.3 | 401 | 0 | 0 |  |
| DropdownMenuGroup | 1 | 6.0 | 3.4 | 3.1 | 1.1 | 301 | 0 | 0 |  |
| Figure | 4 | 6.0 | 5.7 | 1.0 | 1.2 | 101 | 0 | 0 |  |
| NotificationItem | 4 | 6.0 | 5.5 | 1.5 | 0.9 | 101 | 0 | 0 |  |
| ProviderIcon | 3 | 6.0 | 6.0 | 2.0 | 1.5 | 201 | 0 | 0 |  |
| StatusIslandCard | 3 | 6.0 | 6.4 | 1.9 | 1.3 | 101 | 0 | 0 |  |
| ThemeToggle | 2 | 6.0 | 3.2 | 25.5 | 0.8 | 601 | 0 | 0 | update |
| ModelAvatar | 2 | 5.9 | 4.2 | 2.4 | 1.0 | 501 | 0 | 0 |  |
| CommandPalette | 0 | 5.9 | 1.2 | 3.8 | 0.5 | 101 | 0 | 0 | mount  |
| IconTile | 2 | 5.8 | 5.6 | 1.5 | 1.1 | 101 | 0 | 0 |  |
| Sparkline | 2 | 5.7 | 4.9 | 2.5 | 1.4 | 101 | 0 | 0 |  |
| Eyebrow | 2 | 5.7 | 4.6 | 1.8 | 1.2 | 101 | 0 | 0 |  |
| TableHead | 1 | 5.7 | 5.2 | 1.5 | 1.3 | 101 | 0 | 0 |  |
| SelectGroup | 1 | 5.6 | 3.5 | 2.4 | 1.0 | 301 | 0 | 0 |  |
| StatusIndicator | 3 | 5.6 | 5.9 | 1.7 | 1.3 | 101 | 0 | 0 |  |
| AvatarGroup | 2 | 5.6 | 4.5 | 1.9 | 1.3 | 101 | 0 | 0 |  |
| AccountMenu | 1 | 5.5 | 2.2 | 1.7 | 0.8 | 101 | 0 | 0 | mount  |
| ProviderIconImg | 2 | 5.5 | 4.2 | 1.7 | 1.0 | 301 | 0 | 0 |  |
| BackgroundEffects | 2 | 5.4 | 4.6 | 1.4 | 0.7 | 101 | 0 | 0 |  |
| StatusIslandMetric | 3 | 5.4 | 4.8 | 1.1 | 1.2 | 101 | 0 | 0 |  |
| Row | 1 | 5.3 | 2.7 | 2.1 | 0.9 | 201 | 0 | 0 |  |
| ToolbarItem | 1 | 5.3 | 5.0 | 1.8 | 1.0 | 101 | 0 | 0 |  |
| ChatAttachmentList | 2 | 5.3 | 4.3 | 1.6 | 0.9 | 101 | 0 | 0 |  |
| Badge | 1 | 5.2 | 3.7 | 1.7 | 1.0 | 101 | 0 | 0 |  |
| BreadcrumbSeparator | 1 | 5.2 | 4.5 | 1.7 | 1.1 | 101 | 0 | 0 |  |
| WorkspaceLayout | 3 | 5.2 | 4.6 | 1.5 | 1.4 | 101 | 0 | 0 |  |
| Chip | 1 | 5.2 | 4.4 | 1.4 | 1.2 | 101 | 0 | 0 |  |
| Th | 1 | 5.2 | 5.3 | 1.2 | 1.1 | 101 | 0 | 0 |  |
| ProviderAvatar | 2 | 5.1 | 3.9 | 2.1 | 1.0 | 301 | 0 | 0 |  |
| Toolbar | 1 | 5.1 | 3.8 | 2.1 | 1.1 | 101 | 0 | 0 |  |
| ImageLightbox | 0 | 5.0 | 1.3 | 1.4 | 0.5 | 101 | 0 | 0 | mount  |
| ProseArticle | 2 | 5.0 | 4.7 | 1.6 | 1.1 | 101 | 0 | 0 |  |
| Stack | 1 | 5.0 | 3.3 | 2.1 | 1.1 | 201 | 0 | 0 |  |
| TableBody | 1 | 5.0 | 4.2 | 1.6 | 1.2 | 101 | 0 | 0 |  |
| TableCell | 1 | 5.0 | 4.5 | 1.0 | 1.2 | 101 | 0 | 0 |  |
| Thead | 1 | 5.0 | 3.9 | 1.7 | 1.0 | 101 | 0 | 0 |  |
| Tr | 1 | 5.0 | 4.5 | 1.6 | 1.2 | 101 | 0 | 0 |  |
| Checkbox | 1 | 4.9 | 4.4 | 1.0 | 1.0 | 101 | 0 | 0 |  |
| Kbd | 1 | 4.9 | 4.2 | 1.2 | 1.0 | 101 | 0 | 0 |  |
| TableHeader | 1 | 4.9 | 4.5 | 1.2 | 1.0 | 101 | 0 | 0 |  |
| TableRow | 1 | 4.9 | 4.1 | 1.4 | 1.1 | 101 | 0 | 0 |  |
| Td | 1 | 4.9 | 4.1 | 1.4 | 1.0 | 101 | 0 | 0 |  |
| SelectSeparator | 1 | 4.8 | 3.7 | 2.6 | 0.9 | 301 | 0 | 0 |  |
| Column | 1 | 4.7 | 3.5 | 2.1 | 0.8 | 201 | 0 | 0 |  |
| BreadcrumbLink | 1 | 4.7 | 3.7 | 2.0 | 1.1 | 201 | 0 | 0 |  |
| BreadcrumbItem | 1 | 4.6 | 3.8 | 1.3 | 0.9 | 101 | 0 | 0 |  |
| Label | 1 | 4.6 | 3.5 | 1.7 | 1.0 | 101 | 0 | 0 |  |
| Presence | 0 | 4.6 | 1.2 | 0.9 | 0.1 | 101 | 0 | 0 | mount  |
| HoverRow | 1 | 4.5 | 4.2 | 1.6 | 0.9 | 101 | 0 | 0 |  |
| Tbody | 1 | 4.5 | 4.5 | 1.1 | 0.9 | 101 | 0 | 0 |  |
| SectionRow | 2 | 4.4 | 4.4 | 1.3 | 1.0 | 101 | 0 | 0 |  |
| StatGrid | 1 | 4.4 | 4.0 | 1.4 | 1.0 | 101 | 0 | 0 |  |
| MemoryList | 2 | 4.3 | 3.7 | 1.3 | 1.2 | 101 | 0 | 0 |  |
| DropdownMenuShortcut | 1 | 4.2 | 4.0 | 1.4 | 1.1 | 101 | 0 | 0 |  |
| Pressable | 1 | 4.2 | 3.8 | 1.2 | 0.9 | 101 | 0 | 0 |  |
| BreadcrumbPage | 1 | 4.1 | 3.7 | 1.4 | 1.1 | 101 | 0 | 0 |  |
| DialogFooter | 1 | 4.1 | 3.7 | 0.9 | 1.3 | 101 | 0 | 0 |  |
| Grid | 1 | 4.1 | 4.1 | 1.2 | 1.1 | 101 | 0 | 0 |  |
| UnitValue | 1 | 4.1 | 3.4 | 1.2 | 0.9 | 101 | 0 | 0 |  |
| BreadcrumbList | 1 | 4.0 | 3.5 | 1.0 | 0.9 | 101 | 0 | 0 |  |
| CardFooter | 1 | 4.0 | 3.3 | 1.0 | 0.9 | 101 | 0 | 0 |  |
| CardTitle | 1 | 4.0 | 3.5 | 1.2 | 0.9 | 101 | 0 | 0 |  |
| Flex | 1 | 4.0 | 3.8 | 1.3 | 1.2 | 101 | 0 | 0 |  |
| NavStateIndicator | 1 | 4.0 | 3.5 | 1.1 | 0.8 | 101 | 0 | 0 |  |
| TableCaption | 1 | 3.9 | 3.5 | 1.4 | 1.0 | 101 | 0 | 0 |  |
| CardDescription | 1 | 3.9 | 3.5 | 1.6 | 0.8 | 101 | 0 | 0 |  |
| PageLayout | 2 | 3.8 | 4.1 | 1.0 | 0.8 | 101 | 0 | 0 |  |
| Card | 1 | 3.7 | 3.3 | 1.4 | 0.9 | 101 | 0 | 0 |  |
| CardContent | 1 | 3.7 | 3.5 | 1.1 | 0.6 | 101 | 0 | 0 |  |
| InstagramIcon | 2 | 3.7 | 3.6 | 1.2 | 0.8 | 101 | 0 | 0 |  |
| Breadcrumb | 1 | 3.6 | 3.1 | 1.0 | 1.0 | 101 | 0 | 0 |  |
| DiscordIcon | 2 | 3.6 | 3.3 | 0.9 | 0.9 | 101 | 0 | 0 |  |
| GithubIcon | 2 | 3.6 | 3.5 | 1.0 | 1.0 | 101 | 0 | 0 |  |
| DashboardPage | 1 | 3.5 | 3.5 | 1.2 | 1.0 | 101 | 0 | 0 |  |
| DialogHeader | 1 | 3.5 | 3.9 | 0.9 | 0.8 | 101 | 0 | 0 |  |
| EmptyValue | 1 | 3.5 | 3.4 | 1.3 | 1.0 | 101 | 0 | 0 |  |
| StatusPillBar | 1 | 3.5 | 2.6 | 0.8 | 1.0 | 101 | 0 | 0 |  |
| CardHeader | 1 | 3.4 | 3.4 | 1.2 | 0.9 | 101 | 0 | 0 |  |
| BentoGrid | 1 | 3.3 | 3.3 | 1.1 | 0.9 | 101 | 0 | 0 |  |
| ChatHeader | 1 | 3.2 | 2.6 | 0.7 | 1.0 | 101 | 0 | 0 |  |
| BoundedText | 1 | 3.1 | 3.2 | 1.0 | 1.0 | 101 | 0 | 0 |  |
| DetailList | 1 | 3.1 | 2.9 | 0.6 | 0.6 | 101 | 0 | 0 |  |
| StackedProgress | 1 | 3.1 | 2.6 | 1.3 | 1.0 | 201 | 0 | 0 |  |
| RowList | 1 | 2.9 | 2.7 | 0.9 | 0.7 | 101 | 0 | 0 |  |
| HeroAccent | 1 | 2.7 | 3.3 | 0.6 | 0.7 | 101 | 0 | 0 |  |
| InlineCode | 1 | 2.7 | 2.7 | 0.9 | 0.9 | 101 | 0 | 0 |  |
| StatusIslandNavGroup | 1 | 2.5 | 2.7 | 1.0 | 0.8 | 101 | 0 | 0 |  |
| ErrorBoundary | 0 | 2.3 | 1.9 | 1.0 | 0.8 | 101 | 0 | 0 |  |
| MetricChartGroup | 0 | 2.3 | 1.8 | 1.0 | 0.6 | 101 | 0 | 0 |  |
| HeldText | 0 | 1.8 | 1.3 | 0.5 | 0.5 | 101 | 0 | 0 |  |
| GenerationStats | 0 | 1.8 | 1.3 | 0.6 | 0.5 | 101 | 0 | 0 |  |
| StatusBadge | 0 | 1.7 | 1.5 | 0.9 | 0.1 | 101 | 0 | 0 |  |
| CapabilityBadge | 0 | 1.6 | 1.4 | 0.2 | 0.5 | 101 | 0 | 0 |  |
| CapabilityIcon | 0 | 1.6 | 1.3 | 0.4 | 0.6 | 101 | 0 | 0 |  |
| DeprecatedBadge | 0 | 1.4 | 1.1 | 0.2 | 0.4 | 101 | 0 | 0 |  |

Misses: 84 of 272 measured.

Not measured (need a parent or hand-written props), 82: AccordionContent, AccordionItem, AccordionTrigger, AgentAvatar, AgentCompare, AgentJobCard, ApprovalQuestion, ArchiveCalendar, AutomationSentence, AvatarFallback, AvatarImage, BarChart, BarModel, BrandTile, BurstGovernor, Calendar, CapabilitySelector, CategoryFilter, ChatSources, CollapsibleContent, CollapsibleTrigger, ConnectRequest, ContextCards, CredentialSetup, DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, DiffTable, DonutChart, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRadioItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, FloatingPanel, Heatmap, InlineStatus, LanguageSwitcher, LiveSparkline, MediaEmptyState, MediaGallery, MediaInspector, ModelMultiSelect, ModelSelect, ModelTypeIcon, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger, QuizCard, RadioGroupItem, Readout, ScrollBar, SectionNav, SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectTrigger, SelectValue, SettingsShell, SourceBadge, StreamHealth, StreamingText, TabsContent, TabsList, TabsTrigger, Ticker, TokenConfidence, TooltipContent, TooltipTrigger, TraceTimeline, WidthRatchet.
