import SwiftUI

// Counterparts of YunUI arc's data-display patterns.

// MARK: - StatusPillBar

/// `StatusPillBar`: a wrapping row of `YunStatusPill`s, not a second panel.
public struct YunStatusPillBar<Content: View>: View {
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        YunWrap(spacing: 6, lineSpacing: 6) { content }
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// MARK: - SegmentMeter

/// How a 0…1 value maps to a position on the bar (`SegmentMeterCurve`).
public enum YunMeterCurve: Sendable {
    case linear, log, broadcast
}

public enum YunMeterTone: Sendable {
    case accent, info, success, warning, danger, neutral
    /// The fill for this tone on a meter segment.
    @MainActor public var color: Color {
        switch self {
        case .accent: Yun.Palette.accent
        case .info: Yun.Palette.info
        case .success: Yun.Palette.success
        case .warning: Yun.Palette.warning
        case .danger: Yun.Palette.danger
        case .neutral: Yun.Palette.textTertiary
        }
    }
}

/// `meterPosition` of YunUI.
public func yunMeterPosition(_ value: Double, curve: YunMeterCurve = .linear) -> Double {
    let v = value.isFinite ? min(1, max(0, value)) : 0
    guard curve != .linear, v > 0 else { return v }
    let db = max(-60, min(0, 20 * log10(v)))
    if curve == .log { return (db + 60) / 60 }
    return db >= -20 ? 0.5 + 0.5 * ((db + 20) / 20) : 0.5 * ((db + 60) / 40)
}

/// The step of a multi-step colour scale that segment `index` falls in. The
/// segments are split into `steps` runs of (nearly) equal length, lowest first.
public func yunSegmentStep(index: Int, segments: Int, steps: Int) -> Int {
    guard steps > 1, segments > 0 else { return 0 }
    let centre = (Double(index) + 0.5) / Double(segments)
    return min(steps - 1, max(0, Int(centre * Double(steps))))
}

/// `segmentBand` of YunUI: 0 tone, 1 warning, 2 danger. A segment is in a
/// headroom band when its upper edge is past the threshold.
public func yunSegmentBand(index: Int, segments: Int, warnAt: Double?, dangerAt: Double?) -> Int {
    let upper = Double(index + 1) / Double(segments)
    if let dangerAt, upper > dangerAt { return 2 }
    if let warnAt, upper > warnAt { return 1 }
    return 0
}

/// `SegmentMeter`: equal segments, headroom bands, optional peak hold; one Canvas.
public struct YunSegmentMeter: View {
    private let value: Double
    private let peakHold: Double
    private let segments: Int
    private let curve: YunMeterCurve
    private let tone: YunMeterTone
    private let warnAt: Double?
    private let dangerAt: Double?
    private let label: String
    private let valueText: String?
    private let height: CGFloat
    private let colorScale: [Color]

    /// - Parameters:
    ///   - height: the bar's height (default 6).
    ///   - colorScale: a multi-step colour scale, lowest step first (e.g. a 5-step
    ///     wear scale green→red). Segments are split into equal runs of steps, and
    ///     the scale replaces the tone and the warn/danger bands. Empty (default)
    ///     keeps the tone with headroom bands.
    public init(
        value: Double, peakHold: Double = 0, segments: Int = 24,
        curve: YunMeterCurve = .linear, tone: YunMeterTone = .accent,
        warnAt: Double? = nil, dangerAt: Double? = nil,
        label: String = "Level", valueText: String? = nil,
        height: CGFloat = 6, colorScale: [Color] = []
    ) {
        self.value = value
        self.peakHold = peakHold
        self.segments = max(1, segments)
        self.curve = curve
        self.tone = tone
        self.warnAt = warnAt
        self.dangerAt = dangerAt
        self.label = label
        self.valueText = valueText
        self.height = height
        self.colorScale = colorScale
    }

