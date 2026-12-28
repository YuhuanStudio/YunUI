// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a StatusPill looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunStatusPillSkin: View {
    var tone: YunStatusPillTone
    var dot: Bool
    var flat: Bool
    var label: String
    var value: String?

    var body: some View {
        HStack(alignment: .center, spacing: 6) {
            if dot {
                Capsule(style: .circular).fill(markFill)
                    .frame(width: 6, height: 6)
            }
            Text(label)
                .font(flat ? .system(size: 12, weight: .regular) : .system(size: 11, weight: .regular))
                .foregroundStyle(YunUIColour.textSecondary)
                .lineLimit(1)
                .frame(height: 16)
            if hasValue {
                Text(value ?? "")
                    .font(valueFont)
                    .foregroundStyle(flat ? YunUIColour.textSecondary : YunUIColour.textPrimary)
                    .lineLimit(1)
                    .frame(height: 16)
            }
        }
        .padding(.horizontal, flat ? 0 : 10)
        .padding(.vertical, flat ? 0 : 4)
        .background((flat ? nil : YunUIColour.bgMuted) ?? .clear, in: RoundedRectangle(cornerRadius: flat ? 0 : 999, style: .circular))
    }

    private var hasValue: Bool { value != nil }

    private var markFill: Color {
        switch tone {
        case .neutral: YunUIColour.textSecondary
        case .success: YunUIColour.success
        case .warning: YunUIColour.warning
        case .danger: YunUIColour.error
        case .info: YunUIColour.info
        }
    }

    private var valueFont: Font {
        flat ? .system(size: 12, weight: .regular).monospacedDigit() : .system(size: 11, weight: .medium, design: .monospaced)
    }
}

public enum YunStatusPillTone: String, CaseIterable, Sendable {
    case neutral, success, warning, danger, info
}
