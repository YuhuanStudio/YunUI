// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a StatCard looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunStatCardSkin: View {
    var label: String
    var value: String
    var note: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(label)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(YunUIColour.textTertiary)
                .modifier(Leading(12, line: 16))
                .padding(.init(top: 0, leading: 0, bottom: 6, trailing: 0))
            Text(value)
                .font(.system(size: 24, weight: .semibold).monospacedDigit())
                .foregroundStyle(YunUIColour.textPrimary)
                .modifier(Leading(24, line: 32))
                .tracking(-0.6)
            if hasNote {
                Text(note ?? "")
                    .font(.system(size: 12, weight: .regular))
                    .foregroundStyle(YunUIColour.textTertiary)
                    .modifier(Leading(12, line: 16))
                    .padding(.init(top: 4, leading: 0, bottom: 0, trailing: 0))
            }
        }
        .padding(17)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(YunUIColour.bgCard, in: RoundedRectangle(cornerRadius: 18, style: .circular).inset(by: 0.5))
        .overlay {
            RoundedRectangle(cornerRadius: 18, style: .circular).strokeBorder(YunUIColour.borderSubtle, lineWidth: 1)
        }
    }

    private var hasNote: Bool { note != nil }
}
