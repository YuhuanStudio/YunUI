import SwiftUI

// MARK: - Buttons

/// YunUI's buttons. How they look is generated (`Generated/Button.swift`).
public struct YunButtonStyle: ButtonStyle {
    public enum Kind { case primary, secondary, ghost, danger }

    private let variant: YunButtonVariant
    private let size: YunButtonSize

    public init(_ variant: YunButtonVariant, size: YunButtonSize) {
        self.variant = variant
        self.size = size
    }

    public init(_ kind: Kind = .secondary, small: Bool = false) {
        variant = switch kind {
        case .primary: .primary
        case .secondary: .secondary
        case .ghost: .ghost
        case .danger: .destructive
        }
        size = small ? .sm : .md
    }

    public func makeBody(configuration: Configuration) -> some View {
        Surface(variant: variant, size: size, configuration: configuration)
    }

    /// A nested view because a `ButtonStyle` has no state of its own, and hover
    /// needs some.
    private struct Surface: View {
        let variant: YunButtonVariant
        let size: YunButtonSize
        let configuration: Configuration
        @State private var isHovering = false
        @Environment(\.isEnabled) private var isEnabled
        @Environment(\.isFocused) private var isFocused

        var body: some View {
            YunButtonSkin(
                variant: variant, size: size,
                state: .init(
                    enabled: isEnabled, pressed: configuration.isPressed, hovering: isHovering,
                    focused: isFocused)
            ) {
                configuration.label
            }
            .contentShape(.capsule)
            .onHover { isHovering = $0 }
        }
    }
}

// MARK: - Segmented control

/// `segmented-select.tsx`, rebuilt.
///
/// Each option is a separately bordered pill rather than one grouped control,
/// and selection is signalled by a stronger border plus a subtle fill — never
/// by an accent colour. The system's accent is already near-black or
/// near-white, so tinting a selection would be the one loud thing in the panel.
public struct YunSegmented<Value: Hashable>: View {
    private let options: [(value: Value, title: String)]
    private let wraps: Bool
    @Binding private var selection: Value
    @FocusState private var focused: Value?

    /// - Parameters:
    ///   - selection: The currently selected value.
    ///   - options: Values and the labels shown for them.
    ///   - wraps: Lets the row run onto a second line rather than squeezing. A
    ///     row of six in a 370-point column truncated its first two labels to
    ///     "…" — two tabs that were no longer possible to tell apart, in a
    ///     control whose entire job is telling them apart. An offscreen render
    ///     cannot show it, because it is given whatever width makes the content
    ///     look complete; the photograph of the real window at its minimum size
    ///     is what said so.
    public init(
        selection: Binding<Value>, options: [(value: Value, title: String)],
        wraps: Bool = false
    ) {
        _selection = selection
        self.options = options
        self.wraps = wraps
    }

    public var body: some View {
        Group {
            if wraps {
                YunWrap(spacing: 6, lineSpacing: 6, balanced: true, fills: true) { buttons }
                    .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                HStack(spacing: 6) {
                    buttons
                    Spacer(minLength: 0)
                }
            }
        }
        .yunAnimation(.fast, value: selection)
    }

    @ViewBuilder private var buttons: some View {
        ForEach(options, id: \.value) { option in
            YunSegmentCell(
                title: option.title, isSelected: option.value == selection, fills: wraps,
                focused: $focused, value: option.value
            ) { selection = option.value }
        }
    }
}

/// The selected-state language of YunUI `e8dcb15`.
///
/// The old selected fill (`accentSubtle`) equalled the unselected `elevated`
/// wash in light and sat within a few levels of it in dark, so a two-option
/// control did not show which was current. The fix borrows `.btn-primary`: a
/// full-strength foreground outline over a faint tint of the same colour
/// (`border-foreground bg-foreground/[0.06] hover:bg-foreground/10`).
/// Unselected is unchanged.
public enum YunSegmentedStyle {
    public static let selectedFillOpacity: Double = 0.06
    public static let selectedHoverFillOpacity: Double = 0.10
    public static let unselectedFillOpacity: Double = 0.5
    public static let selectedBorder = Yun.Palette.textPrimary
    public static let unselectedBorder = Yun.Palette.border
}