    public var body: some View {
        // Palette reads are @MainActor; resolve before the Canvas closure.
        let colors = [tone.color, Yun.Palette.warning, Yun.Palette.danger]
        let unlit = Yun.Palette.elevated
        let n = segments
        let filled = yunMeterPosition(value, curve: curve) * Double(n)
        let holdIndex = Int(yunMeterPosition(peakHold, curve: curve) * Double(n))
        let warn = warnAt, danger = dangerAt
        let scale = colorScale
        return Canvas { context, size in
            let gap: CGFloat = 2
            let width = (size.width - gap * CGFloat(n - 1)) / CGFloat(n)
            for index in 0..<n {
                let rect = CGRect(
                    x: CGFloat(index) * (width + gap), y: 0, width: width, height: size.height)
                let shape = Path(roundedRect: rect, cornerRadius: 1.5)
                let isLit = Double(index) < filled
                let isHold = index == holdIndex && holdIndex > 0
                let color = scale.isEmpty
                    ? colors[yunSegmentBand(index: index, segments: n, warnAt: warn, dangerAt: danger)]
                    : scale[yunSegmentStep(index: index, segments: n, steps: scale.count)]
                if isLit || isHold {
                    context.fill(shape, with: .color(color.opacity(isLit ? 1 : 0.45)))
                } else {
                    context.fill(shape, with: .color(unlit))
                }
            }
        }
        .frame(height: height)
        .accessibilityElement()
        .accessibilityLabel(Text(label))
        .accessibilityValue(Text(valueText ?? "\(Int(min(1, max(0, value)) * 100))%"))
    }
}

// MARK: - DetailList

/// `DetailList`: `YunDetailRow`s separated by hairlines.
public struct YunDetailList<Content: View>: View {
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        if #available(macOS 15.0, *) {
            VStack(spacing: 0) {
                Group(subviews: content) { subviews in
                    ForEach(subviews.indices, id: \.self) { i in
                        if i > 0 { YunDivider() }
                        subviews[i].padding(.vertical, 7)
                    }
                }
            }
        } else {
            // Below macOS 15 there is no way to enumerate children; the rows
            // are spaced but not ruled.
            VStack(spacing: 14) { content }
        }
    }
}

/// `DisclosureCard` is `YunDisclosure` (summary shown only while collapsed).
public typealias YunDisclosureCard<Content: View> = YunDisclosure<Content>

// MARK: - MotionNumber

/// `MotionNumber`: a value whose digits roll to the new reading
/// (`--dur-roll` 180ms). Reduce Motion swaps without rolling.
public struct YunMotionNumber: View {
    private let value: Double
    private let decimals: Int
    private let font: Font
    private let color: Color?
    @Environment(\.accessibilityReduceMotion) private var reduced

    public init(
        _ value: Double, decimals: Int = 0, font: Font = Yun.Text.stat, color: Color? = nil
    ) {
        self.value = value
        self.decimals = decimals
        self.font = font
        self.color = color
    }

    public var body: some View {
        Text(value, format: .number.precision(.fractionLength(decimals)))
            .font(font)
            .monospacedDigit()
            .foregroundStyle(color ?? Yun.Palette.textPrimary)
            .contentTransition(reduced ? .identity : .numericText(value: value))
            .animation(
                reduced ? nil : .easeOut(duration: Yun.Motion.roll), value: value)
    }
}

// MARK: - StatCard

public struct YunTrend: Sendable {
    public let percent: Double
    public let positive: Bool
    /// Calm tone: muted ink so the arrow alone carries direction.
    public let neutral: Bool
    public init(percent: Double, positive: Bool, neutral: Bool = false) {
        self.percent = percent
        self.positive = positive
        self.neutral = neutral
    }
}

/// `StatCard`: icon + label, a big tabular value, a supporting line, a trend.
///
/// `dense` is YunUI's compact stat tile: 12pt padding, a 20pt tabular value and
/// a smaller icon tile, so eleven of them fit in roughly 1100pt. It is also
/// implied by `.yunDensity(.compact)` for spacing, as before.
public struct YunStatCard: View {
    private let label: String
    private let value: Double?
    private let valueText: String?
    private let decimals: Int
    private let unit: String?
    private let subtext: String?
    private let symbol: String?
    private let trend: YunTrend?
    private let tone: YunStatusTone
    private let dense: Bool
    private let chrome: Bool
    private let valueColor: Color?
    @Environment(\.yunDensity) private var density

