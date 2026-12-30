import type { OrbPicture, OrbPixel } from "./orb-engine";

export interface PictureReader {
    across: number;
    at: (column: number, row: number) => OrbPixel | undefined;
}

const sizeOf = (picture: Exclude<OrbPicture, readonly string[]>): [number, number] => {
    const { videoWidth, videoHeight, naturalWidth, naturalHeight, displayWidth, displayHeight, width, height } = picture as unknown as Record<string, number | undefined>;
    return [videoWidth || naturalWidth || displayWidth || width || 0, videoHeight || naturalHeight || displayHeight || height || 0];
};

/** Reads a picture as squares of a grid, its proportions kept, standing in the middle. */
export function picturePixels(picture: OrbPicture, color: boolean, scale: number): (across: number) => PictureReader {
    if (Array.isArray(picture)) {
        const rows = picture as readonly string[];
        const wide = Math.max(0, ...rows.map((row) => row.length));
        // one sign is one square: it is never stretched, so what was drawn is what is seen
        return (across) => {
            const left = Math.floor((across - wide) / 2);
            const top = Math.floor((across - rows.length) / 2);
            return {
                across,
                at: (column, row) => {
                    const sign = rows[row - top]?.[column - left];
                    if (!sign || sign === " " || sign === ".") return undefined;
                    return sign >= "1" && sign <= "9" ? Number(sign) / 10 : 1;
                },
            };
        };
    }
    const source = picture as Exclude<OrbPicture, readonly string[]>;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    let drawn: CanvasImageSource | undefined;
    if (typeof ImageData !== "undefined" && source instanceof ImageData) {
        const plain = document.createElement("canvas");
        plain.width = source.width;
        plain.height = source.height;
        plain.getContext("2d")?.putImageData(source, 0, 0);
        drawn = plain;
    } else drawn = source as CanvasImageSource;
    return (across) => {
        const [width, height] = sizeOf(source);
        const none: PictureReader = { across: width ? across : -1, at: () => undefined };
        if (!context || !width || !height) return none;
        canvas.width = canvas.height = across;
        const fit = (across * scale) / Math.max(width, height);
        context.imageSmoothingQuality = "high";
        context.drawImage(drawn!, (across - width * fit) / 2, (across - height * fit) / 2, width * fit, height * fit);
        let data: Uint8ClampedArray;
        // a picture from another site that did not allow it cannot be read
        try { data = context.getImageData(0, 0, across, across).data; } catch { return { ...none, across }; }
        // a picture with a ground of its own is light on dark or dark on light: what differs from its corner is lit
        const clear = data[3]! < 40;
        const edge = Math.round((across - width * fit) / 2);
        const corner = (Math.round((across - height * fit) / 2) * across + edge) * 4;
        const bright = (at: number) => (0.299 * data[at]! + 0.587 * data[at + 1]! + 0.114 * data[at + 2]!) / 255;
        const solid = data[corner + 3]! > 200;
        const ground = solid ? bright(corner) : 0;
        return {
            across,
            at: (column, row) => {
                const at = (row * across + column) * 4;
                const alpha = (data[at + 3] ?? 0) / 255;
                if (alpha < 0.06) return undefined;
                const value = bright(at);
                const light = alpha * (color ? 0.35 + 0.65 * value : solid ? Math.abs(value - ground) : clear ? 1 : value);
                return color ? { light, color: `rgb(${data[at]} ${data[at + 1]} ${data[at + 2]})` } : light;
            },
        };
    };
}