private struct YunSegmentCell<Value: Hashable>: View {
    let title: String
    let isSelected: Bool
    let fills: Bool
    var focused: FocusState<Value?>.Binding
    let value: Value
    let action: () -> Void
    @State private var isHovering = false

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 11, weight: .medium))
                .foregroundStyle(
                    isSelected ? Yun.Palette.textPrimary : Yun.Palette.textTertiary
                )
                .lineLimit(1)
                // Centred and allowed to take whatever width it is given, so an
                // equal-share cell does not leave its label against the edge.
                .frame(maxWidth: fills ? .infinity : nil)
                .padding(.horizontal, fills ? 6 : 12)
                .padding(.vertical, 5)
                .background(fill, in: .rect(cornerRadius: Yun.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: Yun.Radius.control)
                        .strokeBorder(
                            isSelected
                                ? YunSegmentedStyle.selectedBorder
                                : (isHovering
                                    ? Yun.Palette.borderStrong : YunSegmentedStyle.unselectedBorder),
                            lineWidth: 1)
                }
        }
        .buttonStyle(.plain)
        .onHover { isHovering = $0 }
        .accessibilityLabel(Text(title))
        .accessibilityAddTraits(isSelected ? [.isSelected] : [])
        .focused(focused, equals: value)
        // The system focus effect is a blue ring, the only saturated colour in
        // a monochrome panel; the source draws its own in --border-strong.
        .focusEffectDisabled()
        .overlay {
            if focused.wrappedValue == value {
                RoundedRectangle(cornerRadius: Yun.Radius.control + 2)
                    .strokeBorder(Yun.Palette.borderStrong, lineWidth: 2)
                    .padding(-2)
            }
        }
        .yunAnimation(.fast, value: isHovering)
    }

    private var fill: Color {
        if isSelected {
            return Yun.Palette.textPrimary.opacity(
                isHovering
                    ? YunSegmentedStyle.selectedHoverFillOpacity
                    : YunSegmentedStyle.selectedFillOpacity)
        }
        return Yun.Palette.elevated.opacity(
            isHovering ? 1 : YunSegmentedStyle.unselectedFillOpacity)
    }
}

// MARK: - Select

/// `custom-select.tsx`, rebuilt.
///
/// Both the trigger and the dropdown are drawn here. Handing the list to
/// `Menu` would give an AppKit pop-up with system metrics, system highlight
/// colour and system corner radius sitting inside a panel that is otherwise
/// entirely Zinc — the one place the borrowed design would visibly stop.
public struct YunSelect<Value: Hashable>: View {
    public struct Option: Identifiable {
        public let value: Value
        public let title: String
        public let detail: String?
        /// Consecutive options with the same `group` are listed under one
        /// header. Options with a nil group are listed without a header.
        public let group: String?
        /// A disabled option is shown dimmed and cannot be chosen.
        public let isDisabled: Bool

        public init(
            value: Value, title: String, detail: String? = nil, group: String? = nil,
            isDisabled: Bool = false
        ) {
            self.value = value
            self.title = title
            self.detail = detail
            self.group = group
            self.isDisabled = isDisabled
        }

        public var id: Value { value }
    }

    private let options: [Option]
    @Binding private var selection: Value
    private let placeholder: String
    private let fullWidth: Bool
    @State private var isOpen = false
    @State private var isHovering = false
    @FocusState private var isFocused: Bool
    @Environment(\.isEnabled) private var isEnabled

    /// - Parameter fullWidth: true (default) fills the proposed width; false
    ///   sizes the trigger to its label, for toolbars and inline pickers.
    public init(
        selection: Binding<Value>, placeholder: String = "None", fullWidth: Bool = true,
        options: [Option]
    ) {
        _selection = selection
        self.options = options
        self.placeholder = placeholder
        self.fullWidth = fullWidth
    }

