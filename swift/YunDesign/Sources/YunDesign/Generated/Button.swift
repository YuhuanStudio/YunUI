// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Button looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunButtonSkin<Label: View>: View {
    var variant: YunButtonVariant
    var size: YunButtonSize
    var state: YunControlState = .rest
    @ViewBuilder var label: Label

    var body: some View {
        label
            .font(labelFont)
            .foregroundStyle(labelInk)
            .lineLimit(1)
            .frame(minHeight: labelLine)
            .padding(.horizontal, sides)
            .padding(.vertical, ends)
            .background(fill ?? .clear, in: Capsule(style: .circular))
            .overlay {
                if let ink = line {
                    Capsule(style: .circular).strokeBorder(ink, lineWidth: 1)
                }
            }
            .overlay {
                if let ink = state == .focus ? Color.accented(YunUIColour.ring, 0.872) : nil {
                    Capsule(style: .circular).inset(by: variant == .ghost ? 0 : -4).strokeBorder(ink, lineWidth: 2)
                }
            }
            .compositingGroup()
            .opacity(state == .disabled ? 0.5 : 1)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var fill: Color? {
        switch variant {
        case .primary:
            switch state {
            case .hover: Color.accented(ButtonColours.fillPrimaryHover, 0.878)
            case .pressed: Color.accented(ButtonColours.fillPrimaryPressed, 0.869)
            default: Color.accented(YunUIColour.textPrimary, 1)
            }
        case .secondary:
            switch state {
            case .hover: ButtonColours.fillSecondaryHover
            case .pressed: ButtonColours.fillSecondaryPressed
            default: ButtonColours.fillSecondaryRest
            }
        case .ghost:
            switch state {
            case .hover: ButtonColours.fillGhostHover
            case .pressed: ButtonColours.fillGhostPressed
            default: nil
            }
        case .outline:
            switch state {
            case .hover: ButtonColours.fillOutlineHover
            case .pressed: ButtonColours.fillOutlinePressed
            default: nil
            }
        case .amber:
            switch state {
            case .hover: ButtonColours.fillAmberHover
            case .pressed: ButtonColours.fillAmberPressed
            default: ButtonColours.fillAmberRest
            }
        case .destructive:
            switch state {
            case .hover: ButtonColours.fillDestructiveHover
            case .pressed: ButtonColours.fillDestructivePressed
            default: ButtonColours.fillDestructiveRest
            }
        }
    }

    private var line: Color? {
        switch variant {
        case .outline:
            switch state {
            case .hover, .pressed: YunUIColour.borderStrong
            default: YunUIColour.borderSubtle
            }
        default: nil
        }
    }

    private var labelFont: Font {
        switch size {
        case .xs: .system(size: 11, weight: .medium)
        case .sm: .system(size: 12, weight: .medium)
        case .md: .system(size: 13, weight: .medium)
        case .lg: .system(size: 14, weight: .medium)
        }
    }

    private var labelInk: Color {
        switch variant {
        case .primary: YunUIColour.bgBase
        case .ghost:
            switch state {
            case .hover, .pressed: YunUIColour.textPrimary
            default: ButtonColours.labelInkGhostRest
            }
        case .amber: YunUIColour.warning
        case .destructive: YunUIColour.error
        default: YunUIColour.textPrimary
        }
    }

    private var labelLine: CGFloat {
        switch size {
        case .xs: 16
        case .sm: 18
        case .md: 20
        case .lg: 22
        }
    }

    private var sides: CGFloat {
        switch variant {
        case .ghost:
            switch size {
            case .xs: 9
            case .sm: 13
            case .md: 11
            case .lg: 21
            }
        default:
            switch size {
            case .xs: 9
            case .sm: 13
            case .md: 15
            case .lg: 21
            }
        }
    }

    private var ends: CGFloat {
        switch size {
        case .xs: 4
        case .sm: 5
        case .md: 8
        case .lg: 11
        }
    }
}

private enum ButtonColours {
    static let fillPrimaryHover: Color = .adaptive((0.167, 0.167, 0.173, 1), (0.868, 0.868, 0.869, 1), (0.701, 0.701, 0.713, 1))
    static let fillPrimaryPressed: Color = .adaptive((0.163, 0.163, 0.17, 1), (0.87, 0.87, 0.871, 1), (0.686, 0.686, 0.699, 1))
    static let fillSecondaryRest: Color = .adaptive((0.035, 0.035, 0.043, 0.06), (1, 1, 1, 0.06), (0.831, 0.831, 0.847, 0.06))
    static let fillSecondaryHover: Color = .adaptive((0.029, 0.029, 0.036, 0.118), (1, 1, 1, 0.118), (0.69, 0.69, 0.703, 0.118))
    static let fillSecondaryPressed: Color = .adaptive((0.025, 0.025, 0.03, 0.136), (1, 1, 1, 0.136), (0.587, 0.587, 0.598, 0.136))
    static let fillGhostHover: Color = .adaptive((0, 0, 0, 0.059), (1, 1, 1, 0.098), (0.797, 0.797, 0.797, 0.098))
    static let fillGhostPressed: Color = .adaptive((0, 0, 0, 0.078), (1, 1, 1, 0.117), (0.658, 0.658, 0.658, 0.117))
    static let fillOutlineHover: Color = .adaptive((0.025, 0.025, 0.031, 0.069), (1, 1, 1, 0.069), (0.59, 0.59, 0.601, 0.069))
    static let fillOutlinePressed: Color = .adaptive((0.019, 0.019, 0.023, 0.088), (1, 1, 1, 0.088), (0.453, 0.453, 0.462, 0.088))
    static let fillAmberRest: Color = .adaptive((0.573, 0.251, 0.055, 0.1), (0.984, 0.749, 0.141, 0.1), (0.984, 0.749, 0.141, 0.1))
    static let fillAmberHover: Color = .adaptive((0.512, 0.224, 0.049, 0.187), (0.986, 0.776, 0.233, 0.187), (0.879, 0.669, 0.126, 0.187))
    static let fillAmberPressed: Color = .adaptive((0.46, 0.202, 0.044, 0.203), (0.987, 0.798, 0.31, 0.203), (0.79, 0.602, 0.113, 0.203))
    static let fillDestructiveRest: Color = .adaptive((0.725, 0.11, 0.11, 0.1), (0.973, 0.443, 0.443, 0.1), (0.973, 0.443, 0.443, 0.1))
    static let fillDestructiveHover: Color = .adaptive((0.647, 0.098, 0.098, 0.187), (0.976, 0.503, 0.503, 0.187), (0.869, 0.396, 0.396, 0.187))
    static let fillDestructivePressed: Color = .adaptive((0.582, 0.088, 0.088, 0.203), (0.978, 0.553, 0.553, 0.203), (0.781, 0.356, 0.356, 0.203))
    static let labelInkGhostRest: Color = .adaptive((0.388, 0.388, 0.42, 1), (0.604, 0.604, 0.639, 1), (0.604, 0.604, 0.639, 1))
}

public enum YunButtonVariant: String, CaseIterable, Sendable {
    case primary, secondary, ghost, outline, amber, destructive
}

public enum YunButtonSize: String, CaseIterable, Sendable {
    case xs, sm, md, lg
}
