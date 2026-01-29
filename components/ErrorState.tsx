'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export type ErrorType =
  | 'no_restaurants'
  | 'api_failure'
  | 'api_denied'
  | 'rate_limit'
  | 'location_unavailable'
  | 'network_error'
  | 'generic';

interface ErrorStateProps {
  type: ErrorType;
  message?: string;
  onRetry?: () => void;
  onFallback?: () => void;
  retryAfter?: number; // seconds
  showCachedData?: boolean;
  cacheTimestamp?: number;
}

export default function ErrorState({
  type,
  message,
  onRetry,
  onFallback,
  retryAfter,
  showCachedData = false,
  cacheTimestamp,
}: ErrorStateProps) {
  const [countdown, setCountdown] = useState(retryAfter || 0);

  // Countdown timer for rate limit
  useEffect(() => {
    if (type === 'rate_limit' && countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [type, countdown]);

  const getErrorConfig = () => {
    switch (type) {
      case 'no_restaurants':
        return {
          emoji: '😕',
          title: 'No restaurants found',
          description: message || 'No restaurants found within your search area that match your filters.',
          suggestions: [
            'Try lowering your minimum rating threshold',
            'Increase your search radius',
            'Search a different area',
            'Use a less specific location',
          ],
          primaryAction: onFallback ? 'Use Sample Restaurants' : undefined,
          secondaryAction: onRetry ? 'Try Again' : undefined,
        };

      case 'api_failure':
        return {
          emoji: '😓',
          title: showCachedData ? 'Showing recent results' : 'Unable to load restaurants',
          description: showCachedData
            ? `We're having trouble connecting. Showing results from ${formatTimestamp(cacheTimestamp)}.`
            : message || 'Unable to load restaurants right now. Please check your connection and try again.',
          suggestions: showCachedData
            ? ['Data may be outdated', 'Check your internet connection', 'Try again when connection improves']
            : ['Check your internet connection', 'Try again in a few moments', 'Contact support if this persists'],
          primaryAction: onRetry ? 'Try Again' : undefined,
          secondaryAction: onFallback && !showCachedData ? 'Use Sample Restaurants' : undefined,
          warning: showCachedData,
        };

      case 'api_denied':
        return {
          emoji: '🔐',
          title: 'API Access Denied',
          description: message || 'The Google Places API rejected the request. This usually means the API is not properly configured.',
          suggestions: [
            'Check that Places API is enabled in Google Cloud Console',
            'Verify billing is enabled on your Google Cloud project',
            'Ensure API key has correct restrictions (allow localhost)',
            'See the Google Places setup documentation for details',
          ],
          primaryAction: onRetry ? 'Try Again' : undefined,
          secondaryAction: onFallback ? 'Use Sample Restaurants' : undefined,
        };

      case 'rate_limit':
        return {
          emoji: '⏸️',
          title: 'Too many searches',
          description: countdown > 0
            ? `Please wait ${formatCountdown(countdown)} before searching again.`
            : 'You can search again now.',
          suggestions: [
            'We limit searches to prevent abuse',
            'Wait a moment before trying again',
            countdown > 0 ? 'The countdown will complete automatically' : 'Click "Try Again" to search',
          ],
          primaryAction: countdown === 0 && onRetry ? 'Try Again' : undefined,
        };

      case 'location_unavailable':
        return {
          emoji: '📍',
          title: 'Location services unavailable',
          description: message || 'Unable to detect your location. Please enable location services or enter your location manually.',
          suggestions: [
            'Enable location services in your browser',
            'Check your device location settings',
            'Enter your location manually below',
          ],
          primaryAction: onFallback ? 'Enter Location Manually' : undefined,
          secondaryAction: onRetry ? 'Try Location Again' : undefined,
        };

      case 'network_error':
        return {
          emoji: '🌐',
          title: 'Connection error',
          description: message || 'Unable to connect to the server. Please check your internet connection.',
          suggestions: [
            'Check your internet connection',
            'Make sure you\'re not in airplane mode',
            'Try refreshing the page',
          ],
          primaryAction: onRetry ? 'Try Again' : undefined,
          secondaryAction: onFallback ? 'Use Sample Restaurants' : undefined,
        };

      default:
        return {
          emoji: '⚠️',
          title: 'Something went wrong',
          description: message || 'An unexpected error occurred. Please try again.',
          suggestions: [
            'Refresh the page',
            'Clear your browser cache',
            'Try again in a few moments',
          ],
          primaryAction: onRetry ? 'Try Again' : undefined,
        };
    }
  };

  const config = getErrorConfig();

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
      role="alert"
      aria-live="assertive"
      className="w-full max-w-lg mx-auto"
    >
      <div
        className={`relative rounded-3xl overflow-hidden ${
          config.warning
            ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200'
            : 'bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200'
        }`}
      >
        {/* Glow effect */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: config.warning
              ? 'radial-gradient(circle at 30% 30%, rgba(251,191,36,0.3), transparent 70%)'
              : 'radial-gradient(circle at 30% 30%, rgba(239,68,68,0.3), transparent 70%)',
          }}
        />

        <div className="relative p-8 space-y-6">
          {/* Emoji */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 15,
              delay: 0.1,
            }}
            className="text-6xl text-center"
          >
            {config.emoji}
          </motion.div>

          {/* Title */}
          <div className="text-center space-y-2">
            <h3 className={`text-2xl font-black ${config.warning ? 'text-amber-900' : 'text-red-900'}`}>
              {config.title}
            </h3>
            <p className={`text-sm ${config.warning ? 'text-amber-800' : 'text-red-800'}`}>
              {config.description}
            </p>
          </div>

          {/* Suggestions */}
          {config.suggestions && config.suggestions.length > 0 && (
            <div className="space-y-2">
              <p className={`text-xs font-semibold ${config.warning ? 'text-amber-900' : 'text-red-900'}`}>
                Try:
              </p>
              <ul className="space-y-2">
                {config.suggestions.map((suggestion, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className={`flex items-start gap-2 text-sm ${
                      config.warning ? 'text-amber-700' : 'text-red-700'
                    }`}
                  >
                    <span className="text-base mt-0.5">•</span>
                    <span>{suggestion}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}

          {/* Rate limit countdown */}
          {type === 'rate_limit' && countdown > 0 && (
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/80 border-2 border-amber-200">
                <div className="w-8 h-8 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
                <span className="text-2xl font-black text-amber-900">
                  {formatCountdown(countdown)}
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-2">
            {config.primaryAction && (
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={
                  config.primaryAction.includes('Try Again') || config.primaryAction.includes('Try Location')
                    ? onRetry
                    : onFallback
                }
                disabled={type === 'rate_limit' && countdown > 0}
                className={`w-full px-6 py-4 rounded-2xl font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  config.warning
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'
                    : 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600'
                }`}
                style={{
                  boxShadow: config.warning
                    ? '0 12px 30px rgba(251,191,36,0.3)'
                    : '0 12px 30px rgba(239,68,68,0.3)',
                }}
              >
                {config.primaryAction}
              </motion.button>
            )}

            {config.secondaryAction && (
              <button
                onClick={
                  config.secondaryAction.includes('Try') ? onRetry : onFallback
                }
                className={`w-full px-6 py-3 rounded-xl font-semibold transition-all ${
                  config.warning
                    ? 'text-amber-700 hover:bg-amber-100'
                    : 'text-red-700 hover:bg-red-100'
                }`}
              >
                {config.secondaryAction}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Helper functions
function formatTimestamp(timestamp?: number): string {
  if (!timestamp) return 'earlier';

  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  return 'earlier today';
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  if (mins > 0) {
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  return `${secs}s`;
}