    private var selected: Option? { options.first { $0.value == selection } }

    public var body: some View {
        Button {
            isOpen.toggle()
        } label: {
            YunSelectTriggerSkin(
                filled: selected != nil,
                state: .init(enabled: isEnabled, open: isOpen, hovering: isHovering, focused: isFocused),
                title: selected?.title ?? placeholder
            )
            .fixedSize(horizontal: !fullWidth, vertical: false)
            .contentShape(.capsule)
            .onHover { isHovering = $0 }
        }
        .buttonStyle(.plain)
        .focused($isFocused)
        .focusEffectDisabled()
        .popover(isPresented: $isOpen, arrowEdge: .bottom) {
            YunSelectMenu(options: options, selection: $selection) { isOpen = false }
        }
    }
}

/// The dropdown list of `YunSelect`, as a view: option rows, group headers, a
/// check on the selection, and dimmed disabled rows. It is what the popover
/// shows, and it can be placed directly where a static list is wanted.
public struct YunSelectMenu<Value: Hashable>: View {
    private let options: [YunSelect<Value>.Option]
    @Binding private var selection: Value
    private let onPick: () -> Void

    /// - Parameter onPick: called after a choice is made (`YunSelect` closes
    ///   its popover here). Disabled options never call it.
    public init(
        options: [YunSelect<Value>.Option], selection: Binding<Value>,
        onPick: @escaping () -> Void = {}
    ) {
        self.options = options
        _selection = selection
        self.onPick = onPick
    }

    /// One header and its options.
    struct Section {
        let title: String?
        let options: [YunSelect<Value>.Option]
    }

    /// Splits options into sections: each run of equal `group` values becomes
    /// one section, in order.
    static func sections(for options: [YunSelect<Value>.Option]) -> [Section] {
        var result: [Section] = []
        for option in options {
            if let last = result.last, last.title == option.group {
                result[result.count - 1] = Section(title: last.title, options: last.options + [option])
            } else {
                result.append(Section(title: option.group, options: [option]))
            }
        }
        return result
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            ForEach(Array(Self.sections(for: options).enumerated()), id: \.offset) { _, section in
                if let title = section.title {
                    Text(title)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(Yun.Palette.textTertiary)
                        .lineLimit(1)
                        .padding(.horizontal, 8)
                        .padding(.top, 6)
                        .padding(.bottom, 2)
                        .accessibilityAddTraits(.isHeader)
                }
                ForEach(section.options) { option in
                    optionRow(option)
                }
            }
        }
        .padding(4)
        .frame(minWidth: 240)
        .background(Yun.Palette.card)
        .overlay {
            RoundedRectangle(cornerRadius: Yun.Radius.control)
                .strokeBorder(Yun.Palette.borderHairline, lineWidth: 1)
        }
        // A popover is its own hosting window, so a suppression applied at
        // the panel's root does not reach in here.
        .focusEffectDisabled()
    }

    private func optionRow(_ option: YunSelect<Value>.Option) -> some View {
        let isSelected = option.value == selection
        return Button {
            guard !option.isDisabled else { return }
            selection = option.value
            onPick()
        } label: {
            YunSelectRow(title: option.title, detail: option.detail, isSelected: isSelected, isDisabled: option.isDisabled)
        }
        .buttonStyle(.plain)
        .disabled(option.isDisabled)
        .accessibilityAddTraits(isSelected ? [.isSelected] : [])
    }
}

/// One row of a list to choose from, answering the pointer. How it looks is generated.
private struct YunSelectRow: View {
    let title: String
    let detail: String?
    let isSelected: Bool
    let isDisabled: Bool
    @State private var isHovering = false

    var body: some View {
        YunSelectRowSkin(
            isSelected: isSelected, state: .init(hovering: isHovering && !isDisabled), title: title,
            detail: detail
        )
        .opacity(isDisabled ? 0.5 : 1)
        .contentShape(.rect(cornerRadius: 12))
        .onHover { isHovering = $0 }
    }
}

