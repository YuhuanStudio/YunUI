// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a ThinkingBlock looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunThinkingBlockSkin: View {
    var state: YunControlState = .rest
    var title: String

    var body: some View {
        HStack(alignment: .center, spacing: 8) {
            Text(title)
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(YunUIColour.textPrimary)
                .lineLimit(1)
                .frame(height: 20)
            YunGlyph(.chevronDown, size: 14, stroke: 2)
                .foregroundStyle(state == .rest ? YunUIColour.textTertiary : YunUIColour.textPrimary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.init(top: 4, leading: 12, bottom: 4, trailing: 8))
        .frame(minHeight: 32, alignment: .leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }
}
