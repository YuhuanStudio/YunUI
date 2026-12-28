import SwiftUI

// Instrument-pane primitives: flush data panels that tile a window with 1pt
// hairlines, instead of floating cards. Counterparts of YunUI's
// Pane / PaneSplit / PaneHeader / StatCell / StatStrip / InlineSelect /
// IconToggle / TintBadge / LegendToggle (layout-fidelity spec §1.6, §1.8).
//
// Typography: instrument panes use the monospaced face (`Yun.Text.pane*`,
// `.design: .monospaced`), per the spec's D1 decision. Values use tabular digits.

// MARK: - Tokens

extension Yun.Palette {
    /// The one panel colour. Instrument panes sit on it and never layer on top
    /// of each other, so it is the card fill under a flush name.
    public static let panel = card
}

extension Yun.Text {
    /// Pane title and table header: 10, monospaced, set in upper case by the caller's view.
    public static let paneTitle = Font.system(size: 10, weight: .regular, design: .monospaced)
    /// Stat label and table header in the compact pane scale: 9.
    public static let paneLabel = Font.system(size: 9, weight: .regular, design: .monospaced)
    /// Pane note (right side of a header strip): 12.
    public static let paneNote = Font.system(size: 12, weight: .regular, design: .monospaced)
}

// MARK: - Pane

/// A flush instrument pane: one panel colour, no radius, border, shadow or
/// outer margin. Adjacent panes are separated by a `YunPaneSplit`, not by gaps.
public struct YunPane<Content: View>: View {
    private let scrolls: Bool
    private let content: Content

    /// - Parameter scroll: true wraps the content in a vertical scroll view, for
    ///   lists that scroll inside a pane (the page itself never scrolls).
    public init(scroll: Bool = false, @ViewBuilder content: () -> Content) {
        scrolls = scroll
        self.content = content()
    }

