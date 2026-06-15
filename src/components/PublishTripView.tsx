/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  MapPin, 
  Plane, 
  Car, 
  Bus, 
  Train, 
  Calendar, 
  Clock, 
  Send,
  Navigation,
  HelpCircle,
  TrendingUp
} from "lucide-react";
import { TransportMode, CapacityVolume } from "../types";

interface PublishTripProps {
  onBack: () => void;
  onPublishSuccess: () => void;
}

export default function PublishTripView({ onBack, onPublishSuccess }: PublishTripProps) {
  const [departure, setDeparture] = useState("Paris, France");
  const [arrival, setArrival] = useState("Douala, Cameroun");
  const [departureDate, setDepartureDate] = useState("2026-06-22");
  const [departureTime, setDepartureTime] = useState("14:30");
  const [flexible, setFlexible] = useState(true);
  const [mode, setMode] = useState<TransportMode>("AVION");
  const [capacity, setCapacity] = useState<CapacityVolume>("MOYEN");
  const [isLoading, setIsLoading] = useState(false);
  const [aiPriceSuggestion, setAiPriceSuggestion] = useState("18 - 25 EUR");

  // Call server pricing advisor endpoint to suggest fair values
  useEffect(() => {
    const fetchPriceAdvice = async () => {
      try {
        const res = await fetch("/api/gemini/pricing-advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ departure, arrival, weight: 3, volume: capacity, declaredValue: 50 })
        });
        const data = await res.json();
        // Parse the numerical ranges or simply show text suggestion
        if (data.advice) {
          // If suggestion is long text, strip or format to keep layout clean
          if (data.advice.includes("EUR")) {
            const matches = data.advice.match(/\d+\s*-\s*\d+\s*EUR/);
            setAiPriceSuggestion(matches ? matches[0] : data.advice);
          } else {
            setAiPriceSuggestion(data.advice.slice(0, 50));
          }
        }
      } catch (err) {
        setAiPriceSuggestion("18 - 25 EUR");
      }
    };

    fetchPriceAdvice();
  }, [departure, arrival, capacity]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departure,
          arrival,
          departureDate,
          departureTime,
          flexible,
          mode,
          capacity
        })
      });

      if (response.ok) {
        onPublishSuccess();
      } else {
        console.error("Failed to publish trip");
      }
    } catch (err) {
      console.error("Network error publishing trip", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Header back bar */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center gap-3 sticky top-0 z-20">
        <button 
          onClick={onBack}
          className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition duration-150"
          id="btn-publish-trip-back"
        >
          <ArrowLeft className="w-5 h-5 shrink-0" />
        </button>
        <h1 className="text-base font-bold text-slate-800 tracking-tight" id="publish-trip-title">
          Publier un trajet
        </h1>
      </div>

      <form onSubmit={handlePublish} className="px-6 py-6 space-y-6 max-w-md mx-auto w-full">
        {/* Route Details Segment */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/50 space-y-4 shadow-sm" id="route-segment">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5 text-emerald-600" />
            <span>Itinéraire</span>
          </h2>

          <div className="space-y-4 relative">
            {/* Visual vertical connector line */}
            <div className="absolute left-6.5 top-10 bottom-10 w-0.5 bg-dashed bg-slate-200" />

            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shrink-0 border border-emerald-100 font-bold text-[10px]">
                DEP
              </div>
              <div className="flex-1">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Départ</label>
                <input
                  type="text"
                  required
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50/70 border border-slate-150 rounded-xl px-3.5 py-3 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  placeholder="Ville de départ (ex: Paris, France)"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center shrink-0 border border-emerald-200 font-bold text-[10px]">
                ARR
              </div>
              <div className="flex-1">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Arrivée</label>
                <input
                  type="text"
                  required
                  value={arrival}
                  onChange={(e) => setArrival(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50/70 border border-slate-150 rounded-xl px-3.5 py-3 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  placeholder="Ville d'arrivée (ex: Douala, Cameroun)"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Schedule & Transport mode selection */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/50 space-y-4 shadow-sm" id="schedule-segment">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span>Date & Transport</span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Date de départ</label>
              <input
                type="date"
                required
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 transition"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Heure</label>
              <input
                type="text"
                required
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 transition"
                placeholder="14:30"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-1 bg-slate-50 rounded-xl border border-slate-100 mt-2">
            <span className="text-[11px] text-slate-600 font-bold ml-2">Flexible sur les horaires</span>
            <button
              type="button"
              id="switch-flexibility"
              onClick={() => setFlexible(!flexible)}
              className={`w-11 h-6 rounded-full p-1 transition duration-200 ${
                flexible ? "bg-emerald-500" : "bg-slate-205"
              }`}
            >
              <div
                className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition duration-200 ${
                  flexible ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Mode Selection icons Row (Avion/Voiture/Bus/Train) */}
          <div className="space-y-1.5 pt-2">
            <span className="text-[10px] text-slate-400 font-bold block">Mode de transport</span>
            <div className="grid grid-cols-4 gap-2">
              {[
                { type: "AVION", label: "AVION", icon: <Plane className="w-4 h-4" /> },
                { type: "VOITURE", label: "VOITURE", icon: <Car className="w-4 h-4" /> },
                { type: "BUS", label: "BUS", icon: <Bus className="w-4 h-4" /> },
                { type: "TRAIN", label: "TRAIN", icon: <Train className="w-4 h-4" /> }
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setMode(item.type as TransportMode)}
                  className={`py-3.5 border rounded-xl flex flex-col items-center justify-center gap-1 transition ${
                    mode === item.type
                      ? "bg-emerald-500 border-emerald-400 text-white shadow-md shadow-emerald-55"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-500"
                  }`}
                >
                  {item.icon}
                  <span className="text-[9px] font-bold">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Available capacities cards */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/50 space-y-3 shadow-sm" id="capacity-segment">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Capacité disponible
          </span>

          <div className="grid grid-cols-3 gap-2">
            {[
              { size: "PETIT", detail: "Pli, Enveloppe" },
              { size: "MOYEN", detail: "Sac à dos, Cabine" },
              { size: "GRAND", detail: "Grosse Valise" }
            ].map((capItem) => (
              <button
                key={capItem.size}
                type="button"
                onClick={() => setCapacity(capItem.size as CapacityVolume)}
                className={`p-3 border rounded-2xl flex flex-col items-center justify-center text-center gap-0.5 transition cursor-pointer min-h-[75px] ${
                  capacity === capItem.size
                    ? "bg-white border-emerald-500 text-emerald-800 ring-4 ring-emerald-50"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                }`}
              >
                <span className="text-[11px] font-bold tracking-tight block">{capItem.size}</span>
                <span className="text-[9px] text-slate-400 block leading-tight">{capItem.detail}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic estimating suggestion price (Screenshot 6: Suggestion orange badge) */}
        <div className="p-5 bg-gradient-to-r from-emerald-50/50 to-teal-50 rounded-3xl border border-emerald-100 flex items-center justify-between" id="ai-estimate-box">
          <div className="space-y-1">
            <span className="text-[10px] text-emerald-700 font-extrabold uppercase tracking-wider block flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Gain Stimé Conseillé</span>
            </span>
            <span className="text-[11px] text-slate-500 font-semibold line-clamp-2 block leading-relaxed">
              Basé sur les trajets récents.
            </span>
          </div>

          <div className="text-right shrink-0">
            <span className="bg-orange-500 text-[10px] uppercase font-bold px-2 py-0.5 rounded-md text-white block w-fit ml-auto mb-1">
              Suggéré
            </span>
            <span className="text-lg font-black text-slate-800 block">
              {aiPriceSuggestion}
            </span>
          </div>
        </div>

        {/* CTA publish action */}
        <button
          type="submit"
          id="btn-trip-submit"
          disabled={isLoading}
          className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] disabled:bg-emerald-300 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/25 transition cursor-pointer text-sm"
        >
          {isLoading ? (
            <span className="animate-pulse">Publication en cours...</span>
          ) : (
            <>
              <span>Publier le trajet</span>
              <Send className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
