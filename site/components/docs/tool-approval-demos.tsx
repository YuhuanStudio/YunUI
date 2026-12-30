"use client";

import { useState } from "react";
import { ToolCall } from "yunui/ai";

type Lang = "en" | "zh-CN" | "zh-TW";

const CALL = {
    en: { title: "Delete the build folder", labels: {} },
    "zh-CN": { title: "删除构建目录", labels: { approval: "等待批准", allow: "允许", deny: "拒绝", input: "输入", copy: "复制", copied: "已复制" } },
    "zh-TW": { title: "刪除建置資料夾", labels: { approval: "等待核准", allow: "允許", deny: "拒絕", input: "輸入", copy: "複製", copied: "已複製" } },
};

export function ToolCallApprovalDemo({ lang }: { lang?: Lang }) {
    const w = CALL[lang ?? "en"];
    const [status, setStatus] = useState<"approval" | "success" | "denied">("approval");
    return (
        <div className="w-full max-w-md">
            <ToolCall title={w.title} status={status} input={"rm -rf build\nrm -rf .cache"} labels={w.labels} onApprove={() => setStatus("success")} onDeny={() => setStatus("denied")} />
        </div>
    );
}