    public var body: some View {
        Group {
            if scrolls {
                ScrollView { content.frame(maxWidth: .infinity, alignment: .topLeading) }
            } else {
                content
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(Yun.Palette.panel)
    }
}

// MARK: - PaneSplit

/// The direction a `YunPaneSplit` lays its panes out in.
public enum YunPaneAxis: Sendable {
    /// Panes side by side, left to right.
    case row
    /// Panes stacked, top to bottom.
    case column
}

/// How much of the split a pane takes.
public enum YunPaneSize: Sendable, Equatable {
    /// A share of the length left after fixed and fractional panes.
    case weight(CGFloat)
    /// An exact length in points.
    case fixed(CGFloat)
    /// A share of the split's length after hairlines, e.g. `.fraction(0.28)`.
    case fraction(CGFloat)
}

/// Splits a length among panes, with a hairline gap between each pair.
///
/// Pure, so the layout rules can be tested without a view. Fixed and fraction
/// panes take their size first; if they overflow the length they are scaled
/// down together and weighted panes get nothing. The result sums to
/// `total - gap * (count - 1)` whenever at least one pane exists.
public func yunPaneLengths(total: CGFloat, gap: CGFloat = 1, sizes: [YunPaneSize]) -> [CGFloat] {
    guard !sizes.isEmpty else { return [] }
    let available = max(0, total - gap * CGFloat(sizes.count - 1))
    var fixedTotal: CGFloat = 0
    var weightTotal: CGFloat = 0
    for size in sizes {
        switch size {
        case .weight(let w): weightTotal += max(0, w)
        case .fixed(let f): fixedTotal += max(0, f)
        case .fraction(let p): fixedTotal += max(0, p) * available
        }
    }
    // Fixed and fraction panes never exceed what is there.
    let scale: CGFloat = fixedTotal > available && fixedTotal > 0 ? available / fixedTotal : 1
    let remaining = max(0, available - fixedTotal * scale)
    return sizes.map { size in
        switch size {
        case .weight(let w):
            return weightTotal > 0 ? remaining * max(0, w) / weightTotal : 0
        case .fixed(let f):
            return max(0, f) * scale
        case .fraction(let p):
            return max(0, p) * available * scale
        }
    }
}

private struct YunPaneSizeKey: LayoutValueKey {
    static let defaultValue: YunPaneSize = .weight(1)
}

extension View {
    /// Sizes this view as a pane inside a `YunPaneSplit`. Default `.weight(1)`.
    public func yunPaneSize(_ size: YunPaneSize) -> some View {
        layoutValue(key: YunPaneSizeKey.self, value: size)
    }
}

private struct YunPaneSplitLayout: Layout {
    let axis: YunPaneAxis
    let gap: CGFloat = 1

    private func main(_ size: CGSize) -> CGFloat { axis == .row ? size.width : size.height }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let cross = axis == .row ? proposal.height : proposal.width
        let along = axis == .row ? proposal.width : proposal.height
        let ideal = subviews.map { $0.sizeThatFits(.unspecified) }
        if let along, along.isFinite {
            // The split takes the length it is offered; the panes divide it in placeSubviews.
            return axis == .row
                ? CGSize(width: along, height: cross ?? ideal.map(\.height).max() ?? 0)
                : CGSize(width: cross ?? ideal.map(\.width).max() ?? 0, height: along)
        }
        // Unbounded along the axis: take what the panes ask for.
        let gaps = gap * CGFloat(max(0, subviews.count - 1))
        if axis == .row {
            return CGSize(width: ideal.map(\.width).reduce(0, +) + gaps, height: ideal.map(\.height).max() ?? 0)
        }
        return CGSize(width: ideal.map(\.width).max() ?? 0, height: ideal.map(\.height).reduce(0, +) + gaps)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let sizes = subviews.map { $0[YunPaneSizeKey.self] }
        let lengths = yunPaneLengths(total: main(bounds.size), gap: gap, sizes: sizes)
        var offset: CGFloat = 0
        for (index, subview) in subviews.enumerated() {
            let length = lengths[index]
            let rect: CGSize
            let origin: CGPoint
            if axis == .row {
                rect = CGSize(width: length, height: bounds.height)
                origin = CGPoint(x: bounds.minX + offset, y: bounds.minY)
            } else {
                rect = CGSize(width: bounds.width, height: length)
                origin = CGPoint(x: bounds.minX, y: bounds.minY + offset)
            }
            subview.place(at: origin, anchor: .topLeading, proposal: ProposedViewSize(rect))
            offset += length + gap
        }
    }
}

/// Panes tiled with 1pt hairlines. The hairline is the container's background
/// showing through the gap, so there are no divider views to position.
public struct YunPaneSplit<Content: View>: View {
    private let axis: YunPaneAxis
    private let content: Content

    /// Give each child a size with `.yunPaneSize(_:)`; unsized children weigh 1.
    public init(_ axis: YunPaneAxis = .row, @ViewBuilder content: () -> Content) {
        self.axis = axis
        self.content = content()
    }

    public var body: some View {
        YunPaneSplitLayout(axis: axis) { content }
            .background(Yun.Palette.border)
    }
}

// MARK: - PaneHeader

/// The 22pt title strip of a pane: an upper-case monospaced title with an
/// optional inline control beside it (`leading`), and a note or legend on the
/// right (`trailing`). It has no fill and no rule of its own.
public struct YunPaneHeader<Leading: View, Trailing: View>: View {
    public static var height: CGFloat { 22 }
    private let title: String
    private let inset: CGFloat
    private let leading: Leading
    private let trailing: Trailing

    public init(
        _ title: String, inset: CGFloat = Yun.Space.lg,
        @ViewBuilder leading: () -> Leading, @ViewBuilder trailing: () -> Trailing
    ) {
        self.title = title
        self.inset = inset
        self.leading = leading()
        self.trailing = trailing()
    }

