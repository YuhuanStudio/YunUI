import Foundation

/// Which language the interface is read in.
///
/// An explicit choice exists because following the system is often not what
/// somebody wants: a Mac set up in English by a person who reads Chinese is
/// ordinary, and macOS's own per-application language setting is buried
/// somewhere most people never find.
public enum YunLanguage: String, CaseIterable, Identifiable, Sendable {
    case system
    case english = "en"
    case traditionalChinese = "zh-Hant"
    case simplifiedChinese = "zh-Hans"

    public var id: String { rawValue }

    /// The `.lproj` folder this selects, or nil to follow the system.
    public var folder: String? { self == .system ? nil : rawValue }

    /// A language is named in itself and never translated: somebody hunting
    /// for their own language is looking for the word they would write, and a
    /// Chinese reader faced with an English interface would find nothing under
    /// "Traditional Chinese". Only the row that is a sentence rather than a
    /// name goes through `loc()`.
    public var title: String {
        switch self {
        case .system: loc("Follow the system")
        case .english: "English"
        case .traditionalChinese: "繁體中文"
        case .simplifiedChinese: "简体中文"
        }
    }
}

/// Looks a string up in the application's bundle.
///
/// Two problems make this less trivial than `NSLocalizedString`:
///
/// SwiftUI resolves a `Text` literal against the bundle of the module the view
/// lives in, and the views here are split across modules, so a literal in a
/// `YunDesign` component would look in the wrong place and silently fall
/// through to its key.
///
/// SwiftPM also lowercases the `.lproj` folder names it copies — `zh-Hant.lproj`
/// arrives as `zh-hant.lproj` — while `Bundle`'s own matching is case-sensitive.
/// A system set to `zh-Hant-TW` therefore finds nothing and quietly reads
/// English. So the right table is resolved here, case-insensitively, once.
///
/// And where the folders sit inside the bundle is not fixed either: a resource
/// bundle is flat under one toolchain and wrapped in `Contents/Resources`
/// under another. Looking in one place turned the whole Chinese interface back
/// into English, in a build that was otherwise correct and said nothing.
public enum YunStrings {
    /// Protects the launch-time bundle, language and resolved table as one
    /// coherent snapshot. `loc()` is also used by background result builders;
    /// changing the language while one of those was resolving a table used to
    /// race three `nonisolated(unsafe)` globals.
    private static let stateLock = NSRecursiveLock()

    /// Set at launch to the bundle carrying the `.lproj` folders.
    private nonisolated(unsafe) static var storedBundle: Bundle = .main
    public static var bundle: Bundle {
        get { stateLock.withLock { storedBundle } }
        set {
            stateLock.withLock {
                storedBundle = newValue
                resolved = nil
            }
        }
    }

    private nonisolated(unsafe) static var resolved: Bundle?

    /// Where the explicit choice is kept.
    ///
    /// Read straight out of `UserDefaults` rather than handed in at launch,
    /// because the first lookup can happen before anything has had a chance to
    /// hand anything in — the model is built while the application struct is
    /// still initialising — and a language that arrives one frame late is a
    /// window that opens in the wrong one.
    private static let defaultsKey = "com.yuhuanstudio.yunaudio.language"
    private nonisolated(unsafe) static var stored: YunLanguage?

    /// The language override. `.system` follows `Locale.preferredLanguages`,
    /// which is what this did unconditionally before.
    public static var language: YunLanguage {
        get {
            stateLock.withLock {
                if let stored { return stored }
                let value =
                    UserDefaults.standard.string(forKey: defaultsKey)
                    .flatMap(YunLanguage.init(rawValue:)) ?? .system
                stored = value
                return value
            }
        }
        set {
            stateLock.withLock {
                guard newValue != language else { return }
                stored = newValue
                if newValue == .system {
                    UserDefaults.standard.removeObject(forKey: defaultsKey)
                } else {
                    UserDefaults.standard.set(newValue.rawValue, forKey: defaultsKey)
                }
                resolved = nil
            }
        }
    }

    /// Reads a language for this launch only, without writing it down.
    ///
    /// The screenshot capture needs the interface in a stated language, and
    /// setting `language` to get there **persists the choice**: taking the
    /// English screenshots on a machine set to Chinese left that machine's
    /// application in English afterwards. A documentation build must not change
    /// the settings of the person running it.
    public static func useForThisLaunchOnly(_ language: YunLanguage) {
        stateLock.withLock {
            stored = language
            resolved = nil
        }
    }

    /// The bundle for the language the user actually reads, or the container
    /// itself when nothing better matches.
    private static func table() -> Bundle {
        stateLock.lock()
        defer { stateLock.unlock() }
        if let resolved { return resolved }

        // Both layouts, in the order that costs least: `resourceURL` is right
        // for a wrapped bundle and the bundle path is right for a flat one.
        let roots = [bundle.resourceURL?.path, bundle.bundlePath].compactMap { $0 }
        var available: [(name: String, root: String)] = []
        for root in roots {
            let folders =
                (try? FileManager.default.contentsOfDirectory(atPath: root))?
                .filter { $0.hasSuffix(".lproj") } ?? []
            available += folders.map { (String($0.dropLast(6)), root) }
            if !available.isEmpty { break }
        }

        // Walk the user's preferences in order and take the first that matches
        // a folder, comparing without case and allowing "zh-Hant-TW" to select
        // "zh-hant" — a region variant should not fall all the way back to
        // English when the language is present.
        //
        // The explicit choice goes in front of the system's list rather than
        // replacing it: a stored language whose folder has since been dropped
        // from the bundle should fall through to what the system reads, not to
        // the untranslated keys.
        let order = (language.folder.map { [$0] } ?? []) + Locale.preferredLanguages
        for preferred in order {
            let wanted = preferred.lowercased()
            if let match = available.first(where: { $0.name.lowercased() == wanted })
                ?? available.first(where: { wanted.hasPrefix($0.name.lowercased()) })
                ?? available.first(where: { $0.name.lowercased().hasPrefix(wanted) }),
                let localized = Bundle(path: "\(match.root)/\(match.name).lproj")
            {
                resolved = localized
                return localized
            }
        }
        resolved = storedBundle
        return storedBundle
    }

