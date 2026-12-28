import SwiftUI

// Counterparts of YunUI arc's AI / chat / content units (`/ai`, `/chat`,
// `/content` entry points). Skeletons: tokens, styling and the structural
// behaviour (disclosure, status, collapse) are real; streaming, markdown and
// syntax highlighting are the host's.

// MARK: - ThinkingBlock

public enum YunStepStatus: Sendable { case pending, running, done, error }

public struct YunThinkingStep: Identifiable {
    public let id: String
    public let label: String
    public let detail: String?
    public let meta: String?
    public let status: YunStepStatus
    public let mono: Bool
    public init(
        id: String, label: String, detail: String? = nil, meta: String? = nil,
        status: YunStepStatus = .done, mono: Bool = false
    ) {
        self.id = id; self.label = label; self.detail = detail; self.meta = meta
        self.status = status; self.mono = mono
    }
}

private struct YunStepGlyph: View {
    let status: YunStepStatus
    var body: some View {
        switch status {
        case .pending: Circle().strokeBorder(Yun.Palette.borderStrong, lineWidth: 1.2).frame(width: 9, height: 9)
        case .running: YunSpinner()
        case .done:
            Image(systemName: "checkmark").font(.system(size: 8, weight: .bold))
                .foregroundStyle(Yun.Palette.success)
        case .error:
            Image(systemName: "xmark").font(.system(size: 8, weight: .bold))
                .foregroundStyle(Yun.Palette.danger)
        }
    }
}

/// A tiny ring spinner; a static three-quarter ring under Reduce Motion.
struct YunSpinner: View {
    @Environment(\.accessibilityReduceMotion) private var reduced
    var body: some View {
        TimelineView(.animation(paused: reduced)) { timeline in
            let angle = reduced ? 0 : timeline.date.timeIntervalSinceReferenceDate * 360 / 0.9
            Circle().trim(from: 0, to: 0.75)
                .stroke(Yun.Palette.textSecondary, style: StrokeStyle(lineWidth: 1.4, lineCap: .round))
                .rotationEffect(.degrees(angle))
        }
        .frame(width: 10, height: 10)
    }
}

/// `ThinkingBlock`: a collapsible reasoning trace. While streaming the title
/// shimmers as plain "Thinking"; once finished `doneLabel` ("Thought for 4s",
/// host-computed) replaces it.
public struct YunThinkingBlock: View {
    private let content: String
    private let isStreaming: Bool
    private let title: String
    private let doneLabel: String?
    private let steps: [YunThinkingStep]
    private let strings: YunComponentStrings
    @Binding private var isExpanded: Bool

    public init(
        _ content: String, isStreaming: Bool = false, title: String = loc("Thinking"),
        doneLabel: String? = nil, steps: [YunThinkingStep] = [], isExpanded: Binding<Bool>,
        strings: YunComponentStrings = .init()
    ) {
        self.content = content; self.isStreaming = isStreaming; self.title = title
        self.doneLabel = doneLabel; self.steps = steps; _isExpanded = isExpanded
        self.strings = strings
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: Yun.Space.sm) {
            Button { isExpanded.toggle() } label: {
                HStack(spacing: 6) {
                    if isStreaming { YunSpinner() } else {
                        Image(systemName: "sparkle").font(.system(size: 10))
                            .foregroundStyle(Yun.Palette.textTertiary)
                    }
                    Text(isStreaming ? title : (doneLabel ?? title))
                        .font(Yun.Text.label)
                        .foregroundStyle(isStreaming ? Yun.Palette.textSecondary : Yun.Palette.textTertiary)
                    Image(systemName: "chevron.right")
                        .font(.system(size: 8, weight: .semibold))
                        .foregroundStyle(Yun.Palette.textMuted)
                        .rotationEffect(.degrees(isExpanded ? 90 : 0))
                    Spacer(minLength: 0)
                }
                .contentShape(.rect)
            }
            .buttonStyle(.plain).focusEffectDisabled()
            .accessibilityValue(Text(isExpanded ? strings.expanded : strings.collapsed))

            if isExpanded {
                HStack(alignment: .top, spacing: 10) {
                    Rectangle().fill(Yun.Palette.border).frame(width: 2)
                    VStack(alignment: .leading, spacing: 8) {
                        Text(content).font(Yun.Text.body).foregroundStyle(Yun.Palette.textSecondary)
                            .fixedSize(horizontal: false, vertical: true)
                        ForEach(steps) { step in
                            HStack(alignment: .firstTextBaseline, spacing: 8) {
                                YunStepGlyph(status: step.status).frame(width: 12)
                                Text(step.label)
                                    .font(step.mono ? Yun.Text.mono : Yun.Text.caption12)
                                    .foregroundStyle(Yun.Palette.textPrimary)
                                if let detail = step.detail {
                                    Text(detail).font(Yun.Text.caption12)
                                        .foregroundStyle(Yun.Palette.textTertiary).lineLimit(1)
                                }
                                Spacer(minLength: 0)
                                if let meta = step.meta {
                                    Text(meta).font(Yun.Text.numeric(11))
                                        .foregroundStyle(Yun.Palette.textTertiary)
                                }
                            }
                        }
                    }
                }
            }
        }
        .yunAnimation(.base, value: isExpanded)
    }
}

