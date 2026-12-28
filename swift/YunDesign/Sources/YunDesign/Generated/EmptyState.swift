// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a EmptyState looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunEmptyStateSkin: View {
    var size: YunEmptyStateSize
    var title: String
    var detail: String?

    var body: some View {
        VStack(alignment: .center, spacing: 0) {
            Text(title)
                .font(titleFont)
                .foregroundStyle(YunUIColour.textPrimary)
                .modifier(size == .default ? Leading(14, line: 20) : Leading(13, line: 20))
                .multilineTextAlignment(.center)
                .modifier(AtMost(width: titleMost))
            if hasDetail {
                Text(detail ?? "")
                    .font(detailFont)
                    .foregroundStyle(YunUIColour.textTertiary)
                    .modifier(size == .default ? Leading(13, line: 20) : Leading(12, line: 16))
                    .multilineTextAlignment(.center)
                    .padding(.init(top: 2, leading: 0, bottom: 0, trailing: 0))
            }
        }
        .modifier(AtMost(width: titleMost2))
        .padding(.horizontal, 16)
        .padding(.vertical, size == .default ? 48 : 20)
        .frame(maxWidth: size == .default ? 384 : 448)
        .frame(maxWidth: .infinity)
    }

    private var hasDetail: Bool { detail != nil }

    private var titleFont: Font {
        size == .default ? .system(size: 14, weight: .medium) : .system(size: 13, weight: .medium)
    }

    private var titleMost: CGFloat {
        switch size {
        case .default: hasDetail ? .infinity : 384
        case .inline: hasDetail ? .infinity : 448
        }
    }

    private var detailFont: Font {
        size == .default ? .system(size: 13, weight: .regular) : .system(size: 12, weight: .regular)
    }

    private var titleMost2: CGFloat {
        switch size {
        case .default: hasDetail ? 384 : 448
        case .inline: 448
        }
    }
}

public enum YunEmptyStateSize: String, CaseIterable, Sendable {
    case `default`, inline
}
