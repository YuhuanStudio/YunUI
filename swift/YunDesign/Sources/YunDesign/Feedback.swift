import Observation
import SwiftUI

// MARK: - Banner

/// `Banner` / `Alert`: a full-width inline notice. Tone is carried by the glyph
/// and a soft (10%) wash plus 30% border, as YunUI's `bg-*-soft` / `border-*-soft`.
public struct YunBanner: View {
    private let message: String
    private let title: String?
    private let tone: YunStatusTone
    private let onDismiss: (() -> Void)?
    private let strings: YunComponentStrings

    public init(
        _ message: String, title: String? = nil, tone: YunStatusTone = .neutral,
        onDismiss: (() -> Void)? = nil, strings: YunComponentStrings = .init()
    ) {
        self.message = message
        self.title = title
        self.tone = tone
        self.onDismiss = onDismiss
        self.strings = strings
    }

    private var symbol: String {
        switch tone {
        case .neutral: "info.circle"
        case .info: "info.circle.fill"
        case .success: "checkmark.circle.fill"
        case .warning: "exclamationmark.triangle.fill"
        case .danger: "xmark.octagon.fill"
        }
    }

    public var body: some View {
        let accent = tone == .neutral ? Yun.Palette.textTertiary : tone.color
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: symbol)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(accent)
                .padding(.top, 1)
            VStack(alignment: .leading, spacing: 2) {
                if let title {
                    Text(title).font(Yun.Text.label).foregroundStyle(Yun.Palette.textPrimary)
                }
                Text(message).font(Yun.Text.body)
                    .foregroundStyle(Yun.Palette.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 0)
            if let onDismiss {
                Button(action: onDismiss) {
                    Image(systemName: "xmark").font(.system(size: 9, weight: .semibold))
                        .foregroundStyle(Yun.Palette.textTertiary)
                        .frame(width: 20, height: 20).contentShape(.rect)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(Text(strings.dismiss))
            }
        }
        .padding(.horizontal, 12).padding(.vertical, 10)
        .background(
            tone == .neutral ? Yun.Palette.elevated : accent.opacity(0.10),
            in: .rect(cornerRadius: Yun.Radius.card)
        )
        .overlay {
            RoundedRectangle(cornerRadius: Yun.Radius.card)
                .strokeBorder(
                    tone == .neutral ? Yun.Palette.border : accent.opacity(0.30), lineWidth: 1)
        }
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Toast

/// One toast: an opaque card (YunUI arc: Toast uses design tokens, no white
/// card in dark), tone glyph, message and an optional action.
public struct YunToast: View {
    private let message: String
    private let tone: YunStatusTone
    private let actionTitle: String?
    private let action: (() -> Void)?

    public init(
        _ message: String, tone: YunStatusTone = .neutral, actionTitle: String? = nil,
        action: (() -> Void)? = nil
    ) {
        self.message = message
        self.tone = tone
        self.actionTitle = actionTitle
        self.action = action
    }

    public var body: some View {
        HStack(spacing: 10) {
            if tone != .neutral {
                Circle().fill(tone.color).frame(width: 7, height: 7)
            }
            Text(message).font(Yun.Text.body).foregroundStyle(Yun.Palette.textPrimary)
                .lineLimit(3).fixedSize(horizontal: false, vertical: true)
            if let actionTitle, let action {
                Button(actionTitle, action: action)
                    .buttonStyle(YunButtonStyle(.ghost, small: true))
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 10)
        .frame(minWidth: 220, maxWidth: 420, alignment: .leading)
        .background(Yun.Palette.card, in: .rect(cornerRadius: Yun.Radius.card))
        .overlay {
            RoundedRectangle(cornerRadius: Yun.Radius.card)
                .strokeBorder(Yun.Palette.border, lineWidth: 1)
        }
        .accessibilityElement(children: .combine)
    }
}

/// `toast()` / `Toaster`: queue state for toasts, with auto-dismiss.
@MainActor
@Observable
public final class YunToaster {
    public struct Item: Identifiable {
        public let id = UUID()
        public let message: String
        public let tone: YunStatusTone
        public let actionTitle: String?
        public let action: (() -> Void)?
    }

    public private(set) var items: [Item] = []

    public init() {}

    public func show(
        _ message: String, tone: YunStatusTone = .neutral, duration: Duration = .seconds(4),
        actionTitle: String? = nil, action: (() -> Void)? = nil
    ) {
        let item = Item(message: message, tone: tone, actionTitle: actionTitle, action: action)
        items.append(item)
        if items.count > 3 { items.removeFirst() }
        Task { [weak self] in
            try? await Task.sleep(for: duration)
            self?.dismiss(item.id)
        }
    }

    public func dismiss(_ id: Item.ID) { items.removeAll { $0.id == id } }
}

extension View {
    /// Hosts a toaster's toasts at the bottom of this view.
    public func yunToaster(_ toaster: YunToaster) -> some View {
        modifier(YunToasterModifier(toaster: toaster))
    }
}

private struct YunToasterModifier: ViewModifier {
    let toaster: YunToaster
    @Environment(\.accessibilityReduceMotion) private var reduced
    func body(content: Content) -> some View {
        content.overlay(alignment: .bottom) {
            VStack(spacing: 8) {
                ForEach(toaster.items) { item in
                    YunToast(
                        item.message, tone: item.tone, actionTitle: item.actionTitle,
                        action: item.action
                    )
                    .transition(
                        reduced
                            ? .opacity
                            : .opacity.combined(with: .offset(y: Yun.Motion.enterOffset)))
                }
            }
            .padding(16)
            .animation(Yun.Motion.animation(.base, reduced: reduced), value: toaster.items.count)
        }
    }
}

// MARK: - Progress

/// `Progress`: determinate (value 0…1) or indeterminate (nil). Thin 4pt track,
/// as in the global-ab default. Indeterminate slides a segment; Reduce Motion
/// holds it still at half width instead.
public struct YunProgress: View {
    private let value: Double?
    private let tone: YunMeterTone
    private let strings: YunComponentStrings
    private let height: CGFloat
    private let colour: Color?
    @Environment(\.accessibilityReduceMotion) private var reduced

    /// - Parameters:
    ///   - height: the track thickness; 4 by default, 6 for instrument bars.
    ///   - color: a fixed fill colour (e.g. a data colour) that replaces `tone`.
    public init(
        value: Double?, tone: YunMeterTone = .accent, strings: YunComponentStrings = .init(),
        height: CGFloat = 4, color: Color? = nil
    ) {
        self.value = value.map { min(1, max(0, $0)) }
        self.tone = tone
        self.strings = strings
        self.height = height
        self.colour = color
    }

    private var fill: Color { colour ?? tone.color }

    public var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(Yun.Palette.elevated)
                if let value {
                    Capsule().fill(fill)
                        .frame(width: geo.size.width * value)
                        .yunAnimation(.base, value: value)
                } else if reduced {
                    Capsule().fill(fill.opacity(0.5)).frame(width: geo.size.width * 0.4)
                } else {
                    TimelineView(.animation) { timeline in
                        let t = timeline.date.timeIntervalSinceReferenceDate
                        let phase = (t / 1.4).truncatingRemainder(dividingBy: 1)
                        let w = geo.size.width * 0.35
                        Capsule().fill(fill)
                            .frame(width: w)
                            .offset(x: (geo.size.width + w) * phase - w)
                    }
                }
            }
            .clipShape(.capsule)
        }
        .frame(height: height)
        .accessibilityElement()
        .accessibilityValue(Text(value.map { "\(Int($0 * 100))%" } ?? strings.loading))
    }
}

