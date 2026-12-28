import SwiftUI

// MARK: - Panel surface

extension View {
    /// An opaque popover/menu/modal panel: window-tier fill, `border` edge,
    /// no scrim blur. YunUI arc made popover, modal and menu panels opaque
    /// (`65d8b9e`); this is the native equivalent.
    public func yunPanelSurface(cornerRadius: CGFloat = Yun.Radius.popoverShell) -> some View {
        self
            .background(Yun.Palette.card, in: .rect(cornerRadius: cornerRadius))
            .overlay {
                RoundedRectangle(cornerRadius: cornerRadius)
                    .strokeBorder(Yun.Palette.border, lineWidth: 1)
            }
    }

    /// Presents `content` as a native macOS sheet whose content is a `YunDialog`
    /// (or any view): the sheet's own window background is the window tier, so
    /// there is no translucent material behind it.
    public func yunSheet<Sheet: View>(
        isPresented: Binding<Bool>, @ViewBuilder content: @escaping () -> Sheet
    ) -> some View {
        sheet(isPresented: isPresented) {
            content()
                .background(Yun.Palette.windowBackground)
        }
    }
}

// MARK: - Dialog

/// `Dialog` / `Sheet` content: title, optional message, body, and a footer of
/// buttons. Present it with `yunSheet`, or directly inside a popover.
public struct YunDialog<Body: View, Footer: View>: View {
    private let title: String
    private let message: String?
    private let width: CGFloat
    private let content: Body
    private let footer: Footer

    /// - Parameter width: the panel width; 420 is the YunUI dialog width.
    public init(
        _ title: String, message: String? = nil, width: CGFloat = 420,
        @ViewBuilder content: () -> Body, @ViewBuilder footer: () -> Footer
    ) {
        self.title = title
        self.message = message
        self.width = width
        self.content = content()
        self.footer = footer()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: Yun.Space.md) {
            Text(title).font(Yun.Text.pageTitle).foregroundStyle(Yun.Palette.textPrimary)
            if let message {
                Text(message).font(Yun.Text.body).foregroundStyle(Yun.Palette.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            content
            YunDivider()
            HStack(spacing: Yun.Space.sm) {
                Spacer(minLength: 0)
                footer
            }
        }
        .padding(Yun.Space.xl)
        .frame(width: width, alignment: .leading)
        .background(Yun.Palette.windowBackground)
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isModal)
    }
}

extension YunDialog where Body == EmptyView {
    public init(
        _ title: String, message: String? = nil, width: CGFloat = 420,
        @ViewBuilder footer: () -> Footer
    ) {
        self.init(
            title, message: message, width: width, content: { EmptyView() }, footer: footer)
    }
}

// MARK: - Inline modal

extension Yun.Palette {
    /// The dimming behind a modal: YunUI `.modal-backdrop`, black at 40% in
    /// light and 60% in dark. There is no blur; the panel is opaque instead.
    public static let scrim = adaptive(
        light: Color.black.opacity(0.4), dark: Color.black.opacity(0.6))
}

extension View {
    /// Presents `modal` over this view, inside the same window: a scrim over
    /// the content and a centred panel above it. Unlike `yunSheet`, nothing
    /// is attached to a separate window, so the result can be captured by
    /// `ImageRenderer` and shown wherever a sheet cannot be.
    ///
    /// Escape dismisses (when the view has focus), and so does a tap on the
    /// scrim unless `dismissOnScrimTap` is false. The panel is the caller's:
    /// usually a `YunDialog` (its width is set there).
    /// - Parameter maxHeight: the panel is as tall as its content up to this
    ///   height; taller content scrolls inside the panel. nil (default) never caps.
    public func yunInlineModal<Modal: View>(
        isPresented: Binding<Bool>, dismissOnScrimTap: Bool = true, maxHeight: CGFloat? = nil,
        @ViewBuilder modal: @escaping () -> Modal
    ) -> some View {
        modifier(YunInlineModal(
            isPresented: isPresented, dismissOnScrimTap: dismissOnScrimTap,
            maxHeight: maxHeight, modal: modal))
    }
}

private struct YunPanelHeightKey: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = nextValue() }
}

private struct YunInlineModal<Modal: View>: ViewModifier {
    @Binding var isPresented: Bool
    let dismissOnScrimTap: Bool
    let maxHeight: CGFloat?
    let modal: () -> Modal
    @Environment(\.accessibilityReduceMotion) private var reduced
    @Environment(\.yunRendersFieldsStatically) private var offscreen
    @State private var contentHeight: CGFloat = 0

    func body(content: Content) -> some View {
        content.overlay {
            if isPresented {
                ZStack {
                    Yun.Palette.scrim
                        .contentShape(.rect)
                        .onTapGesture { if dismissOnScrimTap { isPresented = false } }
                    panel
                        .yunPanelSurface(cornerRadius: Yun.Radius.panel)
                        .clipShape(.rect(cornerRadius: Yun.Radius.panel))
                        .transition(.opacity.combined(
                            with: .scale(scale: Yun.Motion.popScale(reduced: reduced))))
                }
                .transition(.opacity)
                .onExitCommand { isPresented = false }
            }
        }
        .animation(Yun.Motion.animation(.base, reduced: reduced), value: isPresented)
    }

    /// Sized to the content, capped at `maxHeight`. Past the cap the content
    /// scrolls. Offscreen, `ScrollView` draws nothing, so the content is clipped.
    @ViewBuilder private var panel: some View {
        if let maxHeight {
            if offscreen {
                modal().frame(maxHeight: maxHeight, alignment: .top).clipped()
            } else {
                ScrollView {
                    modal().background {
                        GeometryReader { geo in
                            Color.clear.preference(key: YunPanelHeightKey.self, value: geo.size.height)
                        }
                    }
                }
                .frame(height: min(contentHeight, maxHeight))
                .onPreferenceChange(YunPanelHeightKey.self) { contentHeight = $0 }
            }
        } else {
            modal()
        }
    }
}
