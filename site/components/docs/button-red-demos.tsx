"use client";

import { Button, IconButton } from "yunui";
import { Square } from "lucide-react";

type Lang = "en" | "zh-CN" | "zh-TW";

const RED = { en: { remove: "Delete for good", stop: "Stop" }, "zh-CN": { remove: "永久删除", stop: "停止" }, "zh-TW": { remove: "永久刪除", stop: "停止" } };

export function SolidRedDemo({ lang }: { lang?: Lang }) {
    const w = RED[lang ?? "en"];
    return (
        <div className="flex flex-wrap items-center gap-2">
            <Button variant="destructive-solid">{w.remove}</Button>
            <IconButton tone="destructive-solid" label={w.stop} icon={<Square className="fill-current" />} />
        </div>
    );
}
