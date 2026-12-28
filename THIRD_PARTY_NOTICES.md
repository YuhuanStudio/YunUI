# Third-party notices

YunUI's Agent Chat implementations derive from Beautiful UI by Shane Levine,
https://github.com/slev12397/beautiful-ui, pinned at
`44a274e598395ab61e7c96c26fda2758780253b7`.

ConnectRequest, AutomationSentence, CredentialSetup, the plan's run view, the expired
approval and the idea of AgentAvatar derive from the later commit
`d89776f300474b904958b28c414a50855bfbc181`.

The source components include PromptBar, ThinkingState, ToolChips, TaskRows,
ApprovalCard, StreamingText, ContextCards, SelectionActions, DiffTable and
LoadingState. Derivatives adapt the source structure and interaction to YunUI's
controlled host data, public interfaces, tokens and accessible primitives.
The original MIT notice is retained in [licenses/beautiful-ui-MIT.txt](licenses/beautiful-ui-MIT.txt).

This notice covers the referenced MIT code, not separate commercial icon assets.
YunUI uses its existing licensed icon dependencies and assets for the integration.

## Simple Icons

The brand paths in `src/patterns/brand-icons.tsx` come from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0-1.0). Brand marks remain trademarks of their owners; they identify the services an app connects to.

The tiles that `scripts/extra-icons.json` marks `simple-icons` are drawn from the same set, on the brand's own colour.

## Brand pictures in `icons/`

Most files under `icons/providers`, `icons/models` and `icons/apps` come from [LobeHub Icons](https://github.com/lobehub/lobe-icons)
(`@lobehub/icons-static-avatar`), Copyright (c) 2023 LobeHub, under the MIT licence retained in
[licenses/lobe-icons-MIT.txt](licenses/lobe-icons-MIT.txt). They are scaled to 256 px.

The others are listed one by one, each with where it comes from, in `scripts/extra-icons.json` and
`scripts/replaced-icons.json`:

- [models.dev](https://github.com/anomalyco/models.dev), Copyright (c) 2025 models.dev, MIT:
  [licenses/models-dev-MIT.txt](licenses/models-dev-MIT.txt).
- Simple Icons, CC0-1.0 (above).
- [Lucide](https://github.com/lucide-icons/lucide), ISC: [licenses/lucide-ISC.txt](licenses/lucide-ISC.txt), for the few that stand for a
  kind of thing and not for a brand.
- The brand's own picture, from its organisation page on Hugging Face or from its site. These are not licensed to YunUI or
  through it; they are shown only to name the brand.

`helicone`, `hostinger`, `modal`, `neon`, `ovhcloud`, `requesty` and `thinkingmachines` in `icons/providers` were redrawn by YunUI from the
brands' marks. The pictures of aspect ratios in `icons/paintings` are YunUI's own. `yuhuanstudio.webp` is the mark of YuhuanStudio.

All names and marks remain trademarks of their owners. Their use here identifies the service or the maker of a model and
implies no endorsement. An owner who wants a mark changed or removed can open an issue in the repository.
