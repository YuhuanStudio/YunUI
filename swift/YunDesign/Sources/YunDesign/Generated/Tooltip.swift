// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Tooltip looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunTooltipSkin: View {
    var text: String

    var body: some View {
        Text(text)
            .font(.system(size: 12, weight: .regular))
            .foregroundStyle(YunUIColour.bgBase)
            .modifier(Leading(12, line: 16))
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .modifier(AtMost(width: 320))
            .background {
                RoundedRectangle(cornerRadius: 12, style: .circular).fill(YunUIColour.textPrimary)
                    .shadow(color: TooltipColours.shade, radius: 1, x: 0, y: 1)
                    .background {
                        RoundedRectangle(cornerRadius: 12, style: .circular).inset(by: 6).fill(YunUIColour.textPrimary)
                            .shadow(color: TooltipColours.shade_, radius: 12, x: 0, y: 8)
                    }
            }
            .overlay {
                RoundedRectangle(cornerRadius: 13, style: .circular).inset(by: -1).strokeBorder(TooltipColours.halo, lineWidth: 1)
            }
    }
}

private enum TooltipColours {
    static let shade: Color = .adaptive((0, 0, 0, 0.05), (0, 0, 0, 0.4), (0, 0, 0, 0))
    static let shade_: Color = .adaptive((0, 0, 0, 0.12), (0, 0, 0, 0.5), (0, 0, 0, 0))
    static let halo: Color = .adaptive((0, 0, 0, 0), (0, 0, 0, 0), (0.149, 0.149, 0.149, 1))
}
