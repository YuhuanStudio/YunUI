import AppKit
import SwiftUI
import Testing

@testable import YunDesign

@MainActor @Suite("what the generated looks are written with") struct SkinTests {
    private func height(_ view: some View, width: CGFloat = 500) -> CGFloat {
        NSHostingController(rootView: view).sizeThatFits(in: .init(width: width, height: 900)).height
    }

    @Test("a line of the system font is as tall as Leading takes it for", arguments: [10, 11, 12, 13, 14, 16, 18, 20, 24] as [CGFloat])
    func ownHeight(size: CGFloat) {
        #expect(height(Text("A").font(.system(size: size))) == Leading.own(size))
        #expect(height(Text("A").font(.system(size: size, design: .monospaced))) == Leading.own(size))
    }

    @Test("a caption and its value: one line where they fit, two where not")
    func beside() {
        let row = BesideOrBelow(gap: 12, below: 2) { Color.clear.frame(width: 100, height: 10); Color.clear.frame(width: 80, height: 10) }
        #expect(height(row, width: 192) == 10)
        #expect(height(row, width: 191) == 22)
    }

    @Test("a control that can't be used says so before anything else")
    func states() {
        #expect(YunControlState(enabled: false, pressed: true, hovering: true) == .disabled)
        #expect(YunControlState(pressed: true, hovering: true, focused: true) == .pressed)
        #expect(YunControlState(hovering: true, focused: true) == .hover)
        #expect(YunControlState() == .rest)
    }
}