/// A few words beside something else: a label in a quiet capsule, or a coloured
/// dot (or an icon in its place) and words. How it looks is generated.
public struct YunBadge<Icon: View>: View {
    private let text: String
    private let variant: YunBadgeVariant
    private let size: YunBadgeSize
    private let icon: Icon

    public init(
        _ text: String, variant: YunBadgeVariant = .default, size: YunBadgeSize = .sm,
        @ViewBuilder icon: () -> Icon
    ) {
        self.text = text
        self.variant = variant
        self.size = size
        self.icon = icon()
    }

    public var body: some View {
        YunBadgeSkin(variant: variant, size: size, text: text) { icon }
            .accessibilityElement(children: .combine)
    }
}

extension YunBadge where Icon == EmptyView {
    public init(_ text: String, variant: YunBadgeVariant = .default, size: YunBadgeSize = .sm) {
        self.init(text, variant: variant, size: size) { EmptyView() }
    }
}

// MARK: - Fader

/// A horizontal gain fader.
///
/// Drawn rather than using `Slider`, which brings the system accent colour and
/// system knob metrics into a panel that is otherwise entirely Zinc. The value
/// is in decibels because that is how gain is thought about; the caller
/// converts to a linear multiplier.
public struct YunFader: View {
    @Binding private var decibels: Float
    private let range: ClosedRange<Float>

    /// Where a double-click and an option-click put it back to.
    private let unity: Float
    private let strings: YunComponentStrings
    @State private var isDragging = false

    public init(
        decibels: Binding<Float>, range: ClosedRange<Float> = -40...12, unity: Float = 0,
        strings: YunComponentStrings = .init()
    ) {
        _decibels = decibels
        self.range = range
        self.unity = unity
        self.strings = strings
    }

    private var fraction: Double {
        Double((decibels - range.lowerBound) / (range.upperBound - range.lowerBound))
    }

    private var unityFraction: Double {
        Double((unity - range.lowerBound) / (range.upperBound - range.lowerBound))
    }

    public var body: some View {
        GeometryReader { geometry in
            let width = geometry.size.width
            ZStack(alignment: .leading) {
                Capsule()
                    .fill(Yun.Palette.elevated)
                    .frame(height: 4)
                Capsule()
                    .fill(Yun.Palette.accent)
                    .frame(width: max(0, min(width, width * fraction)), height: 4)
                // A tick at unity, so the one position that matters can be
                // found without reading the number beside it.
                if range.contains(unity) {
                    Capsule()
                        .fill(Yun.Palette.borderStrong)
                        .frame(width: 1, height: 8)
                        .offset(x: width * unityFraction - 0.5)
                }
                Circle()
                    .fill(Yun.Palette.card)
                    .overlay {
                        Circle().strokeBorder(
                            isDragging ? Yun.Palette.accent : Yun.Palette.borderStrong,
                            lineWidth: isDragging ? 2 : 1)
                    }
                    .frame(width: 12, height: 12)
                    .offset(x: max(0, min(width - 12, width * fraction - 6)))
            }
            .frame(height: 14)
            .contentShape(.rect)
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { value in
                        isDragging = true
                        let ratio = Float(max(0, min(1, value.location.x / width)))
                        let target =
                            range.lowerBound
                            + ratio * (range.upperBound - range.lowerBound)
                        // Snap to unity within half a decibel. Every mixer does
                        // this, and without it exactly 0.0 dB is unreachable by
                        // hand on a fader a hundred points wide.
                        decibels = abs(target - unity) < 0.5 ? unity : target
                    }
                    .onEnded { _ in isDragging = false }
            )
            // Back to unity. Both gestures because both are muscle memory:
            // option-click is the Apple convention, double-click is the audio
            // one, and neither costs anything to support.
            .onTapGesture(count: 2) { decibels = unity }
            .modifier(
                OptionClickReset { decibels = unity }
            )
        }
        .frame(height: 14)
        .accessibilityElement()
        .accessibilityLabel(Text(strings.gain))
        .accessibilityValue(Text(String(format: "%.1f dB", decibels)))
        .accessibilityAdjustableAction { direction in
            // One decibel a step: the range is 52 dB wide, so a percentage step
            // would be too coarse to set a level with.
            switch direction {
            case .increment: decibels = min(range.upperBound, decibels + 1)
            case .decrement: decibels = max(range.lowerBound, decibels - 1)
            @unknown default: break
            }
        }
    }
}

