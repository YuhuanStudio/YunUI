// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a SettingRow looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunSettingRowSkin<Control: View>: View {
    var title: String
    var detail: String?
    @ViewBuilder var control: Control

    var body: some View {
        HStack(alignment: .center, spacing: 0) {
            VStack(alignment: .leading, spacing: 0) {
                Text(title)
                    .font(.system(size: 13, weight: .medium))
                    .foregroundStyle(YunUIColour.textPrimary)
                    .modifier(Leading(13, line: 20))
                    .frame(maxWidth: .infinity, alignment: .leading)
                if hasDetail {
                    Text(detail ?? "")
                        .font(.system(size: 12, weight: .regular))
                        .foregroundStyle(YunUIColour.textTertiary)
                        .modifier(Leading(12, line: 16))
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Spacer(minLength: 16)
            control
        }
        .padding(.vertical, 12)
        .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
    }

    private var hasDetail: Bool { detail != nil }
}
