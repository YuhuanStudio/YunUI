"use client";

import { useContext, type ReactNode } from "react";
import { Captions, CaptionsOff, Mic, MicOff, MonitorUp, PhoneOff, Video, VideoOff } from "lucide-react";
import { cn } from "../lib/cn";
import { IconButton } from "../primitives/icon-button";
import { CallSize } from "./call-size";

/** One switch of the row. */
export interface CallToggle {
    on: boolean;
    onChange: (on: boolean) => void;
    disabled?: boolean;
    /** Why it cannot be used: said on hover, on focus and to a screen reader. */
    disabledReason?: ReactNode;
}

export interface CallControl {
    key: string;
    label: string;
    icon: ReactNode;
    pressed?: boolean;
    onSelect: () => void;
    disabled?: boolean;
    disabledReason?: ReactNode;
}

export interface CallControlsProps {
    /** `on` while the microphone is open. */
    microphone?: CallToggle;
    camera?: CallToggle;
    screen?: CallToggle;
    captions?: CallToggle;
    onHangUp?: () => void;
    /** Your own, before the last button. */
    extra?: readonly CallControl[];
    /** Each says what a press does. */
    labels?: { group?: string; mute?: string; unmute?: string; cameraOn?: string; cameraOff?: string; share?: string; stopSharing?: string; showCaptions?: string; hideCaptions?: string; hangUp?: string };
    /**
     * `sm` is 28 px, `md` 36 px and `lg` 44 px. Under a finger all but `sm` are 44 px.
     * @defaultValue what the `LiveCallShell` around them asks for: `lg` over the whole screen, `sm` in a pill, else `md`
     */
    size?: "sm" | "md" | "lg";
    className?: string;
}

const ROW = { sm: "gap-1", md: "gap-2", lg: "gap-3 max-[22rem]:gap-1.5" };

/** The buttons of a live call: microphone, camera, screen, captions, and the one that ends it. */
export function CallControls({ microphone, camera, screen, captions, onHangUp, extra, labels, size: given, className }: CallControlsProps) {
    const around = useContext(CallSize);
    const size = given ?? around;
    const round = cn(size === "sm" ? "hit-area" : "pointer-coarse:size-11", size === "lg" && "[&_svg]:size-[1.125rem]");
    const toggle = (one: CallToggle | undefined, words: [on: string, off: string], glyphs: [on: ReactNode, off: ReactNode], held = one?.on) => one && (
        // the name says what a press does, so there is no pressed state to read as well
        <IconButton size={size} label={one.on ? words[0] : words[1]} icon={one.on ? glyphs[0] : glyphs[1]} disabled={one.disabled} disabledReason={one.disabledReason} onClick={() => one.onChange(!one.on)} className={cn(round, held && "bg-selected text-foreground")} />
    );
    return (
        <div role="group" aria-label={labels?.group ?? "Call"} data-yunui="call-controls" className={cn("flex items-center justify-center", ROW[size], className)}>
            {toggle(microphone, [labels?.mute ?? "Mute", labels?.unmute ?? "Unmute"], [<Mic key="on" />, <MicOff key="off" />], microphone && !microphone.on)}
            {toggle(camera, [labels?.cameraOff ?? "Turn the camera off", labels?.cameraOn ?? "Turn the camera on"], [<Video key="on" />, <VideoOff key="off" />])}
            {toggle(screen, [labels?.stopSharing ?? "Stop sharing", labels?.share ?? "Share the screen"], [<MonitorUp key="on" />, <MonitorUp key="off" />])}
            {toggle(captions, [labels?.hideCaptions ?? "Hide captions", labels?.showCaptions ?? "Show captions"], [<Captions key="on" />, <CaptionsOff key="off" />])}
            {extra?.map((one) => <IconButton key={one.key} size={size} label={one.label} icon={one.icon} pressed={one.pressed} disabled={one.disabled} disabledReason={one.disabledReason} onClick={one.onSelect} className={round} />)}
            {onHangUp && <IconButton size={size} label={labels?.hangUp ?? "End the call"} icon={<PhoneOff />} onClick={onHangUp} tone="destructive-solid" className={round} />}
        </div>
    );
}
