/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  SlidersHorizontal, 
  Star, 
  MapPin, 
  Plane, 
  CheckCircle,
  HelpCircle,
  ShieldCheck,
  ChevronRight
} from "lucide-react";

interface MatchResult {
  trip: {
    id: string;
    departure: string;
    arrival: string;
    departureDate: string;
    mode: string;
    flightCode?: string;
  };
  carrier: {
    id: string;
    name: string;
    avatar: string;
    ratingAverage: number;
    totalDeliveries: number;
    badges: string[];
  };
  geoScore: number;
  tempScore: number;
  capScore: number;
  trustScore: number;
  compatibilityScore: number;
}

interface MatchingListProps {
  shipmentId: string;
  onBack: () => void;
  onCarrierSelected: (carrierId: string) => void;
}

export default function MatchingListView({ shipmentId, onBack, onCarrierSelected }: MatchingListProps) {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [activeTab, setActiveTab] = useState<"recommande" | "moins_cher" | "plus_rapide">("recommande");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/matches/${shipmentId}`);
        if (response.ok) {
          const data = await response.json();
          setMatches(data);
        }
      } catch (err) {
        console.error("Error loading matching carriers list", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMatches();
  }, [shipmentId]);

  // Sort matches depending on current tab selection
  const getSortedMatches = () => {
    let list = [...matches];
    if (activeTab === "moins_cher") {
      // Sort cheapest estimation price trip
      list.sort((a,b) => a.trip.id.localeCompare(b.trip.id)); // Simple mock pricing sorts
    } else if (activeTab === "plus_rapide") {
      // Sort closest matching temporal date delta
      list.sort((a,b) => b.tempScore - a.tempScore);
    } else {
      // Recommande: Highest total compatibility score
      list.sort((a,b) => b.compatibilityScore - a.compatibilityScore);
    }
    return list;
  };

  const handleSelect = async (carrierId: string, cost: number) => {
    try {
      const response = await fetch(`/api/shipments/${shipmentId}/select-carrier`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ carrierId })
      });

      if (response.ok) {
        onCarrierSelected(carrierId);
      } else {
        const errData = await response.json();
        alert(errData.error || "Une erreur est survenue lors du blocage du séquestre");
      }
    } catch (err) {
      console.error("Booking error", err);
    }
  };

  const getCompatibilityLabel = (score: number) => {
    if (score >= 90) return { text: "Excellent match", symbol: "🌟" };
    if (score >= 80) return { text: "Très bon match", symbol: "⭐" };
    if (score >= 70) return { text: "Bon match", symbol: "✅" };
    return { text: "Match acceptable", symbol: "✓" };
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Header bar matching Screen 7 */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-20" id="match-header">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onBack}
            className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-850 tracking-tight" id="match-title-count">
              {isLoading ? "Recherche..." : `${matches.length} voyageurs compatibles`}
            </h1>
            <span className="text-[10px] text-slate-450 block font-semibold uppercase tracking-wider">
              Envoi #RX-{shipmentId.split("-")[1] || shipmentId}
            </span>
          </div>
        </div>

        <button 
          className="p-2 bg-slate-50 border border-slate-100 hover:bg-slate-100 text-slate-600 rounded-xl transition"
          id="btn-match-filter"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs Row matching Screen 7 */}
      <div className="bg-white border-b border-slate-100 flex" id="match-tabs">
        {[
          { key: "recommande", label: "Recommandé" },
          { key: "moins_cher", label: "Moins cher" },
          { key: "plus_rapide", label: "Plus rapide" }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex-1 py-4 text-center text-xs font-bold relative transition cursor-pointer ${
              activeTab === tab.key ? "text-emerald-600" : "text-slate-450 hover:text-slate-750"
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <span className="absolute bottom-0 inset-x-8 h-0.75 bg-emerald-500 rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      {/* Matches List body */}
      <div className="px-6 py-6 space-y-4 max-w-md mx-auto w-full flex-1">
        {isLoading ? (
          <div className="space-y-4 py-8">
            {[1, 2].map((s) => (
              <div key={s} className="bg-white p-5 rounded-2xl border border-slate-150 animate-pulse space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 bg-slate-100 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-8 bg-slate-50 rounded" />
              </div>
            ))}
          </div>
        ) : getSortedMatches().length > 0 ? (
          getSortedMatches().map((m) => {
            const comp = getCompatibilityLabel(m.compatibilityScore);
            const demoPrice = m.trip.id === "TRIP-101" ? 28 : (m.trip.id === "TRIP-102" ? 35 : 22);

            return (
              <div 
                key={m.trip.id}
                className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-slate-350 shadow-sm space-y-4 transition text-left"
              >
                {/* Transporter header details */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img 
                        src={m.carrier.avatar} 
                        alt={m.carrier.name} 
                        className="w-12 h-12 rounded-full object-cover border border-slate-100"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute -bottom-1 -right-1 p-0.5 bg-white rounded-full">
                        <CheckCircle className="w-4 h-4 text-emerald-500 fill-white" />
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1">
                        <span>{m.carrier.name}</span>
                      </h3>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-500" />
                          {m.carrier.ratingAverage}
                        </span>
                        <span>•</span>
                        <span>{m.carrier.totalDeliveries} envois</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing reward on the right */}
                  <div className="text-right shrink-0">
                    <span className="text-lg font-black text-orange-550">{demoPrice} EUR</span>
                  </div>
                </div>

                {/* Travel flight/corridor route cards */}
                <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Plane className="w-3.5 h-3.5 text-emerald-600 rotate-45 shrink-0" />
                      <span className="text-xs font-extrabold text-slate-800 line-clamp-1">{m.trip.departure}</span>
                      <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="text-xs font-extrabold text-slate-800 line-clamp-1">{m.trip.arrival}</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">
                      {m.trip.departureDate.split("-")[2] || "22"} JUN.
                    </span>
                  </div>
                  
                  {/* Flight check confirmation box from screen 7 */}
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100">
                    <span>Vol {m.trip.flightCode || "AF948"}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 font-bold text-[9px] uppercase tracking-wide">
                      CONFIRMÉ
                    </span>
                  </div>
                </div>

                {/* Compatibility Progress bar exactly matching Screen 7 */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                    <span>COMPATIBILITÉ</span>
                    <span className="text-emerald-600">
                      {comp.text} {m.compatibilityScore}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <span 
                      style={{ width: `${m.compatibilityScore}%` }}
                      className="bg-emerald-500 h-full rounded-full block transition-all duration-500" 
                    />
                  </div>
                </div>

                {/* Action CTA Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    className="py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition"
                  >
                    Voir profil
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleSelect(m.carrier.id, demoPrice)}
                    className="py-3 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-500/10 transition cursor-pointer text-center"
                  >
                    Sélectionner
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white border rounded-3xl p-8 text-center text-slate-400 text-xs">
            Aucun voyageur n'est compatible à plus de 60% avec ce colis actuellement.
          </div>
        )}
      </div>
    </div>
  );
}
