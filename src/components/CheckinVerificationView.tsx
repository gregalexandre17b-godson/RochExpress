/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ArrowLeft, 
  Camera, 
  Check, 
  QrCode, 
  TrendingUp, 
  TrendingDown, 
  Scale, 
  FileText, 
  AlertTriangle, 
  ShieldCheck,
  CheckCircle,
  Sparkles
} from "lucide-react";

interface CheckinProps {
  shipmentId: string;
  declaredWeight: number;
  onBack: () => void;
  onCheckinSuccess: () => void;
}

export default function CheckinVerificationView({ 
  shipmentId, 
  declaredWeight, 
  onBack, 
  onCheckinSuccess 
}: CheckinProps) {
  const [subStep, setSubStep] = useState<1 | 2 | 3>(1);

  // Substep 1: Photo & Intelligent Weight Comparison
  const [hasSnappedPackage, setHasSnappedPackage] = useState(false);
  const [measuredWeight, setMeasuredWeight] = useState(declaredWeight.toString());
  const [weightValidationMsg, setWeightValidationMsg] = useState("Veuillez prendre en photo le colis posé sur la balance d'enregistrement.");

  // Substep 2: Barcode tag sticker Registration
  const [barcodeRegistered, setBarcodeRegistered] = useState("849204018A");
  const [isBarcodeVerified, setIsBarcodeVerified] = useState(false);

  // Substep 3: Luggage check receipt capture
  const [hasLuggageReceipt, setHasLuggageReceipt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const calculateWeightDiff = () => {
    const rawMeasured = parseFloat(measuredWeight) || 0;
    const diff = Math.abs(rawMeasured - declaredWeight);
    const pct = declaredWeight > 0 ? (diff / declaredWeight) * 105 : 0;
    return { rawMeasured, diff, pct };
  };

  const { rawMeasured, diff, pct } = calculateWeightDiff();
  const isWeightOk = pct <= 8; // Max 8% margin allowed error

  const handleCapturePhoto = () => {
    setHasSnappedPackage(true);
    // Simulate smart AI OCR detection
    setMeasuredWeight((declaredWeight + 0.05).toFixed(2));
    setWeightValidationMsg("OCR d'aéroport : Poids balance détecté à 3.55 kg.");
  };

  const handleVerifyBarcode = () => {
    if (barcodeRegistered.trim().length >= 6) {
      setIsBarcodeVerified(true);
    }
  };

  const handleFinalizeBoarding = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/shipments/${shipmentId}/transit`, {
        method: "POST"
      });

      if (response.ok) {
        onCheckinSuccess();
      } else {
        alert("Une erreur s'est produite lors de la validation de transit.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Header element */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-20" id="checkin-header">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onBack}
            className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-slate-850 tracking-tight" id="checkin-title">
              Vérification Boarding (Embarquement)
            </h1>
            <span className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-wide block">
              Contrôle aux frontières • Colis #{shipmentId.split("-")[1] || shipmentId}
            </span>
          </div>
        </div>
      </div>

      {/* Sub-steps breadcrumb header indicators */}
      <div className="bg-white border-b border-slate-100 grid grid-cols-3 text-center" id="checkin-substep-tabs">
        <button
          onClick={() => setSubStep(1)}
          className={`py-3 text-[11px] font-bold border-b-2 transition ${
            subStep === 1 ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-400"
          }`}
        >
          1. Balance IA
        </button>
        <button
          onClick={() => {
            if (hasSnappedPackage) setSubStep(2);
          }}
          disabled={!hasSnappedPackage}
          className={`py-3 text-[11px] font-bold border-b-2 transition disabled:opacity-50 ${
            subStep === 2 ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-400"
          }`}
        >
          2. Code Barre / Tag
        </button>
        <button
          onClick={() => {
            if (hasSnappedPackage && isBarcodeVerified) setSubStep(3);
          }}
          disabled={!hasSnappedPackage || !isBarcodeVerified}
          className={`py-3 text-[11px] font-bold border-b-2 transition disabled:opacity-50 ${
            subStep === 3 ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-400"
          }`}
        >
          3. Reçu Bagage
        </button>
      </div>

      <div className="px-6 py-6 space-y-6 max-w-md mx-auto w-full flex-1">
        
        {/* ==========================================
            SUB-STEP 1: BAGGAGE WEIGHT COMPLIANCE
            ========================================== */}
        {subStep === 1 && (
          <div className="space-y-4 text-left" id="checkin-part1">
            <div className="space-y-1.5">
              <h2 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-emerald-600" />
                <span>Poids scellé de la valise bagage</span>
              </h2>
              <p className="text-xs text-slate-500 leading-tight">
                Le poids lu lors de l'enregistrement doit concorder à plus de 95% avec le poids déclaré par l'expéditeur afin d'exclure tout recel d'objets suspects interdits par l'Aviation Civile.
              </p>
            </div>

            {/* Smart Camera Viewfinder Simulator */}
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-slate-200 bg-slate-900 shadow-inner flex flex-col items-center justify-center p-6">
              {hasSnappedPackage ? (
                <>
                  <img 
                    src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400" 
                    alt="Billet sac" 
                    className="w-full h-full object-cover absolute inset-0 opacity-80"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-slate-950/80 p-3 flex items-center justify-between backdrop-blur-sm">
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider block">
                      📷 Capture balance validée
                    </span>
                    <button 
                      onClick={() => setHasSnappedPackage(false)}
                      className="text-[9px] bg-white/20 hover:bg-white/30 text-white font-bold px-2.5 py-1 rounded"
                    >
                      Reprendre
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3 text-center">
                  <div className="p-4 bg-white/10 rounded-full w-fit mx-auto animate-pulse">
                    <Camera className="w-8 h-8 text-white" />
                  </div>
                  <span className="text-xs font-bold text-white block">Appareil photo inactif</span>
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="py-2.5 px-5 bg-white text-slate-800 hover:bg-slate-100 font-extrabold text-xs rounded-xl shadow cursor-pointer"
                  >
                    Simuler la prise de photo balance
                  </button>
                </div>
              )}
            </div>

            {/* Weight analysis comparison sensors block */}
            <div className="p-4 bg-white border border-slate-150 rounded-2xl space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase">Annoncé</span>
                  <span className="text-lg font-black text-slate-700">{declaredWeight} kg</span>
                </div>
                <div className="text-center p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase">Balance IA</span>
                  <span className="text-lg font-black text-slate-700">{hasSnappedPackage ? `${measuredWeight} kg` : "--"}</span>
                </div>
              </div>

              {hasSnappedPackage && (
                <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  isWeightOk 
                    ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
                    : "bg-red-50 border-red-100 text-red-650"
                }`}>
                  {isWeightOk ? <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />}
                  <div>
                    <span className="text-[10px] font-bold block">
                      {isWeightOk ? "Conformité pondérale certifiée" : "Écart de poids non réglementaire"}
                    </span>
                    <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">
                      Poids mesuré discordant de {pct.toFixed(1)}% ({measuredWeight} kg vs {declaredWeight} kg). {isWeightOk ? "Écart dans la marge autorisée." : "Veuillez contacter l'assistance Roche Xpress."}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {hasSnappedPackage && (
              <button
                type="button"
                onClick={() => setSubStep(2)}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold font-semibold"
              >
                Passer à l'étape 2. Code Barre / Tag
              </button>
            )}
          </div>
        )}

        {/* ==========================================
            SUB-STEP 2: SCAN BARCODE OR TAG REGISTRATION
            ========================================== */}
        {subStep === 2 && (
          <div className="space-y-4 text-left" id="checkin-part2">
            <div className="space-y-1.5">
              <h2 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-emerald-600" />
                <span>Enregistrement du tag bagage</span>
              </h2>
              <p className="text-xs text-slate-500 leading-tight">
                Veuillez saisir ou scanner le numéro d'étiquette de soute (ex: 849204018A) fourni par la compagnie aérienne à la dépose bagages.
              </p>
            </div>

            <div className="p-5 bg-white border border-slate-150 rounded-3xl space-y-4 shadow-sm">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Numéro d'étiquette bagage</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={barcodeRegistered}
                    onChange={(e) => setBarcodeRegistered(e.target.value)}
                    className="flex-1 text-sm font-black text-slate-800 px-3.5 py-3 border border-slate-205 rounded-xl uppercase tracking-widest bg-slate-50 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyBarcode}
                    className="py-3 px-4 bg-slate-800 text-white rounded-xl text-xs font-bold"
                  >
                    Vérifier
                  </button>
                </div>
              </div>

              {isBarcodeVerified && (
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold text-slate-800 block">Identité aérienne certifiée</span>
                    <span className="text-[9px] text-slate-500 block leading-tight font-semibold mt-0.5">
                      Code enregistreur bagage validé par notre passerelle automatisée de contrôle aérien (SITA API Mock).
                    </span>
                  </div>
                </div>
              )}
            </div>

            {isBarcodeVerified && (
              <button
                type="button"
                onClick={() => setSubStep(3)}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                Passer à l'étape 3. Reçu Bagage
              </button>
            )}
          </div>
        )}

        {/* ==========================================
            SUB-STEP 3: BAG RECEIPT SLIP COMPLIANCE
            ========================================== */}
        {subStep === 3 && (
          <div className="space-y-4 text-left" id="checkin-part3">
            <div className="space-y-1.5">
              <h2 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Justificatif de mise en soute</span>
              </h2>
              <p className="text-xs text-slate-500 leading-tight">
                Photographiez l'autocollant ou ticket justificatif pour la traçabilité des assurances en cas de détérioration ou perte par l'équipage au sol.
              </p>
            </div>

            {/* Receipt Camera box mock */}
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-slate-200 bg-slate-900 shadow-inner flex flex-col items-center justify-center p-6">
              {hasLuggageReceipt ? (
                <>
                  <img 
                    src="https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400" 
                    alt="Ticket d'embarquement avion" 
                    className="w-full h-full object-cover absolute inset-0 opacity-80"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-slate-950/80 p-3 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                      📷 Reçu bagage scanné
                    </span>
                    <button 
                      onClick={() => setHasLuggageReceipt(false)}
                      className="text-[9px] bg-white/20 text-white font-bold px-2.5 py-1 rounded"
                    >
                      Reprendre
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3 text-center">
                  <div className="p-4 bg-white/10 rounded-full w-fit mx-auto animate-pulse">
                    <Camera className="w-8 h-8 text-white" />
                  </div>
                  <span className="text-xs font-bold text-white block">Reçu bagage d'enregistrement</span>
                  <button
                    type="button"
                    onClick={() => setHasLuggageReceipt(true)}
                    className="py-2.5 px-5 bg-white text-slate-800 hover:bg-slate-100 font-extrabold text-xs rounded-xl shadow cursor-pointer hover:scale-[1.01] transition"
                  >
                    Simuler prise de photo ticket
                  </button>
                </div>
              )}
            </div>

            {hasLuggageReceipt && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleFinalizeBoarding}
                  disabled={isLoading}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:bg-emerald-400 text-white rounded-2xl font-bold flex items-center justify-center gap-1.5 shadow transition-all duration-200 text-sm cursor-pointer"
                >
                  {isLoading ? (
                    <span className="animate-pulse">Enregistrement sécurisé...</span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Valider l'embarquement • Colis en transit !</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
