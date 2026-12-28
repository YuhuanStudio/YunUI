// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Chip looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunChipSkin: View {
    var isOn: Bool
    var state: YunControlState = .rest
    var text: String

    var body: some View {
        Text(text)
            .font(.system(size: 12, weight: .medium))
            .foregroundStyle(textInk)
            .lineLimit(1)
            .frame(height: 16)
            .padding(.horizontal, 12)
            .frame(height: 28)
            .background(fill, in: Capsule(style: .circular))
            .overlay {
                if let ink = state == .focus ? Color.accented(YunUIColour.ring, 0.872) : nil {
                    Capsule(style: .circular).strokeBorder(ink, lineWidth: 2)
                }
            }
            .compositingGroup()
            .opacity(state == .disabled ? 0.5 : 1)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: isOn)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var fill: Color {
        switch isOn {
        case false:
            switch state {
            case .hover, .pressed: YunUIColour.selected
            default: YunUIColour.hover
            }
        case true: Color.accented(YunUIColour.textPrimary, 1)
        }
    }

    private var textInk: Color {
        switch isOn {
        case false:
            switch state {
            case .hover, .pressed: YunUIColour.textPrimary
            default: YunUIColour.textTertiary
            }
        case true: YunUIColour.bgBase
        }
    }
}