    public var body: some View {
        HStack(spacing: Yun.Space.sm) {
            Text(title)
                .font(Yun.Text.paneTitle)
                .textCase(.uppercase)
                .tracking(1)
                .foregroundStyle(Yun.Palette.textSecondary)
                .lineLimit(1)
                .accessibilityAddTraits(.isHeader)
            leading
            Spacer(minLength: Yun.Space.sm)
            trailing
        }
        .padding(.horizontal, inset)
        .frame(height: Self.height)
        .frame(maxWidth: .infinity)
    }
}

extension YunPaneHeader where Leading == EmptyView, Trailing == EmptyView {
    public init(_ title: String, inset: CGFloat = Yun.Space.lg) {
        self.init(title, inset: inset, leading: { EmptyView() }, trailing: { EmptyView() })
    }
}

// MARK: - StatCell / StatStrip

/// The size of a stat cell and its strip. Compact is one line; normal stacks
/// the label over the value; spacious is the large readout.
public enum YunStatDensity: Sendable, CaseIterable {
    case compact, normal, spacious
}

private struct YunStatDensityKey: EnvironmentKey {
    static let defaultValue: YunStatDensity = .normal
}

extension EnvironmentValues {
    /// Set by `YunStatStrip`; a `YunStatCell` with no density of its own follows it.
    public var yunStatDensity: YunStatDensity {
        get { self[YunStatDensityKey.self] }
        set { self[YunStatDensityKey.self] = newValue }
    }
}

/// One label/value readout: upper-case label, a value in `tone` (any colour,
/// usually a data colour), an optional unit and a sub line.
public struct YunStatCell: View {
    private let label: String
    private let value: String
    private let unit: String?
    private let sub: String?
    private let tone: Color?
    private let density: YunStatDensity?
    @Environment(\.yunStatDensity) private var inherited

    /// - Parameters:
    ///   - tone: the value's colour; nil uses the primary text colour.
    ///   - density: nil follows the enclosing `YunStatStrip`.
    public init(
        _ label: String, value: String, unit: String? = nil, sub: String? = nil,
        tone: Color? = nil, density: YunStatDensity? = nil
    ) {
        self.label = label
        self.value = value
        self.unit = unit
        self.sub = sub
        self.tone = tone
        self.density = density
    }

    private var resolved: YunStatDensity { density ?? inherited }

    public var body: some View {
        let valueColour = tone ?? Yun.Palette.textPrimary
        switch resolved {
        case .compact:
            HStack(alignment: .firstTextBaseline, spacing: 4) {
                labelText
                    .layoutPriority(-1)
                Spacer(minLength: 2)
                valueRow(valueColour, size: 14, weight: .bold, unitSize: 9, subSize: 9)
            }
            .padding(.horizontal, 8)
            .padding(.vertical, 6)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Yun.Palette.panel)
        case .normal:
            VStack(alignment: .leading, spacing: 2) {
                labelText
                valueRow(valueColour, size: 20, weight: .bold, unitSize: 10, subSize: 9)
                if let sub {
                    subText(sub, size: 9)
                }
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .frame(minHeight: 75, alignment: .topLeading)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Yun.Palette.panel)
        case .spacious:
            VStack(alignment: .leading, spacing: 4) {
                labelText
                valueRow(valueColour, size: 30, weight: .black, unitSize: 12, subSize: 12)
                if let sub {
                    subText(sub, size: 12)
                }
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 10)
            .frame(minHeight: 96, alignment: .topLeading)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Yun.Palette.panel)
        }
    }

    private var labelText: some View {
        Text(label)
            .font(Yun.Text.paneLabel)
            .textCase(.uppercase)
            .tracking(0.9)
            .foregroundStyle(Yun.Palette.textSecondary)
            .lineLimit(1)
            .truncationMode(.tail)
    }

    private func valueRow(
        _ colour: Color, size: CGFloat, weight: Font.Weight, unitSize: CGFloat, subSize: CGFloat
    ) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 3) {
            Text(value)
                .font(.system(size: size, weight: weight, design: .monospaced))
                .monospacedDigit()
                .foregroundStyle(colour)
                .lineLimit(1)
                .minimumScaleFactor(0.6)
            if let unit {
                Text(unit)
                    .font(.system(size: unitSize, weight: resolved == .spacious ? .semibold : .regular, design: .monospaced))
                    .foregroundStyle(Yun.Palette.textSecondary)
                    .lineLimit(1)
                    .fixedSize()
            }
            if resolved == .compact, let sub {
                subText(sub, size: subSize)
            }
        }
    }

    private func subText(_ text: String, size: CGFloat) -> some View {
        Text(text)
            .font(.system(size: size, weight: .semibold, design: .monospaced))
            .foregroundStyle(tone ?? Yun.Palette.textSecondary)
            .lineLimit(1)
    }
}

