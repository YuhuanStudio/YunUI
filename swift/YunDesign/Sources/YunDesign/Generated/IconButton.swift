// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a IconButton looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunIconButtonSkin<Icon: View>: View {
    var size: YunIconButtonSize
    var isOn: Bool
    var state: YunControlState = .rest
    @ViewBuilder var icon: Icon

    var body: some View {
        icon
            .foregroundStyle(iconInk)
            .frame(width: 12, height: 12)
            .frame(width: width, height: height)
            .background(fill ?? .clear, in: RoundedRectangle(cornerRadius: size == .xs ? 4 : 999, style: .circular))
            .overlay {
                if let ink = state == .focus ? Color.accented(YunUIColour.ring, 0.872) : nil {
                    RoundedRectangle(cornerRadius: size == .xs ? 4 : 999, style: .circular).strokeBorder(ink, lineWidth: 2)
                }
            }
            .compositingGroup()
            .opacity(state == .disabled ? 0.4 : 1)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: isOn)
            .animation(.timingCurve(0.2, 0, 0, 1, duration: 0.12), value: state)
    }

    private var fill: Color? {
        switch isOn {
        case false:
            switch state {
            case .hover, .pressed: YunUIColour.hover
            default: nil
            }
        case true:
            switch state {
            case .hover, .pressed: YunUIColour.hover
            default: YunUIColour.selected
            }
        }
    }

    private var width: CGFloat {
        switch size {
        case .xs: 11
        case .sm: 28
        case .md: 36
        case .lg: 44
        }
    }

    private var height: CGFloat {
        switch size {
        case .xs: 11
        case .sm: 28
        case .md: 36
        case .lg: 44
        }
    }

    private var iconInk: Color {
        switch isOn {
        case false:
            switch state {
            case .hover, .pressed: YunUIColour.textPrimary
            default: YunUIColour.textTertiary
            }
        case true: YunUIColour.textPrimary
        }
    }
}

public enum YunIconButtonSize: String, CaseIterable, Sendable {
    case xs, sm, md, lg
}
