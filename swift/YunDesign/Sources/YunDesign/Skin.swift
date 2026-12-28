import SwiftUI

// What the files in `Generated` are written with. They say how a component looks; this is the little they share.

/// What a control is going through. The first that is true, in this order: disabled, pressed, open, hover, focus.
enum YunControlState: Hashable, Sendable {
    case rest, hover, pressed, focus, disabled, open

    init(enabled: Bool = true, pressed: Bool = false, open: Bool = false, hovering: Bool = false, focused: Bool = false) {
        self = !enabled ? .disabled : pressed ? .pressed : open ? .open : hovering ? .hover : focused ? .focus : .rest
    }
}

extension Color {
    typealias Channels = (Double, Double, Double, Double)

    /// YunUI's value of a colour in light, dark and true black.
    static func adaptive(_ light: Channels, _ dark: Channels, _ black: Channels) -> Color {
        func color(_ c: Channels) -> Color { Color(.sRGB, red: c.0, green: c.1, blue: c.2, opacity: c.3) }
        return Yun.Palette.adaptive(light: color(light), dark: color(dark), midnight: color(black))
    }

    /// A colour that is YunUI's own until an accent is chosen, and then so much of the accent.
    @MainActor static func accented(_ own: Color, _ share: Double) -> Color {
        YunTheme.shared.accent == .monochrome ? own : Yun.Palette.accent.opacity(share)
    }

    /// What stands on such a colour.
    @MainActor static func onAccent(_ own: Color) -> Color {
        YunTheme.shared.accent == .monochrome ? own : Yun.Palette.accentForeground
    }
}

/// One of YunUI's line icons.
struct YunGlyph: View {
    struct Name: Sendable {
        let box: CGFloat
        let path: Path
    }

    let name: Name
    let size: CGFloat
    let stroke: CGFloat

    init(_ name: Name, size: CGFloat, stroke: CGFloat = 2) {
        self.name = name
        self.size = size
        self.stroke = stroke
    }

    var body: some View {
        let scale = size / name.box
        name.path
            .applying(.init(scaleX: scale, y: scale))
            .stroke(style: .init(lineWidth: stroke * scale, lineCap: .round, lineJoin: .round))
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}

/// CSS's line height, for text of several lines: the room is shared above and below each.
struct Leading: ViewModifier {
    private let between: CGFloat
    private let around: CGFloat

    init(_ size: CGFloat, line: CGFloat, mono: Bool = false) {
        let extra = line - Self.own(size)
        between = max(0, extra.rounded())  // SwiftUI rounds it up to a whole point
        around = extra / 2
    }

    /// How tall SwiftUI makes a line of the system font, which no metric of `NSFont` tells. `SkinTests` measures it.
    static func own(_ size: CGFloat) -> CGFloat {
        switch size {
        case ..<20: (size + 3).rounded()
        default: (size + 4).rounded()
        }
    }

    func body(content: Content) -> some View {
        content.lineSpacing(between).padding(.vertical, around)
    }
}

/// A caption and its value: on one line with the value at the end where both fit, else the value under the caption.
struct BesideOrBelow: Layout {
    var gap: CGFloat
    var below: CGFloat
    /// The most of the width that the caption may take.
    var first: CGFloat = 1

    static var layoutProperties: LayoutProperties {
        var p = LayoutProperties()
        p.stackOrientation = .horizontal
        return p
    }

    private struct Plan { var caption: CGSize, value: CGSize, stacked: Bool }

    private func plan(_ width: CGFloat?, _ views: Subviews) -> Plan {
        let caption = views[0].sizeThatFits(.unspecified), value = views[1].sizeThatFits(.unspecified)
        guard let width, width.isFinite else { return .init(caption: caption, value: value, stacked: false) }
        let head = caption.width > width * first ? views[0].sizeThatFits(.init(width: width * first, height: nil)) : caption
        if head.width + gap + value.width <= width + 0.5 { return .init(caption: head, value: value, stacked: false) }
        return .init(caption: head, value: views[1].sizeThatFits(.init(width: width, height: nil)), stacked: true)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let p = plan(proposal.width, subviews)
        if p.stacked { return .init(width: proposal.width ?? p.value.width, height: p.caption.height + below + p.value.height) }
        let base = baselines(p, subviews)
        return .init(
            width: proposal.width.flatMap { $0.isFinite ? $0 : nil } ?? p.caption.width + gap + p.value.width,
            height: base.top + max(p.caption.height - base.caption, p.value.height - base.value))
    }

    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let p = plan(b.width, subviews)
        if p.stacked {
            subviews[0].place(at: b.origin, proposal: .init(p.caption))
            subviews[1].place(at: .init(x: b.minX, y: b.minY + p.caption.height + below), proposal: .init(width: b.width, height: p.value.height))
        } else {
            let base = baselines(p, subviews)
            subviews[0].place(at: .init(x: b.minX, y: b.minY + base.top - base.caption), proposal: .init(p.caption))
            subviews[1].place(at: .init(x: b.maxX - p.value.width, y: b.minY + base.top - base.value), proposal: .init(p.value))
        }
    }

    private func baselines(_ p: Plan, _ views: Subviews) -> (caption: CGFloat, value: CGFloat, top: CGFloat) {
        let a = views[0].dimensions(in: .init(p.caption))[.firstTextBaseline], b = views[1].dimensions(in: .init(p.value))[.firstTextBaseline]
        return (a, b, max(a, b))
    }
}

/// No wider than this, and no wider than it needs to be.
struct AtMost: ViewModifier {
    var width: CGFloat

    func body(content: Content) -> some View { Hold(width: width) { content } }

    private struct Hold: Layout {
        var width: CGFloat
        private func asked(_ p: ProposedViewSize) -> ProposedViewSize { .init(width: min(p.width ?? .infinity, width), height: p.height) }
        func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
            let one = subviews[0].sizeThatFits(.unspecified)
            return one.width <= asked(proposal).width ?? width ? one : subviews[0].sizeThatFits(asked(proposal))
        }
        func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
            subviews[0].place(at: b.origin, proposal: .init(b.size))
        }
    }
}
