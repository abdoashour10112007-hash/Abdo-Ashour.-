import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected application error.' };
  }

  override render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { operationType?: string; path?: string };
        if (parsed.operationType) {
          friendly = `Access or connection error during ${parsed.operationType} on ${parsed.path || 'database'}.`;
        }
      } catch {
        // Not JSON
      }

      return (
        <div className="min-h-screen bg-[#080D1B] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0B1020] border border-white/10 rounded-2xl p-8 space-y-4">
            <h1 className="font-display text-xl font-semibold text-white">Something went wrong</h1>
            <p className="text-sm text-slate-300 leading-relaxed">{friendly}</p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 text-sm font-medium bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] transition-colors"
              >
                Reload Page
              </button>
              <a
                href="#/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-4 py-2 text-sm font-medium border border-white/15 text-slate-200 rounded-lg hover:bg-white/5 transition-colors"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