/// A bare 0…1 slider.
///
/// Separate from `YunFader`, which is specifically a gain control in decibels
/// with silence at the bottom. A parameter carries its own range and curve, so
/// what it needs from a control is a position, not an opinion about loudness.
public struct YunSlider: View {
    @Binding private var fraction: Double
    private let onEditingEnded: () -> Void
    private let onEditingChanged: (Bool) -> Void
    @State private var isHovering = false
    @State private var isEditing = false

    /// - Parameters:
    ///   - onEditingChanged: `true` when a drag or an accessibility adjustment
    ///     starts, `false` when it ends (SwiftUI `Slider`'s convention). Use it
    ///     to suspend work that should not run on every intermediate value.
    ///   - onEditingEnded: called once each drag or adjustment finishes.
    public init(
        fraction: Binding<Double>, onEditingEnded: @escaping () -> Void = {},
        onEditingChanged: @escaping (Bool) -> Void = { _ in }
    ) {
        _fraction = fraction
        self.onEditingEnded = onEditingEnded
        self.onEditingChanged = onEditingChanged
    }

    public var body: some View {
        GeometryReader { geometry in
            let width = geometry.size.width
            ZStack(alignment: .leading) {
                Capsule().fill(Yun.Palette.elevated).frame(height: 3)
                Capsule()
                    .fill(Yun.Palette.accent)
                    .frame(width: max(0, min(width, width * fraction)), height: 3)
                Circle()
                    .fill(Yun.Palette.card)
                    .overlay {
                        Circle().strokeBorder(
                            isHovering ? Yun.Palette.textTertiary : Yun.Palette.borderStrong,
                            lineWidth: 1)
                    }
                    .frame(width: 10, height: 10)
                    .offset(x: max(0, min(width - 10, width * fraction - 5)))
            }
            .frame(height: 12)
            .contentShape(.rect)
            .onHover { isHovering = $0 }
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged {
                        if !isEditing {
                            isEditing = true
                            onEditingChanged(true)
                        }
                        fraction = max(0, min(1, $0.location.x / width))
                    }
                    .onEnded { _ in
                        isEditing = false
                        onEditingChanged(false)
                        onEditingEnded()
                    })
        }
        .frame(height: 12)
        .accessibilityElement()
        .accessibilityValue(Text("\(Int(fraction * 100))%"))
        .accessibilityAdjustableAction { direction in
            switch direction {
            case .increment: fraction = min(1, fraction + 0.05)
            case .decrement: fraction = max(0, fraction - 0.05)
            @unknown default: break
            }
            onEditingChanged(true)
            onEditingChanged(false)
            onEditingEnded()
        }
    }
}

/// Converts a fader position to the linear multiplier the engine wants.
/// The bottom of the range is silence rather than a very small number, so a
/// fader pulled all the way down is actually off.
public func yunGainMultiplier(decibels: Float, minimum: Float = -40) -> Float {
    decibels <= minimum ? 0 : pow(10, decibels / 20)
}

// MARK: - Toggle

/// A switch in the Zinc language: the track fills with the inverted accent when
/// on, which is the one place a strong value is used deliberately.
public struct YunToggleStyle: ToggleStyle {
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            HStack {
                configuration.label
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(Yun.Palette.textPrimary)
                Spacer(minLength: Yun.Space.md)
                YunSwitchFace(isOn: configuration.isOn)
            }
        }
        .buttonStyle(.plain)
        .focusEffectDisabled()
    }
}

