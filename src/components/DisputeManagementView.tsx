/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  AlertTriangle, 
  ShieldAlert, 
  Check, 
  User, 
  FileText, 
  Camera, 
  Sparkles,
  Award,
  ChevronRight,
  UserCheck
} from "lucide-react";
import { Dispute } from "../types";

interface DisputeProps {
  shipmentId: string;
  onBack: () => void;
  onDisputeResolved: () => void;
}

export default function DisputeManagementView({ shipmentId, onBack, onDisputeResolved }: DisputeProps) {
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [decisionOutcome, setDecisionOutcome] = useState("");
  const [isResolving, setIsResolving] = useState(false);

  useEffect(() => {
    const fetchDispute = async () => {
      try {
        const response = await fetch(`/api/disputes/${shipmentId}`);
        if (response.ok) {
          const data = await response.json();
          setDispute(data);
        }
      } catch (err) {
        console.error("Error loading dispute details", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDispute();
  }, [shipmentId]);

  const handleResolve = async (decision: "SENDER_REFUNDED" | "CARRIER_PAID" | "SPLIT_50_50") => {
    setIsResolving(true);
    try {
      const response = await fetch(`/api/disputes/${shipmentId}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision })
      });

      if (response.ok) {
        setDecisionOutcome(`Résolution enregistrée : ${decision}`);
        setTimeout(() => {
          onDisputeResolved();
        }, 1500);
      } else {
        alert("Erreur lors de la soumission de la résolution.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto pb-12">
      {/* Header bar matching Screen 12 */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-20" id="dispute-header">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onBack}
            className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-850 tracking-tight" id="dispute-title">
              Contrôle de litige #LT-{shipmentId.split("-")[1] || shipmentId}
            </h1>
            <span className="text-[10px] text-amber-600 font-extrabold uppercase tracking-wide block flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Statut: EN COURS D'INSTRUCTION d'arbitrage</span>
            </span>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6 max-w-4xl mx-auto w-full flex-1">
        {isLoading ? (
          <div className="bg-white p-8 rounded-3xl border text-center animate-pulse space-y-3">
            <div className="h-4 bg-slate-100 rounded w-1/4 mx-auto" />
            <div className="h-3 bg-slate-50 rounded w-1/2 mx-auto" />
          </div>
        ) : dispute ? (
          <div className="space-y-6">
            
            {/* Side-by-side evidence columns matching Screenshot 12 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="dispute-side-by-side">
              
              {/* Box 1: Version de l'expéditeur */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-left">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                  <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                    <User className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Reclamant</span>
                    <span className="text-xs font-extrabold text-slate-800 block">Version de l'expéditeur (Client)</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-650">
                    <span>Poids déclaré :</span>
                    <span className="text-slate-800 font-bold">3.5 kg</span>
                  </div>

                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-150 relative bg-slate-50">
                    <img 
                      src={dispute.senderPhotos[0] || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=300"} 
                      alt="Preuve expéditeur" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-slate-900/60 rounded text-[9px] uppercase tracking-wider font-bold text-white">
                      Photo d'envoi d'origine
                    </span>
                  </div>

                  <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      Déclaration de constatation
                    </span>
                    <p className="text-xs font-semibold text-slate-600 leading-relaxed block">
                      {dispute.senderStatement}
                    </p>
                  </div>
                </div>
              </div>

              {/* Box 2: Version du transporteur */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-left">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                  <span className="p-1.5 bg-orange-50 text-orange-600 rounded-lg">
                    <UserCheck className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Défenseur</span>
                    <span className="text-xs font-extrabold text-slate-800 block">Version du transporteur (Voyageur)</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-650">
                    <span>Poids enregistré :</span>
                    <span className="text-slate-800 font-bold">3.55 kg (Soute CDG)</span>
                  </div>

                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-150 relative bg-slate-50">
                    <img 
                      src={dispute.carrierPhotos[0] || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=300"} 
                      alt="Preuve transporteur" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-slate-900/60 rounded text-[9px] uppercase tracking-wider font-bold text-white">
                      Cliché balance d'boarding
                    </span>
                  </div>

                  <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      Argumentaire d'embarquement
                    </span>
                    <p className="text-xs font-semibold text-slate-600 leading-relaxed block">
                      {dispute.carrierStatement}
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* Smart AI mediator diagnostic advice report (Screenshot 12 options) */}
            <div className="p-5 bg-gradient-to-r from-indigo-50 to-teal-50 rounded-3xl border border-indigo-150 text-left space-y-3" id="dispute-ai-reco">
              <span className="text-[10.5px] font-extrabold text-indigo-700 uppercase tracking-wider block flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                CONSEIL DE RÉSOLUTION INTEGRÉ PAR ROCHE XPRESS AI
              </span>
              <p className="text-xs text-slate-650 font-semibold leading-relaxed block">
                <strong className="text-indigo-900 block mb-1">Médiation automatisée :</strong>
                Analyse OCR validée. Les photographies d'embarquement démontrent une trace d'enfoncement mineure sur le coin supérieur droit préexistante à l'enregistrement en soute à Paris. Cependant, l'étiquette bagage ne signale pas de colis brisé lors du transit à Douala. Une résolution amiable en 50/50 est fortement conseillée afin d'ajuster le séquestre.
              </p>
            </div>

            {/* Arbitration resolution tools */}
            <div className="p-6 bg-white border border-slate-205 rounded-3xl space-y-4" id="dispute-arbitrage-box">
              <h3 className="text-sm font-bold text-slate-800 tracking-tight text-left">
                Décision d'arbitrage réglementaire
              </h3>

              {decisionOutcome ? (
                <div className="p-4 bg-emerald-55 border border-emerald-100 text-emerald-800 font-extrabold rounded-2xl text-xs flex items-center justify-center gap-1.5 animate-bounce">
                  <Check className="w-4 h-4 font-black" />
                  <span>{decisionOutcome} • Litige classé !</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => handleResolve("SENDER_REFUNDED")}
                    disabled={isResolving}
                    className="py-3 bg-red-50 hover:bg-red-100 border border-red-150 text-red-700 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Rembourser Expéditeur (Full)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolve("CARRIER_PAID")}
                    disabled={isResolving}
                    className="py-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-150 text-emerald-800 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Donner raison au Transporteur
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolve("SPLIT_50_50")}
                    disabled={isResolving}
                    className="py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow"
                  >
                    Résolution Amiable 50/50
                  </button>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="bg-white border rounded-3xl p-8 text-center text-slate-400 text-xs">
            Aucun litige recensé pour ce colis.
          </div>
        )}
      </div>
    </div>
  );
}
