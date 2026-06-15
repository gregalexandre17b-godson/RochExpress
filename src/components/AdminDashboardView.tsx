/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  ShieldCheck, 
  Leaf, 
  AlertTriangle, 
  Coins, 
  Scale, 
  User, 
  Clock, 
  Check, 
  Layers,
  ChevronRight,
  TrendingUp,
  Settings,
  ShieldAlert
} from "lucide-react";
import { BackOfficeStats, Dispute } from "../types";

interface AdminProps {
  onBack: () => void;
  onAuditDispute: (shipmentId: string) => void;
}

export default function AdminDashboardView({ onBack, onAuditDispute }: AdminProps) {
  const [stats, setStats] = useState<BackOfficeStats | null>(null);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBackofficeData = async () => {
    try {
      const statsRes = await fetch("/api/backoffice/stats");
      const disputesRes = await fetch("/api/backoffice/disputes");

      if (statsRes.ok && disputesRes.ok) {
        setStats(await statsRes.json());
        setDisputes(await disputesRes.json());
      }
    } catch (err) {
      console.error("Error loading backoffice supervision stats", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBackofficeData();
  }, []);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto pb-12">
      {/* Header bar matching Screen 11 */}
      <div className="bg-slate-900 px-6 py-5 text-white flex items-center justify-between sticky top-0 z-35" id="admin-header">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onBack}
            className="p-1 px-2.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl transition border border-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-left">
            <h1 className="text-base font-extrabold tracking-tight" id="admin-main-title">
              Back-office Roche Xpress
            </h1>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
              Panneau de Supervision Globale
            </span>
          </div>
        </div>

        <span className="p-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold rounded-lg text-[10px] uppercase tracking-widest flex items-center gap-1.5">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
          <span>Live Supervision</span>
        </span>
      </div>

      <div className="px-6 py-6 space-y-6 max-w-5xl mx-auto w-full flex-1">
        
        {/* Statistics Row Widgets (Matching Layout Screen 11) */}
        {!isLoading && stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="admin-telemetry-row">
            
            {/* Box 1: Garanties bloquées (Escrows under custody) */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between h-28 relative overflow-hidden text-left">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl w-fit">
                <Coins className="w-4 h-4" />
              </div>
              <div className="z-10 mt-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Garanties Séquestrées</span>
                <span className="text-lg font-black text-slate-800 tracking-tight block">
                  {stats.totalGaranteesEscrow.toLocaleString()} EUR
                </span>
              </div>
            </div>

            {/* Box 2: Fret acheminé */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between h-28 relative overflow-hidden text-left">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl w-fit">
                <Scale className="w-4 h-4" />
              </div>
              <div className="z-10 mt-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Volume de fret (Tonnes)</span>
                <span className="text-lg font-black text-slate-800 tracking-tight block">
                  {stats.freightWeightVolumeTonnes} T
                </span>
              </div>
            </div>

            {/* Box 3: CO2 Évité */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between h-28 relative overflow-hidden text-left">
              <div className="p-2 bg-teal-50 text-teal-600 rounded-xl w-fit">
                <Leaf className="w-4 h-4" />
              </div>
              <div className="z-10 mt-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">CO2 Évité estimé</span>
                <span className="text-lg font-black text-emerald-600 tracking-tight block flex items-baseline gap-1">
                  {stats.co2SavedKilograms} kg
                </span>
              </div>
            </div>

            {/* Box 4: Litiges Actifs */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col justify-between h-28 relative overflow-hidden text-left">
              <div className={`p-2 rounded-xl w-fit ${stats.activeDisputesCount > 0 ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-500"}`}>
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="z-10 mt-2">
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Dossiers Litiges Actifs</span>
                <span className="text-lg font-black text-slate-800 tracking-tight block">
                  {stats.activeDisputesCount} litige{stats.activeDisputesCount > 1 ? "s" : ""}
                </span>
              </div>
            </div>

          </div>
        )}

        {/* Litigation Cases supervision table list (Screenshot 11) */}
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm space-y-4 p-5" id="admin-disputes-table-box">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-left">
            <div>
              <h3 className="font-extrabold text-slate-800 text-base tracking-tight flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-500" />
                <span>Registre d'arbitrages de dossiers actifs</span>
              </h3>
              <span className="text-xs text-slate-400">
                Auditez et tranchez les litiges de fret internationaux par comparaison des scellés balance de douane.
              </span>
            </div>
            
            <button className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
              <Settings className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="arbitrations-list-table">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-2">Dossier #</th>
                  <th className="py-3 px-2">Réclamant (Client)</th>
                  <th className="py-3 px-2">Transporteur (Voyageur)</th>
                  <th className="py-3 px-2">Séquestre</th>
                  <th className="py-3 px-2 text-center">Statut d'instruction</th>
                  <th className="py-3 px-2 text-right">Actions de médiation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!isLoading && disputes.length > 0 ? (
                  disputes.map((d) => (
                    <tr key={d.shipmentId} className="hover:bg-slate-50/50 transition">
                      {/* ID */}
                      <td className="py-4 px-2">
                        <span className="font-extrabold text-slate-800 text-xs block">
                          #LT-{d.shipmentId.split("-")[1] || d.shipmentId}
                        </span>
                      </td>

                      {/* Sender */}
                      <td className="py-4 px-2">
                        <span className="font-bold text-slate-700 text-xs block">Expéditeur</span>
                        <span className="text-[10px] text-slate-400 block line-clamp-1">
                          {d.senderPhotos ? "Photos Uploadées OK" : "Preuve manquante"}
                        </span>
                      </td>

                      {/* Carrier */}
                      <td className="py-4 px-2">
                        <span className="font-bold text-slate-700 text-xs block">Voyageur</span>
                        <span className="text-[10px] text-slate-400 block line-clamp-1">
                          Embarquement validé (Paris)
                        </span>
                      </td>

                      {/* Escrow Blocked amount */}
                      <td className="py-4 px-2">
                        <span className="font-extrabold text-slate-800 text-xs">
                          {d.disputeEscrowAmount} EUR
                        </span>
                      </td>

                      {/* Instruction status */}
                      <td className="py-4 px-2">
                        <div className="flex justify-center">
                          <span className="px-2 py-0.5 bg-amber-50 text-amber-600 font-extrabold text-[9.5px] uppercase tracking-wider rounded border border-amber-100 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                            <span>{d.status === "RESOLU" ? "RÉSOLU" : "EN INSTRUCTION"}</span>
                          </span>
                        </div>
                      </td>

                      {/* Audit button selector */}
                      <td className="py-4 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => onAuditDispute(d.shipmentId)}
                          className="py-1 px-3 bg-slate-100 hover:bg-slate-800 hover:text-white rounded-lg text-[11px] font-bold transition flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <span>Auditer et Trancher</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-400 text-xs">
                      Aucun litige actif sous arbitrage à ce jour. Excellent travail de médiation d'embarquement !
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
