import { Component, type ErrorInfo, type ReactNode } from 'react';
import { recordError } from '@/features/analytics/analytics';

/**
 * Catches a render error in part of a screen, so one broken activity (or the 3D trail on a phone
 * that cannot draw it) shows `fallback` instead of closing the app.
 */
export class SafeArea extends Component<
  { children: ReactNode; fallback: ReactNode; name: string; onError?: (error: Error) => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    recordError(error, `${this.props.name}: ${info.componentStack ?? ''}`.slice(0, 500));
    this.props.onError?.(error);
  }

  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