/// How a `YunStatStrip` divides its width among the cells of a row.
public enum YunStatSizing: Sendable, Equatable {
    /// Every cell gets the same width. The default. In a narrow cell a long label truncates.
    case equal
    /// Each cell gets the width its content asks for, and the space left over is shared equally.
    /// Still one row, no scrolling. If the content is wider than the strip, the cells shrink in
    /// proportion. Use it for one row; `columns` pads short rows only in `.equal`.
    case content
}

/// The pure width rule behind `YunStatSizing.content`. `ideal` is each cell's content width.
/// The lengths sum to `total - gap * (count - 1)`. When the content fits, the spare width is
/// split equally; when it does not, every cell shrinks by the same factor.
public func yunStatContentLengths(total: CGFloat, gap: CGFloat = 1, ideal: [CGFloat]) -> [CGFloat] {
    guard !ideal.isEmpty else { return [] }
    let want = ideal.map { max(0, $0) }
    let available = max(0, total - gap * CGFloat(want.count - 1))
    let sum = want.reduce(0, +)
    if sum <= available {
        let extra = (available - sum) / CGFloat(want.count)
        return want.map { $0 + extra }
    }
    let scale: CGFloat = sum > 0 ? available / sum : 0
    return want.map { $0 * scale }
}

/// Cells in one row, each as wide as its content (see `yunStatContentLengths`).
private struct YunStatContentLayout: Layout {
    let gap: CGFloat = 1

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let sizes = subviews.map { $0.sizeThatFits(.unspecified) }
        let ideal = sizes.map(\.width).reduce(0, +) + gap * CGFloat(max(0, subviews.count - 1))
        let width = proposal.width.flatMap { $0.isFinite ? $0 : nil } ?? ideal
        return CGSize(width: width, height: sizes.map(\.height).max() ?? 0)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let ideal = subviews.map { $0.sizeThatFits(.unspecified).width }
        let lengths = yunStatContentLengths(total: bounds.width, gap: gap, ideal: ideal)
        var x = bounds.minX
        for (index, subview) in subviews.enumerated() {
            subview.place(at: CGPoint(x: x, y: bounds.minY), anchor: .topLeading,
                          proposal: ProposedViewSize(width: lengths[index], height: bounds.height))
            x += lengths[index] + gap
        }
    }
}

/// A row (or grid) of `YunStatCell`s separated by hairlines.
///
/// `columns` wraps the cells into rows of that many; with `.equal` sizing a short last row is
/// padded with empty panes so its cells keep the same width. `sizing` picks equal or content widths.
public struct YunStatStrip: View {
    private let cells: [YunStatCell]
    private let density: YunStatDensity
    private let columns: Int?
    private let sizing: YunStatSizing

    public init(_ cells: [YunStatCell], density: YunStatDensity = .normal, columns: Int? = nil, sizing: YunStatSizing = .equal) {
        self.cells = cells
        self.density = density
        self.columns = columns
        self.sizing = sizing
    }

