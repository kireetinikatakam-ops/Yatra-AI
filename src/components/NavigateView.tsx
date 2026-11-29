import React, { useState } from 'react';
import {
  Navigation,
  MapPin,
  Clock,
  Car,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronRight,
  Maximize2,
  Play,
  RotateCcw,
  Compass,
  Zap,
  Radio,
  Camera
} from 'lucide-react';
import { Destination, Itinerary, ItineraryStop } from '../types';
import { InteractiveMap } from './InteractiveMap';

interface NavigateViewProps {
  destination: Destination;
  itinerary: Itinerary;
  onPlayAudio: (text: string) => void;
  isPlayingAudio: boolean;
  onStopAudio: () => void;
  onNavigateToAdapt: () => void;
}

export const NavigateView: React.FC<NavigateViewProps> = ({
  destination,
  itinerary,
  onPlayAudio,
  isPlayingAudio,
  onStopAudio,
  onNavigateToAdapt,
}) => {
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(1);
  const [activeStopIndex, setActiveStopIndex] = useState<number>(0);

  const currentDay =
    itinerary.days.find((d) => d.dayNumber === selectedDayNumber) || itinerary.days[0];
  const stops = currentDay?.stops || [];
  const currentStop: ItineraryStop | undefined = stops[activeStopIndex] || stops[0];

  const handleNextStop = () => {
    if (activeStopIndex < stops.length - 1) {
      setActiveStopIndex(activeStopIndex + 1);
    }
  };

  const handlePrevStop = () => {
    if (activeStopIndex > 0) {
      setActiveStopIndex(activeStopIndex - 1);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner with GPS & Day Switcher */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4 animate-pulse text-emerald-400" />
            <span>Active Live Navigation</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-heading">
            {destination.name} Real-Time Route Guide
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            {currentDay?.theme} • {stops.length} Guided Stops
          </p>
        </div>

        {/* Day Selector */}
        <div className="flex items-center gap-2">
          {itinerary.days.map((day) => (
            <button
              key={day.dayNumber}
              onClick={() => {
                setSelectedDayNumber(day.dayNumber);
                setActiveStopIndex(0);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedDayNumber === day.dayNumber
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Day {day.dayNumber}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Top: Interactive Live Route Map */}
        <div className="lg:col-span-7 space-y-4">
          <div className="h-[420px] sm:h-[480px] w-full relative">
            <InteractiveMap
              stops={stops}
              activeStopIndex={activeStopIndex}
              center={currentStop?.coordinates || destination.coordinates}
              zoom={13}
              onSelectStop={(stop, idx) => setActiveStopIndex(idx)}
              disruptionHighlight={itinerary.isAdapted}
            />
          </div>

          {/* Quick Route Leg Strip */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between overflow-x-auto gap-2 no-scrollbar">
            <div className="text-xs font-bold text-slate-700 shrink-0">Stops:</div>
            <div className="flex items-center gap-2">
              {stops.map((stop, idx) => (
                <button
                  key={stop.id}
                  onClick={() => setActiveStopIndex(idx)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    activeStopIndex === idx
                      ? 'bg-slate-900 text-white shadow-xs'
                      : stop.isAdaptedReplacement
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{idx + 1}.</span>
                  <span className="max-w-[110px] truncate">{stop.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Active Stop Card & Audio Guide Player */}
        <div className="lg:col-span-5 space-y-5">
          {currentStop && (() => {
            const currentStopPhoto =
              currentStop.image ||
              destination.attractions.find(
                (a) =>
                  a.id === currentStop.attractionId ||
                  a.name.toLowerCase() === currentStop.name.toLowerCase() ||
                  currentStop.name.toLowerCase().includes(a.name.toLowerCase())
              )?.image;

            return (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                {currentStopPhoto && (
                  <div className="relative h-44 w-full rounded-xl overflow-hidden bg-slate-100 shadow-xs">
                    <img
                      src={currentStopPhoto}
                      alt={currentStop.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const el = (e.target as HTMLElement).parentElement;
                        if (el) el.style.display = 'none';
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 bg-black/65 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                      <Camera className="w-3 h-3 text-emerald-400" />
                      <span>Original Place Photo</span>
                    </div>
                  </div>
                )}
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                      {activeStopIndex + 1}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      {currentStop.category} • {currentStop.indoorOutdoor}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-heading">
                    {currentStop.name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Arrival: <b>{currentStop.arrivalTime}</b> (Stay ~{currentStop.durationMinutes}m)</span>
                  </div>
                </div>

                {/* Queue status badge */}
                <div className="text-right shrink-0">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Live Queue</div>
                  <div
                    className={`text-xs font-bold px-2 py-0.5 rounded mt-0.5 ${
                      currentStop.queueEstimateMinutes > 20
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    ~{currentStop.queueEstimateMinutes} min wait
                  </div>
                </div>
              </div>

              {/* Adapted replacement notice if any */}
              {currentStop.isAdaptedReplacement && (
                <div className="bg-amber-50 border border-amber-300 text-amber-900 p-3 rounded-xl text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-amber-800">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Adapted Route Modification</span>
                  </div>
                  <p>{currentStop.replacementReason || 'Replaced to optimize around live travel disruptions.'}</p>
                </div>
              )}

              {/* Context Reasoning */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Why Visit Now</div>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {currentStop.whyRecommended}
                </p>
              </div>

              {/* Audio Guide Player Bar */}
              <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white p-4 rounded-xl shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Volume2 className={`w-5 h-5 ${isPlayingAudio ? 'text-emerald-400 animate-pulse' : 'text-slate-300'}`} />
                    <span className="text-xs font-bold font-heading">AI Audio Guide Narration</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-300 font-mono">
                    Text-To-Speech
                  </span>
                </div>

                <p className="text-xs text-slate-300 italic line-clamp-2 leading-relaxed">
                  "{currentStop.audioGuideScript || currentStop.whyRecommended}"
                </p>

                <div className="flex items-center gap-2 pt-1">
                  {isPlayingAudio ? (
                    <button
                      onClick={onStopAudio}
                      className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Stop Narration</span>
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        onPlayAudio(
                          currentStop.audioGuideScript ||
                            `Welcome to ${currentStop.name}. ${currentStop.whyRecommended}. Local insider secret: ${currentStop.localProTip}`
                        )
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-slate-950" />
                      <span>Play Narration</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Insider Pro Tip */}
              <div className="text-xs bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-emerald-900 font-medium">
                💡 <b>Local Secret:</b> {currentStop.localProTip}
              </div>

              {/* Transit to next stop */}
              {currentStop.transitFromPrevious && (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-slate-500" />
                    <div>
                      <div className="font-semibold">{currentStop.transitFromPrevious.mode}</div>
                      <div className="text-[11px] text-slate-500">{currentStop.transitFromPrevious.notes}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900">{currentStop.transitFromPrevious.durationMinutes} mins</div>
                    <div className="text-[10px] text-slate-400">{currentStop.transitFromPrevious.distanceKm} km</div>
                  </div>
                </div>
              )}

              {/* Stepper Navigation Controls */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  disabled={activeStopIndex === 0}
                  onClick={handlePrevStop}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Previous Stop
                </button>

                <div className="text-xs text-slate-400 font-medium">
                  {activeStopIndex + 1} of {stops.length}
                </div>

                <button
                  disabled={activeStopIndex === stops.length - 1}
                  onClick={handleNextStop}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                >
                  <span>Next Stop</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })()}
        </div>
      </div>
    </div>
  );
};
