import SwiftUI

// Chart styling primitives. Not a chart engine: Station draws its own Canvas
// charts and styles them with `Yun.Chart` tokens plus these pieces.

/// Legend isolate interaction (`MetricChart`): clicking a series isolates it
/// (the others dim); clicking it again, or the isolated one, restores all.
public enum YunChartIsolation {
    public static func toggled(_ isolated: Int?, tapping index: Int) -> Int? {
        isolated == index ? nil : index
    }
    /// Opacity to draw series `index` with.
    public static func opacity(of index: Int, isolated: Int?) -> Double {
        guard let isolated else { return 1 }
        return isolated == index ? 1 : Yun.Chart.dimmedOpacity
    }
}

/// The legend mark for a series: a line (the default), a bar, or a dot. Use the
/// shape that matches how the series is drawn.
public enum YunChartSwatch: Sendable {
    case line, bar, dot
}

public struct YunChartSeries: Identifiable {
    public let id: Int
    public let name: String
    public let value: String?
    /// Swatch colour. nil uses the series' `--chart-N` colour at `id`.
    public let color: Color?
    public let swatch: YunChartSwatch
    public init(
        _ id: Int, name: String, value: String? = nil, color: Color? = nil,
        swatch: YunChartSwatch = .line
    ) {
        self.id = id; self.name = name; self.value = value; self.color = color; self.swatch = swatch
    }
}

/// `.yunui-metric-legend`: swatch, name and an optional readout per series.
/// Binds `isolated` for the isolate interaction.
public struct YunChartLegend: View {
    private let series: [YunChartSeries]
    @Binding private var isolated: Int?
    private let strings: YunComponentStrings

    public init(
        _ series: [YunChartSeries], isolated: Binding<Int?> = .constant(nil),
        strings: YunComponentStrings = .init()
    ) {
        self.series = series
        _isolated = isolated
        self.strings = strings
    }

    public var body: some View {
        YunWrap(spacing: 4, lineSpacing: 2) {
            ForEach(series) { item in
                Button {
                    isolated = YunChartIsolation.toggled(isolated, tapping: item.id)
                } label: {
                    HStack(spacing: 6) {
                        swatch(item)
                        Text(item.name).font(Yun.Text.caption12)
                            .foregroundStyle(Yun.Palette.textSecondary)
                        if let value = item.value {
                            Text(value).font(Yun.Text.numeric(12, weight: .medium))
                                .foregroundStyle(Yun.Palette.textPrimary)
                        }
                    }
                    .padding(.horizontal, 6).padding(.vertical, 3)
                    .background(
                        isolated == item.id ? Yun.Palette.accentSubtle : .clear,
                        in: .rect(cornerRadius: Yun.Radius.control))
                    .opacity(YunChartIsolation.opacity(of: item.id, isolated: isolated))
                    .contentShape(.rect)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(isolated == item.id ? [.isSelected] : [])
                .accessibilityHint(Text(strings.isolateSeries))
            }
        }
        .yunAnimation(.fast, value: isolated)
    }

    @ViewBuilder private func swatch(_ item: YunChartSeries) -> some View {
        let color = item.color ?? Yun.Chart.series(item.id)
        switch item.swatch {
        case .line:
            RoundedRectangle(cornerRadius: 2).fill(color).frame(width: 10, height: 3)
        case .bar:
            RoundedRectangle(cornerRadius: 1.5).fill(color).frame(width: 6, height: 10)
        case .dot:
            Circle().fill(color).frame(width: 6, height: 6)
        }
    }
}

/// Horizontal grid rules in `--chart-grid`, with an optional baseline in `--chart-axis`.
/// `verticalDivisions` adds that many vertical rules across the width (0 = none).
public struct YunChartGrid: View {
    private let rows: Int
    private let showsBaseline: Bool
    private let verticalDivisions: Int
    public init(rows: Int = 4, baseline: Bool = true, verticalDivisions: Int = 0) {
        self.rows = max(1, rows); showsBaseline = baseline
        self.verticalDivisions = max(0, verticalDivisions)
    }
    public var body: some View {
        let grid = Yun.Chart.grid, axis = Yun.Chart.axis
        let rows = rows, baseline = showsBaseline, columns = verticalDivisions
        return Canvas { ctx, size in
            for i in 0..<rows {
                let y = (size.height - 0.5) * Double(i) / Double(rows)
                var p = Path()
                p.move(to: CGPoint(x: 0, y: y)); p.addLine(to: CGPoint(x: size.width, y: y))
                ctx.stroke(p, with: .color(grid), lineWidth: 1)
            }
            for i in 0..<columns {
                let x = (size.width - 0.5) * Double(i) / Double(columns)
                var p = Path()
                p.move(to: CGPoint(x: x, y: 0)); p.addLine(to: CGPoint(x: x, y: size.height))
                ctx.stroke(p, with: .color(grid), lineWidth: 1)
            }
            if baseline {
                var p = Path()
                p.move(to: CGPoint(x: 0, y: size.height - 0.5))
                p.addLine(to: CGPoint(x: size.width, y: size.height - 0.5))
                ctx.stroke(p, with: .color(axis), lineWidth: 1)
            }
        }
        .accessibilityHidden(true)
    }
}

/// An axis tick label (`--chart-ink`, 10pt tabular). `color` tints it, e.g. to
/// match the series a multi-axis chart's axis belongs to.
public struct YunChartTick: View {
    private let text: String
    private let color: Color?
    public init(_ text: String, color: Color? = nil) { self.text = text; self.color = color }
    public var body: some View {
        Text(text).font(Yun.Text.tick).foregroundStyle(color ?? Yun.Chart.ink).lineLimit(1)
    }
}

/// A crosshair: a vertical `--chart-marker` rule at `x`, a dot per series, and
/// a readout card. Position and values come from the host's hit-testing.
public struct YunChartCrosshair: View {
    public struct Reading: Identifiable {
        public let id: Int
        public let name: String
        public let value: String
        /// Vertical position of the dot, in the chart's own coordinates.
        public let y: CGFloat
        /// Dot colour. nil uses the series' `--chart-N` colour at `id`.
        public let color: Color?
        public init(_ id: Int, name: String, value: String, y: CGFloat, color: Color? = nil) {
            self.id = id; self.name = name; self.value = value; self.y = y; self.color = color
        }
    }
    private let x: CGFloat
    private let title: String
    private let readings: [Reading]
    private let readoutWidth: CGFloat
    private let showsVerticalLine: Bool

