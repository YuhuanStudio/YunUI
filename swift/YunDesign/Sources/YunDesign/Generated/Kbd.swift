// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Kbd looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunKbdSkin: View {
    var keys: String

    var body: some View {
        Text(keys)
            .font(.system(size: 11, weight: .medium, design: .monospaced))
            .foregroundStyle(YunUIColour.textTertiary)
            .modifier(Leading(11, line: 16, mono: true))
            .padding(.horizontal, 7)
            .padding(.vertical, 1)
            .frame(height: 20)
            .background(YunUIColour.bgMuted, in: RoundedRectangle(cornerRadius: 6, style: .circular).inset(by: 0.5))
            .overlay {
                RoundedRectangle(cornerRadius: 6, style: .circular).strokeBorder(YunUIColour.borderSubtle, lineWidth: 1)
            }
    }
}
