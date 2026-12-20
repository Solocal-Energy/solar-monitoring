import React from "react";
import ErrorScreen from "../ErrorScreen";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Rendering error:", error);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorScreen count={0} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;