"use client";
import { ConfirmShell } from './chunk-KOSSWJ3O.js';
import { FieldError } from './chunk-7Q3SMPFW.js';
import { useYunUI } from './chunk-IE6T5X4A.js';
import { useState, useSyncExternalStore, useRef, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var queue = [];
var hosts = [];
var nextId = 0;
var emit = () => hosts.forEach((listener) => listener());
var subscribe = (listener) => {
  hosts.push(listener);
  return () => {
    hosts.splice(hosts.indexOf(listener), 1);
    if (!hosts.length) {
      const dropped = queue;
      queue = [];
      dropped.forEach((request) => request.resolve(false));
    }
  };
};
var head = () => queue[0];
var nothing = () => void 0;
function answer(request, confirmed) {
  if (!queue.includes(request)) return;
  queue = queue.filter((each) => each !== request);
  request.resolve(confirmed);
  emit();
}
function confirm(question) {
  const options = typeof question === "string" ? { message: question } : question;
  if (!hosts.length) {
    if (typeof window === "undefined") return Promise.resolve(false);
    console.warn("confirm(): no <ConfirmHost /> is mounted; the browser's own dialog is used.");
    const text = typeof options.message === "string" ? options.message : options.title ?? "";
    if (!window.confirm(text)) return Promise.resolve(false);
    return Promise.resolve(options.action?.()).then(() => true);
  }
  return new Promise((resolve) => {
    queue = [...queue, { id: ++nextId, options, resolve }];
    emit();
  });
}
var stay = (event) => event.preventDefault();
var layer = {
  window: (content, focus) => /* @__PURE__ */ jsx(Dialog.Root, { open: true, children: /* @__PURE__ */ jsx(Dialog.Content, { asChild: true, onOpenAutoFocus: (event) => {
    stay(event);
    focus();
  }, onEscapeKeyDown: stay, onInteractOutside: stay, children: content }) }),
  title: (heading) => /* @__PURE__ */ jsx(Dialog.Title, { asChild: true, children: heading }),
  description: (body) => /* @__PURE__ */ jsx(Dialog.Description, { asChild: true, children: body })
};
function Asked({ request }) {
  const t = useYunUI().useT("components.confirmModal");
  const word = (key, english) => {
    const said = t(key);
    return said.endsWith(key) ? english : said;
  };
  const { title, message, variant, confirmText, cancelText, action, errorText } = request.options;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState();
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  const run = async () => {
    if (!action) return answer(request, true);
    setBusy(true);
    setFailed(void 0);
    try {
      await action();
      answer(request, true);
    } catch (error) {
      if (!live.current) return;
      setFailed({ error });
      setBusy(false);
    }
  };
  const why = failed && (errorText?.(failed.error) ?? (failed.error instanceof Error && failed.error.message || word("failed", "Something went wrong. Try again.")));
  return /* @__PURE__ */ jsx(
    ConfirmShell,
    {
      layer,
      isOpen: true,
      title: title ?? word("confirmTitle", "Are you sure?"),
      message: /* @__PURE__ */ jsxs(Fragment, { children: [
        message,
        /* @__PURE__ */ jsx("div", { role: "alert", children: why && /* @__PURE__ */ jsx(FieldError, { children: why }) })
      ] }),
      variant,
      confirmText,
      cancelText,
      isLoading: busy,
      onConfirm: () => void run(),
      onClose: () => answer(request, false)
    }
  );
}
function ConfirmHost() {
  const [self] = useState(() => {
    const host = {
      listener: void 0,
      subscribe: (listener) => subscribe(host.listener = listener)
    };
    return host;
  });
  const request = useSyncExternalStore(self.subscribe, head, nothing);
  if (!request || self.listener && hosts[0] !== self.listener) return null;
  return /* @__PURE__ */ jsx(Asked, { request }, request.id);
}

export { ConfirmHost, confirm };
//# sourceMappingURL=chunk-F6KFSFYZ.js.map
//# sourceMappingURL=chunk-F6KFSFYZ.js.map