import CoreGraphics
import SwiftUI
import Testing
@testable import YunDesign

/// The pure length rules behind `YunPaneSplit`, and the strip's density mapping.
@Suite("instrument pane layout")
@MainActor
struct InstrumentLayoutTests {

    @Test func weightsShareTheLengthAfterHairlines() {
        // 1200 wide, two panes: one 1pt hairline leaves 1199 to share.
        let lengths = yunPaneLengths(total: 1200, sizes: [.weight(13), .weight(7)])
        #expect(lengths.count == 2)
        #expect(abs(lengths[0] - 1199 * 13 / 20) < 0.0001)
        #expect(abs(lengths[1] - 1199 * 7 / 20) < 0.0001)
        #expect(abs(lengths.reduce(0, +) - 1199) < 0.0001)
    }

    @Test func fixedPaneTakesExactlyItsWidthAndTheRestGoesToWeights() {
        let lengths = yunPaneLengths(total: 1200, sizes: [.weight(1), .fixed(256)])
        #expect(lengths[1] == 256)
        #expect(abs(lengths[0] - (1199 - 256)) < 0.0001)
    }

    @Test func fractionIsAShareOfTheLengthAfterHairlines() {
        let lengths = yunPaneLengths(total: 1001, sizes: [.fraction(0.28), .weight(1)])
        // 1001 - 1 hairline = 1000 available; 28% of that.
        #expect(abs(lengths[0] - 280) < 0.0001)
        #expect(abs(lengths[1] - 720) < 0.0001)
    }

    @Test func fixedAndFractionScaleDownWhenTheyOverflow() {
        // Asks for 900 + 900 in 1000 available: both shrink, the total is kept, no weight left.
        let lengths = yunPaneLengths(total: 1002, sizes: [.fixed(900), .fixed(900), .weight(1)])
        #expect(abs(lengths[0] - lengths[1]) < 0.0001)
        #expect(abs(lengths[0] + lengths[1] - 1000) < 0.0001)
        #expect(lengths[2] == 0)
    }

    @Test func contentWidthsKeepTheirIdealWidthAndShareTheSpareEqually() {
        // Ideal 100 + 300 in 1001 available (1000 + 1 hairline): 601 spare, 300.5 each.
        let lengths = yunStatContentLengths(total: 1002, ideal: [100, 300])
        #expect(abs(lengths[0] - 400.5) < 0.0001)
        #expect(abs(lengths[1] - 600.5) < 0.0001)
        #expect(abs(lengths.reduce(0, +) - 1001) < 0.0001)
    }

    @Test func contentWidthsShrinkProportionallyWhenTheyOverflow() {
        let lengths = yunStatContentLengths(total: 201, ideal: [200, 100])
        // 200 available: 200:100 kept, total 200.
        #expect(abs(lengths[0] - 2 * lengths[1]) < 0.0001)
        #expect(abs(lengths.reduce(0, +) - 200) < 0.0001)
    }

    @Test func noContentNoLengths() {
        #expect(yunStatContentLengths(total: 500, ideal: []).isEmpty)
    }

    @Test func singlePaneTakesTheWholeLength() {
        #expect(yunPaneLengths(total: 500, sizes: [.weight(3)]) == [500])
    }

    @Test func noPanesNoLengths() {
        #expect(yunPaneLengths(total: 500, sizes: []).isEmpty)
    }

    @Test func negativeInputsClampToZero() {
        let lengths = yunPaneLengths(total: 100, sizes: [.weight(-2), .weight(1)])
        #expect(lengths[0] == 0)
        #expect(abs(lengths[1] - 99) < 0.0001)
    }

    @Test func allZeroWeightsLeaveTheSpaceEmpty() {
        let lengths = yunPaneLengths(total: 100, sizes: [.weight(0), .weight(0)])
        #expect(lengths == [0, 0])
    }

    @Test func stripDensityIsSetOnTheStripEnvironment() {
        #expect(EnvironmentValues().yunStatDensity == .normal)
        var env = EnvironmentValues()
        env.yunStatDensity = .compact
        #expect(env.yunStatDensity == .compact)
    }

    @Test func tintBadgeFillIsThirteenPercent() {
        #expect(YunTintBadge.fillOpacity == 0.13)
    }

    @Test func paneHeaderIsTwentyTwoPoints() {
        #expect(YunPaneHeader<EmptyView, EmptyView>.height == 22)
    }
}
