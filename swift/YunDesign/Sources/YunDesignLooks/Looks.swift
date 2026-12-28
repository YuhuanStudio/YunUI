// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.
import SwiftUI
@testable import YunDesign

@MainActor func look(_ name: String, _ look: [String: String], _ words: [String: String]) -> AnyView {
    let states: [String: YunControlState] = ["rest": .rest, "hover": .hover, "pressed": .pressed, "focus": .focus, "disabled": .disabled, "open": .open]
    let state = states[look["state"] ?? "rest"]!
    switch name {
    case "Button": return AnyView(YunButtonSkin(variant: .init(rawValue: look["variant"]!)!, size: .init(rawValue: look["size"]!)!, state: state, label: { Text(words["label"]!) }))
    case "Badge": return look["hasIcon"] == "true" ? AnyView(YunBadgeSkin(variant: .init(rawValue: look["variant"]!)!, size: .init(rawValue: look["size"]!)!, text: words["text"]!, icon: { Color.clear })) : AnyView(YunBadgeSkin(variant: .init(rawValue: look["variant"]!)!, size: .init(rawValue: look["size"]!)!, text: words["text"]!, icon: { EmptyView() }))
    case "Switch": return AnyView(YunSwitchSkin(variant: .init(rawValue: look["variant"]!)!, size: .init(rawValue: look["size"]!)!, isOn: look["isOn"] == "true", state: state))
    case "DetailRow": return AnyView(YunDetailRowSkin(tone: .init(rawValue: look["tone"]!)!, mono: look["mono"] == "true", label: words["label"]!, value: words["value"]!))
    case "SelectTrigger": return AnyView(YunSelectTriggerSkin(filled: look["filled"] == "true", state: state, title: words["title"]!))
    case "SelectRow": return AnyView(YunSelectRowSkin(isSelected: look["isSelected"] == "true", state: state, title: words["title"]!, detail: look["hasDetail"] == "true" ? words["detail"] : nil))
    case "Alert": return AnyView(YunAlertSkin(variant: .init(rawValue: look["variant"]!)!, title: words["title"]!, text: look["hasText"] == "true" ? words["text"] : nil))
    case "EmptyState": return AnyView(YunEmptyStateSkin(size: .init(rawValue: look["size"]!)!, title: words["title"]!, detail: look["hasDetail"] == "true" ? words["detail"] : nil))
    case "StatusPill": return AnyView(YunStatusPillSkin(tone: .init(rawValue: look["tone"]!)!, dot: look["dot"] == "true", flat: look["flat"] == "true", label: words["label"]!, value: look["hasValue"] == "true" ? words["value"] : nil))
    case "StatCard": return AnyView(YunStatCardSkin(label: words["label"]!, value: words["value"]!, note: look["hasNote"] == "true" ? words["note"] : nil))
    case "SettingRow": return AnyView(YunSettingRowSkin(title: words["title"]!, detail: look["hasDetail"] == "true" ? words["detail"] : nil, control: { Color.clear.frame(width: 40, height: 20) }))
    case "Checkbox": return AnyView(YunCheckboxSkin(isOn: look["isOn"] == "true", state: state))
    case "Card": return AnyView(YunCardSkin(content: { Color.clear.frame(width: 40, height: 20) }))
    case "Kbd": return AnyView(YunKbdSkin(keys: words["keys"]!))
    case "Chip": return AnyView(YunChipSkin(isOn: look["isOn"] == "true", state: state, text: words["text"]!))
    case "IconButton": return AnyView(YunIconButtonSkin(size: .init(rawValue: look["size"]!)!, isOn: look["isOn"] == "true", state: state, icon: { Color.clear }))
    case "ToolCall": return AnyView(YunToolCallSkin(outcome: .init(rawValue: look["outcome"]!)!, state: state, title: words["title"]!, detail: words["detail"]!))
    case "ThinkingBlock": return AnyView(YunThinkingBlockSkin(state: state, title: words["title"]!))
    case "SidebarItem": return AnyView(YunSidebarItemSkin(isSelected: look["isSelected"] == "true", state: state, title: words["title"]!, icon: { Color.clear }))
    case "Tooltip": return AnyView(YunTooltipSkin(text: words["text"]!))
    case "Disclosure": return AnyView(YunDisclosureSkin(state: state, title: words["title"]!))
    case "TextField": return AnyView(YunTextFieldSkin(state: state))
    default: fatalError(name)
    }
}
