'use client';

import React, { Component, ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log to external service (e.g., Sentry) in production
    if (process.env.NODE_ENV === 'production') {
      // Sentry.captureException(error, { extra: errorInfo });
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-red-50 to-orange-50">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-lg w-full"
          >
            <div className="relative rounded-3xl bg-white border-2 border-red-200 overflow-hidden">
              {/* Glow effect */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, rgba(239,68,68,0.5), transparent 70%)',
                }}
              />

              <div className="relative p-8 space-y-6">
                {/* Error Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                  }}
                  className="text-6xl text-center"
                >
                  💥
                </motion.div>

                {/* Title */}
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-black text-red-900">
                    Something went wrong
                  </h2>
                  <p className="text-sm text-red-700">
                    The application encountered an unexpected error.
                  </p>
                </div>

                {/* Error details (development only) */}
                {process.env.NODE_ENV === 'development' && this.state.error && (
                  <details className="text-xs text-red-800 bg-red-50 rounded-xl p-4 border border-red-200">
                    <summary className="font-semibold cursor-pointer hover:text-red-900">
                      Error details (dev only)
                    </summary>
                    <pre className="mt-2 overflow-x-auto text-xs">
                      {this.state.error.toString()}
                      {'\n\n'}
                      {this.state.error.stack}
                    </pre>
                  </details>
                )}

                {/* Suggestions */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-red-900">Try:</p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 text-sm text-red-700">
                      <span className="text-base mt-0.5">•</span>
                      <span>Refresh the page</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-red-700">
                      <span className="text-base mt-0.5">•</span>
                      <span>Clear your browser cache and reload</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-red-700">
                      <span className="text-base mt-0.5">•</span>
                      <span>Contact support if the problem persists</span>
                    </li>
                  </ul>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-3 pt-2">
                  <motion.button
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={this.handleReset}
                    className="w-full px-6 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 transition-all"
                    style={{
                      boxShadow: '0 12px 30px rgba(239,68,68,0.3)',
                    }}
                  >
                    Try Again
                  </motion.button>

                  <button
                    onClick={() => window.location.href = '/'}
                    className="w-full px-6 py-3 rounded-xl font-semibold text-red-700 hover:bg-red-100 transition-all"
                  >
                    Go to Home
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}