// MARK: - ToolCall

public enum YunToolCallStatus: Sendable { case running, success, error, approval, denied }

/// `ToolCall`: one tool invocation row — mark, title in plain words, status,
/// quiet summary, host-formatted duration; the arguments and result expand
/// below. Durations are never invented here.
public struct YunToolCall: View {
    private let title: String
    private let status: YunToolCallStatus
    private let symbol: String
    private let summary: String?
    private let duration: String?
    private let reason: String?
    private let input: String?
    private let output: String?
    private let strings: YunComponentStrings
    @State private var open = false

    public init(
        _ title: String, status: YunToolCallStatus, symbol: String = "wrench.and.screwdriver",
        summary: String? = nil, duration: String? = nil, reason: String? = nil,
        input: String? = nil, output: String? = nil, strings: YunComponentStrings = .init()
    ) {
        self.title = title; self.status = status; self.symbol = symbol; self.summary = summary
        self.duration = duration; self.reason = reason; self.input = input; self.output = output
        self.strings = strings
    }

    private var hasDetail: Bool { input != nil || output != nil }

    private var statusColor: Color {
        switch status {
        case .running: Yun.Palette.textSecondary
        case .success: Yun.Palette.success
        case .error: Yun.Palette.danger
        case .approval: Yun.Palette.warning
        case .denied: Yun.Palette.textTertiary
        }
    }

    private var statusWord: String {
        switch status {
        case .running: strings.running
        case .success: strings.done
        case .error: strings.failed
        case .approval: strings.needsApproval
        case .denied: strings.denied
        }
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button { if hasDetail { open.toggle() } } label: {
                HStack(spacing: 8) {
                    Image(systemName: symbol).font(.system(size: 11))
                        .foregroundStyle(Yun.Palette.textTertiary).frame(width: 16)
                    Text(title).font(Yun.Text.body)
                        .foregroundStyle(status == .running ? Yun.Palette.textSecondary : Yun.Palette.textPrimary)
                        .lineLimit(1)
                    if let summary {
                        Text(summary).font(Yun.Text.caption12).foregroundStyle(Yun.Palette.textTertiary)
                            .lineLimit(1)
                    }
                    Spacer(minLength: 8)
                    if let duration {
                        Text(duration).font(Yun.Text.numeric(11)).foregroundStyle(Yun.Palette.textTertiary)
                    }
                    HStack(spacing: 4) {
                        if status == .running { YunSpinner() } else {
                            Circle().fill(statusColor).frame(width: 6, height: 6)
                        }
                        Text(statusWord).font(Yun.Text.caption).foregroundStyle(statusColor)
                    }
                    if hasDetail {
                        Image(systemName: "chevron.right").font(.system(size: 8, weight: .semibold))
                            .foregroundStyle(Yun.Palette.textMuted)
                            .rotationEffect(.degrees(open ? 90 : 0))
                    }
                }
                .padding(.horizontal, 10).padding(.vertical, 7)
                .contentShape(.rect)
            }
            .buttonStyle(.plain).focusEffectDisabled()

            if let reason {
                Text(reason).font(Yun.Text.caption12).foregroundStyle(statusColor)
                    .padding(.horizontal, 34).padding(.bottom, 6)
            }
            if open {
                VStack(alignment: .leading, spacing: 8) {
                    if let input { block(strings.input, input) }
                    if let output { block(strings.result, output) }
                }
                .padding(.horizontal, 10).padding(.bottom, 10)
            }
        }
        .background(Yun.Palette.card, in: .rect(cornerRadius: Yun.Radius.card))
        .overlay {
            RoundedRectangle(cornerRadius: Yun.Radius.card)
                .strokeBorder(Yun.Palette.borderHairline, lineWidth: 1)
        }
        .yunAnimation(.base, value: open)
    }

    private func block(_ label: String, _ text: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(label).font(Yun.Text.label).foregroundStyle(Yun.Palette.textTertiary)
            Text(text).font(Yun.Text.code).foregroundStyle(Yun.Palette.textPrimary)
                .textSelection(.enabled)
                .padding(8).frame(maxWidth: .infinity, alignment: .leading)
                .background(Yun.Palette.elevated, in: .rect(cornerRadius: Yun.Radius.control))
        }
    }
}

