"use client";
function isComposingKey(event) {
  const e = "nativeEvent" in event ? event.nativeEvent : event;
  return e.isComposing || e.keyCode === 229;
}

export { isComposingKey };
//# sourceMappingURL=composing.js.map
//# sourceMappingURL=composing.js.map