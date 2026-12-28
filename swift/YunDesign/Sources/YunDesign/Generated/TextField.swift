// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a TextField looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunTextFieldSkin: View {
    var state: YunControlState = .rest

    var body: some View {
        Color.clear
            .padding(.horizontal, 15)
            .padding(.vertical, 1)
            .frame(maxWidth: .infinity)
            .frame(height: 36)
            .background(YunUIColour.bgCard, in: Capsule(style: .circular).inset(by: 0.5))
            .overlay {
                Capsule(style: .circular).strokeBorder(markLine, lineWidth: 1)
            }
            .overlay {
                if let ink = state == .focus ? Color.accented(TextFieldColours.markHaloFocus, 0.872) : nil {
                    Capsule(style: .circular).inset(by: -3).strokeBorder(ink, lineWidth: 3)
                }
            }
            .compositingGroup()
            .opacity(state == .disabled ? 0.5 : 1)
            .frame(maxWidth: .infinity, alignment: .leading)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var markLine: Color {
        switch state {
        case .hover: YunUIColour.borderStrong
        case .focus: Color.accented(YunUIColour.ring, 0.872)
        default: YunUIColour.borderSubtle
        }
    }
}

private enum TextFieldColours {
    static let markHaloFocus: Color = .adaptive((0.522, 0.522, 0.557, 0.18), (0.49, 0.49, 0.529, 0.18), (0.49, 0.49, 0.529, 0.18))
}
