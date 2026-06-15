/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ArrowLeft, 
  MapPin, 
  Camera, 
  Trash2, 
  Info, 
  Leaf, 
  Check, 
  DollarSign, 
  TrendingUp, 
  Package,
  ShieldCheck,
  AlertTriangle 
} from "lucide-react";
import { CapacityVolume } from "../types";

interface PublishShipmentProps {
  onBack: () => void;
  onPublishSuccess: (shipmentId: string) => void;
}

export default function PublishShipmentView({ onBack, onPublishSuccess }: PublishShipmentProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Base route
  const [departure, setDeparture] = useState("Paris, France");
  const [arrival, setArrival] = useState("Yaoundé, Cameroun");
  const [desiredDate, setDesiredDate] = useState("2026-06-25");

  // Step 2: Content Details
  const [contentType, setContentType] = useState("Électronique");
  const [volume, setVolume] = useState<CapacityVolume>("MOYEN");
  const [weight, setWeight] = useState("3.5");
  const [description, setDescription] = useState("Appareil photo Reflex avec chargeur");
  const [declaredValue, setDeclaredValue] = useState("800");
  const [isFragile, setIsFragile] = useState(true);
  const [isInsured, setIsInsured] = useState(true);

  // Step 3: Photos (Prepopulated with mock uploaded photo and remaining inputs)
  const [photos, setPhotos] = useState<string[]>([
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=300" // Simulated principal cardboard photograph
  ]);
  const [hasLeftPhoto, setHasLeftPhoto] = useState(false);
  const [hasTopPhoto, setHasTopPhoto] = useState(false);
  const [hasLabelPhoto, setHasLabelPhoto] = useState(false);

  // Step 4: Cost & payment
  const [priceOffered, setPriceOffered] = useState("25");
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = () => {
    if (step < 4) {
      setStep((prev) => (prev + 1) as any);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as any);
    } else {
      onBack();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departure,
          arrival,
          desiredDate,
          contentType,
          volume,
          weight,
          description,
          declaredValue,
          isFragile,
          isInsured,
          priceOffered,
          photos: [
            photos[0] || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=300"
          ]
        })
      });

      if (response.ok) {
        const created = await response.json();
        onPublishSuccess(created.id);
      } else {
        console.error("Failed to publish parcel");
      }
    } catch (err) {
      console.error("Error publishing shipment", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Navigation Header */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={handlePrev}
            className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
            id="btn-publish-shipment-prev"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-850 tracking-tight" id="publish-shipment-main-title">
              Publier un envoi
            </h1>
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
              Étape {step} sur 4
            </span>
          </div>
        </div>

        {/* Progress tracker header visual */}
        <div className="flex items-center gap-1 shrink-0" id="step-bubbles">
          {[1, 2, 3, 4].map((s) => (
            <div 
              key={s} 
              className={`w-5 h-1.5 rounded-full transition-all duration-300 ${
                s <= step ? "bg-emerald-500" : "bg-slate-205"
              }`}
            />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6 max-w-md mx-auto w-full flex-1">
        
        {/* ==========================================
            STEP 1: BASIC INFORMATION
            ========================================== */}
        {step === 1 && (
          <div className="space-y-4" id="step1-container">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight border-b border-slate-100 pb-2 mb-2">
              Informations de trajet de base
            </h2>

            <div className="relative space-y-4">
              <div className="absolute left-6.5 top-10 bottom-10 w-0.5 bg-dashed bg-slate-200" />

              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0 border border-indigo-100 font-bold text-[10px]">
                  DEP
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">D'où part le colis ?</label>
                  <input
                    type="text"
                    required
                    value={departure}
                    onChange={(e) => setDeparture(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500 transition"
                    placeholder="Ville de départ (ex: Paris, France)"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center shrink-0 border border-indigo-200 font-bold text-[10px]">
                  ARR
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-slate-400 font-bold block mb-1">Où doit-il arriver ?</label>
                  <input
                    type="text"
                    required
                    value={arrival}
                    onChange={(e) => setArrival(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500 transition"
                    placeholder="Ville de destination (ex: Yaoundé, Cameroun)"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Date d'expédition souhaitée</label>
              <input
                type="date"
                required
                value={desiredDate}
                onChange={(e) => setDesiredDate(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3.5 py-3 focus:outline-none"
              />
            </div>

            <button
              type="button"
              id="btn-step1-next"
              onClick={handleNext}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white rounded-xl font-bold text-xs transition mt-6"
            >
              Suivant
            </button>
          </div>
        )}

        {/* ==========================================
            STEP 2: DETAILED PACKAGE DESCRIPTION
            ========================================== */}
        {step === 2 && (
          <div className="space-y-4" id="step2-container">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight border-b border-slate-100 pb-2 mb-2">
              Description détaillée du colis
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Type de contenu</label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-250 rounded-xl px-3 py-3"
                >
                  <option value="Électronique">Électronique</option>
                  <option value="Documents">Documents & Courriers</option>
                  <option value="Vêtements">Vêtements</option>
                  <option value="Médicaments">Médicaments (sur Ordonnance)</option>
                  <option value="Alimentation">Alimentaire non périssable</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Poids approx. (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-2.5"
                />
              </div>
            </div>

            {/* Volume presets selector */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-bold block">Volume & Encombrement</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { size: "PETIT", label: "Petit", sub: "< 5 kg (Plic, enveloppe)" },
                  { size: "MOYEN", label: "Moyen", sub: "5-15 kg (Sac, cabine)" },
                  { size: "GRAND", label: "Grand", sub: "15-30 kg (Grosse valise)" }
                ].map((cap) => (
                  <button
                    key={cap.size}
                    type="button"
                    onClick={() => setVolume(cap.size as CapacityVolume)}
                    className={`p-2.5 border rounded-xl flex flex-col items-center justify-center text-center transition ${
                      volume === cap.size
                        ? "bg-white border-emerald-500 text-emerald-800 ring-2 ring-emerald-100"
                        : "bg-white hover:bg-slate-50 border-slate-250 text-slate-600"
                    }`}
                  >
                    <span className="text-[10px] font-bold block">{cap.label}</span>
                    <span className="text-[8px] text-slate-400 block leading-none mt-0.5">{cap.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Description et contenu exact</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl p-3.5 focus:outline-none"
                placeholder="Précisez exactement la liste d'objets pour rassurer la douane et le transporteur..."
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Valeur estimée (€)</label>
                <input
                  type="number"
                  required
                  value={declaredValue}
                  onChange={(e) => setDeclaredValue(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-250 rounded-xl px-3 py-2.5"
                />
              </div>

              <div className="flex flex-col justify-end">
                <div className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded-xl">
                  <span className="text-[10px] text-slate-600 font-bold">Fragile</span>
                  <button
                    type="button"
                    onClick={() => setIsFragile(!isFragile)}
                    className={`w-9 h-5 rounded-full p-0.5 transition ${isFragile ? "bg-orange-500" : "bg-slate-200"}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition ${isFragile ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Insurance coverage toggle */}
            <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-150 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <div className="text-left">
                  <span className="text-[10px] font-bold text-slate-800 block">Assurance Roche Xpress</span>
                  <span className="text-[9px] text-indigo-600 block leading-tight font-medium">Recommandé • Prise en charge 100% de la valeur</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsInsured(!isInsured)}
                className={`w-9 h-5 rounded-full p-0.5 transition ${isInsured ? "bg-indigo-600" : "bg-slate-200"}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition ${isInsured ? "translate-x-4" : "translate-x-0"}`} />
              </button>
            </div>

            <button
              type="button"
              id="btn-step2-next"
              onClick={handleNext}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white rounded-xl font-bold text-xs transition mt-4"
            >
              Suivant
            </button>
          </div>
        )}

        {/* ==========================================
            STEP 3: COMPREHENSIVE PROTOCOLE PHOTO (OBLIGATOIRE - Screenshot 9)
            ========================================== */}
        {step === 3 && (
          <div className="space-y-4" id="step3-container">
            {/* Header / Banners matching Screen 9 */}
            <div className="text-left space-y-1.5">
              <h2 className="text-lg font-bold text-slate-800 tracking-tight" id="step3-photo-title">
                Photos requises pour validation
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed" id="step3-photo-subtitle">
                Prenez des photos nettes sous plusieurs angles (face, dessus, côtés) pour rassurer les transporteurs et sécuriser votre envoi.
              </p>
            </div>

            {/* Ecological Leaf helper banner */}
            <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100/60 flex items-start gap-2.5 text-left" id="step3-eco-tip">
              <Leaf className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-[10px] text-emerald-800 leading-relaxed font-semibold">
                Des photos claires évitent les déplacements inutiles et réduisent l'empreinte carbone de la livraison.
              </p>
            </div>

            {/* THE FOUR-IMAGE GRID MOCK COMPLIANCE FROM SCREENSHOT 9 */}
            <div className="grid grid-cols-2 gap-3" id="photo-grid-screenshot">
              
              {/* Box 1: PHOTO PRINCIPALE (Pre-rendered active photo matching step 3 mockup!) */}
              <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-sm flex flex-col justify-end bg-slate-100 group">
                <img 
                  src={photos[0]} 
                  alt="Colis face avant" 
                  className="w-full h-full object-cover absolute inset-0"
                  referrerPolicy="no-referrer"
                />
                
                {/* Trash/delete representation button */}
                <button
                  type="button"
                  onClick={() => setPhotos([])}
                  className="absolute top-2 right-2 p-1.5 bg-white/95 rounded-lg text-red-500 hover:text-red-700 transition shadow-sm z-10 cursor-pointer"
                  title="Supprimer la photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                
                <div className="absolute inset-x-0 bottom-0 py-2 bg-slate-900/40 text-center backdrop-blur-[2px]">
                  <span className="text-[9px] font-extrabold uppercase text-white tracking-widest block">
                    PHOTO PRINCIPALE
                  </span>
                </div>
              </div>

              {/* Box 2: Côté Gauche Placeholder */}
              <button
                type="button"
                onClick={() => setHasLeftPhoto(!hasLeftPhoto)}
                className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center p-3 relative transition-all ${
                  hasLeftPhoto 
                    ? "bg-slate-100 border-indigo-500 text-indigo-700" 
                    : "bg-gradient-to-b from-amber-50/20 to-amber-100/30 border-slate-205 text-slate-500 hover:bg-slate-55"
                }`}
              >
                {hasLeftPhoto ? (
                  <>
                    <Check className="w-6 h-6 text-indigo-500 bg-white/90 rounded-full border border-indigo-100 p-1 mb-1 absolute top-2 right-2 animate-bounce" />
                    <Camera className="w-5 h-5 mb-1" />
                    <span className="text-[10px] font-bold block text-slate-700">Capturé</span>
                    <span className="text-[8px] text-slate-400 block mt-0.5">Cliquez pour refaire</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-6 h-6 text-slate-400 mb-2" />
                    <span className="text-[10px] font-bold block text-slate-800">Côté gauche</span>
                    <span className="text-[8px] text-slate-450 block leading-tight mt-0.5">Compléter la face</span>
                  </>
                )}
              </button>

              {/* Box 3: Dessus Placeholder */}
              <button
                type="button"
                onClick={() => setHasTopPhoto(!hasTopPhoto)}
                className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center p-3 relative transition-all ${
                  hasTopPhoto 
                    ? "bg-slate-100 border-indigo-500 text-indigo-700" 
                    : "bg-gradient-to-b from-amber-50/20 to-amber-100/30 border-slate-205 text-slate-500 hover:bg-slate-55"
                }`}
              >
                {hasTopPhoto ? (
                  <>
                    <Check className="w-6 h-6 text-indigo-500 bg-white/90 rounded-full border border-indigo-100 p-1 mb-1 absolute top-2 right-2" />
                    <Camera className="w-5 h-5 mb-1" />
                    <span className="text-[10px] font-bold block text-slate-700">Capturé</span>
                    <span className="text-[8px] text-slate-400 block mt-0.5">Cliquez pour refaire</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-6 h-6 text-slate-400 mb-2" />
                    <span className="text-[10px] font-bold block text-slate-800">Dessus</span>
                    <span className="text-[8px] text-slate-450 block leading-tight mt-0.5">Vue plongeante</span>
                  </>
                )}
              </button>

              {/* Box 4: Étiquette Placeholder */}
              <button
                type="button"
                onClick={() => setHasLabelPhoto(!hasLabelPhoto)}
                className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center p-3 relative transition-all ${
                  hasLabelPhoto 
                    ? "bg-slate-100 border-indigo-500 text-indigo-700" 
                    : "bg-gradient-to-b from-amber-50/20 to-amber-100/30 border-slate-205 text-slate-500 hover:bg-slate-55"
                }`}
              >
                {hasLabelPhoto ? (
                  <>
                    <Check className="w-6 h-6 text-indigo-500 bg-white/90 rounded-full border border-indigo-100 p-1 mb-1 absolute top-2 right-2" />
                    <Camera className="w-5 h-5 mb-1" />
                    <span className="text-[10px] font-bold block text-slate-700">Capturé</span>
                    <span className="text-[8px] text-slate-400 block mt-0.5">Cliquez pour refaire</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-6 h-6 text-slate-400 mb-2" />
                    <span className="text-[10px] font-bold block text-slate-800">Étiquette</span>
                    <span className="text-[8px] text-slate-450 block leading-tight mt-0.5">Code barre / Batterie</span>
                  </>
                )}
              </button>

            </div>

            {/* Photographic rules advice lists from screenshot 9 */}
            <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-1.5" id="photo-advice-segment text-left">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide block flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                CONSEILS DE PRISE DE VUE
              </span>
              <ul className="text-[11px] text-slate-600 font-medium space-y-1 list-disc list-inside">
                <li>Éclairage naturel si possible</li>
                <li>Évitez le flou de bougé</li>
              </ul>
            </div>

            <button
              type="button"
              id="btn-step3-next"
              onClick={handleNext}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition mt-4 text-sm"
            >
              <span>Suivant</span>
            </button>
          </div>
        )}

        {/* ==========================================
            STEP 4: VALUATION & ESCROW CONTEXT
            ========================================== */}
        {step === 4 && (
          <div className="space-y-4" id="step4-container">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight border-b border-slate-100 pb-2 mb-2">
              Prix proposé et Paiement sécurisé
            </h2>

            {/* Proximity dynamic estimates advice */}
            <div className="p-4 bg-emerald-50 rounded-3xl border border-emerald-100 text-left relative overflow-hidden flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-emerald-700 font-extrabold uppercase tracking-wider block flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>Tarif Recommandé RX</span>
                </span>
                <span className="text-[11px] text-slate-500 font-semibold block leading-relaxed">
                  Pour un envoi urgent Paris ➔ Yaoundé.
                </span>
              </div>
              <span className="text-lg font-black text-slate-800 shrink-0 block">
                18 - 25 EUR
              </span>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-[10px] text-slate-450 font-bold block mb-1">Votre rémunération proposée (€)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-xs">
                  €
                </div>
                <input
                  type="number"
                  required
                  value={priceOffered}
                  onChange={(e) => setPriceOffered(e.target.value)}
                  className="w-full text-base font-bold text-slate-850 bg-white border border-slate-250 rounded-xl pl-8 pr-3.5 py-3 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="25"
                />
              </div>
              <span className="text-[9px] text-slate-400 block mt-1 leading-tight">
                Cette somme est bloquée sous séquestre sécurisé. Elle est versée au voyageur uniquement à confirmation de livraison.
              </span>
            </div>

            {/* Escrow assurance disclosure details */}
            <div className="p-4 bg-yellow-50/50 rounded-2xl border border-yellow-250 text-left flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-bold text-slate-800 block">Dépôt réglementaire anti-fraude</span>
                <span className="text-[9px] text-slate-500 block leading-tight mt-0.5 font-medium">
                  Les fonds resteront bloqués sur le compte séquestre Roche Xpress de manière transparente conformément aux normes RGPD et de l'Afrique Centrale (frais d'intermédiation de 1.5% inclus).
                </span>
              </div>
            </div>

            <button
              type="submit"
              id="btn-shipment-submit"
              disabled={isLoading}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] disabled:bg-emerald-300 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/25 transition cursor-pointer text-sm"
            >
              {isLoading ? (
                <span className="animate-pulse">Création du séquestre...</span>
              ) : (
                <>
                  <span>Valider et bloquer les fonds</span>
                  <Package className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}

      </form>
    </div>
  );
}
