/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  Plus, 
  Minus, 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  Wallet,
  Coins,
  DollarSign,
  AlertCircle
} from "lucide-react";
import { WalletTransaction } from "../types";

interface WalletProps {
  onBack: () => void;
  walletBalance: number;
  onBalanceUpdated: () => void;
}

export default function WalletView({ onBack, walletBalance, onBalanceUpdated }: WalletProps) {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [activeFilter, setActiveFilter] = useState<"7jours" | "30jours" | "tous">("7jours");
  
  // Modals management
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState("50");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchTransactions = async () => {
    try {
      const response = await fetch("/api/wallet/transactions");
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error("Error loading wallet transactions", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseFloat(amount) })
      });

      if (response.ok) {
        setShowDeposit(false);
        setAmount("50");
        onBalanceUpdated();
        fetchTransactions();
      } else {
        const err = await response.json();
        setErrorMessage(err.error || "Échec du dépôt");
      }
    } catch (err) {
      setErrorMessage("Une erreur réseau s'est produite.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseFloat(amount) })
      });

      if (response.ok) {
        setShowWithdraw(false);
        setAmount("50");
        onBalanceUpdated();
        fetchTransactions();
      } else {
        const err = await response.json();
        setErrorMessage(err.error || "Échec du retrait");
      }
    } catch (err) {
      setErrorMessage("Une erreur réseau s'est produite.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTransactionItemStyle = (type: string) => {
    switch (type) {
      case "DEPOT":
        return { iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-100", label: "Rechargement par carte" };
      case "RETRAIT":
        return { iconBg: "bg-red-50 text-red-650 border border-red-100", label: "Retrait de fonds" };
      case "GARANTIE_BLOQUEE":
        return { iconBg: "bg-indigo-50 text-indigo-600 border border-indigo-100", label: "Envoi de colis séquestre" };
      case "LIVRAISON_RECOLTE":
        return { iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-100", label: "Livraison effectuée" };
      case "FRAIS":
        return { iconBg: "bg-amber-50 text-amber-600 border border-amber-100", label: "Frais de transport" };
      default:
        return { iconBg: "bg-slate-50 text-slate-600 border border-slate-100", label: "Transaction" };
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto relative">
      {/* Header back bar matching Screenshot 3 */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center gap-3 sticky top-0 z-20" id="wallet-header">
        <button 
          onClick={onBack}
          className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-slate-850 tracking-tight" id="wallet-title">
          Mon Portefeuille
        </h1>
      </div>

      <div className="px-6 py-6 space-y-6 max-w-md mx-auto w-full flex-1">
        
        {/* Main balance card (Screenshot 3 green block) */}
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-3xl p-6 text-white shadow-lg space-y-4" id="wallet-balance-card">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-emerald-200 uppercase tracking-widest block">
              Solde actuel
            </span>
            <span className="text-3xl font-black block tracking-tight">
              {walletBalance.toFixed(2)} EUR
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                setErrorMessage("");
                setShowDeposit(true);
              }}
              className="py-3 bg-white hover:bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4 text-emerald-600 font-bold" />
              <span>Recharger</span>
            </button>
            <button
              onClick={() => {
                setErrorMessage("");
                setShowWithdraw(true);
              }}
              className="py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border border-white/20"
            >
              <Minus className="w-4 h-4 text-white" />
              <span>Retirer</span>
            </button>
          </div>
        </div>

        {/* Filters pills row (Screenshot 3 layout) */}
        <div className="space-y-4" id="wallet-ledger-segment">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight">
              Transactions récentes
            </h3>
            <span className="text-xs text-emerald-600 font-semibold cursor-pointer hover:underline">
              Voir tout
            </span>
          </div>

          {/* Time range switch pills */}
          <div className="flex gap-2" id="wallet-time-pills">
            {[
              { key: "7jours", label: "7 jours" },
              { key: "30jours", label: "30 jours" },
              { key: "tous", label: "Tous" }
            ].map((p) => (
              <button
                key={p.key}
                onClick={() => setActiveFilter(p.key as any)}
                className={`py-2 px-4 rounded-xl text-xs font-medium cursor-pointer transition ${
                  activeFilter === p.key
                    ? "bg-emerald-500 text-white shadow-sm"
                    : "bg-white border border-slate-205 text-slate-500 hover:bg-slate-50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Ledger transactions list items */}
          <div className="space-y-2">
            {transactions.length > 0 ? (
              transactions.map((tx) => {
                const style = getTransactionItemStyle(tx.type);
                const isPositive = tx.amount > 0;

                return (
                  <div key={tx.id} className="p-4 bg-white border border-slate-200/55 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl shrink-0 ${style.iconBg}`}>
                        {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                      <div className="text-left">
                        <span className="font-bold text-slate-800 text-xs block leading-tight">{style.label}</span>
                        <span className="text-[10px] text-slate-400 block font-semibold mt-0.5">
                          #{tx.reference} • {tx.date}
                        </span>
                      </div>
                    </div>

                    <span className={`text-xs font-black shrink-0 ${isPositive ? "text-emerald-600" : "text-amber-600"}`}>
                      {isPositive ? "+" : ""}{tx.amount.toFixed(2)} EUR
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="bg-white border rounded-2xl p-6 text-center text-slate-400 text-xs">
                Aucune transaction récente sur ce portefeuille.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* ==========================================
          POPUP MODAL: Deposit fund/Recharger
          ========================================== */}
      {showDeposit && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-6 space-y-5 animate-in slide-in-from-bottom duration-250">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight pb-2 border-b">
              Recharger le solde Roche Xpress
            </h2>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-650 text-xs flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div className="text-left space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Montant à recharger (€)</label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full text-base font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                  placeholder="50"
                />
              </div>

              {/* Cameroon regional Mobile Money options checkin details */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Passerelle de paiement</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`py-2 border text-xs font-semibold rounded-xl flex flex-col items-center justify-center gap-0.5 ${
                      paymentMethod === "card" ? "border-emerald-500 bg-emerald-50/50 text-emerald-800" : "border-slate-200 text-slate-500"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Carte Bancaire (Stripe)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("momo")}
                    className={`py-2 border text-xs font-semibold rounded-xl flex flex-col items-center justify-center gap-0.5 ${
                      paymentMethod === "momo" ? "border-emerald-500 bg-emerald-50/50 text-emerald-800" : "border-slate-200 text-slate-500"
                    }`}
                  >
                    <Coins className="w-4 h-4" />
                    <span>Mobile Money (CM)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeposit(false)}
                  className="py-3 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {isSubmitting ? "Traitement..." : "Confirmer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          POPUP MODAL: Withdraw funds/Retirer
          ========================================== */}
      {showWithdraw && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-6 space-y-5">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight pb-2 border-b">
              Retirer des fonds
            </h2>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-650 text-xs flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div className="text-left space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Montant à retirer (€)</label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full text-base font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                  placeholder="50"
                  max={walletBalance}
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 block">Canal de versement</label>
                <select className="w-full border border-slate-205 rounded-xl px-3 py-2.5 text-xs font-semibold bg-white">
                  <option value="orange">Orange Money Cameroun (Frais 1,5%)</option>
                  <option value="mtn">MTN MoMo Cameroun (Frais 1,5%)</option>
                  <option value="bank">RIB / Virement bancaire (Délai 2 jours)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWithdraw(false)}
                  className="py-3 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {isSubmitting ? "Traitement..." : "Confirmer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
