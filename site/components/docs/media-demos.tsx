"use client";

/** Live examples for the video player and the taller waveform. */
import { useState } from "react";
import { VideoPlayer, Waveform } from "yunui/patterns";

type Lang = "en" | "zh-CN" | "zh-TW";
const pick = <T,>(lang: Lang | undefined, words: Record<Lang, T>): T => words[lang ?? "en"];

const VIDEO = {
    en: { title: "sample-motion.mp4", caption: "Squares in motion", track: "English", code: "en", labels: {} },
    "zh-CN": { title: "sample-motion.mp4", caption: "移动中的方块", track: "简体中文", code: "zh-CN", labels: { player: "视频播放器", play: "播放", pause: "暂停", seek: "进度", mute: "静音", unmute: "取消静音", volume: "音量", speed: "播放速度", captions: "字幕", captionsOff: "关闭", pictureInPicture: "画中画", exitPictureInPicture: "退出画中画", fullScreen: "全屏", exitFullScreen: "退出全屏", loading: "加载中", retry: "重试", download: "下载视频", error: "无法加载视频" } },
    "zh-TW": { title: "sample-motion.mp4", caption: "移動中的方塊", track: "繁體中文", code: "zh-TW", labels: { player: "影片播放器", play: "播放", pause: "暫停", seek: "進度", mute: "靜音", unmute: "取消靜音", volume: "音量", speed: "播放速度", captions: "字幕", captionsOff: "關閉", pictureInPicture: "子母畫面", exitPictureInPicture: "結束子母畫面", fullScreen: "全螢幕", exitFullScreen: "結束全螢幕", loading: "載入中", retry: "重試", download: "下載影片", error: "無法載入影片" } },
};

export function VideoPlayerDemo({ lang }: { lang?: Lang }) {
    const w = pick(lang, VIDEO);
    const track = `data:text/vtt;charset=utf-8,${encodeURIComponent(`WEBVTT\n\n00:00.000 --> 00:30.000\n${w.caption}\n`)}`;
    return (
        <div className="w-full max-w-xl">
            <VideoPlayer src="/sample-motion.mp4" title={w.title} downloadName="sample-motion.mp4" tracks={[{ src: track, srcLang: w.code, label: w.track }]} labels={w.labels} loop />
        </div>
    );
}

const PEAKS = Array.from({ length: 120 }, (_, i) => 0.15 + 0.85 * Math.abs(Math.sin(i / 7) * Math.cos(i / 3)));
const SEEK = { en: "Seek", "zh-CN": "进度", "zh-TW": "進度" };

export function WaveformHeightDemo({ lang }: { lang?: Lang }) {
    const [at, setAt] = useState(0.4);
    return <Waveform peaks={PEAKS} progress={at} onSeek={setAt} height={64} label={pick(lang, SEEK)} className="w-full max-w-md" />;
}