/// `ToolCallGroup`: the calls of one assistant turn under a single header.
public struct YunToolCallGroup<Content: View>: View {
    private let summary: String
    private let duration: String?
    @Binding private var isExpanded: Bool
    private let content: Content

    public init(
        _ summary: String, duration: String? = nil, isExpanded: Binding<Bool>,
        @ViewBuilder content: () -> Content
    ) {
        self.summary = summary; self.duration = duration; _isExpanded = isExpanded
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Button { isExpanded.toggle() } label: {
                HStack(spacing: 6) {
                    Text(summary).font(Yun.Text.label).foregroundStyle(Yun.Palette.textTertiary)
                    if let duration {
                        Text(duration).font(Yun.Text.numeric(11)).foregroundStyle(Yun.Palette.textTertiary)
                    }
                    Image(systemName: "chevron.right").font(.system(size: 8, weight: .semibold))
                        .foregroundStyle(Yun.Palette.textMuted)
                        .rotationEffect(.degrees(isExpanded ? 90 : 0))
                    Spacer(minLength: 0)
                }
                .contentShape(.rect)
            }
            .buttonStyle(.plain).focusEffectDisabled()
            if isExpanded { VStack(spacing: 6) { content } }
        }
        .yunAnimation(.base, value: isExpanded)
    }
}

// MARK: - AgentRunStatus

public enum YunAgentRunState: Sendable { case thinking, working, waiting, done, failed }

/// `AgentRunStatus`: the one activity in progress, with host-reported elapsed
/// time in tabular digits. The view never runs its own clock.
public struct YunAgentRunStatus: View {
    private let label: String
    private let phase: YunAgentRunState
    private let elapsed: String?
    public init(_ label: String, phase: YunAgentRunState = .working, elapsed: String? = nil) {
        self.label = label; self.phase = phase; self.elapsed = elapsed
    }
    public var body: some View {
        HStack(spacing: 8) {
            switch phase {
            case .thinking, .working: YunSpinner()
            case .waiting: Image(systemName: "pause.circle").font(.system(size: 11)).foregroundStyle(Yun.Palette.warning)
            case .done: Image(systemName: "checkmark.circle").font(.system(size: 11)).foregroundStyle(Yun.Palette.success)
            case .failed: Image(systemName: "exclamationmark.circle").font(.system(size: 11)).foregroundStyle(Yun.Palette.danger)
            }
            Text(label).font(Yun.Text.body).foregroundStyle(Yun.Palette.textSecondary).lineLimit(1)
            if let elapsed {
                Text(elapsed).font(Yun.Text.numeric(11)).foregroundStyle(Yun.Palette.textTertiary)
            }
        }
        .accessibilityElement(children: .combine)
    }
}

