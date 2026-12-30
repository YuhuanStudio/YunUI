/** What can be listened to: a stream, an `<audio>` or `<video>` that plays, or an analyser of the host's own graph. */
export type AudioLevelSource = MediaStream | HTMLMediaElement | AnalyserNode;

export interface AudioLevelReader {
    /** How loud it is now, 0 to 1, on a scale where speech is about the middle. */
    read: () => number;
    stop: () => void;
}

// an element can be taken into a graph once in its life: it keeps its analyser, whoever asks
const elements = new WeakMap<HTMLMediaElement, AnalyserNode>();

function analyse(context: AudioContext) {
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    return analyser;
}

/** Listens to a source without changing what is heard. Call `stop` when done; the source itself is the host's. */
export function audioLevel(source: AudioLevelSource): AudioLevelReader {
    if (typeof AudioContext === "undefined") return { read: () => 0, stop: () => {} };
    let analyser: AnalyserNode;
    let stop = () => {};
    if ("fftSize" in source) analyser = source as AnalyserNode;
    else if ("getTracks" in source) {
        const context = new AudioContext();
        analyser = analyse(context);
        context.createMediaStreamSource(source).connect(analyser);
        stop = () => void context.close();
    } else {
        const kept = elements.get(source);
        if (kept) analyser = kept;
        else {
            const context = new AudioContext();
            analyser = analyse(context);
            // it plays through the graph from now on, so the graph stays for as long as the element does
            context.createMediaElementSource(source).connect(analyser);
            analyser.connect(context.destination);
            elements.set(source, analyser);
        }
    }
    const context = analyser.context as AudioContext;
    const samples = new Uint8Array(analyser.fftSize);
    return {
        read: () => {
            // a context made without a press starts suspended
            if (context.state === "suspended") void context.resume();
            analyser.getByteTimeDomainData(samples);
            let sum = 0;
            for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
            // speech sits low in the range: the root makes it visible without clipping a shout
            return Math.min(1, Math.max(0, Math.sqrt(Math.sqrt(sum / samples.length)) * 1.4 - 0.1));
        },
        stop,
    };
}
