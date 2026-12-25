"use client";
import { StateMessage } from './chunk-XBUFKA7T.js';
import React from 'react';
import { jsx } from 'react/jsx-runtime';

function ErrorFallback({
  error,
  onRetry,
  labels
}) {
  return /* @__PURE__ */ jsx(
    StateMessage,
    {
      status: "error",
      as: "h2",
      title: labels?.title ?? "Something went wrong",
      description: (typeof labels?.message === "function" ? error && labels.message(error) : labels?.message) || "An unexpected error occurred.",
      onRetry,
      retryLabel: labels?.retry ?? "Try again"
    }
  );
}
var ErrorBoundary = class extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }
  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };
  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return /* @__PURE__ */ jsx(ErrorFallback, { error: this.state.error, onRetry: this.handleRetry, labels: this.props.labels });
    }
    return this.props.children;
  }
};

export { ErrorBoundary };
//# sourceMappingURL=chunk-PO2UZX7V.js.map
//# sourceMappingURL=chunk-PO2UZX7V.js.map