// MARK: - ChatMessage

public enum YunChatRole: Sendable { case user, assistant, system }

/// `ChatMessage`: header (name, badges, timestamp), body and actions. User
/// messages sit in a right-aligned elevated bubble; assistant messages are
/// plain text on the page, as in YunUI.
public struct YunChatMessage<Content: View, Actions: View>: View {
    private let role: YunChatRole
    private let name: String?
    private let timestamp: String?
    private let badges: [String]
    private let content: Content
    private let actions: Actions
    private let strings: YunComponentStrings

    public init(
        role: YunChatRole, name: String? = nil, timestamp: String? = nil, badges: [String] = [],
        strings: YunComponentStrings = .init(),
        @ViewBuilder content: () -> Content, @ViewBuilder actions: () -> Actions
    ) {
        self.role = role; self.name = name; self.timestamp = timestamp; self.badges = badges
        self.strings = strings
        self.content = content(); self.actions = actions()
    }

    private var displayName: String {
        name ?? (role == .user ? strings.you : role == .assistant ? strings.assistant : strings.system)
    }

    public var body: some View {
        VStack(alignment: role == .user ? .trailing : .leading, spacing: 6) {
            HStack(spacing: 6) {
                Text(displayName).font(Yun.Text.label).foregroundStyle(Yun.Palette.textPrimary)
                ForEach(badges, id: \.self) { YunBadge($0) }
                if let timestamp {
                    Text(timestamp).font(Yun.Text.numeric(11)).foregroundStyle(Yun.Palette.textTertiary)
                }
            }
            content
                .font(Yun.Text.body)
                .foregroundStyle(Yun.Palette.textPrimary)
                .fixedSize(horizontal: false, vertical: true)
                .padding(role == .user ? 12 : 0)
                .background {
                    if role == .user {
                        RoundedRectangle(cornerRadius: Yun.Radius.card).fill(Yun.Palette.elevated)
                    }
                }
            actions
        }
        .frame(maxWidth: .infinity, alignment: role == .user ? .trailing : .leading)
        .accessibilityElement(children: .contain)
    }
}

extension YunChatMessage where Actions == EmptyView {
    public init(
        role: YunChatRole, name: String? = nil, timestamp: String? = nil, badges: [String] = [],
        strings: YunComponentStrings = .init(),
        @ViewBuilder content: () -> Content
    ) {
        self.init(
            role: role, name: name, timestamp: timestamp, badges: badges, strings: strings,
            content: content, actions: { EmptyView() })
    }
}

// MARK: - ChatComposer

/// `ChatComposer`: a multi-line field with a send button that turns into a stop
/// button (with an optional progress ring, host-owned 0…1) while loading.
public struct YunChatComposer: View {
    @Binding private var text: String
    private let placeholder: String
    private let isLoading: Bool
    private let progress: Double?
    private let onSend: () -> Void
    private let onStop: () -> Void
    private let strings: YunComponentStrings
    @FocusState private var focused: Bool
    @Environment(\.yunRendersFieldsStatically) private var isStatic

    public init(
        text: Binding<String>, placeholder: String = loc("Message"), isLoading: Bool = false,
        progress: Double? = nil, onSend: @escaping () -> Void, onStop: @escaping () -> Void = {},
        strings: YunComponentStrings = .init()
    ) {
        _text = text; self.placeholder = placeholder; self.isLoading = isLoading
        self.progress = progress; self.onSend = onSend; self.onStop = onStop
        self.strings = strings
    }