/// A switch with no label layout of its own.
///
/// `YunToggleStyle` lays out a label, a spacer and the switch, which is right
/// when the toggle owns its own label. Beside custom content — a title and a
/// paragraph explaining what the thing costs — the label is empty, and the
/// spacer then expands to whatever width the toggle is given and shoves the
/// switch to the far right. Every row built that way had a hundred points of
/// gutter down its left side and nothing in the code to suggest it.
///
/// This is the same switch with nothing around it, for exactly that case.
public struct YunSwitch: View {
    @Binding private var isOn: Bool
    private let onDark: Bool
    private let variant: YunSwitchVariant
    private let size: YunSwitchSize

    /// - Parameters:
    ///   - isOn: The state changed when the switch is pressed.
    ///   - onDark: For the KTV stage, which is a darkened photograph rather than
    ///     a card. The off track is `elevated` — a dark grey, chosen against
    ///     `card` — and over a photograph it is a switch nobody can see is
    ///     there. The on state is untouched: the accent is the accent
    ///     everywhere, which is the point of having one. A surface the design
    ///     system does not cover is a surface that stops using it, so the case
    ///     belongs here rather than in each view that meets it.
    public init(
        isOn: Binding<Bool>, onDark: Bool = false, variant: YunSwitchVariant = .default,
        size: YunSwitchSize = .sm
    ) {
        _isOn = isOn
        self.onDark = onDark
        self.variant = variant
        self.size = size
    }

    public var body: some View {
        Button {
            isOn.toggle()
        } label: {
            YunSwitchFace(isOn: isOn, variant: variant, size: size, onDark: onDark)
        }
        .buttonStyle(.plain)
        .focusEffectDisabled()
        .accessibilityRemoveTraits(.isButton)
        .accessibilityAddTraits(.isToggle)
        .accessibilityValue(Text(isOn ? "1" : "0"))
    }
}

/// The switch itself, answering the pointer. How it looks is generated.
private struct YunSwitchFace: View {
    var isOn: Bool
    var variant: YunSwitchVariant = .default
    var size: YunSwitchSize = .sm
    var onDark = false
    @State private var isHovering = false
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.isFocused) private var isFocused

    var body: some View {
        let face = YunSwitchSkin(
            variant: variant, size: size, isOn: isOn,
            state: .init(enabled: isEnabled, hovering: isHovering, focused: isFocused)
        )
        .contentShape(.capsule)
        .onHover { isHovering = $0 }
        if onDark {
            face.background(.white.opacity(0.16), in: .capsule).environment(\.colorScheme, .dark)
        } else {
            face
        }
    }
}

/// Runs an action on an option-click, leaving every other click alone.
///
/// SwiftUI's tap gestures carry no modifier flags, so the state of the option
/// key has to be read from the event itself at the moment of the click.
private struct OptionClickReset: ViewModifier {
    let action: () -> Void

    func body(content: Content) -> some View {
        content.onTapGesture {
            guard NSEvent.modifierFlags.contains(.option) else { return }
            action()
        }
    }
}

/// Picks a hue by dragging along the spectrum itself.
///
/// A full colour well would offer greys and pastels a twelve-LED ring behind a
/// diffuser cannot show. What anybody wants from it is "make it green", and a
/// strip of the actual colours answers that without a dialog.
public struct HueStrip: View {
    @Binding private var hue: Double
    private let strings: YunComponentStrings

    public init(hue: Binding<Double>, strings: YunComponentStrings = .init()) {
        _hue = hue
        self.strings = strings
    }

