import AppKit
import ImageIO
import SwiftUI
import YunDesign

// Renders every gallery scene offscreen, in each appearance, to PNGs.
//   YunDesignGallery [output-dir]        default: build/gallery
// Exit code 0 only if every PNG was written and none is blank.

struct Mode {
    let name: String
    let dark: Bool
    let midnight: Bool
}

@MainActor
func run() -> Int32 {
    let out = CommandLine.arguments.dropFirst().first ?? "build/gallery"
    try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
    let app = NSApplication.shared
    app.setActivationPolicy(.prohibited)
    YunTheme.shared.style = .flat

    let modes = [
        Mode(name: "light", dark: false, midnight: false),
        Mode(name: "dark", dark: true, midnight: false),
        Mode(name: "midnight", dark: true, midnight: true),
    ]
    var failures = 0
    var written = 0
    for scene in Scenes.all() {
        for mode in modes {
            app.appearance = NSAppearance(named: mode.dark ? .darkAqua : .aqua)
            // Midnight goes through the environment, as an app would set it. The
            // global flag is only written by that modifier, never here.
            let content = scene.view
                .frame(width: scene.size.width, height: scene.size.height, alignment: .topLeading)
                .background(Yun.Palette.windowBackground)
                .environment(\.colorScheme, mode.dark ? .dark : .light)
                .environment(\.yunRendersFieldsStatically, true)
                .yunMidnight(mode.midnight)
            let renderer = ImageRenderer(content: content)
            renderer.scale = 2
            let name = "\(scene.id)-\(mode.name).png"
            guard let image = renderer.cgImage, let png = encode(image) else {
                FileHandle.standardError.write(Data("FAILED to render \(name)\n".utf8))
                failures += 1
                continue
            }
            if distinctColours(image) < 6 {
                FileHandle.standardError.write(Data("BLANK render \(name)\n".utf8))
                failures += 1
            }
            let path = "\(out)/\(name)"
            do { try png.write(to: URL(fileURLWithPath: path)); written += 1; print(path) }
            catch { failures += 1; FileHandle.standardError.write(Data("write failed \(path)\n".utf8)) }
        }
    }
    YunMidnight.isEnabled = false
    print("gallery: \(written) written, \(failures) failed")
    return failures == 0 ? 0 : 1
}

func encode(_ image: CGImage) -> Data? {
    let data = NSMutableData()
    guard let dest = CGImageDestinationCreateWithData(data, "public.png" as CFString, 1, nil) else { return nil }
    CGImageDestinationAddImage(dest, image, nil)
    return CGImageDestinationFinalize(dest) ? data as Data : nil
}

/// A render of nothing is one colour; a real page has many.
func distinctColours(_ image: CGImage) -> Int {
    let w = image.width, h = image.height
    var buffer = [UInt8](repeating: 0, count: w * h * 4)
    guard let ctx = CGContext(
        data: &buffer, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
        space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
    else { return 0 }
    ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
    var seen = Set<UInt32>()
    var i = 0
    while i < buffer.count && seen.count < 64 {
        seen.insert(UInt32(buffer[i]) << 16 | UInt32(buffer[i + 1]) << 8 | UInt32(buffer[i + 2]))
        i += 4 * 7
    }
    return seen.count
}

exit(MainActor.assumeIsolated { run() })
