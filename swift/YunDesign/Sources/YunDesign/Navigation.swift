import SwiftUI

// Counterparts of YunUI's `Sidebar` (src/patterns/sidebar.tsx) and its
// `.nav-item` rules in styles/yunui.css. The sidebar owns no routing: the host
// marks the selected item and reacts to the action.

/// `Sidebar`: a window-tier column with a hairline on its trailing edge. Put
/// `YunSidebarSection`s and `YunSidebarItem`s in it. It does not scroll; a host
/// with more items than fit wraps it in a `ScrollView`.
public struct YunSidebar<Content: View>: View {
    private let width: CGFloat
    private let content: Content

    /// - Parameter width: 240 by default. YunUI uses 256 (`w-64`); native
    ///   window chrome makes a slightly narrower column read better.
    public init(width: CGFloat = 240, @ViewBuilder content: () -> Content) {
        self.width = width
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            content
            Spacer(minLength: 0)
        }
        .padding(12)
        .frame(width: width, alignment: .topLeading)
        .frame(maxHeight: .infinity, alignment: .top)
        .background(Yun.Palette.windowBackground)
        .overlay(alignment: .trailing) {
            Rectangle().fill(Yun.Palette.borderHairline).frame(width: 1)
        }
        .accessibilityElement(children: .contain)
    }
}

/// An optional heading over a group of items, in the sidebar's section style
/// (YunUI compact `.nav-section`: sentence case, 12, tertiary ink).
public struct YunSidebarSection<Content: View>: View {
    private let title: String?
    private let content: Content

    public init(_ title: String? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            if let title {
                Text(title)
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(Yun.Palette.textTertiary)
                    .lineLimit(1)
                    .padding(.horizontal, 12)
                    .padding(.bottom, 4)
                    .accessibilityAddTraits(.isHeader)
            }
            content
        }
    }
}

/// One navigation row: an optional icon, a label, and an optional trailing
/// badge (a count, usually).
///
/// Selected follows `.nav-item.active`: primary ink, a 6% wash, and a 3pt bar
/// on the leading edge (`NavStateIndicator`). Hover lifts the ink and adds a
/// faint wash; the selected state is not drawn by hover. Disabled dims the row.
public struct YunSidebarItem: View {
    private let title: String
    private let systemImage: String?
    private let badge: String?
    private let isSelected: Bool
    private let action: () -> Void
    @State private var isHovering = false
    @Environment(\.yunDensity) private var density
    @Environment(\.isEnabled) private var isEnabled

    public init(
        _ title: String, systemImage: String? = nil, badge: String? = nil,
        isSelected: Bool = false, action: @escaping () -> Void
    ) {
        self.title = title
        self.systemImage = systemImage
        self.badge = badge
        self.isSelected = isSelected
        self.action = action
    }

    private var ink: Color {
        isSelected || isHovering ? Yun.Palette.textPrimary : Yun.Palette.textTertiary
    }

    private var wash: Color {
        if isSelected { return Yun.Palette.textPrimary.opacity(0.06) }
        if isHovering { return Yun.Palette.accentSubtle }
        return .clear
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: 10) {
                if let systemImage {
                    Image(systemName: systemImage)
                        .font(.system(size: 15, weight: .regular))
                        .frame(width: 18)
                        .foregroundStyle(ink)
                }
                Text(title)
                    .font(.system(size: density == .compact ? 13 : 14, weight: .medium))
                    .foregroundStyle(ink)
                    .lineLimit(1)
                    .truncationMode(.tail)
                Spacer(minLength: 6)
                if let badge {
                    Text(badge)
                        .font(Yun.Text.numeric(11, weight: .medium))
                        .foregroundStyle(Yun.Palette.textSecondary)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 1)
                        .background(Yun.Palette.elevated, in: .capsule)
                }
            }
            .padding(.leading, 14)
            .padding(.trailing, 10)
            .padding(.vertical, 8)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(wash, in: .rect(cornerRadius: 12))
            .overlay(alignment: .leading) {
                RoundedRectangle(cornerRadius: 2)
                    .fill(Yun.Palette.textPrimary)
                    .frame(width: 3, height: 16)
                    .padding(.leading, 5)
                    .opacity(isSelected ? 1 : 0)
            }
            .contentShape(.rect(cornerRadius: 12))
        }
        .buttonStyle(.plain)
        .focusEffectDisabled()
        .onHover { isHovering = $0 }
        .opacity(isEnabled ? 1 : 0.5)
        .yunAnimation(.fast, value: isSelected)
        .yunAnimation(.fast, value: isHovering)
        .accessibilityAddTraits(isSelected ? [.isSelected] : [])
    }
}