    public var body: some View {
        GeometryReader { geometry in
            let width = geometry.size.width
            ZStack(alignment: .leading) {
                Capsule()
                    .fill(
                        LinearGradient(
                            colors: stride(from: 0.0, through: 1.0, by: 1.0 / 12)
                                .map { Color(hue: $0, saturation: 1, brightness: 1) },
                            startPoint: .leading, endPoint: .trailing))
                Circle()
                    .fill(Color(hue: hue, saturation: 1, brightness: 1))
                    .overlay { Circle().strokeBorder(.white, lineWidth: 2) }
                    .shadow(color: .black.opacity(0.25), radius: 2)
                    .frame(width: 14, height: 14)
                    .offset(x: max(0, min(width - 14, width * hue - 7)))
            }
            .frame(height: 14)
            .contentShape(.rect)
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { value in
                        hue = max(0, min(1, value.location.x / width))
                    })
        }
        .frame(height: 14)
        .accessibilityElement()
        .accessibilityLabel(Text(strings.colour))
        .accessibilityValue(Text("\(Int(hue * 360))°"))
        .accessibilityAdjustableAction { direction in
            switch direction {
            case .increment: hue = min(1, hue + 1.0 / 24)
            case .decrement: hue = max(0, hue - 1.0 / 24)
            @unknown default: break
            }
        }
    }
}

/// A slider that runs up the page.
///
/// Not a rotated `YunSlider`: a rotation puts the hit region somewhere other
/// than where the control is drawn, which is fine until somebody tries to drag
/// the bottom band of an equaliser and moves the one beside it. The geometry is
/// worth writing twice.
///
/// It exists for the graphic equaliser, where vertical is not decoration —
/// the shape of the row of handles *is* the curve, and a column of horizontal
/// sliders carries the same numbers and none of the meaning.
public struct YunVerticalSlider: View {
    @Binding private var fraction: Double
    @State private var isDragging = false

    public init(fraction: Binding<Double>) {
        _fraction = fraction
    }

    public var body: some View {
        GeometryReader { proxy in
            let height = proxy.size.height
            let filled = max(0, min(1, fraction))
            ZStack(alignment: .bottom) {
                Capsule()
                    .fill(Yun.Palette.elevated)
                    .frame(width: 4)
                    .frame(maxHeight: .infinity)
                // A tick at the centre, because the position that matters on an
                // equaliser is "not doing anything" and it should be findable
                // without reading a number.
                Capsule()
                    .fill(Yun.Palette.borderStrong)
                    .frame(width: 10, height: 1)
                    .offset(y: -height / 2)
                // Anchored at the centre rather than at the bottom, because
                // this is a control that cuts as well as boosts. Filled from
                // the bottom, a flat equaliser drew ten half-full bars — which
                // reads as "these bands are set to something" when the whole
                // point of flat is that they are not. It also fought the centre
                // tick immediately above, which was already saying where
                // nothing was the right answer.
                //
                // Now the bar is the distance from flat, on the side it was
                // moved: at flat there is nothing to draw, a cut hangs below
                // the tick and a boost stands above it.
                Capsule()
                    .fill(Yun.Palette.accent)
                    .frame(width: 4, height: Self.fill(for: filled, height: height).length)
                    .offset(y: -Self.fill(for: filled, height: height).base)
                Circle()
                    .fill(Yun.Palette.card)
                    .overlay { Circle().strokeBorder(Yun.Palette.borderStrong, lineWidth: 1) }
                    .frame(width: isDragging ? 13 : 11, height: isDragging ? 13 : 11)
                    .offset(y: -(height - 11) * filled)
            }
            .frame(maxWidth: .infinity)
            .contentShape(.rect)
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { value in
                        isDragging = true
                        fraction = max(0, min(1, 1 - value.location.y / height))
                    }
                    .onEnded { _ in isDragging = false }
            )
            // Double-click to flatten one band, the same gesture the horizontal
            // fader uses to return to unity.
            .onTapGesture(count: 2) { fraction = 0.5 }
        }
    }

    /// Where the bar starts and how long it is, measured up from the bottom.
    ///
    /// Pulled out of the view so it can be asserted. What it has to get right
    /// is the flat case producing nothing at all, and a boost and a cut of the
    /// same size ending up on opposite sides of the centre — neither of which a
    /// view can be asked about.
    public static func fill(
        for fraction: Double, height: Double
    ) -> (base: Double, length: Double) {
        let clamped = max(0, min(1, fraction))
        return (
            base: height * min(0.5, clamped),
            length: max(0, height * abs(clamped - 0.5))
        )
    }
}
