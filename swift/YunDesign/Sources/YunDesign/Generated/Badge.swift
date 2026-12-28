// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Badge looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunBadgeSkin<Icon: View>: View {
    var variant: YunBadgeVariant
    var size: YunBadgeSize
    var text: String
    @ViewBuilder var icon: Icon

    var body: some View {
        HStack(alignment: .center, spacing: gap) {
            if boxShown {
                Capsule(style: .circular).fill(markFill)
                    .frame(width: 6, height: 6)
            }
            if hasIcon {
                icon
                    .foregroundStyle(iconInk)
                    .frame(width: 12, height: 12)
            }
            Text(text)
                .font(textFont)
                .foregroundStyle(variant == .outline ? YunUIColour.textPrimary : YunUIColour.textSecondary)
                .lineLimit(1)
                .frame(height: 16)
        }
        .padding(.horizontal, sides)
        .frame(height: size == .sm ? 20 : 24)
        .background((variant == .default ? YunUIColour.hover : nil) ?? .clear, in: RoundedRectangle(cornerRadius: radius, style: .circular))
        .overlay {
            if let ink = variant == .outline ? YunUIColour.borderSubtle : nil {
                RoundedRectangle(cornerRadius: radius, style: .circular).strokeBorder(ink, lineWidth: 1)
            }
        }
    }

    private var hasIcon: Bool { Icon.self != EmptyView.self }

    private var gap: CGFloat {
        switch variant {
        case .default, .outline: 4
        default: 6
        }
    }

    private var markFill: Color {
        switch variant {
        case .warning: YunUIColour.warning
        case .error: YunUIColour.error
        case .info: YunUIColour.info
        default: YunUIColour.success
        }
    }

    private var boxShown: Bool {
        switch variant {
        case .default, .outline: false
        default: !hasIcon
        }
    }

    private var iconInk: Color {
        switch variant {
        case .default: YunUIColour.textSecondary
        case .success: YunUIColour.success
        case .warning: YunUIColour.warning
        case .error: YunUIColour.error
        case .info: YunUIColour.info
        case .outline: YunUIColour.textPrimary
        }
    }

    private var textFont: Font {
        switch variant {
        case .default, .outline: size == .sm ? .system(size: 11, weight: .medium) : .system(size: 12, weight: .medium)
        default: .system(size: 12, weight: .medium)
        }
    }

    private var sides: CGFloat {
        switch variant {
        case .default, .outline: size == .sm ? 8 : 10
        default: 0
        }
    }

    private var radius: CGFloat {
        switch variant {
        case .default, .outline: 999
        default: 0
        }
    }
}

public enum YunBadgeVariant: String, CaseIterable, Sendable {
    case `default`, success, warning, error, info, outline
}

public enum YunBadgeSize: String, CaseIterable, Sendable {
    case sm, md
}
