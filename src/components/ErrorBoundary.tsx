"use client";

import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  errorKey: number;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorKey: 0 };
  }

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  private handleRetry = () => {
    this.setState((prev) => ({ hasError: false, errorKey: prev.errorKey + 1 }));
  };

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-background">
            <p className="text-xl font-light text-foreground">
              Etwas ist schiefgelaufen.
            </p>
            <button
              onClick={this.handleRetry}
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              Erneut versuchen
            </button>
          </div>
        )
      );
    }

    return <div key={this.state.errorKey}>{this.props.children}</div>;
  }
}
