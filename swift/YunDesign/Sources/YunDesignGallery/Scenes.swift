import SwiftUI
import YunDesign

struct Scene: Identifiable {
    let id: String
    let size: CGSize
    let view: AnyView
    init(_ id: String, _ width: CGFloat, _ height: CGFloat, _ view: some View) {
        self.id = id
        size = CGSize(width: width, height: height)
        self.view = AnyView(view)
    }
}

struct Row: Identifiable {
    let id: Int
    let model: String
    let reqs: Int
    let p50: Double
    let err: Double
}

private struct Section<Content: View>: View {
    let title: String
    @ViewBuilder let content: Content
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(title).font(Yun.Text.label).foregroundStyle(Yun.Palette.textTertiary)
            content
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

private struct Page<Content: View>: View {
    @ViewBuilder let content: Content
    var body: some View {
        VStack(alignment: .leading, spacing: 22) { content }
            .padding(24)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

private struct ChartDemo: View {
    var showsLine = true
    var readoutWidth: CGFloat = 140
    @State var isolated: Int? = nil
    let series: [[Double]] = [
        [3, 4, 4.5, 6, 5.5, 7, 8, 7.5, 9, 10],
        [2, 2.5, 3, 3, 4.5, 4, 5, 6.5, 6, 6.5],
        [1, 1.2, 1, 2, 1.5, 2.5, 2, 3, 2.8, 3.5],
    ]
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            YunChartLegend(
                [
                    YunChartSeries(0, name: "Prefill", value: "10.0"),
                    YunChartSeries(1, name: "Decode", value: "6.5"),
                    YunChartSeries(2, name: "Queue", value: "3.5", color: Yun.Palette.warning),
                ], isolated: .constant(isolated))
            HStack(alignment: .top, spacing: 6) {
                VStack {
                    YunChartTick("10"); Spacer(); YunChartTick("5"); Spacer(); YunChartTick("0")
                }.frame(width: 18, height: 130)
                ZStack {
                    YunChartGrid(rows: 4)
                    Canvas { ctx, size in
                        for (i, s) in series.enumerated() {
                            var p = Path()
                            for (j, v) in s.enumerated() {
                                let pt = CGPoint(
                                    x: size.width * Double(j) / Double(s.count - 1),
                                    y: size.height - size.height * v / 10)
                                j == 0 ? p.move(to: pt) : p.addLine(to: pt)
                            }
                            ctx.stroke(
                                p,
                                with: .color(
                                    (i == 2 ? Yun.Palette.warning : Yun.Chart.series(i)).opacity(
                                        YunChartIsolation.opacity(of: i, isolated: isolated))),
                                style: StrokeStyle(lineWidth: 1.75, lineJoin: .round))
                        }
                    }
                    YunChartCrosshair(
                        x: 190, title: "12:04:10",
                        readings: [
                            .init(0, name: "Prefill", value: "6.0", y: 52),
                            .init(1, name: "Decode", value: "3.0", y: 91),
                            .init(2, name: "Queue", value: "2.0", y: 104, color: Yun.Palette.warning),
                        ],
                        readoutWidth: readoutWidth, showsVerticalLine: showsLine)
                }
                .frame(height: 130)
            }
        }
        .padding(14)
        .yunSurface()
    }
}

@MainActor
enum Scenes {
    static func all() -> [Scene] {
        [
            palette, typography, buttons, segmented, select, status, meters, stats, statsDense, statsGrouped,
            table, tableCells, tableScroll, inputs, feedback, dialog, inlineModal, tabs, charts,
            sidebar, ai, tableNarrow, statsColour, chartsSwatch, inlineModalScroll, metersScale,
        ] + instrumentScenes
    }

