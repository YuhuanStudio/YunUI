"use client";

import React from "react";
import { StateMessage } from "../primitives/state-message";

export interface ErrorBoundaryLabels {
  title?: string;
  /**
   * The sentence under the title. The error's own message is never shown unless a function returns it.
   * @defaultValue "An unexpected error occurred."
   */
  message?: string | ((error: Error) => string);
  retry?: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  /** Override the default English copy. */
  labels?: ErrorBoundaryLabels;
  /** Notified when an error is caught (e.g. for logging). */
  onError?: (error: Error, info: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

function ErrorFallback({
  error,
  onRetry,
  labels,
}: {
  error: Error | null;
  onRetry: () => void;
  labels?: ErrorBoundaryLabels;
}) {
  return (
    <StateMessage
      status="error"
      as="h2"
      title={labels?.title ?? "Something went wrong"}
      description={(typeof labels?.message === "function" ? error && labels.message(error) : labels?.message) || "An unexpected error occurred."}
      onRetry={onRetry}
      retryLabel={labels?.retry ?? "Try again"}
    />
  );
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return <ErrorFallback error={this.state.error} onRetry={this.handleRetry} labels={this.props.labels} />;
    }
    return this.props.children;
  }
}
