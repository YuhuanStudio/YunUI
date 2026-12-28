import SwiftUI
import YunDesign

// Gallery scenes for the instrument-pane primitives. Added to `Scenes.all()`.

private struct InstrumentPage<Content: View>: View {
    @ViewBuilder let content: Content
    var body: some View {
        VStack(alignment: .leading, spacing: 22) { content }
            .padding(24)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

private struct InstrumentSection<Content: View>: View {
    let title: String
    @ViewBuilder let content: Content
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).font(Yun.Text.paneLabel).textCase(.uppercase).tracking(0.9)
                .foregroundStyle(Yun.Palette.textTertiary)
            content
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Sample series for the placeholder chart: three traces, drawn with `Canvas`.
private struct PlaceholderChart: View {
    let series: [(colour: Color, points: [Double])] = [
        (Yun.Palette.success, [0.10, 0.22, 0.45, 0.80, 0.70, 0.60, 0.85, 0.92, 0.88, 0.95]),
        (Yun.Palette.danger, [0.60, 0.55, 0.40, 0.35, 0.50, 0.66, 0.58, 0.45, 0.60, 0.75]),
        (Yun.Palette.warning, [0.00, 0.30, 0.62, 0.55, 0.20, 0.00, 0.10, 0.48, 0.30, 0.05]),
    ]

    var body: some View {
        ZStack {
            YunChartGrid(rows: 4, verticalDivisions: 8)
            Canvas { ctx, size in
                for trace in series {
                    var path = Path()
                    for (i, v) in trace.points.enumerated() {
                        let x = size.width * Double(i) / Double(trace.points.count - 1)
                        let y = size.height * (1 - v)
                        i == 0 ? path.move(to: CGPoint(x: x, y: y)) : path.addLine(to: CGPoint(x: x, y: y))
                    }
                    ctx.stroke(path, with: .color(trace.colour), lineWidth: 1.2)
                }
            }
            .padding(.horizontal, 8)
            .padding(.vertical, 6)
        }
    }
}

/// The 1200×700 Overview skeleton: title strip, stat strip, chart pane, tyre strip, damage strip.
private struct InstrumentDashboard: View {
    @State private var speedOn = true
    @State private var rpmOn = true
    @State private var ersOn = true
    @State private var view = "current"

    private let stats: [YunStatCell] = [
        YunStatCell("Speed", value: "303", unit: "kph", tone: Yun.Palette.success),
        YunStatCell("RPM", value: "11,028", tone: Yun.Palette.danger),
        YunStatCell("Gear", value: "8"),
        YunStatCell("Throttle", value: "100", unit: "%", tone: Yun.Palette.success),
        YunStatCell("Brake", value: "0", unit: "%"),
        YunStatCell("SLM", value: "ON", tone: Yun.Palette.success),
        YunStatCell("Engine", value: "116", unit: "°C", tone: Yun.Palette.danger),
        YunStatCell("ERS", value: "1", unit: "%", sub: "Boost", tone: Yun.Palette.danger),
        YunStatCell("Fuel", value: "49.1", unit: "kg", sub: "+1.1", tone: Yun.Palette.success),
        YunStatCell("Pos", value: "P1", sub: "Lap 25"),
        YunStatCell("Tyre", value: "C4", sub: "1L · Std", tone: Yun.Palette.danger),
    ]

    private let tyres: [(String, [String])] = [
        ("FRONT LEFT", ["64°C", "94°C", "476°C", "3%"]),
        ("FRONT RIGHT", ["76°C", "100°C", "477°C", "4%"]),
        ("REAR LEFT", ["75°C", "95°C", "393°C", "3%"]),
        ("REAR RIGHT", ["87°C", "98°C", "394°C", "3%"]),
    ]

    private let damage: [(String, String, Color?)] = [
        ("WING FL", "0%", nil), ("WING FR", "0%", nil), ("WING REAR", "0%", nil), ("FLOOR", "0%", nil),
        ("DIFFUSER", "0%", nil), ("SIDEPOD", "0%", nil), ("GEARBOX", "1%", Yun.Palette.danger),
        ("ENGINE", "2%", Yun.Palette.danger),
    ]

    var body: some View {
        VStack(spacing: 1) {
            titleStrip
                .frame(height: 40)
            YunStatStrip(stats, density: .compact)
            YunPane {
                VStack(spacing: 0) {
                    YunPaneHeader("Speed + RPM + ERS") {
                        YunInlineSelect(
                            selection: $view,
                            options: [
                                .init(value: "current", title: "Current"),
                                .init(value: "previous", title: "Previous lap"),
                            ],
                            size: .small)
                    } trailing: {
                        HStack(spacing: 14) {
                            YunLegendToggle("Speed (kph)", colour: Yun.Palette.success, isOn: $speedOn)
                            YunLegendToggle("RPM", colour: Yun.Palette.danger, isOn: $rpmOn)
                            YunLegendToggle("ERS (%)", colour: Yun.Palette.warning, isOn: $ersOn)
                        }
                    }
                    PlaceholderChart()
                        .padding(.bottom, 4)
                }
            }
            .frame(maxHeight: .infinity)
            YunPaneSplit(.row) {
                ForEach(Array(tyres.enumerated()), id: \.offset) { _, tyre in
                    HStack(spacing: 10) {
                        Text(tyre.0)
                            .font(Yun.Text.paneTitle).textCase(.uppercase).tracking(0.9)
                            .foregroundStyle(Yun.Palette.textSecondary)
                            .lineLimit(1)
                        Spacer(minLength: 4)
                        ForEach(Array(tyre.1.enumerated()), id: \.offset) { _, v in
                            Text(v)
                                .font(.system(size: 11, weight: .bold, design: .monospaced))
                                .monospacedDigit()
                                .foregroundStyle(Yun.Palette.textPrimary)
                        }
                    }
                    .padding(.horizontal, 12)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                    .background(Yun.Palette.panel)
                    .yunPaneSize(.weight(1))
                }
            }
            .frame(height: 25)
            YunStatStrip(
                damage.map { YunStatCell($0.0, value: $0.1, tone: $0.2) },
                density: .compact, columns: 4)
        }
        .frame(width: 1200, height: 700)
        .background(Yun.Palette.border)
    }

    private var titleStrip: some View {
        HStack(spacing: Yun.Space.md) {
            Text("OVERVIEW")
                .font(.system(size: 12, weight: .bold, design: .monospaced))
                .foregroundStyle(Yun.Palette.textPrimary)
            YunTintBadge("Race", tint: Yun.Palette.info)
            Spacer(minLength: Yun.Space.md)
            Text("31:44")
                .font(.system(size: 14, weight: .bold, design: .monospaced)).monospacedDigit()
                .foregroundStyle(Yun.Palette.textPrimary)
            Text("ANTONELLI")
                .font(.system(size: 11, weight: .medium, design: .monospaced))
                .foregroundStyle(Yun.Palette.textPrimary)
            YunIconToggle("sidebar.right", label: "Toggle sidebar", isOn: .constant(false))
        }
        .padding(.horizontal, Yun.Space.lg)
        .frame(maxWidth: .infinity)
        .background(Yun.Palette.panel)
    }
}

extension Scenes {
    static var instrumentPanes: Scene {
        Scene(
            "instrument-panes", 760, 330,
            InstrumentPage {
                InstrumentSection(title: "PANE SPLIT row 13:7, header with note") {
                    YunPaneSplit(.row) {
                        YunPane {
                            VStack(spacing: 0) {
                                YunPaneHeader("Speed + RPM") {
                                    YunBadge("Current")
                                } trailing: {
                                    Text("+ve = right").font(Yun.Text.paneNote).foregroundStyle(Yun.Palette.textSecondary)
                                }
                                Rectangle().fill(Yun.Palette.borderHairline.opacity(0.4)).frame(height: 1)
                                Spacer(minLength: 0)
                            }
                        }
                        .yunPaneSize(.weight(13))
                        YunPane {
                            VStack(spacing: 0) {
                                YunPaneHeader("Events")
                                Spacer(minLength: 0)
                            }
                        }
                        .yunPaneSize(.weight(7))
                    }
                    .frame(height: 120)
                }
                InstrumentSection(title: "PANE SPLIT row: weight 1, fixed 256 holding a column split 40/60") {
                    YunPaneSplit(.row) {
                        YunPane { YunPaneHeader("Chart") ; Spacer(minLength: 0) }
                            .yunPaneSize(.weight(1))
                        YunPaneSplit(.column) {
                            YunPane { YunPaneHeader("Proximity"); Spacer(minLength: 0) }
                                .yunPaneSize(.fraction(0.4))
                            YunPane { YunPaneHeader("Conditions"); Spacer(minLength: 0) }
                                .yunPaneSize(.weight(1))
                        }
                        .yunPaneSize(.fixed(256))
                    }
                    .frame(height: 150)
                }
            })
    }

    static var statStrips: Scene {
        let eleven: [YunStatCell] = [
            YunStatCell("Speed", value: "303", unit: "kph", tone: Yun.Palette.success),
            YunStatCell("RPM", value: "11,028", tone: Yun.Palette.danger),
            YunStatCell("Gear", value: "8"), YunStatCell("Throttle", value: "100", unit: "%"),
            YunStatCell("Brake", value: "0", unit: "%"), YunStatCell("DRS", value: "OFF"),
            YunStatCell("Engine", value: "116", unit: "°C"), YunStatCell("ERS", value: "1", unit: "%"),
            YunStatCell("Fuel", value: "49.1", unit: "kg"), YunStatCell("Pos", value: "P1"),
            YunStatCell("Tyre", value: "C4"),
        ]
        let six: [YunStatCell] = [
            YunStatCell("Best lap", value: "1:31.447", sub: "Lap 42", tone: Yun.Chart.series(6)),
            YunStatCell("Gap ahead", value: "+1.204", unit: "s"),
            YunStatCell("Gap behind", value: "-0.318", unit: "s"),
            YunStatCell("Stops", value: "1", sub: "Planned 2"),
            YunStatCell("Pace", value: "98.2", unit: "%"),
            YunStatCell("Laps", value: "25/57"),
        ]
        let four: [YunStatCell] = [
            YunStatCell("Session", value: "88:16", sub: "Time left"),
            YunStatCell("Track", value: "31°C", sub: "Air 22°C"),
            YunStatCell("Weather", value: "Clear"),
            YunStatCell("Rain", value: "0%"),
        ]
        return Scene(
            "stat-strips", 1100, 520,
            InstrumentPage {
                InstrumentSection(title: "STAT STRIP compact x 11 (one row, equal)") {
                    YunStatStrip(eleven, density: .compact)
                }
                InstrumentSection(title: "STAT STRIP compact x 11 (one row, content widths)") {
                    YunStatStrip(eleven, density: .compact, sizing: .content)
                }
                InstrumentSection(title: "STAT STRIP normal x 6, columns 3") {
                    YunStatStrip(six, density: .normal, columns: 3)
                }
                InstrumentSection(title: "STAT STRIP spacious x 4 (tone and sub)") {
                    YunStatStrip(four, density: .spacious)
                }
            })
    }

    static var instrumentControls: Scene {
        Scene(
            "instrument-controls", 900, 420,
            InstrumentPage {
                InstrumentSection(title: "INLINE SELECT small 22 / regular 28, IconToggle on / off / disabled") {
                    HStack(spacing: 16) {
                        YunInlineSelect(
                            selection: .constant("current"),
                            options: [.init(value: "current", title: "Current"), .init(value: "previous", title: "Previous lap")],
                            size: .small)
                        YunInlineSelect(
                            selection: .constant("c4"),
                            options: [.init(value: "c4", title: "C4 Medium"), .init(value: "c3", title: "C3 Hard")],
                            symbol: "circle.fill", size: .regular)
                        YunIconToggle("slider.horizontal.3", label: "Show options", isOn: .constant(true))
                        YunIconToggle("square.grid.2x2", label: "Grid", isOn: .constant(false))
                        YunIconToggle("lock", label: "Locked", isOn: .constant(false)).disabled(true)
                    }
                }
                InstrumentSection(title: "TINT BADGE any colour at 13%") {
                    HStack(spacing: 8) {
                        YunTintBadge("Race", tint: Yun.Palette.info)
                        YunTintBadge("Pit", tint: Yun.Palette.warning)
                        YunTintBadge("DNF", tint: Yun.Palette.danger)
                        YunTintBadge("Purple", tint: Yun.Chart.series(6))
                    }
                }
                InstrumentSection(title: "LEGEND TOGGLE regular (12) and small segment (9), on and off") {
                    HStack(spacing: 16) {
                        YunLegendToggle("Speed (kph)", colour: Yun.Palette.success, isOn: .constant(true))
                        YunLegendToggle("RPM", colour: Yun.Palette.danger, isOn: .constant(false))
                        YunLegendToggle("FL", colour: Yun.Chart.series(0), isOn: .constant(true), style: .small)
                        YunLegendToggle("RR", colour: Yun.Chart.series(3), isOn: .constant(false), style: .small)
                    }
                }
                InstrumentSection(title: "PROGRESS height 6 with a data colour") {
                    HStack(spacing: 12) {
                        YunProgress(value: 0.62, height: 6, color: Yun.Palette.warning).frame(width: 260)
                        YunProgress(value: 0.18, height: 6, color: Yun.Palette.danger).frame(width: 260)
                    }
                }
                InstrumentSection(title: "TABLE style pane (flush, mono)") {
                    YunPane {
                        YunTable(
                            rows: Scenes.rows,
                            columns: [
                                .init(1, "Model", text: { $0.model }),
                                .init(2, "Requests", numeric: true, text: { "\($0.reqs)" }),
                                .init(3, "p50", numeric: true, text: { String(format: "%.1f", $0.p50) }),
                            ],
                            style: .pane)
                    }
                    .frame(height: 130)
                }
            })
    }
}

extension Scenes {
    static var instrumentDashboard: Scene {
        Scene("instrument-dashboard", 1200, 700, InstrumentDashboard())
    }

    static var instrumentScenes: [Scene] {
        [instrumentPanes, statStrips, instrumentControls, instrumentDashboard]
    }
}