    /// - Parameters:
    ///   - valueColor: an ink for the value that overrides `tone`, for domain
    ///     colours that are not a status (e.g. a fastest-lap purple). nil keeps `tone`.
    ///   - chrome: true（預設）為獨立卡片（底、邊、圓角、內距）。false 只留內容，
    ///   用於一張 YunCard 內以 Divider 分隔的多格（如 web 版 stat row）。
    public init(
        _ label: String, value: Double, decimals: Int = 0, unit: String? = nil,
        subtext: String? = nil, symbol: String? = nil, trend: YunTrend? = nil,
        tone: YunStatusTone = .neutral, dense: Bool = false, chrome: Bool = true,
        valueColor: Color? = nil
    ) {
        self.label = label; self.value = value; valueText = nil; self.decimals = decimals
        self.unit = unit; self.subtext = subtext; self.symbol = symbol; self.trend = trend
        self.tone = tone; self.dense = dense; self.chrome = chrome; self.valueColor = valueColor
    }

    public init(
        _ label: String, text: String, unit: String? = nil, subtext: String? = nil,
        symbol: String? = nil, trend: YunTrend? = nil, tone: YunStatusTone = .neutral,
        dense: Bool = false, chrome: Bool = true, valueColor: Color? = nil
    ) {
        self.label = label; value = nil; valueText = text; decimals = 0
        self.unit = unit; self.subtext = subtext; self.symbol = symbol; self.trend = trend
        self.tone = tone; self.dense = dense; self.chrome = chrome; self.valueColor = valueColor
    }

    private var tight: Bool { dense || density == .compact }

    public var body: some View {
        // chrome 關掉時只留內容（無底、無邊、無外距），給 YunCard 內的分隔格用；由呼叫端決定格間距與分隔線。
        Group {
            if chrome { content.yunSurface(cornerRadius: Yun.Radius.card) } else { content }
        }
        .accessibilityElement(children: .combine)
    }