    private var canSend: Bool { !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    public var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            Group {
                if isStatic {
                    Text(text.isEmpty ? placeholder : text)
                        .foregroundStyle(text.isEmpty ? Yun.Palette.textMuted : Yun.Palette.textPrimary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    TextField(
                        "", text: $text,
                        prompt: Text(placeholder).foregroundStyle(Yun.Palette.textMuted),
                        axis: .vertical
                    )
                    .textFieldStyle(.plain)
                    .foregroundStyle(Yun.Palette.textPrimary)
                    .lineLimit(1...6)
                    .focused($focused).focusEffectDisabled()
                    .onSubmit { if canSend && !isLoading { onSend() } }
                }
            }
            .font(.system(size: 13))
            Button(action: isLoading ? onStop : onSend) {
                ZStack {
                    Circle().fill(
                        (isLoading || canSend) ? Yun.Palette.textPrimary : Yun.Palette.elevated)
                    if isLoading, let progress {
                        Circle().trim(from: 0, to: progress)
                            .stroke(Yun.Palette.accentForeground.opacity(0.7), lineWidth: 1.5)
                            .rotationEffect(.degrees(-90)).padding(3)
                    }
                    Image(systemName: isLoading ? "stop.fill" : "arrow.up")
                        .font(.system(size: isLoading ? 8 : 11, weight: .bold))
                        .foregroundStyle(
                            (isLoading || canSend) ? Yun.Palette.accentForeground : Yun.Palette.textMuted)
                }
                .frame(width: 26, height: 26)
                .contentShape(.circle)
            }
            .buttonStyle(.plain).disabled(!isLoading && !canSend)
            .accessibilityLabel(Text(isLoading ? strings.stop : strings.send))
        }
        .padding(.leading, 14).padding(.trailing, 8).padding(.vertical, 8)
        .background(Yun.Palette.card, in: .rect(cornerRadius: Yun.Radius.card))
        .overlay {
            RoundedRectangle(cornerRadius: Yun.Radius.card)
                .strokeBorder(focused ? Yun.Palette.borderStrong : Yun.Palette.border, lineWidth: 1)
        }
        .yunAnimation(.fast, value: focused)
    }
}

// MARK: - CodeBlock

/// `CodeBlock`: monospaced code with a filename/language header, optional line
/// numbers, copy, and YunUI's folding rule: over 16 lines it shows an 8-line
/// preview behind "Show all". Syntax highlighting is the host's job.
public struct YunCodeBlock: View {
    public static let foldThreshold = 16
    public static let previewLines = 8

    private let code: String
    private let language: String?
    private let filename: String?
    private let showsLineNumbers: Bool
    private let highlight: Set<Int>
    private let strings: YunComponentStrings
    @State private var showAll: Bool
    @State private var copied = false

    public init(
        _ code: String, language: String? = nil, filename: String? = nil,
        showsLineNumbers: Bool = false, highlightLines: Set<Int> = [], expanded: Bool = false,
        strings: YunComponentStrings = .init()
    ) {
        self.code = code; self.language = language; self.filename = filename
        self.showsLineNumbers = showsLineNumbers; highlight = highlightLines
        self.strings = strings
        _showAll = State(initialValue: expanded)
    }

    private var lines: [String] { code.split(separator: "\n", omittingEmptySubsequences: false).map(String.init) }
    private var isLong: Bool { lines.count > Self.foldThreshold }
    private var visible: ArraySlice<String> {
        isLong && !showAll ? lines.prefix(Self.previewLines) : lines[...]
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text(filename ?? language ?? "").font(Yun.Text.caption).foregroundStyle(Yun.Palette.textTertiary)
                Spacer()
                Button {
                    NSPasteboard.general.clearContents()
                    NSPasteboard.general.setString(code, forType: .string)
                    copied = true
                } label: {
                    Text(copied ? strings.copied : strings.copy).font(Yun.Text.caption)
                        .foregroundStyle(Yun.Palette.textTertiary)
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, 12).padding(.vertical, 6)
            YunDivider()
            VStack(alignment: .leading, spacing: 0) {
                ForEach(Array(visible.enumerated()), id: \.offset) { index, line in
                    HStack(alignment: .firstTextBaseline, spacing: 12) {
                        if showsLineNumbers {
                            Text("\(index + 1)").font(Yun.Text.code).foregroundStyle(Yun.Palette.textMuted)
                                .frame(minWidth: 18, alignment: .trailing)
                        }
                        Text(line.isEmpty ? " " : line).font(Yun.Text.code)
                            .foregroundStyle(Yun.Palette.textPrimary)
                        Spacer(minLength: 0)
                    }
                    .padding(.horizontal, 12)
                    .background(highlight.contains(index + 1) ? Yun.Palette.accentMuted.opacity(0.7) : .clear)
                }
            }
            .padding(.vertical, 8)
            .textSelection(.enabled)
            if isLong {
                YunDivider()
                Button(showAll ? strings.showLess : strings.showAll + " (\(lines.count))") { showAll.toggle() }
                    .buttonStyle(.plain).font(Yun.Text.caption).foregroundStyle(Yun.Palette.textSecondary)
                    .padding(.horizontal, 12).padding(.vertical, 6)
            }
        }
        .background(Yun.Palette.elevated.opacity(0.6), in: .rect(cornerRadius: Yun.Radius.card))
        .overlay {
            RoundedRectangle(cornerRadius: Yun.Radius.card).strokeBorder(Yun.Palette.borderHairline, lineWidth: 1)
        }
    }
}

