"use client";
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import { createContext, useState, useContext, useRef, useCallback, useMemo, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { cn } from '@/lib/cn';
import { GripVertical, Bot, PanelRightClose, PanelRight, X, Send } from 'lucide-react';
import { Markdown } from '@/components/markdown';
import { motion, AnimatePresence } from 'framer-motion';

const translations = {
  en: {
    title: "Ask AI",
    subtitle: "Yunxin Docs",
    placeholder: "Ask a question...",
    waiting: "Waiting...",
    thinking: "Thinking...",
    thinkingProcess: "Thinking process",
    clear: "Clear",
    close: "Close",
    expandSidebar: "Expand to sidebar",
    minimizePanel: "Minimize to floating panel",
    welcome: "Ask anything about Yunxin",
    welcomeDesc: "AI-powered answers from our documentation",
    disclaimer: "AI can make mistakes. Please double-check responses.",
    suggestions: {
      getStarted: "How to get started?",
      models: "What models are supported?",
      api: "How to use the API?"
    }
  },
  "zh-CN": {
    title: "AI \u95EE\u7B54",
    subtitle: "Yunxin \u6587\u6863",
    placeholder: "\u8F93\u5165\u60A8\u7684\u95EE\u9898...",
    waiting: "\u7B49\u5F85\u4E2D...",
    thinking: "\u601D\u8003\u4E2D...",
    thinkingProcess: "\u601D\u8003\u8FC7\u7A0B",
    clear: "\u6E05\u7A7A",
    close: "\u5173\u95ED",
    expandSidebar: "\u5C55\u5F00\u4E3A\u4FA7\u8FB9\u680F",
    minimizePanel: "\u6700\u5C0F\u5316\u4E3A\u6D6E\u52A8\u7A97\u53E3",
    welcome: "\u8BE2\u95EE\u5173\u4E8E Yunxin \u7684\u4EFB\u4F55\u95EE\u9898",
    welcomeDesc: "\u57FA\u4E8E\u6587\u6863\u7684 AI \u667A\u80FD\u95EE\u7B54",
    disclaimer: "AI \u53EF\u80FD\u4F1A\u51FA\u9519\uFF0C\u8BF7\u6838\u5B9E\u56DE\u7B54\u5185\u5BB9\u3002",
    suggestions: {
      getStarted: "\u5982\u4F55\u5F00\u59CB\u4F7F\u7528\uFF1F",
      models: "\u652F\u6301\u54EA\u4E9B\u6A21\u578B\uFF1F",
      api: "\u5982\u4F55\u4F7F\u7528 API\uFF1F"
    }
  },
  "zh-TW": {
    title: "AI \u554F\u7B54",
    subtitle: "Yunxin \u6587\u4EF6",
    placeholder: "\u8F38\u5165\u60A8\u7684\u554F\u984C...",
    waiting: "\u7B49\u5F85\u4E2D...",
    thinking: "\u601D\u8003\u4E2D...",
    thinkingProcess: "\u601D\u8003\u904E\u7A0B",
    clear: "\u6E05\u7A7A",
    close: "\u95DC\u9589",
    expandSidebar: "\u5C55\u958B\u70BA\u5074\u908A\u6B04",
    minimizePanel: "\u6700\u5C0F\u5316\u70BA\u6D6E\u52D5\u8996\u7A97",
    welcome: "\u8A62\u554F\u95DC\u65BC Yunxin \u7684\u4EFB\u4F55\u554F\u984C",
    welcomeDesc: "\u57FA\u65BC\u6587\u4EF6\u7684 AI \u667A\u80FD\u554F\u7B54",
    disclaimer: "AI \u53EF\u80FD\u6703\u51FA\u932F\uFF0C\u8ACB\u6838\u5BE6\u56DE\u7B54\u5167\u5BB9\u3002",
    suggestions: {
      getStarted: "\u5982\u4F55\u958B\u59CB\u4F7F\u7528\uFF1F",
      models: "\u652F\u63F4\u54EA\u4E9B\u6A21\u578B\uFF1F",
      api: "\u5982\u4F55\u4F7F\u7528 API\uFF1F"
    }
  }
};
function useLocale() {
  const [locale, setLocale] = useState("en");
  useEffect(() => {
    const match = document.cookie.match(/NEXT_LOCALE=([^;]+)/);
    const cookieLocale = match ? decodeURIComponent(match[1]) : "en";
    if (cookieLocale === "zh-CN" || cookieLocale === "zh-cn") {
      setLocale("zh-CN");
    } else if (cookieLocale === "zh-TW" || cookieLocale === "zh-tw") {
      setLocale("zh-TW");
    }
  }, []);
  return locale;
}
function useTranslations() {
  const locale = useLocale();
  return translations[locale];
}
const AISearchContext = createContext({
  open: false,
  setOpen: () => {
  },
  expanded: false,
  setExpanded: () => {
  }
});
function AISearch({ children }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return /* @__PURE__ */ jsx(AISearchContext.Provider, { value: { open, setOpen, expanded, setExpanded }, children });
}
function AISearchTrigger({
  children,
  className,
  position = "float"
}) {
  const { setOpen, expanded } = useContext(AISearchContext);
  if (expanded) return null;
  return /* @__PURE__ */ jsx(
    motion.button,
    {
      type: "button",
      onClick: () => setOpen(true),
      initial: { opacity: 0, scale: 0.8 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.8 },
      transition: { type: "spring", damping: 20, stiffness: 300 },
      className: cn(
        position === "float" && "fixed bottom-6 right-6 z-50 shadow-lg rounded-full p-3",
        "inline-flex items-center gap-2 transition-colors",
        className
      ),
      children
    }
  );
}
const SIDEBAR_MIN_WIDTH = 320;
const SIDEBAR_MAX_WIDTH = 600;
const SIDEBAR_DEFAULT_WIDTH = 400;
function AISearchPanel() {
  const { open, setOpen, expanded, setExpanded } = useContext(AISearchContext);
  const t = useTranslations();
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const sidebarPanelRef = useRef(null);
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);
  const transport = useMemo(
    () => new DefaultChatTransport({
      api: "/api/chat"
    }),
    []
  );
  const { messages, sendMessage, status, setMessages } = useChat({
    transport,
    onFinish: () => {
      setTimeout(scrollToBottom, 100);
    }
  });
  const isLoading = status === "streaming" || status === "submitted";
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);
  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);
  useEffect(() => {
    if (!isResizing) return;
    const handleMouseMove = (e) => {
      const newWidth = window.innerWidth - e.clientX;
      const clampedWidth = Math.max(
        SIDEBAR_MIN_WIDTH,
        Math.min(SIDEBAR_MAX_WIDTH, newWidth)
      );
      setSidebarWidth(clampedWidth);
    };
    const handleMouseUp = () => {
      setIsResizing(false);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing]);
  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    sendMessage({ text });
  }, [input, isLoading, sendMessage]);
  const floatingVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: 20 }
  };
  const sidebarVariants = {
    hidden: { opacity: 0, x: sidebarWidth },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: sidebarWidth }
  };
  return /* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(AnimatePresence, { children: expanded && /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.2 },
        className: "fixed inset-0 z-40 bg-black/10",
        onClick: () => setExpanded(false)
      }
    ) }),
    /* @__PURE__ */ jsxs(
      motion.div,
      {
        ref: sidebarPanelRef,
        "data-ai-chat-panel": true,
        "data-expanded": expanded,
        initial: "hidden",
        animate: "visible",
        exit: "exit",
        variants: expanded ? sidebarVariants : floatingVariants,
        transition: { type: "spring", damping: 25, stiffness: 300 },
        className: cn(
          "fixed z-50 flex flex-col shadow-2xl overflow-hidden",
          "bg-fd-background border border-fd-border",
          expanded ? "inset-y-0 right-0 rounded-none border-l border-r-0 border-t-0 border-b-0" : "bottom-20 right-6 w-100 max-w-[calc(100vw-3rem)] h-130 max-h-[calc(100dvh-8rem)] rounded-xl"
        ),
        style: expanded ? { width: sidebarWidth } : void 0,
        children: [
          expanded && /* @__PURE__ */ jsxs(
            "div",
            {
              className: cn(
                "absolute left-0 top-0 bottom-0 w-4 -ml-2 cursor-ew-resize group z-10",
                "flex items-center justify-center"
              ),
              onMouseDown: (e) => {
                e.preventDefault();
                setIsResizing(true);
              },
              children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: cn(
                      "w-1 h-12 rounded-full transition-[opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
                      isResizing ? "bg-fd-primary/50" : "bg-transparent group-hover:bg-fd-border group-active:bg-fd-primary/30"
                    )
                  }
                ),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: cn(
                      "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
                      "opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                    ),
                    children: /* @__PURE__ */ jsx(GripVertical, { className: "size-4 text-fd-muted-foreground" })
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between px-4 py-3 border-b border-fd-border bg-fd-muted/30", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx(Bot, { className: "size-4.5 text-fd-primary" }),
              /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-fd-foreground", children: t.title }),
              /* @__PURE__ */ jsx("span", { className: "text-xs text-fd-muted-foreground", children: t.subtitle })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setExpanded(!expanded),
                  className: "p-1.5 rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground transition-colors",
                  title: expanded ? t.minimizePanel : t.expandSidebar,
                  children: expanded ? /* @__PURE__ */ jsx(PanelRightClose, { className: "size-3.5" }) : /* @__PURE__ */ jsx(PanelRight, { className: "size-3.5" })
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setOpen(false);
                    setExpanded(false);
                  },
                  className: "p-1.5 rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground transition-colors",
                  title: t.close,
                  children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            "div",
            {
              ref: scrollRef,
              className: "flex-1 overflow-y-auto p-4 space-y-4",
              children: messages.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center h-full text-center gap-3", children: [
                /* @__PURE__ */ jsx(Bot, { className: "size-10 text-fd-muted-foreground/40" }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-fd-foreground", children: t.welcome }),
                  /* @__PURE__ */ jsx("p", { className: "text-xs text-fd-muted-foreground mt-1", children: t.welcomeDesc })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2 mt-2 justify-center", children: [
                  t.suggestions.getStarted,
                  t.suggestions.models,
                  t.suggestions.api
                ].map((q) => /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      setInput("");
                      sendMessage({ text: q });
                    },
                    className: "text-xs px-3 py-1.5 rounded-full border text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground transition-colors",
                    children: q
                  },
                  q
                )) })
              ] }) : messages.map((msg) => /* @__PURE__ */ jsx(
                ChatMessage,
                {
                  message: msg,
                  isLoading: isLoading && msg.role === "assistant" && getMessageText(msg) === "" && messages[messages.length - 1]?.id === msg.id,
                  t
                },
                msg.id
              ))
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: "border-t border-fd-border p-3 flex items-end gap-2 bg-fd-muted/20", children: [
            /* @__PURE__ */ jsx(
              "textarea",
              {
                ref: inputRef,
                value: input,
                onChange: (e) => setInput(e.target.value),
                placeholder: t.placeholder,
                rows: 1,
                className: "flex-1 resize-none bg-fd-background border border-fd-border rounded-lg px-3 py-2 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:outline-none focus:ring-1 focus:ring-fd-ring min-h-9.5 max-h-30",
                onKeyDown: (e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: handleSend,
                disabled: isLoading || !input.trim(),
                className: cn(
                  "p-2 rounded-lg transition-colors shrink-0",
                  input.trim() ? "bg-fd-primary text-fd-primary-foreground hover:opacity-90" : "bg-fd-muted text-fd-muted-foreground cursor-not-allowed"
                ),
                children: /* @__PURE__ */ jsx(Send, { className: "size-4" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "px-3 py-2 border-t border-fd-border/50 flex items-center justify-between", children: [
            /* @__PURE__ */ jsx("p", { className: "text-[10px] text-fd-muted-foreground/60", children: t.disclaimer }),
            messages.length > 0 && /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setMessages([]),
                className: "text-xs text-fd-muted-foreground hover:text-fd-foreground transition-colors",
                children: t.clear
              }
            )
          ] })
        ]
      },
      expanded ? "sidebar" : "floating"
    )
  ] }) });
}
function getMessageText(message) {
  if (message.parts && message.parts.length > 0) {
    return message.parts.filter((p) => p.type === "text").map((p) => p.text).join("");
  }
  if (typeof message.content === "string") {
    return message.content;
  }
  return "";
}
function getThinkingText(message) {
  if (message.parts && message.parts.length > 0) {
    const thinkingParts = message.parts.filter(
      (p) => p.type === "reasoning"
    );
    if (thinkingParts.length > 0) {
      return thinkingParts.map((p) => p.text).join("");
    }
  }
  return null;
}
function ChatMessage({
  message,
  isLoading,
  t
}) {
  const isUser = message.role === "user";
  const text = getMessageText(message);
  const thinking = getThinkingText(message);
  return /* @__PURE__ */ jsxs("div", { className: cn("flex gap-2.5", isUser && "flex-row-reverse"), children: [
    !isUser && /* @__PURE__ */ jsx("div", { className: "shrink-0 size-7 rounded-full bg-fd-primary/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(Bot, { className: "size-4 text-fd-primary" }) }),
    /* @__PURE__ */ jsx(
      "div",
      {
        className: cn(
          "rounded-xl px-3.5 py-2.5 text-sm max-w-[85%]",
          isUser ? "bg-fd-primary text-fd-primary-foreground" : "bg-fd-muted/50 text-fd-foreground"
        ),
        children: isUser ? /* @__PURE__ */ jsx("p", { className: "whitespace-pre-wrap", children: text }) : /* @__PURE__ */ jsxs("div", { className: "prose-sm prose-fd [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_pre]:my-2 [&_code]:break-all", children: [
          thinking && /* @__PURE__ */ jsxs("details", { className: "mb-2", children: [
            /* @__PURE__ */ jsxs("summary", { className: "cursor-pointer text-xs text-fd-muted-foreground hover:text-fd-foreground transition-colors list-none flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsx("svg", { className: "size-3", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: /* @__PURE__ */ jsx("path", { d: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" }) }),
              /* @__PURE__ */ jsx("span", { children: t.thinkingProcess })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "mt-2 p-2 bg-fd-background/50 rounded text-xs text-fd-muted-foreground whitespace-pre-wrap border border-fd-border", children: thinking })
          ] }),
          text ? /* @__PURE__ */ jsx(Markdown, { text, animate: false }) : isLoading ? /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsx("span", { className: "animate-pulse text-xs text-fd-muted-foreground", children: t.waiting }) }) : null
        ] })
      }
    )
  ] });
}

export { AISearch, AISearchPanel, AISearchTrigger };
//# sourceMappingURL=ai-search.js.map
//# sourceMappingURL=ai-search.js.map