/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Bell, 
  Plus, 
  MapPin, 
  Plane, 
  User, 
  Wallet, 
  TrendingUp, 
  Box, 
  ArrowRight,
  TrendingDown,
  Camera,
  Star
} from "lucide-react";
import { UserProfile, TripDeclaration, Shipment } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface DashboardProps {
  user: UserProfile;
  activeTrips: TripDeclaration[];
  activeShipments: Shipment[];
  onDeclareTrip: () => void;
  onAnnounceShipment: () => void;
  onSelectShipment: (id: string) => void;
  onOpenWallet: () => void;
  onOpenChat: (shipmentId: string) => void;
}

export default function DashboardView({
  user,
  activeTrips,
  activeShipments,
  onDeclareTrip,
  onAnnounceShipment,
  onSelectShipment,
  onOpenWallet,
  onOpenChat
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"expediteur" | "transporteur">("transporteur");

  const recentOpportunities = [
    {
      id: "RX-8829",
      title: "iPhone 15 Pro Max (Scellé)",
      route: "Dakar, SN ➔ Paris, FR",
      reward: "45€",
      tag: "Expéditeur Vérifié",
      type: "scelle"
    },
    {
      id: "RX-2904",
      title: "Documents urgents & Médicaments",
      route: "Paris, FR ➔ Casablanca, MA",
      reward: "30€",
      tag: "Matching Rapide",
      type: "docs"
    }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto pb-12">
      {/* Header Segment */}
      <div className="bg-white px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-40" id="dash-header">
        <div className="flex items-center gap-3">
          <img 
            src={user.avatar} 
            alt={user.name} 
            className="w-11 h-11 rounded-full object-cover border-2 border-emerald-500 shadow-sm"
            referrerPolicy="no-referrer"
          />
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Dashboard</span>
            <span className="text-lg font-bold text-slate-800 tracking-tight block">Bonjour, {user.name} !</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={onOpenWallet}
            className="p-2.5 bg-slate-50 border border-slate-100 text-slate-700 hover:text-slate-900 rounded-xl relative transition"
            id="btn-wallet-link"
            title="Mon portefeuille"
          >
            <Wallet className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full animate-ping" />
          </button>
          
          <button 
            className="p-2.5 bg-slate-50 border border-slate-100 text-slate-700 rounded-xl relative hover:bg-slate-100 transition"
            id="btn-notifications-badge"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-[9px] text-white font-bold rounded-full flex items-center justify-center border-2 border-white">
              3
            </span>
          </button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6 max-w-md mx-auto w-full">
        {/* Dual Role Selector Switch (Expéditeur vs Transporteur) */}
        <div className="p-1 bg-slate-100/90 rounded-2xl flex border border-slate-200/50" id="role-pill-switch">
          <button
            id="tab-role-expediteur"
            onClick={() => setActiveTab("expediteur")}
            className={`flex-1 py-3 text-xs font-bold rounded-xl transition duration-200 text-center cursor-pointer ${
              activeTab === "expediteur"
                ? "bg-white text-slate-800 shadow-md shadow-slate-200/50"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Expéditeur
          </button>
          <button
            id="tab-role-transporteur"
            onClick={() => setActiveTab("transporteur")}
            className={`flex-1 py-3 text-xs font-bold rounded-xl transition duration-200 text-center cursor-pointer ${
              activeTab === "transporteur"
                ? "bg-white text-slate-800 shadow-md shadow-slate-200/50"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Transporteur
          </button>
        </div>

        {/* Dynamic Promotional Green Promo Banner Card depending on Role */}
        <AnimatePresence mode="wait">
          {activeTab === "transporteur" ? (
            <motion.div
              key="banner-transporter"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden"
              id="banner-decl-trip"
            >
              {/* Background abstract element */}
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-1/4 translate-x-1/4">
                <Plane className="w-64 h-64" />
              </div>

              <div className="relative z-10 space-y-4">
                <span className="bg-white/15 backdrop-blur px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-emerald-300 border border-white/10">
                  Voyageur Vérifié
                </span>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold tracking-tight leading-tight">
                    Gagnez de l'argent en voyageant
                  </h2>
                  <p className="text-emerald-100/80 text-xs leading-relaxed">
                    Optimisez vos trajets et financez tout ou partie de vos billets d'avion, de train ou de bus.
                  </p>
                </div>
                <button
                  id="btn-decl-trip-call"
                  onClick={onDeclareTrip}
                  className="py-3.5 px-6 bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all border border-orange-400 cursor-pointer w-full"
                >
                  <Plus className="w-4 h-4" />
                  <span>Déclarez un trajet</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="banner-sender"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-gradient-to-br from-indigo-700 to-indigo-950 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden"
              id="banner-pub-colis"
            >
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-1/4 translate-x-1/4">
                <Box className="w-64 h-64" />
              </div>

              <div className="relative z-10 space-y-4">
                <span className="bg-white/15 backdrop-blur px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-indigo-300 border border-white/10">
                  Envoi Éco-responsable
                </span>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold tracking-tight leading-tight">
                    Expédiez vos colis à moindres frais
                  </h2>
                  <p className="text-indigo-100/80 text-xs leading-relaxed">
                    Trouvez un voyageur de confiance partant dans la même direction pour convoyer vos plis ou paquets.
                  </p>
                </div>
                <button
                  id="btn-pub-colis-call"
                  onClick={onAnnounceShipment}
                  className="py-3.5 px-6 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all border border-emerald-400 cursor-pointer w-full"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publier un envoi</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* User performance snapshot widgets (Screenshot 1: Vos performances) */}
        <div className="space-y-3" id="performance-snap">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight">Vos performances</h3>
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-md">
              Ce mois
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Gains widget */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/60 flex flex-col justify-between h-24">
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg w-fit">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">Gains</span>
                <span className="text-sm font-bold text-slate-800 tracking-tight block">
                  {user.totalGains} EUR
                </span>
              </div>
            </div>

            {/* Deliveries widget */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/60 flex flex-col justify-between h-24">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg w-fit">
                <Box className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">Livraisons</span>
                <span className="text-sm font-bold text-slate-800 tracking-tight block">
                  {user.totalDeliveries}
                </span>
              </div>
            </div>

            {/* Rating widget */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/60 flex flex-col justify-between h-24">
              <div className="p-1.5 bg-amber-50 text-amber-500 rounded-lg w-fit flex items-center">
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-500" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">Note</span>
                <span className="text-sm font-bold text-slate-800 tracking-tight block flex items-baseline">
                  {user.ratingAverage} <span className="text-[10px] text-slate-400 font-normal ml-0.5">/5</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Existing active pipeline (Screenshot 1: Trajets actifs) */}
        <div className="space-y-3" id="active-pipelines">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight">
              {activeTab === "transporteur" ? "Trajets actifs" : "Expéditions en cours"}
            </h3>
            <span className="text-xs text-emerald-600 font-semibold cursor-pointer hover:underline">
              Voir tout
            </span>
          </div>

          <div className="space-y-2">
            {activeTab === "transporteur" ? (
              // Active trips
              activeTrips.length > 0 ? (
                activeTrips.map(trip => (
                  <div key={trip.id} className="bg-white p-4 rounded-2xl border border-slate-200/60 hover:border-slate-300 transition-all flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{trip.departure}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                        <span className="text-xs font-bold text-slate-800">{trip.arrival}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                        <span>{trip.departureDate}</span>
                        <span>•</span>
                        <span>Vol {trip.flightCode}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-55 text-emerald-600">
                        En Cours
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-slate-50 border border-dashed border-slate-200 p-6 text-center rounded-2xl text-slate-400 text-xs">
                  Aucun trajet actif déclaré ce mois.
                </div>
              )
            ) : (
              // Active shipments / packages
              activeShipments.length > 0 ? (
                activeShipments.slice(0, 3).map(ship => (
                  <div 
                    key={ship.id} 
                    onClick={() => onSelectShipment(ship.id)}
                    className="p-4 bg-white border border-slate-200/60 rounded-2xl hover:border-slate-300 hover:shadow-sm transition-all flex items-center justify-between cursor-pointer"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-850">{ship.departure}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 animate-pulse" />
                        <span className="text-xs font-bold text-slate-850">{ship.arrival}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 font-semibold line-clamp-1 block">
                        {ship.contentType} : {ship.description}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-normal block">Est: {ship.priceOffered} EUR</span>
                        <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-100/40 text-emerald-600">
                          {ship.status}
                        </span>
                      </div>
                    </div>
                    
                    <button 
                      className="px-3 py-1.5 bg-slate-50 border border-slate-100 hover:bg-slate-100 text-slate-700 rounded-lg text-[11px] font-bold transition flex items-center gap-1 shrink-0 ml-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectShipment(ship.id);
                      }}
                    >
                      Gérer
                    </button>
                  </div>
                ))
              ) : (
                <div className="bg-slate-50 border border-dashed border-slate-200 p-6 text-center rounded-2xl text-slate-400 text-xs">
                  Aucune expédition créée. Cliquez sur "Publier un envoi".
                </div>
              )
            )}
          </div>
        </div>

        {/* Opportunities list (Screenshot 1: Nouvelles opportunités) */}
        <div className="space-y-3" id="opportunities-list">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              <span>Nouvelles opportunités</span>
              <span className="w-5 h-5 bg-orange-100 text-orange-600 text-[10px] font-bold rounded-full flex items-center justify-center">
                {recentOpportunities.length}
              </span>
            </h3>
            <span className="text-xs text-emerald-600 font-semibold cursor-pointer hover:underline">
              Paramétrer
            </span>
          </div>

          <div className="space-y-2">
            {recentOpportunities.map((opp, idx) => (
              <div 
                key={opp.id} 
                onClick={() => {
                  // Direct bypass logic or selection logic
                  const existing = activeShipments.find(s => s.id === opp.id);
                  if (existing) onSelectShipment(opp.id);
                }}
                className="p-4 bg-white border border-slate-200/50 hover:border-slate-300 rounded-2xl flex items-center justify-between shadow-sm cursor-pointer hover:shadow transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-400 shrink-0">
                    {opp.type === "scelle" ? <Camera className="w-4 h-4 text-emerald-600" /> : <Box className="w-4 h-4 text-orange-500" />}
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 text-xs line-clamp-1 block">{opp.title}</span>
                    <span className="text-[10px] text-slate-400 block font-semibold">{opp.route}</span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[9px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-bold">
                        {opp.tag}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-slate-805 mr-1 block">{opp.reward}</span>
                  <div className="w-7 h-7 bg-emerald-50 hover:bg-emerald-100 rounded-full flex items-center justify-center transition">
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
