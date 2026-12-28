import AppKit
import Foundation
import SwiftUI
import Testing

@testable import YunDesign

// MARK: - CSS access

/// YunUI's `styles/`, in the same repository.
enum YunUICSS {
    static var directory: URL {
        (0..<5).reduce(URL(fileURLWithPath: #filePath)) { url, _ in url.deletingLastPathComponent() }
            .appendingPathComponent("styles")
    }

    static let tokens = text("tokens.css")
    static let yunui = text("yunui.css")

    static func text(_ name: String) -> String {
        (try? String(contentsOf: directory.appendingPathComponent(name), encoding: .utf8)) ?? ""
    }

    struct Rule { let selector: String; let body: String }

    /// Top-level rules only (depth 0), comments removed. @media bodies are
    /// skipped as a whole.
    static func rules(_ css: String) -> [Rule] {
        let stripped = css.replacingOccurrences(
            of: #"/\*[\s\S]*?\*/"#, with: "", options: .regularExpression)
        return flatten(parse(stripped))
    }

    /// `@layer x { … }` only groups rules; descend into it. `@media` is left as
    /// one opaque rule.
    private static func flatten(_ rules: [Rule]) -> [Rule] {
        rules.flatMap { rule in
            rule.selector.hasPrefix("@layer") ? flatten(parse(rule.body)) : [rule]
        }
    }

    private static func parse(_ stripped: String) -> [Rule] {
        var rules: [Rule] = []
        var depth = 0
        var selector = ""
        var body = ""
        for ch in stripped {
            if ch == "{" {
                depth += 1
                if depth == 1 { continue }
            } else if ch == "}" {
                depth -= 1
                if depth == 0 {
                    rules.append(Rule(selector: selector.trimmingCharacters(in: .whitespacesAndNewlines), body: body))
                    selector = ""; body = ""
                    continue
                }
            }
            if depth == 0 {
                // A statement (`@import …;`) is not part of the next selector.
                if ch == ";" { selector = "" } else { selector.append(ch) }
            } else {
                body.append(ch)
            }
        }
        return rules
    }

    static func variable(_ name: String, in rules: [Rule], where match: (String) -> Bool) -> String? {
        for rule in rules where match(rule.selector) {
            let pattern = "(?:^|[;\\s])\(NSRegularExpression.escapedPattern(for: name))\\s*:\\s*([^;]+);"
            if let r = rule.body.range(of: pattern, options: .regularExpression) {
                let line = String(rule.body[r])
                return line.split(separator: ":", maxSplits: 1)[1]
                    .trimmingCharacters(in: CharacterSet(charactersIn: "; \n"))
            }
        }
        return nil
    }
}

enum Theme: CaseIterable {
    case light, dark, midnight
    var isLight: Bool { self == .light }
    func matches(_ selector: String) -> Bool {
        switch self {
        case .light: selector == ":root"
        case .dark: selector.contains("[data-theme=\"dark\"]") && !selector.contains("true-black")
                && !selector.contains(" ")  || selector == ".dark,\n[data-theme=\"dark\"]"
        case .midnight: selector.hasPrefix(".true-black") && selector.contains("[data-theme=\"true-black\"]")
                && !selector.contains(" #") && !selector.contains(" [")
        }
    }
}

// MARK: - Resolving YunDesign colours

struct RGBA: Equatable { let r: Int, g: Int, b: Int, a: Double }

@MainActor
func resolve(_ color: Color, _ theme: Theme) -> RGBA {
    YunMidnight.isEnabled = theme == .midnight
    defer { YunMidnight.isEnabled = false }
    let appearance = NSAppearance(named: theme == .light ? .aqua : .darkAqua)!
    var out = RGBA(r: -1, g: -1, b: -1, a: 0)
    appearance.performAsCurrentDrawingAppearance {
        if let c = NSColor(color).usingColorSpace(.sRGB) {
            out = RGBA(
                r: Int((c.redComponent * 255).rounded()), g: Int((c.greenComponent * 255).rounded()),
                b: Int((c.blueComponent * 255).rounded()), a: Double(c.alphaComponent))
        }
    }
    return out
}

func hex(_ s: String) -> RGBA? {
    var t = s.trimmingCharacters(in: .whitespaces)
    guard t.hasPrefix("#") else { return nil }
    t.removeFirst()
    guard t.count == 6, let v = UInt32(t, radix: 16) else { return nil }
    return RGBA(r: Int(v >> 16) & 255, g: Int(v >> 8) & 255, b: Int(v) & 255, a: 1)
}

func luminance(_ c: RGBA) -> Double {
    func f(_ v: Int) -> Double {
        let s = Double(v) / 255
        return s <= 0.03928 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4)
    }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b)
}

func contrast(_ a: RGBA, _ b: RGBA) -> Double {
    let (l1, l2) = (luminance(a), luminance(b))
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
}

// MARK: - Tests

@MainActor
@Suite("token values against YunUI's styles")
struct TokenParityTests {
    let yunui = YunUICSS.rules(YunUICSS.yunui)
    let tokens = YunUICSS.rules(YunUICSS.tokens)