    /// - Parameters:
    ///   - readoutWidth: the readout card's width (default 140). The card
    ///     flips to the left of the marker when it would overflow the right edge.
    ///   - showsVerticalLine: false hides the `--chart-marker` rule, leaving the
    ///     dots and the readout.
    public init(
        x: CGFloat, title: String, readings: [Reading],
        readoutWidth: CGFloat = 140, showsVerticalLine: Bool = true
    ) {
        self.x = x; self.title = title; self.readings = readings
        self.readoutWidth = readoutWidth; self.showsVerticalLine = showsVerticalLine
    }

    public var body: some View {
        GeometryReader { geo in
            let marker = Yun.Chart.marker
            ZStack(alignment: .topLeading) {
                if showsVerticalLine {
                    Rectangle().fill(marker).frame(width: 1).offset(x: x)
                }
                ForEach(readings) { r in
                    Circle().fill(r.color ?? Yun.Chart.series(r.id))
                        .overlay { Circle().strokeBorder(Yun.Chart.surface, lineWidth: 1.5) }
                        .frame(width: 8, height: 8)
                        .offset(x: x - 4, y: r.y - 4)
                }
                readout
                    .offset(
                        x: x + readoutWidth + 10 > geo.size.width ? x - readoutWidth - 10 : x + 10,
                        y: 4)
            }
        }
        .allowsHitTesting(false)
    }

    private var readout: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(title).font(Yun.Text.tick).foregroundStyle(Yun.Chart.ink)
            ForEach(readings) { r in
                HStack(spacing: 6) {
                    Circle().fill(r.color ?? Yun.Chart.series(r.id)).frame(width: 6, height: 6)
                    Text(r.name).font(Yun.Text.caption12).foregroundStyle(Yun.Palette.textSecondary)
                    Spacer(minLength: 8)
                    Text(r.value).font(Yun.Text.numeric(12, weight: .medium))
                        .foregroundStyle(Yun.Palette.textPrimary)
                }
            }
        }
        .padding(.horizontal, 8).padding(.vertical, 6)
        .frame(width: readoutWidth)
        .yunPanelSurface(cornerRadius: Yun.Radius.control)
    }
}
