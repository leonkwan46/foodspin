// Singleton pattern to ensure Google Maps loads only once
let googleMapsPromise: Promise<void> | null = null;
let isLoaded = false;

export function loadGoogleMaps(): Promise<void> {
  // If already loaded, return immediately
  if (isLoaded && typeof google !== 'undefined' && google.maps) {
    return Promise.resolve();
  }

  // If currently loading, return the existing promise
  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  // Check if script already exists in DOM
  const existingScript = document.querySelector(
    'script[src*="maps.googleapis.com"]'
  );

  if (existingScript) {
    // Script exists, wait for it to load
    googleMapsPromise = new Promise((resolve, reject) => {
      const checkLoaded = setInterval(() => {
        if (typeof google !== 'undefined' && google.maps) {
          clearInterval(checkLoaded);
          isLoaded = true;
          resolve();
        }
      }, 100);

      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkLoaded);
        reject(new Error('Google Maps script load timeout'));
      }, 10000);
    });

    return googleMapsPromise;
  }

  // Create new script element
  googleMapsPromise = new Promise((resolve, reject) => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;

    if (!apiKey) {
      reject(new Error('NEXT_PUBLIC_GOOGLE_PLACES_API_KEY is not configured'));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      isLoaded = true;
      resolve();
    };

    script.onerror = () => {
      googleMapsPromise = null; // Reset so it can be retried
      reject(new Error('Failed to load Google Maps script'));
    };

    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

// Export utility to check if loaded
export function isGoogleMapsLoaded(): boolean {
  return isLoaded && typeof google !== 'undefined' && !!google.maps;
}
