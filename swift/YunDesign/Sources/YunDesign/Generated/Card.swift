// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI

/// How a Card looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.
struct YunCardSkin<Content: View>: View {
    @ViewBuilder var content: Content

    var body: some View {
        content
            .padding(1)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(YunUIColour.bgCard, in: RoundedRectangle(cornerRadius: 18, style: .circular).inset(by: 0.5))
            .overlay {
                RoundedRectangle(cornerRadius: 18, style: .circular).strokeBorder(YunUIColour.borderSubtle, lineWidth: 1)
            }
    }
}
