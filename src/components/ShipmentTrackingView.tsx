/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ArrowLeft, 
  MapPin, 
  User, 
  MessageSquare, 
  Check, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  PlaneTakeoff,
  Award,
  ShieldCheck,
  Smartphone,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { Shipment, UserProfile } from "../types";

interface TrackingProps {
  shipment: Shipment;
  currentUser: UserProfile;
  onBack: () => void;
  onFindVoyageur: () => void;
  onOpenCheckin: () => void;
  onOpenChat: () => void;
  onOpenDispute: () => void;
  onRefreshShipment: () => void;
}

export default function ShipmentTrackingView({
  shipment,
  currentUser,
  onBack,
  onFindVoyageur,
  onOpenCheckin,
  onOpenChat,
  onOpenDispute,
  onRefreshShipment,
}: TrackingProps) {
  const [isConfirmingDelivery, setIsConfirmingDelivery] = useState(false);

  const steps = [
    { label: "Publié & Séquestré", desc: "Fonds bloqués avec succès", key: "PUBLIE" },
    { label: "Voyageur assigné", desc: "En attente d'embarquement", key: "CONFIRME" },
    { label: "Colis en transit", desc: "Vérification douanière OK", key: "TRANSIT" },
    { label: "Livraison effectuée", desc: "Fonds libérés", key: "LIVRE" }
  ];

  const getStepStatus = (stepKey: string, currentStatus: string) => {
    const order = ["PUBLIE", "CONFIRME", "TRANSIT", "LIVRE"];
    const currentIdx = order.indexOf(currentStatus);
    const stepIdx = order.indexOf(stepKey);

    if (stepIdx < currentIdx) return "COMPLETED";
    if (stepIdx === currentIdx) return "ACTIVE";
    return "PENDING";
  };

  const handleSenderConfirmDelivery = async () => {
    setIsConfirmingDelivery(true);
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/deliver`, {
        method: "POST"
      });

      if (response.ok) {
        onRefreshShipment();
      } else {
        alert("Une erreur s'est produite.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsConfirmingDelivery(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Header element */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-20" id="tracking-header">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onBack}
            className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-850 tracking-tight" id="tracking-title">
              Suivi de colis #RX-{shipment.id.split("-")[1] || shipment.id}
            </h1>
            <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-wide block">
              Statut: {shipment.status}
            </span>
          </div>
        </div>

        <button 
          onClick={onOpenChat}
          className="p-2.5 bg-emerald-50 text-emerald-700 hover:text-emerald-950 border border-emerald-100 rounded-xl transition flex items-center gap-1 cursor-pointer font-bold text-xs"
          id="btn-chat-translation-tracker"
          title="Messagerie Traductrice"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Chat IA</span>
        </button>
      </div>

      <div className="px-6 py-6 space-y-6 max-w-md mx-auto w-full flex-1">
        
        {/* Core Shipment visual detail description card */}
        <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-sm space-y-3.5" id="tracking-parcel-details">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
              Contenu de l'expédition
            </span>
            {shipment.isFragile && (
              <span className="bg-orange-50 text-orange-600 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border border-orange-100">
                Fragile
              </span>
            )}
          </div>

          <div className="flex gap-4">
            <img 
              src={shipment.senderPhotos[0]} 
              alt={shipment.contentType} 
              className="w-16 h-16 rounded-xl object-cover border border-slate-200"
              referrerPolicy="no-referrer"
            />
            <div className="text-left space-y-0.5">
              <span className="text-sm font-bold text-slate-800 tracking-tight block">
                {shipment.contentType}
              </span>
              <p className="text-xs text-slate-500 leading-tight block font-medium">
                {shipment.description}
              </p>
              <div className="flex gap-2 text-[10px] text-slate-400 font-semibold pt-1">
                <span>{shipment.weight} kg</span>
                <span>•</span>
                <span>Val: {shipment.declaredValue} EUR</span>
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-100 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-extrabold text-slate-500 block">DEP</span>
              <span className="text-xs font-bold text-slate-700 block">{shipment.departure}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-extrabold text-slate-500 block">ARR</span>
              <span className="text-xs font-bold text-slate-700 block">{shipment.arrival}</span>
            </div>
          </div>
        </div>

        {/* SECURE ESCROW DISCLOSURE CARD */}
        <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-2xl flex items-center justify-between text-left" id="secure-escrow-alert">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <span className="text-[10px] font-bold text-slate-800 block">Fonds sous séquestre RX</span>
              <span className="text-[9px] text-slate-500 block font-medium leading-tight mt-0.5">
                {shipment.priceOffered} EUR garantis et bloqués au chaud.
              </span>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold border border-emerald-100 uppercase tracking-widest">
            Sécurisé
          </span>
        </div>

        {/* VERTICAL INTERACTIVE TIMELINE STAGES */}
        <div className="space-y-4" id="tracking-timeline-stages">
          <h3 className="font-bold text-slate-800 text-sm tracking-tight text-left">
            Étapes de livraison
          </h3>

          <div className="space-y-4 relative">
            {/* Visual background timeline vector line */}
            <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-205" />

            {steps.map((stepItem, idx) => {
              const status = getStepStatus(stepItem.key, shipment.status);
              
              return (
                <div key={stepItem.key} className="flex gap-4 items-start text-left relative">
                  {/* Bullet badge indicator */}
                  <div className="relative shrink-0 z-10">
                    {status === "COMPLETED" && (
                      <div className="w-8 h-8 rounded-full bg-emerald-500 border-4 border-emerald-50 text-white flex items-center justify-center">
                        <Check className="w-4 h-4 font-black" />
                      </div>
                    )}
                    {status === "ACTIVE" && (
                      <div className="w-8 h-8 rounded-full bg-indigo-600 border-4 border-indigo-100 text-white flex items-center justify-center animate-pulse">
                        <Clock className="w-4 h-4" />
                      </div>
                    )}
                    {status === "PENDING" && (
                      <div className="w-8 h-8 rounded-full bg-slate-100 border-4 border-white text-slate-400 flex items-center justify-center font-bold text-xs">
                        {idx + 1}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 pt-0.5 space-y-0.5">
                    <span className={`text-xs font-bold block ${status === "ACTIVE" ? "text-indigo-800" : "text-slate-800"}`}>
                      {stepItem.label}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {stepItem.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CONTEXTUAL ACTION TRIGGERS IN FOOTER ACCORDING TO ROLES / STATUS */}
        <div className="space-y-3 pt-4 border-t border-slate-100" id="tracking-actions-footer">
          
          {/* Case 1: Waiting for passenger selection */}
          {shipment.status === "PUBLIE" && (
            <div className="space-y-2">
              <p className="text-[11px] text-slate-450 leading-relaxed font-semibold text-center">
                Vos fonds sont validés. Sélectionnez un transporteur compatible pour convoyer le colis.
              </p>
              <button
                id="btn-trigger-matching-finder"
                onClick={onFindVoyageur}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white text-xs font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition cursor-pointer"
              >
                <span>Consulter les voyageurs compatibles</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Case 2: Carrier designated, check-in validation pending */}
          {shipment.status === "CONFIRME" && (
            <div className="bg-gradient-to-r from-indigo-50/50 to-emerald-50/10 p-5 border border-indigo-150 rounded-3xl text-left space-y-4">
              <span className="text-[10px] font-bold text-indigo-700 block uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                VÉRIFICATION INTERACTIVE DU BOARDING OBLIGATOIRE
              </span>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed block">
                Avant le départ, le transporteur doit obligatoirement photographier son enveloppe bagage d'embarquement, comparer les scellés, et scanner le tag d'autorisation.
              </p>
              <button
                id="btn-trigger-checkin-scanner"
                onClick={onOpenCheckin}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow"
              >
                <PlaneTakeoff className="w-4 h-4" />
                <span>Ouvrir l'appareil photo d'embarquement</span>
              </button>
            </div>
          )}

          {/* Case 3: Shipment en transit (In-transit), confirmation waiting */}
          {shipment.status === "TRANSIT" && (
            <div className="p-4 bg-emerald-50 rounded-3xl border border-emerald-150 text-left space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-emerald-800 font-extrabold uppercase tracking-wide block">
                  Colis en cours de transfert
                </span>
                <span className="text-[11px] text-slate-500 block leading-tight font-medium">
                  Le transporteur est en chemin. Dès que vous avez reçu votre colis en main propre, validez la signature ci-dessous pour libérer automatiquement les fonds du séquestre.
                </span>
              </div>
              
              <button
                id="btn-trigger-deliver-approval"
                onClick={handleSenderConfirmDelivery}
                disabled={isConfirmingDelivery}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:bg-emerald-400"
              >
                <Check className="w-4 h-4 font-black" />
                <span>Confirmer réception et débloquer les fonds</span>
              </button>
            </div>
          )}

          {/* Case 4: Complete success display */}
          {shipment.status === "LIVRE" && (
            <div className="p-4 bg-teal-50 border border-teal-150 rounded-2xl flex flex-col items-center text-center space-y-2">
              <div className="p-2 bg-teal-500 text-white rounded-full">
                <Award className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-teal-800">EXPÉDITION LIVRÉE AVEC SUCCÈS</span>
              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                Les compensations financières ont bien été recréditées sur le compte du transporteur. Merci pour votre geste éco-responsable !
              </p>
            </div>
          )}

          {/* Optional Dispute trigger button */}
          {shipment.status !== "LIVRE" && (
            <button
              onClick={onOpenDispute}
              className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-red-500 border border-slate-150 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
              id="btn-trigger-dispute-flow"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
              <span>Signaler un litige / Ouvrir un ticket</span>
            </button>
          )}

        </div>

      </div>
    </div>
  );
}
