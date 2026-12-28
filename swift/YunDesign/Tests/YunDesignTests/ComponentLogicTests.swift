import SwiftUI
import Testing
@testable import YunDesign

@MainActor
struct ComponentLogicTests {
    private typealias Option = YunSelect<String>.Option

    @Test func selectGroupsConsecutiveRunsOnly() {
        let options: [Option] = [
            .init(value: "a", title: "A", group: "Local"),
            .init(value: "b", title: "B", group: "Local"),
            .init(value: "c", title: "C"),
            .init(value: "d", title: "D", group: "Hosted", isDisabled: true),
            .init(value: "e", title: "E", group: "Local"),
        ]
        let sections = YunSelectMenu<String>.sections(for: options)
        #expect(sections.map(\.title) == ["Local", nil, "Hosted", "Local"])
        #expect(sections.map { $0.options.map(\.value) } == [["a", "b"], ["c"], ["d"], ["e"]])
        #expect(sections[2].options[0].isDisabled)
    }

    @Test func selectWithoutGroupsIsOneHeaderlessSection() {
        let options: [Option] = [.init(value: "a", title: "A"), .init(value: "b", title: "B")]
        let sections = YunSelectMenu<String>.sections(for: options)
        #expect(sections.count == 1)
        #expect(sections[0].title == nil)
        #expect(sections[0].options.count == 2)
    }

    @Test func midnightFollowsGlobalUnlessSet() {
        #expect(EnvironmentValues().yunMidnight == nil)
        var env = EnvironmentValues()
        env.yunMidnight = true
        #expect(env.yunMidnight == true)
    }

    @Test func chartSeriesColourDefaultsToNil() {
        #expect(YunChartSeries(0, name: "x").color == nil)
        #expect(YunChartSeries(1, name: "y", color: .red).color != nil)
    }

    @Test func chartSwatchDefaultsToLine() {
        #expect(YunChartSeries(0, name: "x").swatch == .line)
        #expect(YunChartSeries(1, name: "y", swatch: .dot).swatch == .dot)
    }

    /// A 5-step scale over 12 segments: lowest first, every step used, never decreasing.
    @Test func segmentStepSplitsSegmentsIntoOrderedRuns() {
        let steps = (0..<12).map { yunSegmentStep(index: $0, segments: 12, steps: 5) }
        #expect(steps.first == 0)
        #expect(steps.last == 4)
        #expect(steps == steps.sorted())
        #expect(Set(steps) == [0, 1, 2, 3, 4])
        #expect(yunSegmentStep(index: 0, segments: 12, steps: 1) == 0)
    }
}