    private var content: some View {
        VStack(alignment: .leading, spacing: tight ? 8 : 12) {
            HStack(spacing: 8) {
                if let symbol {
                    Image(systemName: symbol)
                        .font(.system(size: dense ? 10 : 12, weight: .medium))
                        .foregroundStyle(Yun.Palette.textSecondary)
                        .frame(width: dense ? 22 : 28, height: dense ? 22 : 28)
                        .background(Yun.Palette.elevated, in: .rect(cornerRadius: Yun.Radius.control))
                }
                Text(label)
                    .font(dense ? Yun.Text.labelDense : Yun.Text.label)
                    .foregroundStyle(Yun.Palette.textTertiary)
                    .lineLimit(1)
                Spacer(minLength: 0)
                if let trend { trendView(trend) }
            }
            HStack(alignment: .firstTextBaseline, spacing: 4) {
                let color = valueColor ?? (tone == .neutral ? Yun.Palette.textPrimary : tone.color)
                let valueFont = dense ? Yun.Text.statDense : Yun.Text.stat
                if let value {
                    YunMotionNumber(value, decimals: decimals, font: valueFont, color: color)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                } else if let valueText {
                    Text(valueText).font(valueFont).foregroundStyle(color)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                }
                if let unit {
                    Text(unit).font(Yun.Text.caption12).foregroundStyle(Yun.Palette.textTertiary)
                }
            }
            if let subtext {
                Text(subtext).font(Yun.Text.caption12).foregroundStyle(Yun.Palette.textTertiary)
                    .lineLimit(2)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(chrome ? (dense ? Yun.Space.md : Yun.Space.lg) : 0)
    }

    private func trendView(_ t: YunTrend) -> some View {
        let color: Color =
            t.neutral ? Yun.Palette.textTertiary : (t.positive ? Yun.Palette.success : Yun.Palette.danger)
        return HStack(spacing: 2) {
            Image(systemName: t.percent >= 0 ? "arrow.up.right" : "arrow.down.right")
                .font(.system(size: 9, weight: .bold))
            Text("\(abs(t.percent), format: .number.precision(.fractionLength(1)))%")
                .font(Yun.Text.numeric(11, weight: .medium))
        }
        .foregroundStyle(color)
    }
}

// MARK: - Sparkline / MetricHero

/// `Sparkline`: a bare monotone-ish line over a rolling window.
public struct YunSparkline: View {
    private let values: [Double]
    private let color: Color?
    private let range: ClosedRange<Double>?
    public init(_ values: [Double], color: Color? = nil, range: ClosedRange<Double>? = nil) {
        self.values = values; self.color = color; self.range = range
    }
    public var body: some View {
        let stroke = color ?? Yun.Palette.accent
        let fill = stroke.opacity(0.10)
        let vals = values
        let bounds = range ?? ((vals.min() ?? 0)...(vals.max() ?? 1))
        return Canvas { ctx, size in
            guard vals.count > 1 else { return }
            let span = max(bounds.upperBound - bounds.lowerBound, 1e-9)
            let pts = vals.enumerated().map { i, v in
                CGPoint(
                    x: size.width * Double(i) / Double(vals.count - 1),
                    y: size.height - 2 - (size.height - 4) * (v - bounds.lowerBound) / span)
            }
            var line = Path()
            line.move(to: pts[0])
            for p in pts.dropFirst() { line.addLine(to: p) }
            var area = line
            area.addLine(to: CGPoint(x: size.width, y: size.height))
            area.addLine(to: CGPoint(x: 0, y: size.height))
            area.closeSubpath()
            ctx.fill(area, with: .color(fill))
            ctx.stroke(line, with: .color(stroke), style: StrokeStyle(lineWidth: 1.5, lineJoin: .round))
        }
        .accessibilityHidden(true)
    }
}

public enum YunMetricState: Sendable { case live, held, idle }

/// `MetricHero`: one big headline number with unit, live/held state and an
/// optional trailing sparkline.
public struct YunMetricHero: View {
    private let label: String
    private let value: Double?
    private let unit: String?
    private let state: YunMetricState
    private let decimals: Int
    private let history: [Double]
    private let stateLabels: (live: String, held: String)

    public init(
        _ label: String, value: Double?, unit: String? = nil, state: YunMetricState = .idle,
        decimals: Int = 0, history: [Double] = [],
        stateLabels: (live: String, held: String) = ("Live", "Held")
    ) {
        self.label = label; self.value = value; self.unit = unit; self.state = state
        self.decimals = decimals; self.history = history; self.stateLabels = stateLabels
    }

    public var body: some View {
        HStack(alignment: .bottom, spacing: Yun.Space.lg) {
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 6) {
                    Text(label).font(Yun.Text.label).foregroundStyle(Yun.Palette.textTertiary)
                    switch state {
                    case .live: chip(stateLabels.live, Yun.Palette.success)
                    case .held: chip(stateLabels.held, Yun.Palette.textTertiary)
                    case .idle: EmptyView()
                    }
                }
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    if let value {
                        YunMotionNumber(value, decimals: decimals, font: Yun.Text.hero)
                    } else {
                        Text("—").font(Yun.Text.hero).foregroundStyle(Yun.Palette.textMuted)
                    }
                    if let unit {
                        Text(unit).font(Yun.Text.label).foregroundStyle(Yun.Palette.textTertiary)
                    }
                }
            }
            if history.count > 1 {
                YunSparkline(history).frame(width: 120, height: 36)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(label))
        .accessibilityValue(
            Text(
                value.map { $0.formatted(.number.precision(.fractionLength(decimals))) + (unit.map { " " + $0 } ?? "") }
                    ?? "—"))
    }

    private func chip(_ text: String, _ color: Color) -> some View {
        HStack(spacing: 4) {
            Circle().fill(color).frame(width: 5, height: 5)
            Text(text).font(Yun.Text.caption).foregroundStyle(color)
        }
        .padding(.horizontal, 6).padding(.vertical, 2)
        .background(Yun.Palette.elevated, in: .capsule)
    }
}

// MARK: - Table

public enum YunSortDirection: Sendable { case ascending, descending }

