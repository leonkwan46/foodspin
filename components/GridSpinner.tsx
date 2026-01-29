'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { Restaurant } from '@/types/restaurant';
import SpinButton from './SpinButton';
import ResultCard from './ResultCard';

interface GridSpinnerProps {
  restaurants: Restaurant[];
  onSpinComplete?: (selectedRestaurant: Restaurant) => void;
  isLoading?: boolean;
}

export default function GridSpinner({ restaurants, onSpinComplete, isLoading = false }: GridSpinnerProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [finalSelection, setFinalSelection] = useState<number | null>(null);
  const [shuffledRestaurants, setShuffledRestaurants] = useState<Restaurant[]>([]);
  const [startIndex, setStartIndex] = useState(0);
  const [isShuffling, setIsShuffling] = useState(false);

  // Initialize shuffled restaurants
  useEffect(() => {
    setShuffledRestaurants([...restaurants]);
  }, [restaurants]);

  // Show 6 restaurants starting from startIndex
  const displayedRestaurants = shuffledRestaurants.slice(startIndex, startIndex + 6);

  const handleSpin = async () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setFinalSelection(null);

    // This is called in an event handler, not during render
    // eslint-disable-next-line react-hooks/purity
    const finalIndex = Math.floor(Math.random() * displayedRestaurants.length);

    // Animation phases
    const totalDuration = 1000; // 1 second
    const speedUpDuration = 200;
    const slowDownStart = 700;

    let interval = 100; // Start interval
    let elapsed = 0;
    let lastIndex = -1;
    // This is called in an event handler, not during render
    // eslint-disable-next-line react-hooks/purity
    const startTime = Date.now();

    const animate = () => {
      elapsed = Date.now() - startTime;

      // Calculate speed based on phase
      if (elapsed < speedUpDuration) {
        // Speed up phase
        interval = 100 - (elapsed / speedUpDuration) * 50; // 100ms -> 50ms
      } else if (elapsed > slowDownStart) {
        // Slow down phase
        const slowProgress = (elapsed - slowDownStart) / (totalDuration - slowDownStart);
        interval = 50 + slowProgress * 300; // 50ms -> 350ms
      } else {
        // Constant speed phase
        interval = 50;
      }

      // Pick random index (different from last one) for more randomness
      let nextIndex;
      if (elapsed < slowDownStart) {
        // During fast phase, pick completely random
        do {
          nextIndex = Math.floor(Math.random() * displayedRestaurants.length);
        } while (nextIndex === lastIndex && displayedRestaurants.length > 1);
      } else {
        // During slow phase, guide towards final selection
        const slowProgress = (elapsed - slowDownStart) / (totalDuration - slowDownStart);
        if (slowProgress > 0.7 || Math.random() < slowProgress) {
          nextIndex = finalIndex;
        } else {
          do {
            nextIndex = Math.floor(Math.random() * displayedRestaurants.length);
          } while (nextIndex === lastIndex && displayedRestaurants.length > 1);
        }
      }

      lastIndex = nextIndex;
      setHighlightedIndex(nextIndex);

      // Check if we should stop
      if (elapsed >= totalDuration) {
        // Land on final selection
        setHighlightedIndex(finalIndex);
        setFinalSelection(finalIndex);
        setIsSpinning(false);
        triggerConfetti();

        if (onSpinComplete) {
          onSpinComplete(displayedRestaurants[finalIndex]);
        }
      } else {
        setTimeout(animate, interval);
      }
    };

    animate();
  };

  const triggerConfetti = () => {
    const count = 200;
    const defaults = { origin: { y: 0.5 }, zIndex: 9999 };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  };

  const handleRefreshOptions = async () => {
    if (isSpinning || isShuffling) return;

    // Start shuffle animation
    setIsShuffling(true);

    // Wait for fade out
    await new Promise(resolve => setTimeout(resolve, 200));

    // Reset states
    setHighlightedIndex(null);
    setFinalSelection(null);

    if (restaurants.length <= 6) {
      // If we have 6 or fewer restaurants, shuffle them
      const shuffled = [...restaurants].sort(() => Math.random() - 0.5);
      setShuffledRestaurants(shuffled);
      setStartIndex(0);
    } else {
      // If we have more than 6, rotate to next set
      const nextStart = startIndex + 6;
      if (nextStart >= shuffledRestaurants.length) {
        // Reached the end, shuffle and start over
        const shuffled = [...restaurants].sort(() => Math.random() - 0.5);
        setShuffledRestaurants(shuffled);
        setStartIndex(0);
      } else {
        setStartIndex(nextStart);
      }
    }

    // Wait a bit then fade in
    await new Promise(resolve => setTimeout(resolve, 50));
    setIsShuffling(false);
  };

  return (
    <div className="relative flex flex-col items-center gap-8 w-full max-w-6xl mx-auto">
      {/* Spin Button - Above Grid */}
      <SpinButton
        onClick={handleSpin}
        disabled={isSpinning}
        isSpinning={isSpinning}
      />

      {/* Header with refresh button */}
      <div className="flex items-center justify-between w-full -mt-4">
        <div className="flex-1" />
        <button
          onClick={handleRefreshOptions}
          disabled={isSpinning}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed border-2 border-orange-200 hover:border-orange-300"
          title="Show different options"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Different Options</span>
        </button>
        <div className="flex-1" />
      </div>

      {/* Grid - 3x2 layout (6 items) */}
      <motion.div
        className="grid grid-cols-3 gap-6 w-full"
        animate={{
          opacity: isShuffling ? 0 : 1,
          scale: isShuffling ? 0.95 : 1,
        }}
        transition={{ duration: 0.2 }}
      >
        {displayedRestaurants.map((restaurant, index) => {
          const isHighlighted = highlightedIndex === index;
          const isFinal = finalSelection === index && !isSpinning;

          return (
            <motion.div
              key={restaurant.id}
              role="button"
              tabIndex={isLoading ? -1 : 0}
              aria-label={`View details for ${restaurant.name}, rated ${restaurant.rating} stars`}
              aria-disabled={isLoading || isSpinning}
              onClick={() => {
                if (!isSpinning && !isLoading) {
                  setFinalSelection(index);
                  triggerConfetti();
                }
              }}
              onKeyDown={(e) => {
                if (!isSpinning && !isLoading && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  setFinalSelection(index);
                  triggerConfetti();
                }
              }}
              className={`relative rounded-2xl border-4 overflow-hidden transition-all focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 ${
                isLoading ? 'cursor-wait opacity-60' : 'cursor-pointer'
              } ${
                isFinal
                  ? 'border-green-500 shadow-2xl'
                  : isHighlighted
                  ? 'border-orange-500 shadow-xl'
                  : 'border-orange-200 shadow-md hover:border-orange-400 hover:shadow-lg'
              }`}
              animate={
                isHighlighted
                  ? {
                      scale: [1, 1.05, 1.03],
                      boxShadow: [
                        '0 10px 30px rgba(251,146,60,0.3)',
                        '0 20px 50px rgba(251,146,60,0.5)',
                        '0 10px 30px rgba(251,146,60,0.3)',
                      ],
                    }
                  : isFinal
                  ? { scale: 1.03 }
                  : { scale: 1 }
              }
              whileHover={!isSpinning && !isFinal ? { scale: 1.02 } : {}}
              transition={{ duration: 0.2 }}
            >
              {/* Winner badge */}
              {isFinal && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="absolute top-2 right-2 w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-2xl border-4 border-white z-10"
                >
                  <span className="text-3xl">🏆</span>
                </motion.div>
              )}

              {/* Restaurant Image */}
              <div className="relative h-48 bg-gray-200">
                {restaurant.photo ? (
                  <Image
                    src={restaurant.photo}
                    alt={restaurant.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-amber-100">
                    <span className="text-6xl">{restaurant.emoji}</span>
                  </div>
                )}

                {/* Spinning overlay on image */}
                {isSpinning && isHighlighted && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-orange-400/40 to-amber-400/40"
                    animate={{
                      opacity: [0.6, 1, 0.6],
                    }}
                    transition={{ duration: 0.3, repeat: Infinity }}
                  />
                )}
              </div>

              {/* Restaurant Info */}
              <div className={`p-4 ${
                isFinal
                  ? 'bg-gradient-to-br from-green-50 to-emerald-50'
                  : isHighlighted
                  ? 'bg-gradient-to-br from-orange-100 to-amber-100'
                  : 'bg-white'
              }`}>
                <h3
                  className={`font-bold text-base leading-tight line-clamp-2 mb-1 ${
                    isFinal ? 'text-green-900' : 'text-gray-900'
                  }`}
                >
                  {restaurant.name}
                </h3>

                {/* Cuisine Types */}
                {restaurant.cuisineTypes && restaurant.cuisineTypes.length > 0 && (
                  <p className="text-xs text-gray-600 mb-2 line-clamp-1">
                    {restaurant.cuisineTypes.slice(0, 2).join(' • ')}
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500">⭐</span>
                    <span className="text-sm font-semibold text-gray-700">
                      {restaurant.rating}
                    </span>
                  </div>
                  {restaurant.userRatingsTotal && (
                    <span className="text-xs text-gray-500">
                      ({restaurant.userRatingsTotal})
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Result Modal with Dark Overlay */}
      {finalSelection !== null && !isSpinning && (
        <>
          {/* Dark Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => {
              // Close when clicking the backdrop, but not the card itself
              if (e.target === e.currentTarget) {
                setFinalSelection(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 25,
              }}
              className="w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Result Card */}
              <ResultCard restaurant={displayedRestaurants[finalSelection]} />
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
