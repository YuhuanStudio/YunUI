// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a SelectTrigger looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunSelectTriggerSkin: View {
    var filled: Bool
    var state: YunControlState = .rest
    var title: String

    var body: some View {
        HStack(alignment: .center, spacing: 8) {
            Text(title)
                .font(filled ? .system(size: 14, weight: .medium) : .system(size: 14, weight: .regular))
                .foregroundStyle(filled ? YunUIColour.textPrimary : YunUIColour.textTertiary)
                .lineLimit(1)
                .frame(height: 20)
                .frame(maxWidth: .infinity, alignment: .leading)
            YunGlyph(.chevronDown, size: 14, stroke: 2)
                .foregroundStyle(YunUIColour.textTertiary)
                .rotationEffect(.degrees(state == .open ? 180 : 0))
        }
        .padding(.horizontal, 15)
        .padding(.vertical, 1)
        .frame(height: 36)
        .background(YunUIColour.bgCard, in: Capsule(style: .circular).inset(by: 0.5))
        .overlay {
            Capsule(style: .circular).strokeBorder(titleLine, lineWidth: 1)
        }
        .overlay {
            if let ink = state == .focus ? Color.accented(YunUIColour.ring, 0.872) : nil {
                Capsule(style: .circular).inset(by: -4).strokeBorder(ink, lineWidth: 2)
            }
        }
        .compositingGroup()
        .opacity(state == .disabled ? 0.5 : 1)
        .frame(maxWidth: .infinity, alignment: .leading)
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var titleLine: Color {
        switch state {
        case .hover, .pressed, .open: YunUIColour.borderStrong
        default: YunUIColour.borderSubtle
        }
    }
}