public struct YunTableSort<ID: Hashable>: Equatable {
    public var column: ID
    public var direction: YunSortDirection
    public init(column: ID, direction: YunSortDirection = .ascending) {
        self.column = column; self.direction = direction
    }
}

extension YunSortDirection: Equatable {}

/// One column of `YunTable`. Numeric columns right-align and use tabular digits.
///
/// Two kinds: a text column (`init(_:_:text:)`), styled by the table, and a view
/// column (`view(_:_:cell:)`), where the closure builds each cell. A view
/// column's `text` is empty, so it contributes nothing to the row's text.
@MainActor public struct YunTableColumn<Row, ID: Hashable> {
    public let id: ID
    public let title: String
    public let isNumeric: Bool
    public let width: CGFloat?
    public let text: (Row) -> String
    public let tone: ((Row) -> YunStatusTone)?
    let renderCell: (Row) -> AnyView

    public init(
        _ id: ID, _ title: String, numeric: Bool = false, width: CGFloat? = nil,
        tone: ((Row) -> YunStatusTone)? = nil, text: @escaping (Row) -> String
    ) {
        self.init(
            id: id, title: title, numeric: numeric, width: width, text: text, tone: tone,
            renderCell: { row in
                AnyView(YunTableTextCell(
                    text: text(row), numeric: numeric, tone: tone?(row)))
            })
    }

    private init(
        id: ID, title: String, numeric: Bool, width: CGFloat?, text: @escaping (Row) -> String,
        tone: ((Row) -> YunStatusTone)?, renderCell: @escaping (Row) -> AnyView
    ) {
        self.id = id; self.title = title; isNumeric = numeric; self.width = width
        self.text = text; self.tone = tone; self.renderCell = renderCell
    }

    /// A column whose cells are arbitrary views (a pill, a meter, a button).
    public static func view<Cell: View>(
        _ id: ID, _ title: String, numeric: Bool = false, width: CGFloat? = nil,
        @ViewBuilder cell: @escaping (Row) -> Cell
    ) -> YunTableColumn<Row, ID> {
        YunTableColumn(
            id: id, title: title, numeric: numeric, width: width, text: { _ in "" }, tone: nil,
            renderCell: { row in AnyView(cell(row)) })
    }
}

/// The default cell: body face, or tabular digits for numeric columns.
@MainActor private struct YunTableTextCell: View {
    let text: String
    let numeric: Bool
    let tone: YunStatusTone?
    @Environment(\.yunPaneTable) private var pane

    var body: some View {
        Text(text)
            .font(pane ? .system(size: 12, weight: .regular, design: .monospaced).monospacedDigit()
                : numeric ? Yun.Text.table : Yun.Text.body)
            .foregroundStyle(
                tone.map { $0 == .neutral ? Yun.Palette.textPrimary : $0.color }
                    ?? Yun.Palette.textPrimary
            )
            .lineLimit(1)
            .truncationMode(.tail)
    }
}

/// `Table`: a dense data table. The header sits outside the scrolling body, so
/// it is always visible (sticky) and cannot be scrolled away.
///
/// - Rows are lazy (`LazyVStack`) inside the scroll view, so long tables cost
///   only the rows on screen. Give `maxBodyHeight` to make the body scroll.
/// - `selection` is a single-selection binding; a tap selects, a double tap
///   calls `onDoubleTap`. `onTap` runs on every tap.
/// - `rowHeight` fixes each row's height instead of deriving it from density.
/// - `cellPadding` sets each cell's horizontal padding (default: the density's).
///   When it is set, a column's fixed `width` includes the padding, so the widths
///   sum predictably; in a narrow card, set it and size the columns to fit.
/// - `scrollToBottom` keeps the newest row in view as rows are appended (logs,
///   transcripts); `scrollPosition` reads and writes the visible row.
/// `YunTable`'s look. `.standard` is a bordered, rounded card with a filled
/// header. `.pane` is flush inside an instrument pane: no fill, border or radius,
/// a 22pt header in the monospaced pane label face, and monospaced cells.
public enum YunTableStyle: Sendable { case standard, pane }

