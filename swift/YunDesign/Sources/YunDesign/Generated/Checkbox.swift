// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Checkbox looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunCheckboxSkin: View {
    var isOn: Bool
    var state: YunControlState = .rest

    var body: some View {
        Group {
            if isOn {
                YunGlyph(.check, size: 13, stroke: 3)
                    .foregroundStyle(YunUIColour.bgBase)
            }
        }
        .padding(2)
        .frame(width: 18, height: 18)
        .background((isOn ? Color.accented(YunUIColour.textPrimary, 1) : nil) ?? .clear, in: RoundedRectangle(cornerRadius: 6, style: .circular).inset(by: 1))
        .overlay {
            RoundedRectangle(cornerRadius: 6, style: .circular).strokeBorder(isOn ? Color.accented(YunUIColour.textPrimary, 1) : YunUIColour.borderStrong, lineWidth: 2)
        }
        .overlay {
            if let ink = state == .focus ? Color.accented(YunUIColour.ring, 0.872) : nil {
                RoundedRectangle(cornerRadius: 6, style: .circular).inset(by: -4).strokeBorder(ink, lineWidth: 2)
            }
        }
        .compositingGroup()
        .opacity(state == .disabled ? 0.5 : 1)
    }
}
