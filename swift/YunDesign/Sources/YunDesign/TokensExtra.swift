import AppKit
import SwiftUI
import os

// Tokens added to follow YunUI `arc` (a8ad8da + e8dcb15). Kept apart from
// Tokens.swift so the original file stays diffable against YunAudio's copy.

// MARK: - Midnight (true-black)

/// YunUI's `true-black` theme: an OLED page at pure `#000000` with the elevated
/// surfaces lifted a hair so fills stay visible.
///
/// It is a second dark palette rather than a fourth `YunAppearance`, because
/// adding a case to that public enum would break every consumer's exhaustive
/// `switch`. Turn it on while the appearance is dark.
public enum YunMidnight {
    private static let flag = OSAllocatedUnfairLock(initialState: false)

    /// Read from `NSColor` dynamic providers on whatever thread draws, hence a lock.
    public static var isEnabled: Bool {
        get { flag.withLock { $0 } }
        set { flag.withLock { $0 = newValue } }
    }
}

private struct YunMidnightKey: EnvironmentKey {
    static let defaultValue: Bool? = nil
}

extension EnvironmentValues {
    /// Midnight for this subtree, as set by `View.yunMidnight(_:)`. nil (the
    /// default) means "follow the global `YunMidnight.isEnabled`".
    public var yunMidnight: Bool? {
        get { self[YunMidnightKey.self] }
        set { self[YunMidnightKey.self] = newValue }
    }
}

extension View {
    /// Turns midnight on or off from the view tree, so an app does not need to
    /// set `YunMidnight.isEnabled` and rebuild.
    ///
    /// The palette resolves colours at draw time through `NSColor` providers,
    /// which cannot read the SwiftUI environment, so this modifier also writes
    /// `YunMidnight.isEnabled` while its body is evaluated. Use it once at the
    /// root of a window. Nesting a different value inside it is not supported:
    /// the last body evaluated wins for the whole window.
    public func yunMidnight(_ enabled: Bool = true) -> some View {
        environment(\.yunMidnight, enabled).modifier(YunMidnightSync(enabled: enabled))
    }
}

private struct YunMidnightSync: ViewModifier {
    let enabled: Bool
    func body(content: Content) -> some View {
        YunMidnight.isEnabled = enabled
        return content
    }
}

// MARK: - Density

/// `data-yunui-density="compact"`. Native default is comfortable, which equals
/// the existing `Yun.Text` scale; compact tightens table rows and stat tiles.
public enum YunDensity: String, CaseIterable, Sendable {
    case comfortable, compact

    /// Table row padding, from `--yunui-density-pad-x/-y` (0.75rem / 0.5rem).
    var rowPaddingX: CGFloat { self == .compact ? 12 : 16 }
    var rowPaddingY: CGFloat { self == .compact ? 8 : 10 }
    /// `.yunui-th` height 2.25rem in compact.
    var headerHeight: CGFloat { self == .compact ? 36 : 40 }
}

private struct YunDensityKey: EnvironmentKey {
    static let defaultValue: YunDensity = .comfortable
}

extension EnvironmentValues {
    public var yunDensity: YunDensity {
        get { self[YunDensityKey.self] }
        set { self[YunDensityKey.self] = newValue }
    }
}

extension View {
    public func yunDensity(_ density: YunDensity) -> some View {
        environment(\.yunDensity, density)
    }
}

// MARK: - Type scale additions

extension Yun.Text {
    /// Compact scale of YunUI arc, density section: page title 20, section 14,
    /// caption 12 (CJK needs more room than 11), stat 22, hero 28.
    public static let pageTitle = Font.system(size: 20, weight: .semibold)
    public static let section = Font.system(size: 14, weight: .semibold)
    public static let caption12 = Font.system(size: 12, weight: .regular)
    public static let stat = Font.system(size: 22, weight: .semibold).monospacedDigit()
    /// Dense stat tile value (`YunStatCard(dense:)`): 20 tabular, so a row of
    /// eleven tiles fits in about 1100pt.
    public static let statDense = Font.system(size: 20, weight: .semibold).monospacedDigit()
    /// Dense tile label: 11 medium, so long names fit in a narrow tile.
    public static let labelDense = Font.system(size: 11, weight: .medium)
    public static let hero = Font.system(size: 28, weight: .semibold).monospacedDigit()
    /// Table body: 13, tabular digits.
    public static let table = Font.system(size: 13, weight: .regular).monospacedDigit()
    /// Table header / chart tick: 12 medium and 10 tabular.
    public static let tableHeader = Font.system(size: 12, weight: .medium)
    public static let tick = Font.system(size: 10, weight: .regular).monospacedDigit()
    /// Code: SF Mono 12.
    public static let code = Font.system(size: 12, weight: .regular, design: .monospaced)

    /// Any size with fixed-width digits, so a value changing in place never
    /// shuffles its neighbours.
    public static func numeric(
        _ size: CGFloat, weight: Font.Weight = .regular, monospaced: Bool = false
    ) -> Font {
        Font.system(size: size, weight: weight, design: monospaced ? .monospaced : .default)
            .monospacedDigit()
    }
}

// MARK: - Chart tokens