/// Set by `YunTable(style: .pane)` so its cells draw in the pane face.
private struct YunPaneTableKey: EnvironmentKey { static let defaultValue = false }
extension EnvironmentValues {
    fileprivate var yunPaneTable: Bool {
        get { self[YunPaneTableKey.self] }
        set { self[YunPaneTableKey.self] = newValue }
    }
}

public struct YunTable<Row: Identifiable, ColumnID: Hashable>: View {
    private let rows: [Row]
    private let columns: [YunTableColumn<Row, ColumnID>]
    @Binding private var sort: YunTableSort<ColumnID>?
    private let maxBodyHeight: CGFloat?
    @Binding private var selection: Row.ID?
    private let rowHeight: CGFloat?
    private let onTap: ((Row) -> Void)?
    private let onDoubleTap: ((Row) -> Void)?
    private let scrollToBottom: Bool
    @Binding private var scrollPosition: Row.ID?
    private let cellPadding: CGFloat?
    private let style: YunTableStyle
    @Environment(\.yunDensity) private var density
    /// Set by the offscreen gallery. `ImageRenderer` draws nothing inside a
    /// `ScrollView`, so the body is then drawn unscrolled and clipped to its height.
    @Environment(\.yunRendersFieldsStatically) private var offscreen
    @State private var hovered: Row.ID?

    public init(
        rows: [Row], columns: [YunTableColumn<Row, ColumnID>],
        sort: Binding<YunTableSort<ColumnID>?> = .constant(nil), maxBodyHeight: CGFloat? = nil,
        selection: Binding<Row.ID?> = .constant(nil), rowHeight: CGFloat? = nil,
        onTap: ((Row) -> Void)? = nil, onDoubleTap: ((Row) -> Void)? = nil,
        scrollToBottom: Bool = false, scrollPosition: Binding<Row.ID?> = .constant(nil),
        cellPadding: CGFloat? = nil, style: YunTableStyle = .standard
    ) {
        self.rows = rows; self.columns = columns; _sort = sort; self.maxBodyHeight = maxBodyHeight
        self.style = style
        _selection = selection; self.rowHeight = rowHeight
        self.onTap = onTap; self.onDoubleTap = onDoubleTap
        self.scrollToBottom = scrollToBottom; _scrollPosition = scrollPosition
        self.cellPadding = cellPadding
    }

    public var body: some View {
        VStack(spacing: 0) {
            header
            Rectangle().fill(Yun.Palette.border).frame(height: 1)
            if let maxBodyHeight {
                if offscreen {
                    bodyRows.frame(maxHeight: maxBodyHeight, alignment: .top).clipped()
                } else {
                    scrollingBody.frame(maxHeight: maxBodyHeight)
                }
            } else {
                // No ScrollView when the table is not height-bound: it has no
                // intrinsic height, and offscreen it renders empty.
                bodyRows
            }
        }
        .environment(\.yunPaneTable, style == .pane)
        .modifier(YunTableFrame(style: style))
    }

    private var scrollingBody: some View {
        ScrollViewReader { proxy in
            ScrollView {
                bodyRows.scrollTargetLayout()
            }
            .scrollPosition(id: $scrollPosition)
            .defaultScrollAnchor(scrollToBottom ? .bottom : .top)
            .onChange(of: rows.count) { _, _ in
                if scrollToBottom, let last = rows.last?.id {
                    proxy.scrollTo(last, anchor: .bottom)
                }
            }
        }
    }

    private var bodyRows: some View {
        LazyVStack(spacing: 0) {
            ForEach(rows) { row in
                rowView(row)
                if row.id != rows.last?.id { YunDivider() }
            }
        }
    }

