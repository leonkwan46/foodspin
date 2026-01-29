'use client';

import { motion } from 'framer-motion';
import { Restaurant } from '@/types/restaurant';
import Image from 'next/image';

interface ResultCardProps {
  restaurant: Restaurant;
}

export default function ResultCard({ restaurant }: ResultCardProps) {
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(restaurant.address)}`;
  const googleReviewsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.name)}&query_place_id=${restaurant.id}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 100, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 200,
        damping: 20,
        delay: 0.3
      }}
      className="relative w-full max-w-lg"
    >
      {/* Glow background */}
      <div
        className="absolute inset-0 rounded-3xl blur-3xl opacity-40"
        style={{
          background: 'linear-gradient(135deg, rgba(255,107,53,0.6), rgba(253,200,48,0.6))',
        }}
      />

      {/* Main card */}
      <div
        className="relative rounded-3xl overflow-hidden"
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: `
            0 30px 80px rgba(0,0,0,0.2),
            0 12px 30px rgba(255,107,53,0.15),
            inset 0 1px 0 rgba(255,255,255,0.5)
          `,
        }}
      >
        {/* Restaurant Photo with overlay */}
        {restaurant.photo && (
          <div className="relative w-full h-64 overflow-hidden">
            <motion.div
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="w-full h-full"
            >
              <Image
                src={restaurant.photo}
                alt={restaurant.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 512px"
              />
            </motion.div>

            {/* Gradient overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0.6) 100%)',
              }}
            />

            {/* Floating emoji badge */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 15,
                delay: 0.6
              }}
              className="absolute top-4 right-4 w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              }}
            >
              <span className="text-4xl">{restaurant.emoji}</span>
            </motion.div>
          </div>
        )}

        {/* Content section */}
        <div className="p-8 space-y-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center"
          >
            <motion.p
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.6,
                type: 'spring',
                stiffness: 200
              }}
              className="text-sm font-semibold mb-3"
              style={{
                background: 'linear-gradient(135deg, #FF6B35, #F7931E, #FDC830)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              🎉 Your next meal awaits at
            </motion.p>
          </motion.div>

          {/* Restaurant Name */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <h3 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">
              {restaurant.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-50 to-orange-50">
                <span className="text-xl">⭐</span>
                <span className="font-black text-lg text-gray-900">{restaurant.rating}</span>
                {restaurant.userRatingsTotal && (
                  <span className="text-sm text-gray-600 ml-1">
                    ({restaurant.userRatingsTotal.toLocaleString()})
                  </span>
                )}
              </div>
            </div>

            {/* Cuisine badges */}
            {restaurant.cuisineTypes && restaurant.cuisineTypes.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 }}
                className="flex flex-wrap gap-2 justify-center"
              >
                {restaurant.cuisineTypes.map((cuisine, index) => (
                  <motion.span
                    key={cuisine}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="px-4 py-1.5 rounded-full text-sm font-bold"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255,107,53,0.15), rgba(253,200,48,0.15))',
                      color: '#F7931E',
                      border: '1.5px solid rgba(255,107,53,0.2)',
                    }}
                  >
                    {cuisine}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex items-center justify-center gap-4 text-sm text-gray-600 pt-2"
          >
            {restaurant.distance && (
              <span className="flex items-center gap-1.5 font-medium">
                <span className="text-base">📍</span>
                {restaurant.distance}km away
              </span>
            )}
            {restaurant.isOpenNow !== undefined && (
              <>
                <span className="text-gray-300">•</span>
                <span className={`flex items-center gap-1.5 font-semibold ${restaurant.isOpenNow ? 'text-green-600' : 'text-red-600'}`}>
                  <span className="text-base">{restaurant.isOpenNow ? '✓' : '✕'}</span>
                  {restaurant.isOpenNow ? 'Open now' : 'Closed'}
                </span>
              </>
            )}
          </motion.div>

          {/* Address */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-sm text-gray-500 text-center pt-2 border-t border-gray-100"
          >
            {restaurant.address}
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="pt-4 space-y-3"
          >
            {/* Get Directions Button */}
            <motion.a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="block w-full px-6 py-4 rounded-2xl font-bold text-white text-center transition-all"
              style={{
                background: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FDC830 100%)',
                boxShadow: `
                  0 12px 30px rgba(255,107,53,0.3),
                  inset 0 -2px 4px rgba(0,0,0,0.2),
                  inset 0 1px 2px rgba(255,255,255,0.3)
                `,
              }}
            >
              <span className="flex items-center justify-center gap-2">
                <span className="text-xl">📍</span>
                <span>Get Directions</span>
              </span>
            </motion.a>

            {/* See Reviews Button */}
            <motion.a
              href={googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="block w-full px-4 py-3 rounded-xl font-semibold text-orange-600 text-center transition-all border-2 border-orange-200 bg-white hover:bg-orange-50"
            >
              <span className="flex items-center justify-center gap-2">
                <span className="text-lg">⭐</span>
                <span className="text-sm">See Reviews</span>
              </span>
            </motion.a>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
