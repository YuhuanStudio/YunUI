// swift-tools-version: 6.2
import PackageDescription

// Mirrors the YunDesign target settings in YunAudio/Package.swift.
//
// `-disable-dynamic-actor-isolation` is the same mitigation YunAudio applies to
// its UI targets (macOS 27 `swift_task_isCurrentExecutorWithFlags` fault on the
// slow path of main-actor conformance checks). See the long note in YunAudio's
// Package.swift before removing it. It is safe here only because this package
// is built in Swift 6 language mode.
let noDynamicActorIsolation: [SwiftSetting] = [
    .unsafeFlags(["-disable-dynamic-actor-isolation"])
]

let package = Package(
    name: "YunDesign",
    defaultLocalization: "en",
    platforms: [.macOS("14.2")],
    products: [
        .library(name: "YunDesign", targets: ["YunDesign"])
    ],
    targets: [
        .target(name: "YunDesign", swiftSettings: noDynamicActorIsolation),

        // Offscreen render harness: every component, light / dark / midnight,
        // to build/gallery/*.png. Run by verify.sh.
        .executableTarget(
            name: "YunDesignGallery",
            dependencies: ["YunDesign"],
            swiftSettings: noDynamicActorIsolation),

        // Draws the generated looks one by one, for YunUI's swift/check.mjs to
        // lay beside the web's. Debug builds only: it sees the internal views.
        .executableTarget(
            name: "YunDesignLooks",
            dependencies: ["YunDesign"],
            swiftSettings: noDynamicActorIsolation),

        .testTarget(
            name: "YunDesignTests",
            dependencies: ["YunDesign"])
    ]
)