    /// A cell in its column. Without `cellPadding` a fixed width excludes the
    /// horizontal padding (the original behaviour). With it, the padding sits
    /// inside the fixed width, so the widths add up to the table's width.
    @ViewBuilder private func cell<C: View>(
        _ col: YunTableColumn<Row, ColumnID>, @ViewBuilder _ content: () -> C
    ) -> some View {
        let alignment: Alignment = col.isNumeric ? .trailing : .leading
        let padding = cellPadding ?? density.rowPaddingX
        if cellPadding == nil {
            content()
                .frame(width: col.width, alignment: alignment)
                .frame(maxWidth: col.width == nil ? .infinity : nil, alignment: alignment)
                .padding(.horizontal, padding)
        } else {
            content()
                .padding(.horizontal, padding)
                .frame(width: col.width, alignment: alignment)
                .frame(maxWidth: col.width == nil ? .infinity : nil, alignment: alignment)
        }
    }

    private var header: some View {
        let pane = style == .pane
        return HStack(spacing: 0) {
            ForEach(columns.indices, id: \.self) { i in
                let col = columns[i]
                let active = sort?.column == col.id
                cell(col) {
                    Button {
                        if sort?.column == col.id {
                            sort?.direction = sort?.direction == .ascending ? .descending : .ascending
                        } else {
                            sort = YunTableSort(column: col.id)
                        }
                    } label: {
                        HStack(spacing: 3) {
                            if col.isNumeric { sortGlyph(active) }
                            if pane {
                                Text(col.title).font(Yun.Text.paneLabel).textCase(.uppercase).tracking(0.9)
                            } else {
                                Text(col.title).font(Yun.Text.tableHeader)
                            }
                            if !col.isNumeric { sortGlyph(active) }
                        }
                        .foregroundStyle(active ? Yun.Palette.textPrimary : Yun.Palette.textTertiary)
                        .contentShape(.rect)
                    }
                    .buttonStyle(.plain)
                    .accessibilityAddTraits(active ? [.isSelected] : [])
                }
            }
        }
        .frame(height: pane ? YunPaneHeader<EmptyView, EmptyView>.height : density.headerHeight)
        .background(pane ? Color.clear : Yun.Palette.elevated)
    }

    @ViewBuilder private func sortGlyph(_ active: Bool) -> some View {
        Image(systemName: sort?.direction == .descending ? "chevron.down" : "chevron.up")
            .font(.system(size: 8, weight: .bold))
            .opacity(active ? 1 : 0)
    }

    private func rowView(_ row: Row) -> some View {
        let selected = selection == row.id
        let content = HStack(spacing: 0) {
            ForEach(columns.indices, id: \.self) { i in
                let col = columns[i]
                cell(col) { col.renderCell(row) }
            }
        }
        .padding(.vertical, rowHeight == nil ? density.rowPaddingY : 0)
        .frame(height: rowHeight)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            selected ? Yun.Palette.elevated : (hovered == row.id ? Yun.Palette.accentSubtle : .clear)
        )
        .contentShape(.rect)
        .onHover { hovered = $0 ? row.id : (hovered == row.id ? nil : hovered) }
        .accessibilityAddTraits(selected ? [.isSelected] : [])

        return tappable(row, content).id(row.id)
    }

    /// Tap selects and reports `onTap`. The double-tap gesture is attached only
    /// when a handler exists, because SwiftUI delays single taps while it waits
    /// to rule out a second one.
    @ViewBuilder private func tappable<Content: View>(_ row: Row, _ content: Content) -> some View {
        if let onDoubleTap {
            content
                .onTapGesture(count: 2) { onDoubleTap(row) }
                .onTapGesture { activate(row) }
        } else {
            content.onTapGesture { activate(row) }
        }
    }

    private func activate(_ row: Row) {
        selection = row.id
        onTap?(row)
    }
}

/// The container of a `YunTable`: a card for `.standard`, nothing for `.pane`.
private struct YunTableFrame: ViewModifier {
    let style: YunTableStyle
    func body(content: Content) -> some View {
        switch style {
        case .standard:
            content
                .background(Yun.Palette.card, in: .rect(cornerRadius: Yun.Radius.control + 4))
                .clipShape(.rect(cornerRadius: Yun.Radius.control + 4))
                .overlay {
                    RoundedRectangle(cornerRadius: Yun.Radius.control + 4)
                        .strokeBorder(Yun.Palette.borderHairline, lineWidth: 1)
                }
        case .pane:
            content.background(Yun.Palette.panel)
        }
    }
}