    static func lookUp(_ key: String) -> String {
        table().localizedString(forKey: key, value: key, table: nil)
    }
}

/// Shorthand for a localised literal.
///
/// Short because it appears on almost every view line and anything longer
/// would be more visible than the string it wraps. Not `L`, which reads better
/// still but is not lower camel case and so fails the project's own lint.
///
/// The read of the theme's language is what makes switching language repaint
/// the running interface. SwiftUI has no idea that a plain function returns
/// something different than it did a moment ago, so without it the window
/// keeps every string it has already resolved until something else happens to
/// invalidate it — which is a setting that looks broken for as long as nobody
/// touches anything. Observation is only consulted on the main thread, where
/// the main actor is what `Thread.isMainThread` means; off it, this is the
/// lookup it always was.
public func loc(_ key: String) -> String {
    if Thread.isMainThread {
        onTheMainThread { _ = YunTheme.shared.language }
    }
    return YunStrings.lookUp(key)
}

/// Words that components show on their own, for a host to supply in its own
/// language.
///
/// Every default is `loc("<English>")`, so with no host translation the
/// interface reads exactly as it did before this type existed, and a host whose
/// `.lproj` already carries these keys keeps getting them. Passing a value
/// overrides that one word and leaves the rest alone:
///
/// ```swift
/// YunToolCall("Read file", status: .running,
///             strings: YunComponentStrings(running: "執行中", done: "完成"))
/// ```
///
/// Not every word is here. Words that a host passes in already (a thinking
/// block's title, a composer's placeholder) take a plain `String` parameter,
/// and option names read through `title` on their enums are left to the
/// bundle lookup.
public struct YunComponentStrings: Sendable {
    /// `YunBanner` dismiss button.
    public var dismiss: String
    /// `YunProgress` accessibility value when there is no value yet.
    public var loading: String
    /// `YunChartLegend` accessibility hint on each series.
    public var isolateSeries: String
    /// `YunLevelMeter` label.
    public var level: String
    /// `YunLevelMeter` value at or below silence.
    public var silent: String
    /// `YunFader` accessibility label.
    public var gain: String
    /// `HueStrip` accessibility label.
    public var colour: String
    /// `YunThinkingBlock` accessibility value, expanded and collapsed.
    public var expanded: String
    public var collapsed: String
    /// `YunToolCall` status words.
    public var running: String
    public var done: String
    public var failed: String
    public var needsApproval: String
    public var denied: String
    /// `YunToolCall` section headings for the arguments and the result.
    public var input: String
    public var result: String
    /// `YunChatMessage` names when the host gives none.
    public var you: String
    public var assistant: String
    public var system: String
    /// `YunChatComposer` send and stop buttons, by accessibility label.
    public var send: String
    public var stop: String
    /// `YunCodeBlock` copy button, before and after copying.
    public var copy: String
    public var copied: String
    /// `YunCodeBlock` fold toggle. The line count is appended after `showAll`.
    public var showAll: String
    public var showLess: String
    /// `YunApprovalQuestion` buttons.
    public var skip: String
    public var submit: String

    public init(
        dismiss: String = loc("Dismiss"),
        loading: String = loc("Loading"),
        isolateSeries: String = loc("Isolate series"),
        level: String = loc("Level"),
        silent: String = loc("silent"),
        gain: String = loc("Gain"),
        colour: String = loc("Colour"),
        expanded: String = loc("expanded"),
        collapsed: String = loc("collapsed"),
        running: String = loc("Running"),
        done: String = loc("Done"),
        failed: String = loc("Failed"),
        needsApproval: String = loc("Needs approval"),
        denied: String = loc("Denied"),
        input: String = loc("Input"),
        result: String = loc("Result"),
        you: String = loc("You"),
        assistant: String = loc("Assistant"),
        system: String = loc("System"),
        send: String = loc("Send"),
        stop: String = loc("Stop"),
        copy: String = loc("Copy"),
        copied: String = loc("Copied"),
        showAll: String = loc("Show all"),
        showLess: String = loc("Show less"),
        skip: String = loc("Skip"),
        submit: String = loc("Submit")
    ) {
        self.dismiss = dismiss
        self.loading = loading
        self.isolateSeries = isolateSeries
        self.level = level
        self.silent = silent
        self.gain = gain
        self.colour = colour
        self.expanded = expanded
        self.collapsed = collapsed
        self.running = running
        self.done = done
        self.failed = failed
        self.needsApproval = needsApproval
        self.denied = denied
        self.input = input
        self.result = result
        self.you = you
        self.assistant = assistant
        self.system = system
        self.send = send
        self.stop = stop
        self.copy = copy
        self.copied = copied
        self.showAll = showAll
        self.showLess = showLess
        self.skip = skip
        self.submit = submit
    }
}