    public var body: some View {
        let perRow = max(1, columns ?? max(1, cells.count))
        let rows = stride(from: 0, to: cells.count, by: perRow).map {
            Array(cells[$0..<min($0 + perRow, cells.count)])
        }
        VStack(spacing: 1) {
            ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
                switch sizing {
                case .equal:
                    YunPaneSplit(.row) {
                        ForEach(Array(row.enumerated()), id: \.offset) { _, cell in
                            cell.yunPaneSize(.weight(1))
                        }
                        if row.count < perRow {
                            ForEach(row.count..<perRow, id: \.self) { _ in
                                Rectangle().fill(Yun.Palette.panel).yunPaneSize(.weight(1))
                            }
                        }
                    }
                case .content:
                    YunStatContentLayout {
                        ForEach(Array(row.enumerated()), id: \.offset) { _, cell in cell }
                    }
                    .background(Yun.Palette.border)
                }
            }
        }
        .background(Yun.Palette.border)
        // A strip is as tall as its cells, never a share of spare height.
        .fixedSize(horizontal: false, vertical: true)
        .environment(\.yunStatDensity, density)
    }
}

// MARK: - InlineSelect

/// The height of a `YunInlineSelect` trigger: 22 in a pane header, 28 in a toolbar.
public enum YunInlineSelectSize: Sendable {
    case small, regular

    var height: CGFloat { self == .small ? 22 : 28 }
    var fontSize: CGFloat { self == .small ? 11 : 12 }
}

/// A borderless, transparent dropdown for pane headers and toolbars. Hover
/// shows a fill; there is no outline. The menu is the same list as `YunSelect`.
public struct YunInlineSelect<Value: Hashable>: View {
    private let options: [YunSelect<Value>.Option]
    @Binding private var selection: Value
    private let placeholder: String
    private let symbol: String?
    private let size: YunInlineSelectSize
    private let menuWidth: CGFloat?
    @State private var isOpen = false
    @State private var isHovered = false
    @Environment(\.isEnabled) private var isEnabled

    /// - Parameters:
    ///   - symbol: an optional SF Symbol shown before the title.
    ///   - menuWidth: the dropdown's width; nil sizes it to its content.
    public init(
        selection: Binding<Value>, options: [YunSelect<Value>.Option],
        placeholder: String = "None", symbol: String? = nil,
        size: YunInlineSelectSize = .small, menuWidth: CGFloat? = nil
    ) {
        _selection = selection
        self.options = options
        self.placeholder = placeholder
        self.symbol = symbol
        self.size = size
        self.menuWidth = menuWidth
    }

    private var selected: YunSelect<Value>.Option? { options.first { $0.value == selection } }

    public var body: some View {
        Button {
            isOpen.toggle()
        } label: {
            HStack(spacing: 4) {
                if let symbol {
                    Image(systemName: symbol)
                        .font(.system(size: size.fontSize, weight: .regular))
                        .foregroundStyle(Yun.Palette.textSecondary)
                }
                Text(selected?.title ?? placeholder)
                    .font(.system(size: size.fontSize, weight: .medium, design: .monospaced))
                    .foregroundStyle(selected == nil ? Yun.Palette.textMuted : Yun.Palette.textPrimary)
                    .lineLimit(1)
                Image(systemName: "chevron.down")
                    .font(.system(size: 8, weight: .semibold))
                    .foregroundStyle(Yun.Palette.textMuted)
                    .rotationEffect(.degrees(isOpen ? 180 : 0))
            }
            .padding(.horizontal, 6)
            .frame(height: size.height)
            .fixedSize()
            .background(
                isHovered || isOpen ? Yun.Palette.elevated : .clear,
                in: .rect(cornerRadius: Yun.Radius.control))
            .contentShape(.rect(cornerRadius: Yun.Radius.control))
        }
        .buttonStyle(.plain)
        .focusEffectDisabled()
        .onHover { isHovered = $0 }
        .opacity(isEnabled ? 1 : 0.5)
        .popover(isPresented: $isOpen, arrowEdge: .bottom) {
            YunSelectMenu(options: options, selection: $selection) { isOpen = false }
                .frame(width: menuWidth)
        }
    }
}

// MARK: - IconToggle

