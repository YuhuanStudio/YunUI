import SwiftUI

// MARK: - Field surface

private struct YunStaticFieldsKey: EnvironmentKey { static let defaultValue = false }

extension EnvironmentValues {
    /// Draw fields as plain text. `ImageRenderer` cannot host AppKit's text
    /// view and substitutes a yellow prohibition placeholder, so the offscreen
    /// gallery sets this; nothing else should.
    public var yunRendersFieldsStatically: Bool {
        get { self[YunStaticFieldsKey.self] }
        set { self[YunStaticFieldsKey.self] = newValue }
    }
}

/// The text-field surface shared by `YunTextField` and `YunNumberField`
/// (`.input`): elevated wash, hairline-weight border, a stronger border and the
/// system's own 2pt ring colour on focus.
///
/// Radius is `Radius.input`, the same as YunUI's `.input`, and the same
/// as `YunSelect`'s trigger.
struct YunFieldSurface: ViewModifier {
    let isFocused: Bool
    let isInvalid: Bool

    func body(content: Content) -> some View {
        content
            .textFieldStyle(.plain)
            .padding(.horizontal, 10)
            .padding(.vertical, 7)
            .background(
                Yun.Palette.elevated.opacity(0.5), in: .rect(cornerRadius: Yun.Radius.input)
            )
            .overlay {
                RoundedRectangle(cornerRadius: Yun.Radius.input)
                    .strokeBorder(
                        isInvalid
                            ? Yun.Palette.danger
                            : (isFocused ? Yun.Palette.borderStrong : Yun.Palette.border),
                        lineWidth: 1)
            }
            .overlay {
                if isFocused {
                    RoundedRectangle(cornerRadius: Yun.Radius.input + 2)
                        .strokeBorder(Yun.Palette.borderStrong.opacity(0.6), lineWidth: 2)
                        .padding(-2)
                }
            }
            .yunAnimation(.fast, value: isFocused)
    }
}

/// `Input`.
public struct YunTextField: View {
    private let placeholder: String
    @Binding private var text: String
    private let isInvalid: Bool
    @FocusState private var focused: Bool
    @Environment(\.yunRendersFieldsStatically) private var isStatic

    public init(_ placeholder: String, text: Binding<String>, isInvalid: Bool = false) {
        self.placeholder = placeholder
        _text = text
        self.isInvalid = isInvalid
    }

    public var body: some View {
        Group {
            if isStatic {
                Text(text.isEmpty ? placeholder : text)
                    .foregroundStyle(text.isEmpty ? Yun.Palette.textMuted : Yun.Palette.textPrimary)
                    .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                TextField(
                    "", text: $text,
                    prompt: Text(placeholder).foregroundStyle(Yun.Palette.textMuted)
                )
                .foregroundStyle(Yun.Palette.textPrimary)
                .focused($focused)
                .focusEffectDisabled()
            }
        }
        .font(.system(size: 13))
        .modifier(YunFieldSurface(isFocused: focused, isInvalid: isInvalid))
        .accessibilityLabel(Text(placeholder))
    }
}

/// A numeric field: right-aligned, fixed-width digits, optional unit suffix.
public struct YunNumberField: View {
    private let placeholder: String
    @Binding private var value: Double
    private let unit: String?
    private let decimals: Int
    private let range: ClosedRange<Double>?
    @FocusState private var focused: Bool
    @Environment(\.yunRendersFieldsStatically) private var isStatic

    public init(
        _ placeholder: String, value: Binding<Double>, unit: String? = nil, decimals: Int = 0,
        range: ClosedRange<Double>? = nil
    ) {
        self.placeholder = placeholder
        _value = value
        self.unit = unit
        self.decimals = decimals
        self.range = range
    }

    private var isInvalid: Bool { range.map { !$0.contains(value) } ?? false }

    public var body: some View {
        HStack(spacing: 6) {
            Group {
                if isStatic {
                    Text(value, format: .number.precision(.fractionLength(0...decimals)))
                        .frame(maxWidth: .infinity, alignment: .trailing)
                } else {
                    TextField(
                        "", value: $value, format: .number.precision(.fractionLength(0...decimals)),
                        prompt: Text(placeholder).foregroundStyle(Yun.Palette.textMuted)
                    )
                    .multilineTextAlignment(.trailing)
                    .focused($focused)
                    .focusEffectDisabled()
                }
            }
            .font(Yun.Text.numeric(13, monospaced: true))
            .foregroundStyle(Yun.Palette.textPrimary)
            if let unit {
                Text(unit).font(Yun.Text.caption).foregroundStyle(Yun.Palette.textTertiary)
            }
        }
        .modifier(YunFieldSurface(isFocused: focused, isInvalid: isInvalid))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(placeholder))
    }
}

// MARK: - Tabs

public enum YunTabsStyle: Sendable {
    /// Underline with a sliding indicator (`TabsList`).
    case underline
    /// A recessed tray with one sliding selected pill (`SegmentedSelect variant="tray"`).
    case tray
}

/// `Tabs` / segmented nav: a single control whose indicator slides to the
/// selection (`useSlidingPill`). Reduce Motion makes the move instant.
public struct YunTabs<Value: Hashable>: View {
    private let options: [(value: Value, title: String)]
    @Binding private var selection: Value
    private let style: YunTabsStyle
    @Namespace private var slide
    @Environment(\.accessibilityReduceMotion) private var reduced

    public init(
        selection: Binding<Value>, options: [(value: Value, title: String)],
        style: YunTabsStyle = .underline
    ) {
        _selection = selection
        self.options = options
        self.style = style
    }

    public var body: some View {
        HStack(spacing: style == .tray ? 2 : 4) {
            ForEach(options, id: \.value) { option in
                tab(option)
            }
            if style == .underline { Spacer(minLength: 0) }
        }
        .padding(style == .tray ? 3 : 0)
        .background {
            if style == .tray {
                RoundedRectangle(cornerRadius: Yun.Radius.control + 3)
                    .fill(Yun.Palette.elevated)
            }
        }
        .background(alignment: .bottom) {
            if style == .underline { YunDivider() }
        }
        .accessibilityElement(children: .contain)
    }

    private func tab(_ option: (value: Value, title: String)) -> some View {
        let selected = option.value == selection
        return Button {
            withAnimation(Yun.Motion.animation(.fast, reduced: reduced)) { selection = option.value }
        } label: {
            Text(option.title)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(selected ? Yun.Palette.textPrimary : Yun.Palette.textTertiary)
                .padding(.horizontal, style == .tray ? 12 : 10)
                .padding(.vertical, style == .tray ? 5 : 8)
                .background {
                    if selected {
                        switch style {
                        case .tray:
                            RoundedRectangle(cornerRadius: Yun.Radius.control)
                                .fill(Yun.Palette.card)
                                .overlay {
                                    RoundedRectangle(cornerRadius: Yun.Radius.control)
                                        .strokeBorder(Yun.Palette.border, lineWidth: 1)
                                }
                                .matchedGeometryEffect(id: "pill", in: slide)
                        case .underline:
                            VStack {
                                Spacer(minLength: 0)
                                Rectangle().fill(Yun.Palette.textPrimary).frame(height: 2)
                            }
                            .matchedGeometryEffect(id: "pill", in: slide)
                        }
                    }
                }
                .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .focusEffectDisabled()
        .accessibilityAddTraits(selected ? [.isSelected] : [])
    }
}
