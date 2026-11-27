import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import Button from './Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center bg-[#0A0A0A] text-white">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mb-6 shadow-[0_0_30px_rgba(244,63,94,0.3)]">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black mb-3">Something went wrong</h2>
          <p className="text-gray-400 max-w-md text-sm mb-6">
            An unexpected error occurred while rendering this view. You can reload the page or navigate back.
          </p>
          <Button
            variant="primary"
            onClick={this.handleReset}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Reload Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
