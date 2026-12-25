# agent

| Component | What was wrong | What changed | Left on purpose |
|---|---|---|---|
| AgentChat | one avatar for every assistant row; fixed reply order | `messages[].avatar`; `parts` pass through | composer dock, empty state, phone avatar gutter |
| AgentReply | reasoning, tools, answer in one fixed order; text could not come between runs | optional `parts` (text, reasoning, tools, plan, question, artifact, job, node) drawn in order, memo per part (own fields compared, handlers stabilised), 16 between words and work and 8 otherwise; answer, reasoning split into shared inner pieces | legacy fields, answer row (actions + sources) |
| AgentPlan (new) | none existed | to-do list on 32/44 rows, "3 of 7", folds; marks are `stateMark` from agent-row, active row has the breathing line; `pl-5` so it lines up with tool rows | no box; does not fold itself when finished |
| ArtifactCard / KindIcon / KindTile | lived in the quiz file; four study kinds; rounded-xl card; 48px row; `font-medium` card title; no look inside | own file; 14 kinds (document, code, web, data, image first), unknown or inherited keys fall back to document; `preview` (card only); 14px corner, 44px row, semibold card title, button at least 24px | hover tint on rows |
| AgentJobCard | only running/done/failed/cancelled; no sub-agents; rounded-xl; spinner per step, green checks; `aria-label` on a div with no role; raw chevron button | queued / waiting / paused (one mark and word each), `onPause` / `onResume`, Stop while not over, sub-jobs as rows (`children`, `onOpen`), agent-row marks, breathing line, `role="group"` | progress hairline; `AgentRunStatus` for running and terminal states |
| QuizCard | in the general file; chosen row had a radio and a fill; 32px input off the field (13px zooms on iOS); "1 questions"; numbers column too narrow for 10 | `src/ai/learning/`; the control is the only mark of a choice; 32px rows; default Input; 14px corner; plural; `w-5` numbers; described as a learning component | radio and checkbox as the mark (not the left line): it is a form; per-option check / cross in status ink |
| MistakeCard | explanation hung under the answer's value; IconButton with a size override | `src/ai/learning/`; explanation level with the labels; `IconAction` | two result lines |
| quiz-card.tsx | three unrelated things | re-exports only, old imports work | |
| AgentWorkspaceDemo | one 500-line file, one tutoring script, tide-themed title, memory, usage | five scripted scenarios through `parts` (coding first, learning last and smallest), neutral shell, one file per scenario with its own copy | memory and usage views, effort slider, commands, nudge |
| agent/recipes/chat.tsx | no ordered reply | typed `exampleParts`; `ConversationMessage.parts`; approvals reach parts | |

## `parts` checked against real agents

- Coding, text between calls, several files: several `tools` parts between `text` parts; `files` on a tool entry holds the diffs. Fits.
- Long autonomous run, sub-agents, pause for approval: `job` with `children`, `waiting` status, approval in a `tools` part. Extended: `AgentSubJob.onOpen`, because a row alone cannot show what a sub-agent did.
- Browsing, steps carrying images: `outputContent` on a tool entry, or an `artifact` with `preview`. Fits.
- Voice or automation, no chat text: parts without `text`; no user row is needed; `kind: "audio"`, user `attachments`. Fits. `role` stays user / assistant.
- Several assistants in one thread: `name` existed; added `avatar` per message.
- `type` (not `kind`) is the discriminant, because `ArtifactCardProps.kind` is spread into its part.

## Verification

- `npx vitest run` (whole suite): 134 files, 986 passed.
- `npx tsc --noEmit` and `cd site && npx tsc --noEmit` read the built `dist` for package imports, so until a build they report missing `AgentReplyPart`, `AgentPlanStatus`, `AgentSubJob`, `parts` and the new job statuses (recipe, scenarios). With the paths mapped to `src` the site files type-check; `tsc -p agent --incremental false` is clean.
- No build. The demo was rendered from `src` with a throwaway Vite harness in the session scratchpad (Chromium and WebKit; 320, 390, 768, 1440; light, dark, true black) and `agent-workspace.spec.ts` was run against it. The real site still needs that run.

## Requests

- Docs (`site/content`, `site/lib/docs.ts`): a page for AgentPlan; `parts` and `avatar` on agent-reply / AgentChat; new kinds and `preview`; job statuses, pause, sub-jobs; group QuizCard and MistakeCard as learning. Current pages still use study examples.
- Regenerate `agent/catalog.generated.json`, add an Unreleased CHANGELOG entry.
- `AgentTimeline`'s exported `statusIcon` is no longer used by the job card.
- `ApprovalQuestion` (not in this list): option rows have a radio and a `bg-muted` fill, two marks; corner is 10px.

## Unsure

- With `parts`, `reasoning` / `tools` / `content` / `questions` are not drawn, to avoid showing things twice.
- Parts other than text default to `max-w-md`.
- AgentPlan puts a note on a second line (44px row), not beside the label.
- AgentPlan and AgentJobCard import `stateMark` from the new `agent-row.tsx`.
- The scenario switch wraps to two lines at 390px (3 + 2).