    @Test("the CSS is actually readable (a missing fixture must fail, not pass vacuously)")
    func cssPresent() {
        #expect(YunUICSS.yunui.count > 100_000)
        #expect(YunUICSS.tokens.count > 50_000)
        #expect(yunui.count > 50)
    }

    private func css(_ name: String, _ theme: Theme) -> RGBA? {
        YunUICSS.variable(name, in: yunui, where: theme.matches).flatMap(hex)
    }

    @Test("colour roles equal YunUI in light, dark and true-black (midnight)", arguments: Theme.allCases)
    func roles(theme: Theme) {
        let map: [(String, Color)] = [
            ("--bg-base", Yun.Palette.background), ("--bg-elevated", Yun.Palette.elevated),
            ("--bg-card", Yun.Palette.card), ("--border-hairline", Yun.Palette.borderHairline),
            ("--border-default", Yun.Palette.border), ("--border-strong", Yun.Palette.borderStrong),
            ("--text-primary", Yun.Palette.textPrimary), ("--text-secondary", Yun.Palette.textSecondary),
            ("--text-tertiary", Yun.Palette.textTertiary), ("--text-muted", Yun.Palette.textMuted),
            ("--accent", Yun.Palette.monochromeAccent), ("--accent-subtle", Yun.Palette.neutralSubtle),
            ("--accent-muted", Yun.Palette.accentMuted),
            ("--success", Yun.Palette.success), ("--warning", Yun.Palette.warning),
            ("--error", Yun.Palette.danger), ("--info", Yun.Palette.info),
        ]
        for (name, color) in map {
            let expected = css(name, theme)
            #expect(expected != nil, "\(name) not found in YunUI css for \(theme)")
            #expect(resolve(color, theme) == expected, "\(name) differs in \(theme)")
        }
    }

    @Test("text-tertiary reads on the grounds it lands on (AA)")
    func tertiary() {
        // AA on the lightest surface it lands on, in each theme.
        #expect(contrast(resolve(Yun.Palette.textTertiary, .light), resolve(Yun.Palette.elevated, .light)) >= 4.5)
        #expect(contrast(resolve(Yun.Palette.textTertiary, .dark), resolve(Yun.Palette.elevated, .dark)) >= 4.5)
    }

    @Test("window background: #f7f7f8 / #0b0b0d, midnight = base (#000)")
    func window() {
        #expect(resolve(Yun.Palette.windowBackground, .light) == hex(YunUICSS.variable("--bg-window", in: yunui, where: { $0 == ":root" }) ?? ""))
        #expect(resolve(Yun.Palette.windowBackground, .dark) == hex("#0b0b0d"))
        #expect(YunUICSS.variable("--bg-window", in: yunui, where: { $0.hasPrefix(":root.dark") }) == "#0b0b0d")
        #expect(YunUICSS.variable("--bg-window", in: yunui, where: { $0.hasPrefix(":root.true-black") }) == "var(--bg-base)")
        #expect(resolve(Yun.Palette.windowBackground, .midnight) == hex("#000000"))
    }

    @Test("chart palette 1-8 and muted, light and dark")
    func chart() {
        for i in 1...8 {
            for theme in [Theme.light, .dark] {
                let name = "--chart-\(i)"
                // Dark values live in the selector list `.dark, [data-theme="dark"], .true-black, ...`.
                let expected: RGBA? = theme == .light
                    ? YunUICSS.variable(name, in: yunui, where: { $0 == ":root" }).flatMap(hex)
                    : YunUICSS.variable(name, in: yunui, where: { $0.contains("[data-theme=\"dark\"]") && $0.contains("true-black") }).flatMap(hex)
                #expect(expected != nil, "\(name) \(theme)")
                #expect(resolve(Yun.Chart.series(i - 1), theme) == expected, "\(name) \(theme)")
            }
        }
        #expect(resolve(Yun.Chart.muted, .light) == hex(YunUICSS.variable("--chart-muted", in: yunui, where: { $0 == ":root" }) ?? ""))
    }

