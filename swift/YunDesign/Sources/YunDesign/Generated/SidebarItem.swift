// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a SidebarItem looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunSidebarItemSkin<Icon: View>: View {
    var isSelected: Bool
    var state: YunControlState = .rest
    var title: String
    @ViewBuilder var icon: Icon

    var body: some View {
        HStack(alignment: .center, spacing: 10) {
            icon
                .foregroundStyle(isSelected ? Color.accented(YunUIColour.textPrimary, 0.886) : YunUIColour.textPrimary)
                .frame(width: 12, height: 12)
            Text(title)
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(isSelected ? Color.accented(YunUIColour.textPrimary, 0.886) : YunUIColour.textPrimary)
                .lineLimit(1)
                .frame(height: 20)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background((state == .rest ? nil : YunUIColour.hover) ?? .clear, in: RoundedRectangle(cornerRadius: 12, style: .circular))
        .overlay(alignment: .leading) {
            if let ink = bar {
                RoundedRectangle(cornerRadius: 2, style: .circular).fill(ink)
                    .frame(width: 3, height: isSelected ? 18 : 16)
                    .offset(x: 5)
            }
        }
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: isSelected)
        .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var bar: Color? {
        isSelected ? Color.accented(YunUIColour.textPrimary, 0.886) : (state == .rest ? nil : Color.accented(SidebarItemColours.barHover, 0.886))
    }
}

private enum SidebarItemColours {
    static let barHover: Color = .adaptive((0.035, 0.035, 0.043, 0.3), (1, 1, 1, 0.3), (0.831, 0.831, 0.847, 0.3))
}
