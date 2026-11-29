import React, { useState, useEffect } from 'react';
import { Camera } from 'lucide-react';
import { getPlaceImageUrl } from '../utils/placeImages';

interface PlaceImageProps {
  placeName: string;
  cityName?: string;
  preferredUrl?: string;
  coordinates?: [number, number];
  alt?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const PlaceImage: React.FC<PlaceImageProps> = ({
  placeName,
  cityName,
  preferredUrl,
  coordinates,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
}) => {
  const primarySrc = getPlaceImageUrl(placeName, cityName, preferredUrl, coordinates);
  const cityOnlySrc = cityName ? getPlaceImageUrl(cityName, cityName, undefined, coordinates) : '';

  const [currentSrc, setCurrentSrc] = useState<string>(primarySrc);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'fallback_tried' | 'failed'>('loading');

  useEffect(() => {
    setCurrentSrc(primarySrc);
    setStatus('loading');
  }, [primarySrc]);

  if (status === 'failed') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-800 via-emerald-950 to-slate-900 flex flex-col items-center justify-center p-4 text-center">
        <Camera className="w-6 h-6 text-emerald-400/80 mb-1.5" />
        <span className="text-xs font-semibold text-slate-200 line-clamp-1">{placeName}</span>
        {cityName && <span className="text-[10px] text-slate-400">{cityName}</span>}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-slate-200 overflow-hidden">
      {status === 'loading' && (
        <div className="absolute inset-0 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 animate-pulse" />
      )}
      <img
        src={currentSrc}
        alt={alt || placeName}
        loading={loading}
        className={`${className} transition-opacity duration-300 ${
          status === 'loading' ? 'opacity-0' : 'opacity-100'
        }`}
        onLoad={() => setStatus('loaded')}
        onError={() => {
          if (status === 'loading' && cityOnlySrc && currentSrc !== cityOnlySrc) {
            setCurrentSrc(cityOnlySrc);
            setStatus('fallback_tried');
          } else {
            setStatus('failed');
          }
        }}
      />
    </div>
  );
};
