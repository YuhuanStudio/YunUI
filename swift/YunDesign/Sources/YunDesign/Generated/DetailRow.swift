// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a DetailRow looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunDetailRowSkin: View {
    var tone: YunDetailRowTone
    var mono: Bool
    var label: String
    var value: String

    var body: some View {
        BesideOrBelow(gap: 12, below: 2, first: 0.6) {
            Text(label)
                .font(.system(size: 13, weight: .regular))
                .foregroundStyle(YunUIColour.textTertiary)
                .lineLimit(1)
                .frame(height: 17.875)
                .layoutPriority(1)
            Text(value)
                .font(valueFont)
                .foregroundStyle(valueInk)
                .lineLimit(3)
                .modifier(mono ? Leading(11, line: 15.125, mono: true) : Leading(11, line: 15.125))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var valueFont: Font {
        mono ? .system(size: 11, weight: .medium, design: .monospaced) : .system(size: 11, weight: .regular)
    }

    private var valueInk: Color {
        switch tone {
        case .neutral: YunUIColour.textPrimary
        case .success: YunUIColour.success
        case .warning: YunUIColour.warning
        case .error: YunUIColour.error
        }
    }
}

public enum YunDetailRowTone: String, CaseIterable, Sendable {
    case neutral, success, warning, error
}