// MARK: - ApprovalQuestion

public struct YunApprovalOption: Identifiable {
    public let id: String
    public let title: String
    public let detail: String?
    public init(id: String, title: String, detail: String? = nil) {
        self.id = id; self.title = title; self.detail = detail
    }
}

/// `ApprovalQuestion`: one question the agent needs answered, as a list of
/// choices with Skip / Submit. The host owns answers and navigation.
public struct YunApprovalQuestion: View {
    private let question: String
    private let options: [YunApprovalOption]
    @Binding private var answer: String?
    private let onSkip: () -> Void
    private let onSubmit: () -> Void
    private let strings: YunComponentStrings

    public init(
        _ question: String, options: [YunApprovalOption], answer: Binding<String?>,
        onSkip: @escaping () -> Void = {}, onSubmit: @escaping () -> Void,
        strings: YunComponentStrings = .init()
    ) {
        self.question = question; self.options = options; _answer = answer
        self.onSkip = onSkip; self.onSubmit = onSubmit; self.strings = strings
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: Yun.Space.md) {
            Text(question).font(Yun.Text.section).foregroundStyle(Yun.Palette.textPrimary)
            VStack(spacing: 6) {
                ForEach(options) { option in
                    let selected = answer == option.id
                    Button { answer = option.id } label: {
                        HStack(spacing: 10) {
                            Image(systemName: selected ? "largecircle.fill.circle" : "circle")
                                .font(.system(size: 12))
                                .foregroundStyle(selected ? Yun.Palette.textPrimary : Yun.Palette.textMuted)
                            VStack(alignment: .leading, spacing: 1) {
                                Text(option.title).font(Yun.Text.body).foregroundStyle(Yun.Palette.textPrimary)
                                if let detail = option.detail {
                                    Text(detail).font(Yun.Text.caption12).foregroundStyle(Yun.Palette.textTertiary)
                                }
                            }
                            Spacer(minLength: 0)
                        }
                        .padding(.horizontal, 10).padding(.vertical, 8)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(
                            selected ? Yun.Palette.textPrimary.opacity(YunSegmentedStyle.selectedFillOpacity) : Yun.Palette.elevated.opacity(0.5),
                            in: .rect(cornerRadius: Yun.Radius.box))
                        .overlay {
                            RoundedRectangle(cornerRadius: Yun.Radius.box)
                                .strokeBorder(selected ? Yun.Palette.textPrimary : Yun.Palette.border, lineWidth: 1)
                        }
                        .contentShape(.rect(cornerRadius: Yun.Radius.box))
                    }
                    .buttonStyle(.plain).focusEffectDisabled()
                    .accessibilityAddTraits(selected ? [.isSelected] : [])
                }
            }
            HStack {
                Spacer()
                Button(strings.skip, action: onSkip).buttonStyle(YunButtonStyle(.ghost, small: true))
                Button(strings.submit, action: onSubmit).buttonStyle(YunButtonStyle(.primary, small: true))
                    .disabled(answer == nil)
            }
        }
        .padding(Yun.Space.lg)
        .yunSurface(cornerRadius: Yun.Radius.card)
    }
}