/// A 13pt icon button with a pressed state: filled with the accent and an
/// inverted glyph when pressed, secondary ink otherwise, muted when disabled.
public struct YunIconToggle: View {
    private let symbol: String
    private let label: String
    @Binding private var isOn: Bool
    @Environment(\.isEnabled) private var isEnabled
    @State private var isHovered = false

    /// - Parameter label: the accessibility name and tooltip; the symbol is not one.
    public init(_ symbol: String, label: String, isOn: Binding<Bool>) {
        self.symbol = symbol
        self.label = label
        _isOn = isOn
    }

    public var body: some View {
        Button {
            isOn.toggle()
        } label: {
            Image(systemName: symbol)
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(glyphColour)
                .padding(6)
                .background(fill, in: .rect(cornerRadius: Yun.Radius.control))
                .contentShape(.rect(cornerRadius: Yun.Radius.control))
        }
        .buttonStyle(.plain)
        .focusEffectDisabled()
        .onHover { isHovered = $0 }
        .disabled(!isEnabled)
        .accessibilityLabel(label)
        .accessibilityAddTraits(isOn ? [.isSelected] : [])
        .yunTooltip(label)
    }

    private var glyphColour: Color {
        guard isEnabled else { return Yun.Palette.textMuted }
        return isOn ? Yun.Palette.accentForeground : Yun.Palette.textSecondary
    }

    private var fill: Color {
        guard isEnabled else { return .clear }
        if isOn { return Yun.Palette.accent }
        return isHovered ? Yun.Palette.elevated : .clear
    }
}

// MARK: - TintBadge

/// A small upper-case badge in any colour: the colour as text on a 13% fill.
public struct YunTintBadge: View {
    /// The fill opacity under the tint (layout-fidelity §1.8: 13%).
    public static let fillOpacity: Double = 0.13
    private let text: String
    private let tint: Color

    public init(_ text: String, tint: Color) {
        self.text = text
        self.tint = tint
    }

    public var body: some View {
        Text(text)
            .font(.system(size: 10, weight: .medium, design: .monospaced))
            .textCase(.uppercase)
            .tracking(0.5)
            .foregroundStyle(tint)
            .lineLimit(1)
            .padding(.horizontal, 8)
            .padding(.vertical, 2)
            .background(tint.opacity(Self.fillOpacity), in: .rect(cornerRadius: Yun.Radius.control))
    }
}

// MARK: - LegendToggle

/// A legend entry you can click to show or hide its series. Shown in colour
/// when on, in grey when off. The caller owns isolation (see `YunChartIsolation`).
public struct YunLegendToggle: View {
    /// `.regular`: a leading em dash and text at 12pt. `.small`: a 16×4 line
    /// segment and text at 9pt, as the tyre and trend legends draw them.
    public enum Style: Sendable { case regular, small }

    private let label: String
    private let colour: Color
    @Binding private var isOn: Bool
    private let style: Style
    @Environment(\.isEnabled) private var isEnabled

    public init(_ label: String, colour: Color, isOn: Binding<Bool>, style: Style = .regular) {
        self.label = label
        self.colour = colour
        _isOn = isOn
        self.style = style
    }

    private var ink: Color { isOn ? colour : Yun.Palette.textMuted }

    public var body: some View {
        Button {
            isOn.toggle()
        } label: {
            HStack(spacing: 4) {
                switch style {
                case .regular:
                    Text("—")
                        .font(.system(size: 12, weight: .regular, design: .monospaced))
                        .foregroundStyle(ink)
                case .small:
                    RoundedRectangle(cornerRadius: 1)
                        .fill(ink)
                        .frame(width: 16, height: 4)
                }
                Text(label)
                    .font(.system(size: style == .regular ? 12 : 9, weight: .regular, design: .monospaced))
                    .foregroundStyle(ink)
                    .lineLimit(1)
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .focusEffectDisabled()
        .disabled(!isEnabled)
        .accessibilityValue(isOn ? "shown" : "hidden")
        .accessibilityAddTraits(isOn ? [.isSelected] : [])
    }
}
