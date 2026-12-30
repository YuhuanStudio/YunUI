"use client";

import { type ReactNode } from "react";
import { Captions, CaptionsOff, Mic, MicOff, MonitorUp, PhoneOff, Video, VideoOff } from "lucide-react";
import { cn } from "../lib/cn";
import { IconButton } from "../primitives/icon-button";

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
    className?: string;
}

/** The buttons of a live call, each 44 px: microphone, camera, screen, captions, and the one that ends it. */
export function CallControls({ microphone, camera, screen, captions, onHangUp, extra, labels, className }: CallControlsProps) {
    const toggle = (one: CallToggle | undefined, words: [on: string, off: string], glyphs: [on: ReactNode, off: ReactNode], held = one?.on) => one && (
        // the name says what a press does, so there is no pressed state to read as well
        <IconButton size="lg" label={one.on ? words[0] : words[1]} icon={one.on ? glyphs[0] : glyphs[1]} disabled={one.disabled} disabledReason={one.disabledReason} onClick={() => one.onChange(!one.on)} className={cn("[&_svg]:size-[1.125rem]", held && "bg-selected text-foreground")} />
    );
    return (
        <div role="group" aria-label={labels?.group ?? "Call"} data-yunui="call-controls" className={cn("flex items-center justify-center gap-3 max-[22rem]:gap-1.5", className)}>
            {toggle(microphone, [labels?.mute ?? "Mute", labels?.unmute ?? "Unmute"], [<Mic key="on" />, <MicOff key="off" />], microphone && !microphone.on)}
            {toggle(camera, [labels?.cameraOff ?? "Turn the camera off", labels?.cameraOn ?? "Turn the camera on"], [<Video key="on" />, <VideoOff key="off" />])}
            {toggle(screen, [labels?.stopSharing ?? "Stop sharing", labels?.share ?? "Share the screen"], [<MonitorUp key="on" />, <MonitorUp key="off" />])}
            {toggle(captions, [labels?.hideCaptions ?? "Hide captions", labels?.showCaptions ?? "Show captions"], [<Captions key="on" />, <CaptionsOff key="off" />])}
            {extra?.map((one) => <IconButton key={one.key} size="lg" label={one.label} icon={one.icon} pressed={one.pressed} disabled={one.disabled} disabledReason={one.disabledReason} onClick={one.onSelect} className="[&_svg]:size-[1.125rem]" />)}
            {onHangUp && <IconButton size="lg" label={labels?.hangUp ?? "End the call"} icon={<PhoneOff />} onClick={onHangUp} className="bg-error-soft text-error hover:bg-error-soft hover:text-error hover:opacity-80 [&_svg]:size-[1.125rem]" />}
        </div>
    );
}
