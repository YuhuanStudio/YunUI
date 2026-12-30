"use client";
// src/voice/orb-picture.ts
var sizeOf = (picture) => {
  const { videoWidth, videoHeight, naturalWidth, naturalHeight, displayWidth, displayHeight, width, height } = picture;
  return [videoWidth || naturalWidth || displayWidth || width || 0, videoHeight || naturalHeight || displayHeight || height || 0];
};
function picturePixels(picture, color, scale) {
  if (Array.isArray(picture)) {
    const rows = picture;
    const wide = Math.max(0, ...rows.map((row) => row.length));
    return (across) => {
      const left = Math.floor((across - wide) / 2);
      const top = Math.floor((across - rows.length) / 2);
      return {
        across,
        at: (column, row) => {
          const sign = rows[row - top]?.[column - left];
          if (!sign || sign === " " || sign === ".") return void 0;
          return sign >= "1" && sign <= "9" ? Number(sign) / 10 : 1;
        }
      };
    };
  }
  const source = picture;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  let drawn;
  if (typeof ImageData !== "undefined" && source instanceof ImageData) {
    const plain = document.createElement("canvas");
    plain.width = source.width;
    plain.height = source.height;
    plain.getContext("2d")?.putImageData(source, 0, 0);
    drawn = plain;
  } else drawn = source;
  return (across) => {
    const [width, height] = sizeOf(source);
    const none = { across: width ? across : -1, at: () => void 0 };
    if (!context || !width || !height) return none;
    canvas.width = canvas.height = across;
    const fit = across * scale / Math.max(width, height);
    context.imageSmoothingQuality = "high";
    context.drawImage(drawn, (across - width * fit) / 2, (across - height * fit) / 2, width * fit, height * fit);
    let data;
    try {
      data = context.getImageData(0, 0, across, across).data;
    } catch {
      return { ...none, across };
    }
    const clear = data[3] < 40;
    const edge = Math.round((across - width * fit) / 2);
    const corner = (Math.round((across - height * fit) / 2) * across + edge) * 4;
    const bright = (at) => (0.299 * data[at] + 0.587 * data[at + 1] + 0.114 * data[at + 2]) / 255;
    const solid = data[corner + 3] > 200;
    const ground = solid ? bright(corner) : 0;
    return {
      across,
      at: (column, row) => {
        const at = (row * across + column) * 4;
        const alpha = (data[at + 3] ?? 0) / 255;
        if (alpha < 0.06) return void 0;
        const value = bright(at);
        const light = alpha * (color ? 0.35 + 0.65 * value : solid ? Math.abs(value - ground) : clear ? 1 : value);
        return color ? { light, color: `rgb(${data[at]} ${data[at + 1]} ${data[at + 2]})` } : light;
      }
    };
  };
}

export { picturePixels };
//# sourceMappingURL=chunk-XYTODSI7.js.map
//# sourceMappingURL=chunk-XYTODSI7.js.map