// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Alert looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunAlertSkin: View {
    var variant: YunAlertVariant
    var title: String
    var text: String?

    var body: some View {
        HStack(alignment: .top, spacing: 8) {
            if variant == .error {
                YunGlyph(.circleAlert, size: 16, stroke: 2)
                    .foregroundStyle(YunUIColour.error)
                    .padding(.init(top: 2, leading: 0, bottom: 0, trailing: 0))
            }
            if variant == .warning {
                YunGlyph(.triangleAlert, size: 16, stroke: 2)
                    .foregroundStyle(YunUIColour.warning)
                    .padding(.init(top: 2, leading: 0, bottom: 0, trailing: 0))
            }
            if variant == .success {
                YunGlyph(.circleCheck, size: 16, stroke: 2)
                    .foregroundStyle(YunUIColour.success)
                    .padding(.init(top: 2, leading: 0, bottom: 0, trailing: 0))
            }
            if infoShown {
                YunGlyph(.info, size: 16, stroke: 2)
                    .foregroundStyle(variant == .info ? YunUIColour.info : YunUIColour.textTertiary)
                    .padding(.init(top: 2, leading: 0, bottom: 0, trailing: 0))
            }
            VStack(alignment: .leading, spacing: 0) {
                Text(title)
                    .font(.system(size: 14, weight: .medium))
                    .foregroundStyle(YunUIColour.textPrimary)
                    .modifier(Leading(14, line: 20))
                    .frame(maxWidth: .infinity, alignment: .leading)
                if hasText {
                    Text(text ?? "")
                        .font(.system(size: 14, weight: .regular))
                        .foregroundStyle(YunUIColour.textPrimary)
                        .modifier(Leading(14, line: 20))
                        .padding(.init(top: 2, leading: 0, bottom: 0, trailing: 0))
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(variant == .error ? AlertColours.fillError : YunUIColour.bgMuted, in: RoundedRectangle(cornerRadius: hasText ? 18 : 12, style: .circular))
    }

    private var hasText: Bool { text != nil }

    private var infoShown: Bool {
        switch variant {
        case .info, .neutral: true
        default: false
        }
    }
}

private enum AlertColours {
    static let fillError: Color = .adaptive((0.984, 0.947, 0.947, 1), (0.132, 0.1, 0.111, 1), (0.095, 0.063, 0.063, 1))
}

public enum YunAlertVariant: String, CaseIterable, Sendable {
    case info, success, warning, error, neutral
}