    @Test("chart chrome opacities: grid 8/9, axis 18/20, marker 38/40 percent")
    func chartChrome() {
        func pct(_ name: String, light: Bool) -> Double? {
            let v = YunUICSS.variable(name, in: yunui, where: {
                light ? $0 == ":root" : ($0.contains("[data-theme=\"dark\"]") && $0.contains("true-black"))
            })
            guard let v, let r = v.range(of: #"\d+(?=%)"#, options: .regularExpression) else { return nil }
            return Double(v[r]).map { $0 / 100 }
        }
        for (name, color) in [("--chart-grid", Yun.Chart.grid), ("--chart-axis", Yun.Chart.axis), ("--chart-marker", Yun.Chart.marker)] {
            #expect(abs(resolve(color, .light).a - (pct(name, light: true) ?? -1)) < 0.01, "\(name) light")
            #expect(abs(resolve(color, .dark).a - (pct(name, light: false) ?? -1)) < 0.01, "\(name) dark")
        }
    }

    @Test("corners equal yunui.css")
    func radii() {
        func radius(_ selector: String) -> String? {
            yunui.first { $0.selector == selector && $0.body.contains("border-radius:") }.flatMap { rule in
                rule.body.range(of: #"border-radius:\s*[^;]+"#, options: .regularExpression).map {
                    rule.body[$0].dropFirst(14).trimmingCharacters(in: .whitespaces)
                }
            }
        }
        #expect(radius(".btn") == "\(Int(Yun.Radius.button))px")
        #expect(radius(".input") == "\(Int(Yun.Radius.input))px")
        #expect(radius(".card") == "var(--radius-2xl)" && YunUICSS.yunui.contains("--radius-2xl: \(Yun.Radius.card / 16)rem"))
        #expect(YunUICSS.yunui.contains("--radius-xl: \(Yun.Radius.box / 16)rem"))
        #expect(Yun.Radius.panel == Yun.Radius.card)
    }

    @Test("motion durations, easings, offsets and the reduced-motion overrides equal tokens.css")
    func motion() {
        func v(_ name: String) -> String? { YunUICSS.variable(name, in: tokens, where: { $0 == ":root" }) }
        func ms(_ name: String) -> Double? { v(name).flatMap { Double($0.replacingOccurrences(of: "ms", with: "")) }.map { $0 / 1000 } }
        #expect(ms("--dur-instant") == Yun.Motion.instant)
        #expect(ms("--dur-fast") == Yun.Motion.fast)
        #expect(ms("--dur-base") == Yun.Motion.base)
        #expect(ms("--dur-slow") == Yun.Motion.slow)
        #expect(ms("--dur-spring") == Yun.Motion.spring)
        #expect(ms("--dur-roll") == Yun.Motion.roll)
        #expect(ms("--dur-settle") == Yun.Motion.settle)
        #expect(v("--enter-offset") == "\(Int(Yun.Motion.enterOffset))px")
        #expect(v("--enter-blur") == "\(Int(Yun.Motion.enterBlur))px")
        #expect(v("--pop-scale") == "0.96" && Yun.Motion.popScale == 0.96)

        func bezier(_ name: String) -> [Double]? {
            guard let s = v(name), s.hasPrefix("cubic-bezier(") else { return nil }
            return s.dropFirst(13).dropLast().split(separator: ",").compactMap { Double($0.trimmingCharacters(in: .whitespaces)) }
        }
        for (name, b) in [
            ("--ease-out", Yun.Motion.easeOut), ("--ease-standard", Yun.Motion.easeStandard),
            ("--ease-in", Yun.Motion.easeIn), ("--ease-exit", Yun.Motion.easeExit),
            ("--ease-in-out", Yun.Motion.easeInOut),
        ] {
            #expect(bezier(name) == [b.x1, b.y1, b.x2, b.y2], "\(name)")
        }
        // The spring is a critically damped linear() sample that ends at 1 and
        // never exceeds it: the native counterpart must have no bounce.
        let samples = (v("--ease-spring") ?? "").dropFirst(7).dropLast()
            .split(separator: ",").compactMap { Double($0.trimmingCharacters(in: .whitespaces)) }
        #expect(samples.last == 1 && samples.allSatisfy { $0 <= 1 })

        // Reduced motion block.
        let t = YunUICSS.tokens
        let start = t.range(of: "@media (prefers-reduced-motion: reduce) {\n  :root {\n    --enter-offset: 0px;")
        #expect(start != nil)
        let tail = String(t[start!.lowerBound...].prefix(400))
        #expect(tail.contains("--dur-base: 100ms") && Yun.Motion.reducedBase == 0.1)
        #expect(tail.contains("--dur-slow: 120ms") && Yun.Motion.reducedSlow == 0.12)
        #expect(tail.contains("--dur-spring: 120ms") && Yun.Motion.reducedSpring == 0.12)
        #expect(Yun.Motion.duration(.base, reduced: true) == 0.1)
        #expect(Yun.Motion.duration(.fast, reduced: true) == Yun.Motion.fast)
        #expect(Yun.Motion.enterOffset(reduced: true) == 0 && Yun.Motion.enterBlur(reduced: true) == 0)
        #expect(Yun.Motion.popScale(reduced: true) == 1)
    }

    @Test("compact density padding is 0.75rem / 0.5rem")
    func density() {
        let rule = yunui.first { $0.selector == "[data-yunui-density=\"compact\"]" }
        #expect(rule?.body.contains("--yunui-density-pad-x: 0.75rem") == true)
        #expect(rule?.body.contains("--yunui-density-pad-y: 0.5rem") == true)
        #expect(YunDensity.compact.rowPaddingX == 12 && YunDensity.compact.rowPaddingY == 8)
        #expect(YunDensity.compact.headerHeight == 36)  // 2.25rem
    }
}

@MainActor
@Suite("segmented selected state (YunUI e8dcb15)")
struct SegmentedSelectedStateTests {
    @Test("selected is a full-strength foreground outline over a faint tint, not accentSubtle")
    func style() {
        #expect(YunSegmentedStyle.selectedFillOpacity == 0.06)  // bg-foreground/[0.06]
        #expect(YunSegmentedStyle.selectedHoverFillOpacity == 0.10)  // hover:bg-foreground/10
        for theme in Theme.allCases {
            let selected = resolve(YunSegmentedStyle.selectedBorder, theme)
            #expect(selected == resolve(Yun.Palette.textPrimary, theme))
            let unselected = resolve(YunSegmentedStyle.unselectedBorder, theme)
            // The two borders must be unmistakably different. The defect this
            // fixes was a ~1.1:1 difference in fill.
            #expect(contrast(selected, unselected) >= 4.5, "\(theme)")
        }
    }

