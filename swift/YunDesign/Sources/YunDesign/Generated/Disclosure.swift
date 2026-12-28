// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Disclosure looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunDisclosureSkin: View {
    var state: YunControlState = .rest
    var title: String

    var body: some View {
        HStack(alignment: .center, spacing: 8) {
            Text(title)
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(YunUIColour.textPrimary)
                .lineLimit(1)
                .frame(height: 20)
                .layoutPriority(1)
            Color.clear
                .frame(maxWidth: .infinity, alignment: .leading)
            YunGlyph(.chevronDown, size: 14, stroke: 2)
                .foregroundStyle(YunUIColour.textTertiary)
        }
        .padding(.horizontal, 8)
        .frame(minHeight: 28, alignment: .leading)
        .background((state == .rest ? nil : YunUIColour.hover) ?? .clear, in: RoundedRectangle(cornerRadius: 12, style: .circular))
        .padding(7)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(YunUIColour.bgCard, in: RoundedRectangle(cornerRadius: 18, style: .circular).inset(by: 0.5))
        .overlay {
            RoundedRectangle(cornerRadius: 18, style: .circular).strokeBorder(YunUIColour.borderSubtle, lineWidth: 1)
        }
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }
}