    static var palette: Scene {
        let roles: [(String, Color)] = [
            ("windowBackground", Yun.Palette.windowBackground), ("background", Yun.Palette.background),
            ("card", Yun.Palette.card), ("elevated", Yun.Palette.elevated),
            ("borderHairline", Yun.Palette.borderHairline), ("border", Yun.Palette.border),
            ("borderStrong", Yun.Palette.borderStrong), ("accentSubtle", Yun.Palette.neutralSubtleForGallery),
            ("accentMuted", Yun.Palette.accentMuted), ("accent", Yun.Palette.monochromeAccent),
            ("success", Yun.Palette.success), ("warning", Yun.Palette.warning),
            ("danger", Yun.Palette.danger), ("info", Yun.Palette.info),
        ]
        return Scene(
            "tokens-palette", 760, 520,
            Page {
                Section(title: "COLOUR ROLES") {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 5), spacing: 10) {
                        ForEach(roles, id: \.0) { r in
                            VStack(alignment: .leading, spacing: 4) {
                                RoundedRectangle(cornerRadius: 8).fill(r.1).frame(height: 40)
                                    .overlay { RoundedRectangle(cornerRadius: 8).strokeBorder(Yun.Palette.border) }
                                Text(r.0).font(Yun.Text.caption).foregroundStyle(Yun.Palette.textSecondary)
                            }
                        }
                    }
                }
                Section(title: "TEXT TIERS") {
                    HStack(spacing: 18) {
                        Text("textPrimary").foregroundStyle(Yun.Palette.textPrimary)
                        Text("textSecondary").foregroundStyle(Yun.Palette.textSecondary)
                        Text("textTertiary").foregroundStyle(Yun.Palette.textTertiary)
                        Text("textMuted").foregroundStyle(Yun.Palette.textMuted)
                    }.font(Yun.Text.body)
                }
                Section(title: "CHART 1-8") {
                    HStack(spacing: 8) {
                        ForEach(0..<8, id: \.self) { i in
                            VStack(spacing: 4) {
                                RoundedRectangle(cornerRadius: 6).fill(Yun.Chart.series(i)).frame(width: 52, height: 28)
                                Text("\(i + 1)").font(Yun.Text.tick).foregroundStyle(Yun.Chart.ink)
                            }
                        }
                    }
                }
            })
    }

    static var typography: Scene {
        Scene(
            "tokens-type", 760, 380,
            Page {
                Section(title: "TYPE SCALE (SF, system)") {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Page title 20 / 600").font(Yun.Text.pageTitle)
                        Text("Section title 14 / 600").font(Yun.Text.section)
                        Text("Body 13 / 400").font(Yun.Text.body)
                        Text("Label 12 / 500").font(Yun.Text.label)
                        Text("Caption 11 and 12 / 400").font(Yun.Text.caption)
                        Text("Mono 11 / 500  1,234.56 ms").font(Yun.Text.mono)
                        Text("Stat 22 tabular 1,234.5").font(Yun.Text.stat)
                        Text("Hero 28 tabular 98,765.4").font(Yun.Text.hero)
                    }.foregroundStyle(Yun.Palette.textPrimary)
                }
                Section(title: "TABULAR DIGITS: columns align") {
                    VStack(alignment: .trailing, spacing: 2) {
                        ForEach(["1111.11", "8888.88", "0123.45"], id: \.self) {
                            Text($0).font(Yun.Text.table)
                        }
                    }.foregroundStyle(Yun.Palette.textPrimary)
                }
            })
    }

    static var buttons: Scene {
        Scene(
            "controls-buttons", 760, 300,
            Page {
                Section(title: "BUTTONS") {
                    HStack(spacing: 10) {
                        Button("Primary") {}.buttonStyle(YunButtonStyle(.primary))
                        Button("Secondary") {}.buttonStyle(YunButtonStyle(.secondary))
                        Button("Ghost") {}.buttonStyle(YunButtonStyle(.ghost))
                        Button("Danger") {}.buttonStyle(YunButtonStyle(.danger))
                        Button("Small") {}.buttonStyle(YunButtonStyle(.secondary, small: true))
                    }
                }
                Section(title: "DISABLED (50%, no pointer events)") {
                    HStack(spacing: 10) {
                        Button("Primary") {}.buttonStyle(YunButtonStyle(.primary)).disabled(true)
                        Button("Secondary") {}.buttonStyle(YunButtonStyle(.secondary)).disabled(true)
                        Button("Ghost") {}.buttonStyle(YunButtonStyle(.ghost)).disabled(true)
                        Button("Danger") {}.buttonStyle(YunButtonStyle(.danger)).disabled(true)
                    }
                }
                Section(title: "SWITCH / PROGRESS / SLIDER") {
                    HStack(spacing: 24) {
                        YunSwitch(isOn: .constant(true))
                        YunSwitch(isOn: .constant(false))
                        YunProgressBar(fraction: 0.6).frame(width: 160)
                        YunSlider(fraction: .constant(0.4), onEditingChanged: { _ in }).frame(width: 160)
                    }
                }
            })
    }

    static var segmented: Scene {
        Scene(
            "controls-segmented", 560, 220,
            Page {
                Section(title: "SEGMENTED, second option selected (e8dcb15 selected state)") {
                    YunSegmented(
                        selection: .constant("b"),
                        options: [("a", "Overview"), ("b", "Latency"), ("c", "Errors")])
                }
                Section(title: "SEGMENTED, first selected") {
                    YunSegmented(
                        selection: .constant("a"),
                        options: [("a", "On"), ("b", "Off")])
                }
                Section(title: "SELECT") {
                    YunSelect(
                        selection: .constant(1), placeholder: "Pick",
                        options: [.init(value: 1, title: "qwen-72b", detail: "fp8"), .init(value: 2, title: "llama-70b")])
                        .frame(width: 260)
                }
            })
    }

    static var select: Scene {
        let options: [YunSelect<String>.Option] = [
            .init(value: "qwen", title: "qwen-72b", detail: "fp8", group: "Local"),
            .init(value: "llama", title: "llama-70b", group: "Local"),
            .init(value: "gpt", title: "gpt-4o", group: "Hosted"),
            .init(value: "claude", title: "claude-sonnet", group: "Hosted", isDisabled: true),
            .init(value: "embed", title: "embed-large", isDisabled: true),
        ]
        return Scene(
            "select", 560, 470,
            Page {
                Section(title: "SELECT grouped, one option disabled, fullWidth") {
                    YunSelect(selection: .constant("qwen"), placeholder: "Pick a model", options: options)
                        .frame(width: 260)
                }
                Section(title: "SELECT fullWidth false (sized to its label)") {
                    HStack {
                        YunSelect(selection: .constant("llama"), fullWidth: false, options: options)
                        Spacer()
                    }
                }
                Section(title: "SELECT disabled (environment)") {
                    YunSelect(selection: .constant("gpt"), options: options)
                        .frame(width: 260)
                        .disabled(true)
                }
                Section(title: "MENU (the popover's list, rendered directly)") {
                    YunSelectMenu(options: options, selection: .constant("gpt"))
                        .frame(width: 240)
                }
            })
    }

    static var status: Scene {
        Scene(
            "status-pills", 640, 330,
            Page {
                Section(title: "STATUS PILL BAR (elevated)") {
                    YunStatusPillBar {
                        YunStatusPill("Engine", value: "ready", tone: .success)
                        YunStatusPill("TTFT", value: "182 ms")
                        YunStatusPill("Queue", value: "12", tone: .warning)
                        YunStatusPill("GPU", value: "94 %", tone: .danger)
                        YunStatusPill("Sync", tone: .info, showsDot: true)
                    }
                }
                Section(title: "FLAT") {
                    YunStatusPillBar {
                        YunStatusPill("Engine", value: "ready", tone: .success, flat: true)
                        YunStatusPill("TTFT", value: "182 ms", flat: true)
                        YunStatusPill("Queue", value: "12", tone: .warning, flat: true)
                    }
                }
                Section(title: "TONE COLOURS (YunStatusTone.color)") {
                    HStack(spacing: 8) {
                        ForEach(
                            [YunStatusTone.neutral, .success, .warning, .danger, .info], id: \.self
                        ) { tone in
                            RoundedRectangle(cornerRadius: 6).fill(tone.color).frame(width: 60, height: 22)
                        }
                    }
                }
                Section(title: "DETAIL LIST / EMPTY / BADGE") {
                    HStack(alignment: .top, spacing: 24) {
                        YunDetailList {
                            YunDetailRow("Model", value: "qwen-72b")
                            YunDetailRow("Context", value: "32,768")
                            YunDetailRow("Errors", value: "3", tone: .danger)
                        }.frame(width: 240)
                        YunEmptyState(symbol: "tray", message: "No runs yet.", inline: true)
                    }
                }
            })
    }

    static var meters: Scene {
        Scene(
            "meters", 560, 300,
            Page {
                Section(title: "SEGMENT METER linear 0.55 / 0.95 with headroom / broadcast") {
                    VStack(alignment: .leading, spacing: 12) {
                        YunSegmentMeter(value: 0.55, tone: .info)
                        YunSegmentMeter(value: 0.95, peakHold: 0.97, warnAt: 0.9, dangerAt: 0.96)
                        YunLevelMeter(level: 0.3, peakHold: 0.5)
                        YunProgress(value: 0.4)
                        YunProgress(value: nil)
                        HStack(spacing: 8) {
                            ForEach([YunMeterTone.accent, .info, .success, .warning, .danger, .neutral], id: \.self) { tone in
                                RoundedRectangle(cornerRadius: 3).fill(tone.color).frame(width: 60, height: 10)
                            }
                        }
                    }
                }
                Section(title: "DISCLOSURE CARD") {
                    YunDisclosureCard("Advanced", subtitle: "3 options", isExpanded: .constant(false)) { Text("x") }
                }
            })
    }

    static var stats: Scene {
        Scene(
            "stat-cards", 760, 300,
            Page {
                HStack(alignment: .top, spacing: 12) {
                    YunStatCard("Requests", value: 18_432, symbol: "arrow.left.arrow.right", trend: YunTrend(percent: 12.4, positive: true))
                    YunStatCard("p50 latency", value: 182.4, decimals: 1, unit: "ms", subtext: "last 5 min", trend: YunTrend(percent: -3.1, positive: true))
                    YunStatCard("Errors", value: 0.7, decimals: 1, unit: "%", trend: YunTrend(percent: 0.2, positive: false), tone: .danger)
                }
                // Cards ask for all the height they are given; fixedSize gives
                // the row the tallest card's height and no more.
                .fixedSize(horizontal: false, vertical: true)
                YunMetricHero("Decode speed", value: 84.3, unit: "tok/s", state: .live, decimals: 1, history: [3, 5, 4, 6, 8, 7, 9, 12, 10, 11, 13, 12])
                    .padding(16).frame(maxWidth: .infinity, alignment: .leading).yunSurface()
            })
    }

    static var statsDense: Scene {
        let tiles: [(String, Double, Int, String?, YunStatusTone)] = [
            ("Requests", 18_432, 0, nil, .neutral), ("p50", 182.4, 1, "ms", .neutral),
            ("p95", 410.8, 1, "ms", .warning), ("p99", 980.2, 1, "ms", .danger),
            ("Errors", 0.7, 1, "%", .danger), ("TTFT", 96.0, 0, "ms", .neutral),
            ("Queue", 12, 0, nil, .warning), ("GPU", 94, 0, "%", .neutral),
            ("VRAM", 71.5, 1, "GB", .neutral), ("Tokens", 1_284_003, 0, nil, .neutral),
            ("Uptime", 99.98, 2, "%", .success),
        ]
        return Scene(
            "stat-cards-dense", 1100, 130,
            Page {
                Section(title: "STAT CARD dense x 11 (fits about 1100 pt)") {
                    HStack(alignment: .top, spacing: 8) {
                        ForEach(tiles, id: \.0) { t in
                            YunStatCard(t.0, value: t.1, decimals: t.2, unit: t.3, tone: t.4, dense: true)
                        }
                    }
                    .fixedSize(horizontal: false, vertical: true)
                }
            })
    }

    /// 一張 YunCard 內 11 格（chrome: false）以垂直 Divider 分隔：web 版 stat row 的形狀。
    static var statsGrouped: Scene {
        let tiles: [(String, Double, Int, String?, YunStatusTone)] = [
            ("Speed", 182, 0, "kph", .neutral), ("RPM", 9_842, 0, nil, .neutral),
            ("Gear", 3, 0, nil, .neutral), ("Throttle", 90, 0, "%", .neutral),
            ("Brake", 0, 0, "%", .neutral), ("DRS", 0, 0, nil, .neutral),
            ("Engine", 116, 0, "°C", .neutral), ("ERS", 24, 0, "%", .neutral),
            ("Fuel", 49.0, 1, "kg", .success), ("Position", 1, 0, nil, .neutral),
            ("Tyre", 4, 0, nil, .danger),
        ]
        return Scene(
            "stat-cards-grouped", 1100, 150,
            Page {
                Section(title: "STAT CARD in one card, divider-separated x 11") {
                    YunCard(padding: 12) {
                        HStack(alignment: .top, spacing: 0) {
                            ForEach(Array(tiles.enumerated()), id: \.offset) { i, t in
                                if i > 0 { Rectangle().fill(Yun.Palette.borderHairline).frame(width: 1) }
                                YunStatCard(t.0, value: t.1, decimals: t.2, unit: t.3, tone: t.4, dense: true, chrome: false)
                                    .padding(.horizontal, 8)
                            }
                        }
                        .fixedSize(horizontal: false, vertical: true)
                    }
                }
            })
    }

    static let rows = [
        Row(id: 1, model: "qwen-72b-instruct", reqs: 18_432, p50: 182.4, err: 0.7),
        Row(id: 2, model: "llama-3.3-70b", reqs: 9_120, p50: 241.9, err: 0.1),
        Row(id: 3, model: "mistral-small", reqs: 1_204, p50: 96.2, err: 4.8),
        Row(id: 4, model: "embed-large", reqs: 88_001, p50: 12.5, err: 0.0),
    ]

    static var table: Scene {
        return Scene(
            "table", 760, 330,
            Page {
                Section(title: "TABLE comfortable") {
                    YunTable(
                        rows: rows,
                        columns: [
                            YunTableColumn("m", "Model") { $0.model },
                            YunTableColumn("r", "Requests", numeric: true, width: 110) { $0.reqs.formatted() },
                            YunTableColumn("p", "p50 ms", numeric: true, width: 90) { $0.p50.formatted(.number.precision(.fractionLength(1))) },
                            YunTableColumn("e", "Error %", numeric: true, width: 90, tone: { $0.err > 1 ? .danger : .neutral }) { $0.err.formatted(.number.precision(.fractionLength(1))) },
                        ],
                        sort: .constant(YunTableSort(column: "r", direction: .descending)))
                }
                Section(title: "TABLE compact") {
                    YunTable(
                        rows: Array(rows.prefix(2)),
                        columns: [
                            YunTableColumn("m", "Model") { $0.model },
                            YunTableColumn("r", "Requests", numeric: true, width: 110) { $0.reqs.formatted() },
                        ]).yunDensity(.compact)
                }
            })
    }

    /// Custom cell views, single selection (row 2), a fixed row height.
    static var tableCells: Scene {
        Scene(
            "table-cells", 760, 300,
            Page {
                Section(title: "TABLE view cells, row 2 selected, rowHeight 34") {
                    YunTable(
                        rows: Array(rows.prefix(3)),
                        columns: [
                            YunTableColumn("m", "Model") { $0.model },
                            YunTableColumn<Row, String>.view("h", "Health", width: 120) { row in
                                YunStatusPill(row.err > 1 ? "degraded" : "ok", tone: row.err > 1 ? .warning : .success)
                            },
                            YunTableColumn<Row, String>.view("l", "Load", numeric: true, width: 160) { row in
                                YunSegmentMeter(value: min(1, Double(row.reqs) / 20_000), segments: 12, label: "Load")
                            },
                        ],
                        selection: .constant(2), rowHeight: 34)
                }
            })
    }

    /// 60 rows in a height-bound body, lazy, anchored at the bottom (a log).
    static var tableScroll: Scene {
        let many = (1...60).map { i in
            Row(id: i, model: "run-\(String(format: "%03d", i))", reqs: i * 311, p50: 90 + Double(i % 7) * 13.5, err: Double(i % 9) * 0.4)
        }
        return Scene(
            "table-scroll", 760, 300,
            Page {
                Section(title: "TABLE scrolls, lazy rows, scrollToBottom, row 58 selected") {
                    YunTable(
                        rows: many,
                        columns: [
                            YunTableColumn("m", "Run") { $0.model },
                            YunTableColumn("r", "Requests", numeric: true, width: 110) { $0.reqs.formatted() },
                            YunTableColumn("p", "p50 ms", numeric: true, width: 90) { $0.p50.formatted(.number.precision(.fractionLength(1))) },
                        ],
                        maxBodyHeight: 200, selection: .constant(58), rowHeight: 28,
                        scrollToBottom: true)
                }
            })
    }

    /// Gap 11: a narrow card, five columns. `cellPadding` sits inside the fixed widths.
    static var tableNarrow: Scene {
        let total = rows.reduce(0) { $0 + $1.reqs }
        return Scene(
            "table-narrow", 400, 200,
            Page {
                Section(title: "TABLE narrow card, cellPadding 6") {
                    YunTable(
                        rows: rows,
                        columns: [
                            YunTableColumn("m", "Model") { $0.model },
                            YunTableColumn("r", "Requests", numeric: true, width: 84) { $0.reqs.formatted() },
                            YunTableColumn("p", "p50", numeric: true, width: 52) { $0.p50.formatted(.number.precision(.fractionLength(0))) },
                            YunTableColumn("s", "Share", numeric: true, width: 60) { row in
                                (Double(row.reqs) / Double(total) * 100).formatted(.number.precision(.fractionLength(0))) + "%"
                            },
                            YunTableColumn("e", "Err %", numeric: true, width: 56, tone: { $0.err > 1 ? .danger : .neutral }) { $0.err.formatted(.number.precision(.fractionLength(1))) },
                        ],
                        cellPadding: 6)
                }
            })
    }

    /// Gap 12: `valueColor` carries a domain colour (F1 fastest-lap purple) beside the tones.
    static var statsColour: Scene {
        Scene(
            "stat-cards-colour", 760, 170,
            Page {
                Section(title: "STAT CARD valueColor (domain colour) next to the status tones") {
                    HStack(alignment: .top, spacing: 12) {
                        YunStatCard("Fastest lap", text: "1:31.447", subtext: "Lap 42", valueColor: Yun.Chart.series(6))
                        YunStatCard("Best sector 2", text: "0:26.108", subtext: "Sector 2", valueColor: Yun.Chart.series(0))
                        YunStatCard("Errors", value: 0.7, decimals: 1, unit: "%", tone: .danger)
                        YunStatCard("Gap ahead", text: "+1.204", unit: "s")
                    }
                    .fixedSize(horizontal: false, vertical: true)
                }
            })
    }

    /// Gaps 13 and 14: legend swatch per series, tinted ticks, vertical grid rules.
    static var chartsSwatch: Scene {
        Scene(
            "charts-swatch", 560, 230,
            Page {
                Section(title: "LEGEND swatch line / bar / dot; TICK colour; GRID 8 vertical") {
                    YunChartLegend(
                        [
                            YunChartSeries(0, name: "Throttle", value: "92", swatch: .line),
                            YunChartSeries(1, name: "ERS", value: "24", swatch: .bar),
                            YunChartSeries(6, name: "Fastest", value: "1:31.4", swatch: .dot),
                        ], isolated: .constant(nil))
                    HStack(alignment: .top, spacing: 6) {
                        VStack {
                            YunChartTick("100", color: Yun.Chart.series(0)); Spacer()
                            YunChartTick("0", color: Yun.Chart.series(0))
                        }.frame(width: 28, height: 120)
                        YunChartGrid(rows: 4, verticalDivisions: 8)
                            .frame(maxWidth: .infinity, minHeight: 120, maxHeight: 120)
                        VStack {
                            YunChartTick("24", color: Yun.Chart.series(1)); Spacer()
                            YunChartTick("0", color: Yun.Chart.series(1))
                        }.frame(width: 28, height: 120)
                    }
                }
            })
    }

    /// Gap 15: `maxHeight` caps the panel; taller content scrolls (clipped offscreen).
    static var inlineModalScroll: Scene {
        Scene(
            "inline-modal-scroll", 640, 400,
            Page {
                Section(title: "UNDERLYING PAGE") {
                    Text("Behind the scrim").font(Yun.Text.body).foregroundStyle(Yun.Palette.textSecondary)
                }
            }
            .yunInlineModal(isPresented: .constant(true), maxHeight: 240) {
                YunDialog(
                    "Layout", message: "Toggle the panels shown on this page.", width: 420,
                    content: {
                        VStack(alignment: .leading, spacing: 8) {
                            ForEach(1...14, id: \.self) { i in
                                Text("Panel \(i)").font(Yun.Text.body).foregroundStyle(Yun.Palette.textPrimary)
                            }
                        }
                    },
                    footer: {
                        Button("Done") {}.buttonStyle(YunButtonStyle(.primary))
                    })
            })
    }

    /// Gap 16: meter height, and a 5-step wear scale green→red over 12 segments.
    static var metersScale: Scene {
        let wear: [Color] = [
            Yun.Palette.success, Yun.Chart.series(3), Yun.Palette.warning, Yun.Chart.series(1), Yun.Palette.danger,
        ]
        return Scene(
            "meters-scale", 560, 230,
            Page {
                Section(title: "SEGMENT METER height 10, colorScale wear 5 steps, 12 segments") {
                    VStack(alignment: .leading, spacing: 12) {
                        YunSegmentMeter(value: 0.82, segments: 12, label: "Tyre wear", valueText: "82%", height: 10, colorScale: wear)
                        YunSegmentMeter(value: 0.35, segments: 12, label: "Tyre wear", valueText: "35%", height: 10, colorScale: wear)
                        YunSegmentMeter(value: 0.6, segments: 24, tone: .info, label: "Default tone, height 16", height: 16)
                    }
                }
            })
    }

    static var inputs: Scene {
        Scene(
            "inputs", 560, 260,
            Page {
                Section(title: "TEXT FIELD / NUMBER FIELD") {
                    VStack(alignment: .leading, spacing: 10) {
                        YunTextField("Search runs", text: .constant("")).frame(width: 280)
                        YunTextField("Endpoint", text: .constant("https://api.example.com")).frame(width: 280)
                        YunTextField("Invalid", text: .constant("???"), isInvalid: true).frame(width: 280)
                        YunNumberField("Timeout", value: .constant(30), unit: "s").frame(width: 160)
                    }
                }
            })
    }

    static var feedback: Scene {
        Scene(
            "feedback", 900, 440,
            Page {
                Section(title: "BANNER") {
                    VStack(spacing: 8) {
                        YunBanner("Engine restarted at 12:04.", title: "Notice")
                        YunBanner("Cache warmed.", tone: .success)
                        YunBanner("Queue depth above threshold.", tone: .warning)
                        YunBanner("Upstream rejected the request.", title: "Failed", tone: .danger, onDismiss: {})
                    }
                }
                Section(title: "TOAST / TOOLTIP") {
                    HStack(alignment: .top, spacing: 20) {
                        YunToast("Run saved", tone: .success, actionTitle: "Undo", action: {})
                        YunToast("Copied to clipboard")
                        YunTooltipBubble(text: "p50 over the last five minutes", edge: .bottom).frame(height: 0).padding(.top, 20)
                    }
                }
            })
    }

    static var dialog: Scene {
        Scene(
            "dialog", 520, 300,
            YunDialog("Delete run?", message: "This removes the run and its trace. It cannot be undone.", width: 340) {
                Button("Cancel") {}.buttonStyle(YunButtonStyle(.secondary))
                Button("Delete") {}.buttonStyle(YunButtonStyle(.danger))
            }
            .yunPanelSurface().padding(30))
    }

    /// `yunInlineModal`: the scrim and the default-width (420) panel, in one window.
    static var inlineModal: Scene {
        Scene(
            "inline-modal", 640, 400,
            Page {
                Section(title: "UNDERLYING PAGE") {
                    YunDisclosure("Advanced", subtitle: "Behind the scrim", isExpanded: .constant(true)) { Text("Options") }
                }
                YunTable(
                    rows: Array(rows.prefix(2)),
                    columns: [
                        YunTableColumn("m", "Model") { $0.model },
                        YunTableColumn("r", "Requests", numeric: true, width: 110) { $0.reqs.formatted() },
                    ])
            }
            .yunInlineModal(isPresented: .constant(true)) {
                YunDialog("Restart the engine?", message: "In-flight requests are dropped.") {
                    Button("Cancel") {}.buttonStyle(YunButtonStyle(.secondary))
                    Button("Restart") {}.buttonStyle(YunButtonStyle(.primary))
                }
            })
    }

    static var tabs: Scene {
        Scene(
            "tabs", 560, 220,
            Page {
                Section(title: "TABS underline") {
                    YunTabs(selection: .constant("b"), options: [("a", "Overview"), ("b", "Latency"), ("c", "Errors")])
                }
                Section(title: "TABS tray") {
                    YunTabs(selection: .constant("b"), options: [("a", "1h"), ("b", "6h"), ("c", "24h")], style: .tray)
                }
            })
    }

    static var charts: Scene {
        Scene(
            "chart-primitives", 640, 340,
            Page {
                HStack(alignment: .top, spacing: 12) {
                    ChartDemo().frame(maxWidth: .infinity)
                    ChartDemo(showsLine: false, readoutWidth: 160).frame(maxWidth: .infinity)
                }
            })
    }

    static var sidebar: Scene {
        Scene(
            "sidebar", 300, 340,
            HStack(alignment: .top, spacing: 0) {
                YunSidebar {
                    YunSidebarSection("Workspace") {
                        YunSidebarItem("Runs", systemImage: "list.bullet", badge: "12", isSelected: true, action: {})
                        YunSidebarItem("Models", systemImage: "cpu", action: {})
                        YunSidebarItem("Traces", systemImage: "waveform.path.ecg", badge: "3", action: {})
                    }
                    YunSidebarSection("Settings") {
                        YunSidebarItem("Engine", systemImage: "gearshape", action: {})
                        YunSidebarItem("Archive", systemImage: "archivebox", action: {}).disabled(true)
                    }
                }
                Spacer(minLength: 0)
            })
    }

    static var ai: Scene {
        Scene(
            "ai-units", 720, 980,
            Page {
                YunChatMessage(role: .user, timestamp: "12:03") { Text("Why did p50 jump after the restart?") }
                YunChatMessage(role: .assistant, name: "Yun", timestamp: "12:03", badges: ["qwen-72b"]) {
                    VStack(alignment: .leading, spacing: 10) {
                        YunThinkingBlock(
                            "Comparing the two windows around 12:04.", doneLabel: "Thought for 4s",
                            steps: [
                                YunThinkingStep(id: "1", label: "Read metrics", meta: "0.4s"),
                                YunThinkingStep(id: "2", label: "Diff windows", status: .running),
                            ], isExpanded: .constant(true))
                        YunToolCallGroup("Used 3 tools", duration: "1.9s", isExpanded: .constant(true)) {
                            YunToolCall("Queried latency series", status: .success, symbol: "chart.xyaxis.line", summary: "240 points", duration: "0.4s")
                            YunToolCall("Read engine log", status: .running, symbol: "doc.text")
                            YunToolCall("Restart worker", status: .approval, symbol: "arrow.clockwise")
                            YunToolCall("Delete cache", status: .error, symbol: "trash", reason: "Permission denied", input: "{ \"path\": \"/cache\" }", output: "EACCES")
                        }
                        Text("The cold KV cache after restart doubled prefill time for about 90 seconds.")
                    }
                } actions: {
                    HStack { Text("Copy").font(Yun.Text.caption).foregroundStyle(Yun.Palette.textTertiary) }
                }
                YunAgentRunStatus("Reading engine log", phase: .working, elapsed: "14s")
                YunCodeBlock("let p50 = quantile(latencies, 0.5)\nlet err = failures / total\nprint(p50, err)", language: "swift", showsLineNumbers: true, highlightLines: [2])
                YunApprovalQuestion("Restart the worker?", options: [YunApprovalOption(id: "y", title: "Restart now", detail: "Drops in-flight requests"), YunApprovalOption(id: "n", title: "Wait for idle")], answer: .constant("n"), onSubmit: {})
                YunChatComposer(text: .constant("Summarise the incident"), isLoading: false, onSend: {})
                YunChatComposer(text: .constant(""), isLoading: true, progress: 0.4, onSend: {})
            })
    }
}

extension Yun.Palette {
    @MainActor static var neutralSubtleForGallery: Color { Yun.Palette.accentSubtle }
}
