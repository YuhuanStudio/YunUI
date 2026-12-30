"use client";

import { useState } from "react";
import { Button, ChoiceCard } from "yunui";

type Lang = "en" | "zh-CN" | "zh-TW";

const CARDS = {
    en: { group: "Model", ready: "Ready on this machine", why: "Not downloaded yet", get: "Download it" },
    "zh-CN": { group: "模型", ready: "本机可用", why: "尚未下载", get: "下载" },
    "zh-TW": { group: "模型", ready: "本機可用", why: "尚未下載", get: "下載" },
};

export function ChoiceCardActionDemo({ lang }: { lang?: Lang }) {
    const w = CARDS[lang ?? "en"];
    const [got, setGot] = useState(false);
    const [model, setModel] = useState("small");
    return (
        <div className="grid w-full max-w-sm grid-cols-2 gap-2" role="group" aria-label={w.group}>
            <ChoiceCard title="Small" description={w.ready} selected={model === "small"} onClick={() => setModel("small")} />
            <ChoiceCard
                title="Large"
                description="4.2 GB"
                selected={model === "large"}
                onClick={() => setModel("large")}
                disabledReason={got ? undefined : w.why}
                action={got ? null : <Button size="sm" variant="outline" onClick={() => setGot(true)}>{w.get}</Button>}
            />
        </div>
    );
}
