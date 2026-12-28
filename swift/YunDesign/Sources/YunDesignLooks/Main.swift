import AppKit
import SwiftUI
@testable import YunDesign

// YunDesignLooks <jobs.json>: draws each job to its file, and prints the sizes as JSON.

struct Job: Decodable {
    var name: String, look: [String: String], words: [String: String], width: CGFloat?, mode: String, file: String
}

@main struct Main {
    @MainActor static func main() throws {
        _ = NSApplication.shared
        let jobs = try JSONDecoder().decode([Job].self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
        var sizes: [String: [CGFloat]] = [:]
        for job in jobs {
            YunMidnight.isEnabled = job.mode == "black"
            let renderer = ImageRenderer(
                content: look(job.name, job.look, job.words)
                    .frame(width: job.width).fixedSize(horizontal: job.width == nil, vertical: true)
                    .padding(8)
                    .background(YunUIColour.bgCard)
                    .environment(\.colorScheme, job.mode == "light" ? .light : .dark))
            // As YunUI's `-webkit-font-smoothing: antialiased`: letters no fatter than they are.
            renderer.render(rasterizationScale: 2) { size, draw in
                let context = CGContext(
                    data: nil, width: Int((size.width * 2).rounded()), height: Int((size.height * 2).rounded()), bitsPerComponent: 8, bytesPerRow: 0,
                    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
                context.setAllowsFontSmoothing(false)
                context.scaleBy(x: 2, y: 2)
                draw(context)
                let data = NSBitmapImageRep(cgImage: context.makeImage()!).representation(using: .png, properties: [:])!
                try! data.write(to: URL(fileURLWithPath: job.file))
                sizes[job.file] = [size.width - 16, size.height - 16]
            }
        }
        print(String(decoding: try JSONSerialization.data(withJSONObject: sizes), as: UTF8.self))
    }
}
