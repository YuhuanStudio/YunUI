// The loudest moment in each of `bars` equal stretches of a sound, for drawing it.

/** Peaks 0..1 of samples, the loudest stretch drawn full. */
export function peaksOf(samples: Float32Array | readonly number[], bars: number): number[] {
    const count = Math.min(bars, samples.length);
    const out = new Array<number>(count);
    let top = 0;
    for (let i = 0; i < count; i += 1) {
        const from = Math.floor((i * samples.length) / count);
        const to = Math.floor(((i + 1) * samples.length) / count);
        let peak = 0;
        // every sample of a long recording is more than a picture can show
        const step = Math.max(1, Math.floor((to - from) / 500));
        for (let at = from; at < to; at += step) peak = Math.max(peak, Math.abs(samples[at]));
        out[i] = peak;
        top = Math.max(top, peak);
    }
    return top ? out.map((peak) => peak / top) : out;
}

/**
 * Decodes a sound in the browser and returns its peaks. A URL is fetched, so it has to allow that (same origin, a blob
 * URL, or CORS). Rejects when the file cannot be had or decoded.
 */
export async function audioPeaks(source: string | Blob | ArrayBuffer, bars = 200): Promise<number[]> {
    let data: ArrayBuffer;
    if (typeof source === "string") {
        const response = await fetch(source);
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
        data = await response.arrayBuffer();
    } else data = source instanceof ArrayBuffer ? source.slice(0) : await source.arrayBuffer();
    // an offline context decodes without a gesture from the reader and without opening the speakers
    const decoded = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
    return peaksOf(decoded.getChannelData(0), bars);
}