extension Yun {
    /// `--chart-1…8` and the recessive chrome. The order of the series is the
    /// colour-blind-safety mechanism in YunUI; never reorder.
    public enum Chart {
        private static let colours = [
            YunUIColour.chart1, YunUIColour.chart2, YunUIColour.chart3, YunUIColour.chart4,
            YunUIColour.chart5, YunUIColour.chart6, YunUIColour.chart7, YunUIColour.chart8,
        ]

        public static func series(_ index: Int) -> Color { colours[((index % 8) + 8) % 8] }
        public static var all: [Color] { colours }

        public static let muted = YunUIColour.chartMuted
        public static let surface = Yun.Palette.card
        public static let grid = YunUIColour.chartGrid
        public static let axis = YunUIColour.chartAxis
        public static let marker = YunUIColour.chartMarker
        /// Axis labels: `--text-tertiary`.
        public static let ink = Yun.Palette.textTertiary

        /// Opacity of a series while another is isolated in the legend.
        public static let dimmedOpacity: Double = 0.18
    }
}

// MARK: - Motion

extension Yun {
    /// `tokens.css` MOTION section.
    ///
    /// Durations in seconds, easings as cubic-bezier control points, the spring
    /// as the critically damped equivalent of `--ease-spring` (no overshoot).
    /// Reduce Motion follows the same rules as the stylesheet's
    /// `prefers-reduced-motion` block: offset, blur and scale go to nothing,
    /// base/slow/spring shorten.
    public enum Motion {
        public struct Bezier: Equatable, Sendable {
            public let x1: Double, y1: Double, x2: Double, y2: Double
            public func animation(duration: Double) -> Animation {
                .timingCurve(x1, y1, x2, y2, duration: duration)
            }
        }
        public static let easeOut = Bezier(x1: 0.16, y1: 1, x2: 0.3, y2: 1)
        public static let easeStandard = Bezier(x1: 0.2, y1: 0, x2: 0, y2: 1)
        public static let easeIn = Bezier(x1: 0.4, y1: 0, x2: 1, y2: 1)
        public static let easeExit = Bezier(x1: 0.7, y1: 0, x2: 0.84, y2: 0)
        public static let easeInOut = Bezier(x1: 0.65, y1: 0, x2: 0.35, y2: 1)

        public static let instant: Double = 0.080
        public static let fast: Double = 0.120
        public static let base: Double = 0.200
        public static let slow: Double = 0.280
        public static let spring: Double = 0.420
        public static let roll: Double = 0.180
        public static let settle: Double = 0.360
        public static let enterOffset: CGFloat = 6
        public static let enterBlur: CGFloat = 4
        public static let popScale: CGFloat = 0.96

        /// Reduced-motion overrides, as in tokens.css.
        public static let reducedBase: Double = 0.100
        public static let reducedSlow: Double = 0.120
        public static let reducedSpring: Double = 0.120

        public enum Kind: Sendable {
            case instant, fast, base, slow, spring, roll, settle
        }

        public static func duration(_ kind: Kind, reduced: Bool) -> Double {
            switch kind {
            case .instant: instant
            case .fast: fast
            case .base: reduced ? reducedBase : base
            case .slow: reduced ? reducedSlow : slow
            case .spring: reduced ? reducedSpring : spring
            case .roll: roll
            case .settle: settle
            }
        }

        /// The animation for a kind. `.spring` is critically damped.
        public static func animation(_ kind: Kind, reduced: Bool) -> Animation {
            let d = duration(kind, reduced: reduced)
            if kind == .spring, !reduced { return .spring(duration: d, bounce: 0) }
            return easeOut.animation(duration: d)
        }

        public static func enterOffset(reduced: Bool) -> CGFloat { reduced ? 0 : enterOffset }
        public static func enterBlur(reduced: Bool) -> CGFloat { reduced ? 0 : enterBlur }
        public static func popScale(reduced: Bool) -> CGFloat { reduced ? 1 : popScale }

        /// For code outside a view (AppKit, timers).
        public static var systemReduceMotion: Bool {
            NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
        }
    }
}

extension View {
    /// `animation(_:value:)` with a motion token, honouring Reduce Motion.
    public func yunAnimation<V: Equatable>(
        _ kind: Yun.Motion.Kind = .fast, value: V
    ) -> some View {
        modifier(YunAnimationModifier(kind: kind, value: value))
    }

    /// Enter transition per YunUI `animate-enter`: opacity plus a 6pt rise and
    /// 4pt blur that Reduce Motion removes, leaving the opacity change.
    public func yunEnter(_ isVisible: Bool) -> some View {
        modifier(YunEnterModifier(isVisible: isVisible))
    }
}

private struct YunAnimationModifier<V: Equatable>: ViewModifier {
    let kind: Yun.Motion.Kind
    let value: V
    @Environment(\.accessibilityReduceMotion) private var reduced
    func body(content: Content) -> some View {
        content.animation(Yun.Motion.animation(kind, reduced: reduced), value: value)
    }
}

private struct YunEnterModifier: ViewModifier {
    let isVisible: Bool
    @Environment(\.accessibilityReduceMotion) private var reduced
    func body(content: Content) -> some View {
        content
            .opacity(isVisible ? 1 : 0)
            .offset(y: isVisible ? 0 : Yun.Motion.enterOffset(reduced: reduced))
            .blur(radius: isVisible ? 0 : Yun.Motion.enterBlur(reduced: reduced))
            .animation(Yun.Motion.animation(.base, reduced: reduced), value: isVisible)
    }
}
