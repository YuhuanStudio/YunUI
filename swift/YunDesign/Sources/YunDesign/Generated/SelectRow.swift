// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a SelectRow looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunSelectRowSkin: View {
    var isSelected: Bool
    var state: YunControlState = .rest
    var title: String
    var detail: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(title)
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(YunUIColour.textPrimary)
                .lineLimit(1)
                .frame(height: 20)
                .frame(maxWidth: .infinity, alignment: .leading)
            if hasDetail {
                Text(detail ?? "")
                    .font(.system(size: 11, weight: .regular))
                    .foregroundStyle(YunUIColour.textTertiary)
                    .lineLimit(1)
                    .frame(height: 16)
                    .layoutPriority(1)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 4)
        .frame(maxWidth: .infinity, minHeight: hasDetail ? 44 : 32, alignment: .leading)
        .padding(.horizontal, 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background((state == .rest ? nil : YunUIColour.hover) ?? .clear, in: RoundedRectangle(cornerRadius: 12, style: .circular))
        .overlay(alignment: .leading) {
            if let ink = bar {
                RoundedRectangle(cornerRadius: 2, style: .circular).fill(ink)
                    .frame(width: 3, height: isSelected ? hasDetail ? 24 : 18 : (hasDetail ? 24 : 16))
                    .offset(x: 5)
            }
        }
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: isSelected)
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var hasDetail: Bool { detail != nil }

    private var bar: Color? {
        isSelected ? Color.accented(YunUIColour.textPrimary, 0.886) : (state == .rest ? nil : Color.accented(SelectRowColours.barHover, 0.886))
    }
}

private enum SelectRowColours {
    static let barHover: Color = .adaptive((0.035, 0.035, 0.043, 0.3), (1, 1, 1, 0.3), (0.831, 0.831, 0.847, 0.3))
}
