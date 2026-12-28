// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Switch looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunSwitchSkin: View {
    var variant: YunSwitchVariant
    var size: YunSwitchSize
    var isOn: Bool
    var state: YunControlState = .rest

    var body: some View {
        Capsule(style: .circular).fill(isOn ? YunUIColour.bgBase : YunUIColour.textTertiary)
            .frame(width: size == .sm ? 12 : 16, height: size == .sm ? 12 : 16)
            .shadow(color: SwitchColours.markShade, radius: 1.5, x: 0, y: 1)
            .offset(x: markShiftX, y: 0)
            .padding(.horizontal, 4)
            .padding(.vertical, 2)
            .frame(width: size == .sm ? 36 : 44, height: size == .sm ? 20 : 24, alignment: .leading)
            .background(fill, in: Capsule(style: .circular).inset(by: 1))
            .overlay {
                Capsule(style: .circular).strokeBorder(line, lineWidth: 2)
            }
            .overlay {
                if let ink = state == .focus ? Color.accented(YunUIColour.ring, 0.872) : nil {
                    Capsule(style: .circular).inset(by: -4).strokeBorder(ink, lineWidth: 2)
                }
            }
            .compositingGroup()
            .opacity(state == .disabled ? 0.5 : 1)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: isOn)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var fill: Color {
        switch variant {
        case .default: isOn ? Color.accented(YunUIColour.textPrimary, 1) : YunUIColour.bgMuted
        case .success: isOn ? YunUIColour.success : YunUIColour.bgMuted
        case .warning: isOn ? YunUIColour.warning : YunUIColour.bgMuted
        case .danger: isOn ? YunUIColour.error : YunUIColour.bgMuted
        }
    }

    private var line: Color {
        switch variant {
        case .default: isOn ? Color.accented(YunUIColour.textPrimary, 1) : YunUIColour.borderStrong
        case .success: isOn ? YunUIColour.success : YunUIColour.borderStrong
        case .warning: isOn ? YunUIColour.warning : YunUIColour.borderStrong
        case .danger: isOn ? YunUIColour.error : YunUIColour.borderStrong
        }
    }

    private var markShiftX: CGFloat {
        switch size {
        case .sm: isOn ? 16 : 0
        case .md: isOn ? 20 : 0
        }
    }
}

private enum SwitchColours {
    static let markShade: Color = .adaptive((0, 0, 0, 0.1), (0, 0, 0, 0.1), (0, 0, 0, 0.1))
}

public enum YunSwitchVariant: String, CaseIterable, Sendable {
    case `default`, success, warning, danger
}

public enum YunSwitchSize: String, CaseIterable, Sendable {
    case sm, md
}
