// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a ToolCall looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunToolCallSkin: View {
    var outcome: YunToolCallOutcome
    var state: YunControlState = .rest
    var title: String
    var detail: String

    var body: some View {
        HStack(alignment: .center, spacing: 8) {
            HStack(alignment: .center, spacing: 8) {
                Text(title)
                    .font(.system(size: 13, weight: .medium))
                    .foregroundStyle(outcome == .denied ? YunUIColour.textTertiary : YunUIColour.textPrimary)
                    .lineLimit(1)
                    .frame(height: 20)
                YunGlyph(.chevronDown, size: 14, stroke: 2)
                    .foregroundStyle(state == .rest ? YunUIColour.textTertiary : YunUIColour.textPrimary)
                if outcome != .success {
                    HStack(alignment: .center, spacing: outcome == .denied ? 0 : 6) {
                        Capsule(style: .circular).fill(markFill)
                            .frame(width: 6, height: 6)
                        if outcome == .denied {
                            HStack(alignment: .top, spacing: 0) {
                                Color.clear
                                    .frame(width: 0, height: 16, alignment: .leading)
                                Text("Denied")
                                    .font(.system(size: 12, weight: .regular))
                                    .foregroundStyle(YunUIColour.textTertiary)
                                    .lineLimit(1)
                                    .frame(height: 16)
                                    .padding(.init(top: 0, leading: 6, bottom: 0, trailing: 0))
                            }
                            .frame(height: 16)
                        }
                        if outcome == .error {
                            Text("Failed")
                                .font(.system(size: 12, weight: .regular))
                                .foregroundStyle(YunUIColour.textSecondary)
                                .lineLimit(1)
                                .frame(height: 16)
                        }
                        if outcome == .warning {
                            Text("Done with warnings")
                                .font(.system(size: 12, weight: .regular))
                                .foregroundStyle(YunUIColour.textSecondary)
                                .lineLimit(1)
                                .frame(height: 16)
                        }
                    }
                }
                if outcome == .success {
                    YunGlyph(.check, size: 12, stroke: 2)
                        .foregroundStyle(state == .rest ? YunUIColour.textTertiary : YunUIColour.textPrimary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            HStack(alignment: .top, spacing: 0) {
                Color.clear
                    .frame(width: 0, height: 16, alignment: .leading)
                Text(detail)
                    .font(.system(size: 12, weight: .regular).monospacedDigit())
                    .foregroundStyle(YunUIColour.textTertiary)
                    .lineLimit(1)
                    .frame(height: 16)
            }
            .frame(height: 16)
        }
        .padding(.init(top: 4, leading: 12, bottom: 4, trailing: 8))
        .frame(minHeight: 32, alignment: .leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var markFill: Color {
        switch outcome {
        case .error: YunUIColour.error
        case .denied: YunUIColour.textTertiary
        default: YunUIColour.warning
        }
    }
}

public enum YunToolCallOutcome: String, CaseIterable, Sendable {
    case success, warning, error, denied
}
