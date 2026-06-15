/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ArrowRight, Leaf, Shield, Globe } from "lucide-react";
import { motion } from "motion/react";

interface OnboardingProps {
  onStart: () => void;
  onGoToAdmin: () => void;
}

export default function OnboardingView({ onStart, onGoToAdmin }: OnboardingProps) {
  const slides = [
    {
      title: "Monétisez vos trajets existants",
      desc: "Transportez des colis lors de vos déplacements déjà prévus et gagnez de l'argent de manière écologique.",
      img: "https://images.unsplash.com/photo-1501446529957-6226bd447c46?auto=format&fit=crop&q=80&w=600",
      icon: <Globe className="w-8 h-8 text-emerald-600" />
    }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 justify-between">
      {/* Top bar with quick bypass links */}
      <div className="flex items-center justify-between p-4 bg-white/80 backdrop-blur border-b border-slate-100 sticky top-0 z-10" id="onboarding-header">
        <div className="flex items-center gap-2">
          <span className="p-1 px-2.5 bg-emerald-600 text-white rounded-lg font-bold tracking-tight text-xs">RX</span>
          <span className="font-semibold text-slate-800 text-sm tracking-tight">Roche Xpress</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            id="btn-admin-bypass"
            className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1.5 rounded-lg border border-indigo-100 hover:bg-indigo-100 transition"
            onClick={onGoToAdmin}
          >
            Back-office Admin
          </button>
          <button 
            id="btn-onboarding-skip"
            className="text-xs font-medium text-slate-500 hover:text-slate-800 transition"
            onClick={onStart}
          >
            Passer
          </button>
        </div>
      </div>

      {/* Main hero showcase */}
      <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-center items-center max-w-md mx-auto w-full">
        <motion.div 
          className="relative w-full aspect-square rounded-3xl overflow-hidden shadow-xl border border-slate-100 mb-8"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          id="onboarding-hero-card"
        >
          <img 
            src={slides[0].img} 
            alt="Voyageur Roche Xpress" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
        </motion.div>

        <motion.div 
          className="text-center space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-emerald-50 rounded-full border border-emerald-100">
              {slides[0].icon}
            </div>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight" id="onboarding-title">
            {slides[0].title}
          </h1>
          <p className="text-slate-500 text-sm leading-relaxed" id="onboarding-desc">
            {slides[0].desc}
          </p>
        </motion.div>

        {/* Feature pillars */}
        <div className="grid grid-cols-2 gap-3 w-full mt-8" id="onboarding-features">
          <div className="p-3.5 bg-white border border-slate-100 rounded-2xl flex flex-col items-center text-center space-y-1">
            <Leaf className="w-5 h-5 text-emerald-500" />
            <span className="text-[11px] font-semibold text-slate-800">100% Responsable</span>
            <span className="text-[10px] text-slate-400">Empreinte carbone divisée</span>
          </div>
          <div className="p-3.5 bg-white border border-slate-100 rounded-2xl flex flex-col items-center text-center space-y-1">
            <Shield className="w-5 h-5 text-indigo-500" />
            <span className="text-[11px] font-semibold text-slate-800">Dépôt Sécurisé</span>
            <span className="text-[10px] text-slate-400">Garantie sous séquestre</span>
          </div>
        </div>
      </div>

      {/* Footer trigger */}
      <div className="p-6 bg-white border-t border-slate-100" id="onboarding-footer">
        <div className="max-w-md mx-auto flex flex-col items-center w-full gap-4">
          {/* Bullet navigators */}
          <div className="flex gap-1.5">
            <span className="w-5 h-2 bg-emerald-500 rounded-full" />
            <span className="w-2 h-2 bg-slate-200 rounded-full" />
            <span className="w-2 h-2 bg-slate-200 rounded-full" />
          </div>

          <button
            id="btn-onboarding-next"
            onClick={onStart}
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-white rounded-2xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all text-sm cursor-pointer"
          >
            <span>Suivant</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