    @Test("the old selected fill was indistinguishable from the unselected one")
    func oldDefect() {
        // Documents why: accentSubtle vs elevated@50% over the card, light.
        let subtle = resolve(Yun.Palette.neutralSubtle, .light)
        let elevated = resolve(Yun.Palette.elevated, .light)
        #expect(subtle == elevated)
    }
}

@MainActor
@Suite("meter and chart pure functions")
struct MeterTests {
    @Test("broadcast curve: top 20 dB take half the bar")
    func curve() {
        #expect(yunMeterPosition(0, curve: .broadcast) == 0)
        #expect(abs(yunMeterPosition(1, curve: .broadcast) - 1) < 1e-9)
        #expect(abs(yunMeterPosition(0.1, curve: .broadcast) - 0.5) < 1e-9)  // -20 dB
        #expect(abs(yunMeterPosition(0.5, curve: .linear) - 0.5) < 1e-9)
        #expect(abs(yunMeterPosition(0.001, curve: .log) - 0.0) < 1e-9)  // -60 dB
    }

    @Test("default bands on 24 segments: 21, 22 warn; 23 danger (YunDesign's meter)")
    func bands() {
        let b = (0..<24).map { yunSegmentBand(index: $0, segments: 24, warnAt: 0.9, dangerAt: 0.96) }
        #expect(b.prefix(21).allSatisfy { $0 == 0 })
        #expect(b[21] == 1 && b[22] == 1 && b[23] == 2)
    }

    @Test("legend isolate toggles and dims the others")
    func isolate() {
        #expect(YunChartIsolation.toggled(nil, tapping: 2) == 2)
        #expect(YunChartIsolation.toggled(2, tapping: 2) == nil)
        #expect(YunChartIsolation.toggled(2, tapping: 1) == 1)
        #expect(YunChartIsolation.opacity(of: 1, isolated: nil) == 1)
        #expect(YunChartIsolation.opacity(of: 1, isolated: 2) == Yun.Chart.dimmedOpacity)
        #expect(YunChartIsolation.opacity(of: 2, isolated: 2) == 1)
    }
}