// MARK: - Tooltip

extension View {
    /// `Tooltip`: an opaque token-styled bubble after a short hover delay,
    /// instead of AppKit's yellow `.help` box. Also sets the accessibility hint.
    public func yunTooltip(_ text: String, edge: VerticalEdge = .top) -> some View {
        modifier(YunTooltipModifier(text: text, edge: edge))
    }
}

private struct YunTooltipModifier: ViewModifier {
    let text: String
    let edge: VerticalEdge
    @State private var visible = false
    @State private var pending: Task<Void, Never>?
    @Environment(\.accessibilityReduceMotion) private var reduced

    func body(content: Content) -> some View {
        content
            .onHover { hovering in
                pending?.cancel()
                if hovering {
                    pending = Task {
                        try? await Task.sleep(for: .milliseconds(400))
                        if !Task.isCancelled { visible = true }
                    }
                } else {
                    visible = false
                }
            }
            .overlay(alignment: edge == .top ? .top : .bottom) {
                if visible { YunTooltipBubble(text: text, edge: edge, reduced: reduced) }
            }
            .accessibilityHint(Text(text))
    }
}

/// The bubble itself, public so the gallery and hosts can place it directly.
public struct YunTooltipBubble: View {
    let text: String
    var edge: VerticalEdge = .top
    var reduced = false
    public init(text: String, edge: VerticalEdge = .top, reduced: Bool = false) {
        self.text = text; self.edge = edge; self.reduced = reduced
    }
    public var body: some View {
        Text(text)
            .font(Yun.Text.caption12)
            .foregroundStyle(Yun.Palette.textPrimary)
            .fixedSize()
            .padding(.horizontal, 8).padding(.vertical, 4)
            .background(Yun.Palette.card, in: .rect(cornerRadius: Yun.Radius.control))
            .overlay {
                RoundedRectangle(cornerRadius: Yun.Radius.control)
                    .strokeBorder(Yun.Palette.border, lineWidth: 1)
            }
            .offset(y: edge == .top ? -28 : 28)
            .allowsHitTesting(false)
            .transition(.opacity)
            .zIndex(10)
    }
}
