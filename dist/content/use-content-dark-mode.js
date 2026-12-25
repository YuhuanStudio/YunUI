"use client";
import { useState, useEffect } from 'react';

function useContentDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const check = () => {
      const theme = root.getAttribute("data-theme");
      setDark(root.classList.contains("dark") || root.classList.contains("true-black") || theme === "dark" || theme === "true-black");
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

export { useContentDarkMode };
//# sourceMappingURL=use-content-dark-mode.js.map
//# sourceMappingURL=use-content-dark-mode.js.map