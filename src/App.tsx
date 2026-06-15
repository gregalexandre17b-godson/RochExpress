/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Home, 
  Search, 
  Plus, 
  Wallet as WalletIcon, 
  ShieldCheck,
  Plane,
  Box,
  X
} from "lucide-react";
import { UserProfile, TripDeclaration, Shipment } from "./types";

// Import modular components
import OnboardingView from "./components/OnboardingView";
import DashboardView from "./components/DashboardView";
import PublishTripView from "./components/PublishTripView";
import PublishShipmentView from "./components/PublishShipmentView";
import MatchingListView from "./components/MatchingListView";
import WalletView from "./components/WalletView";
import ShipmentTrackingView from "./components/ShipmentTrackingView";
import CheckinVerificationView from "./components/CheckinVerificationView";
import ChatView from "./components/ChatView";
import DisputeManagementView from "./components/DisputeManagementView";
import AdminDashboardView from "./components/AdminDashboardView";

type CurrentView = 
  | "onboarding"
  | "dashboard"
  | "publish_trip"
  | "publish_shipment"
  | "matching_list"
  | "wallet"
  | "shipment_tracking"
  | "checkin_verification"
  | "chat"
  | "dispute"
  | "admin_dashboard";

export default function App() {
  const [currentView, setCurrentView] = useState<CurrentView>("onboarding");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTrips, setActiveTrips] = useState<TripDeclaration[]>([]);
  const [activeShipments, setActiveShipments] = useState<Shipment[]>([]);
  
  // Selected IDs for detailed focus views
  const [selectedShipmentId, setSelectedShipmentId] = useState<string>("");
  
  // Modal state for floating "+" button choice
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  // Sync profile and list stats on boot & view changes
  const reloadDataAndProfile = async () => {
    try {
      const profileRes = await fetch("/api/profile");
      if (profileRes.ok) {
        setUser(await profileRes.json());
      }

      const tripsRes = await fetch("/api/trips");
      if (tripsRes.ok) {
        setActiveTrips(await tripsRes.json());
      }

      const shipmentsRes = await fetch("/api/shipments");
      if (shipmentsRes.ok) {
        setActiveShipments(await shipmentsRes.json());
      }
    } catch (err) {
      console.error("Error communicating with backend Express API", err);
    }
  };

  useEffect(() => {
    reloadDataAndProfile();
  }, []);

  // Sync again when transitioning back to core panels
  useEffect(() => {
    if (["dashboard", "wallet", "admin_dashboard"].includes(currentView)) {
      reloadDataAndProfile();
    }
  }, [currentView]);

  const handlePublishShipmentSuccess = (id: string) => {
    setSelectedShipmentId(id);
    setCurrentView("matching_list");
    reloadDataAndProfile();
  };

  const getActiveShipmentObject = (): Shipment | undefined => {
    return activeShipments.find(s => s.id === selectedShipmentId);
  };

  if (!user) {
    return (
      <div className="flex h-screen bg-slate-900 justify-center items-center text-white" id="app-loading-screen">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <span className="text-xs font-bold tracking-widest text-emerald-400 block uppercase">
            Initialisation Roche Xpress
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex justify-center bg-slate-900 overflow-hidden font-sans">
      
      {/* Simulation enclosure mock shell casing mimicking a mobile/desktop responsive frame */}
      <div className="w-full max-w-md h-full bg-slate-50 flex flex-col relative shadow-2xl relative" id="application-device-container">
        
        {/* VIEW ROUTER BODY */}
        <div className="flex-1 overflow-hidden relative" id="viewport-body">
          
          {currentView === "onboarding" && (
            <OnboardingView 
              onStart={() => setCurrentView("dashboard")} 
              onGoToAdmin={() => setCurrentView("admin_dashboard")}
            />
          )}

          {currentView === "dashboard" && (
            <DashboardView
              user={user}
              activeTrips={activeTrips}
              activeShipments={activeShipments}
              onDeclareTrip={() => setCurrentView("publish_trip")}
              onAnnounceShipment={() => setCurrentView("publish_shipment")}
              onSelectShipment={(id) => {
                setSelectedShipmentId(id);
                setCurrentView("shipment_tracking");
              }}
              onOpenWallet={() => setCurrentView("wallet")}
              onOpenChat={(id) => {
                setSelectedShipmentId(id);
                setCurrentView("chat");
              }}
            />
          )}

          {currentView === "publish_trip" && (
            <PublishTripView
              onBack={() => setCurrentView("dashboard")}
              onPublishSuccess={() => setCurrentView("dashboard")}
            />
          )}

          {currentView === "publish_shipment" && (
            <PublishShipmentView
              onBack={() => setCurrentView("dashboard")}
              onPublishSuccess={handlePublishShipmentSuccess}
            />
          )}

          {currentView === "matching_list" && (
            <MatchingListView
              shipmentId={selectedShipmentId}
              onBack={() => {
                // If it was just published, go back to dashboard. Otherwise tracking.
                setCurrentView("dashboard");
              }}
              onCarrierSelected={(carrierId) => {
                setCurrentView("dashboard");
              }}
            />
          )}

          {currentView === "wallet" && (
            <WalletView
              onBack={() => setCurrentView("dashboard")}
              walletBalance={user.walletBalance}
              onBalanceUpdated={reloadDataAndProfile}
            />
          )}

          {currentView === "shipment_tracking" && getActiveShipmentObject() && (
            <ShipmentTrackingView
              shipment={getActiveShipmentObject()!}
              currentUser={user}
              onBack={() => setCurrentView("dashboard")}
              onFindVoyageur={() => setCurrentView("matching_list")}
              onOpenCheckin={() => setCurrentView("checkin_verification")}
              onOpenChat={() => setCurrentView("chat")}
              onOpenDispute={() => setCurrentView("dispute")}
              onRefreshShipment={reloadDataAndProfile}
            />
          )}

          {currentView === "checkin_verification" && getActiveShipmentObject() && (
            <CheckinVerificationView
              shipmentId={selectedShipmentId}
              declaredWeight={getActiveShipmentObject()!.weight || 3.5}
              onBack={() => setCurrentView("shipment_tracking")}
              onCheckinSuccess={() => setCurrentView("shipment_tracking")}
            />
          )}

          {currentView === "chat" && (
            <ChatView
              shipmentId={selectedShipmentId || "RX-MAIN-DEMO"}
              sender={user}
              onBack={() => {
                if (selectedShipmentId) setCurrentView("shipment_tracking");
                else setCurrentView("dashboard");
              }}
            />
          )}

          {currentView === "dispute" && (
            <DisputeManagementView
              shipmentId={selectedShipmentId || "RX-MAIN-DEMO"}
              onBack={() => setCurrentView("shipment_tracking")}
              onDisputeResolved={() => {
                setCurrentView("shipment_tracking");
                reloadDataAndProfile();
              }}
            />
          )}

          {currentView === "admin_dashboard" && (
            <AdminDashboardView
              onBack={() => setCurrentView("dashboard")}
              onAuditDispute={(id) => {
                setSelectedShipmentId(id);
                setCurrentView("dispute");
              }}
            />
          )}

        </div>

        {/* BOTTOM GLOBAL FLOATING DUAL NAVIGATION BAR (Screenshot 1 alignment) */}
        {currentView !== "onboarding" && (
          <div className="bg-white border-t border-slate-100 flex items-center justify-between px-6 py-3 relative shrink-0 z-45" id="nav-footer-panel">
            
            {/* Tab: Home */}
            <button
              onClick={() => setCurrentView("dashboard")}
              className={`flex flex-col items-center gap-1 cursor-pointer transition ${
                currentView === "dashboard" ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"
              }`}
              id="footer-tab-home"
            >
              <Home className="w-5 h-5" />
              <span className="text-[9px] font-bold">Accueil</span>
            </button>

            {/* Tab: Search opportunities */}
            <button
              onClick={() => {
                // If there are shipments, go to the first matched list, or simulate action
                if (activeShipments.length > 0) {
                  setSelectedShipmentId(activeShipments[0].id);
                  setCurrentView("matching_list");
                } else {
                  setCurrentView("dashboard");
                }
              }}
              className={`flex flex-col items-center gap-1 cursor-pointer transition ${
                currentView === "matching_list" ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"
              }`}
              id="footer-tab-search"
            >
              <Search className="w-5 h-5" />
              <span className="text-[9px] font-bold">Opportunités</span>
            </button>

            {/* Float + Center Action trigger */}
            <div className="relative -top-5" id="center-float-cta-block">
              <button
                type="button"
                id="btn-footer-float-plus"
                onClick={() => setShowPlusMenu(!showPlusMenu)}
                className={`w-13 h-13 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer ${
                  showPlusMenu ? "bg-slate-800 rotate-45" : "bg-emerald-500 shadow-emerald-55/35"
                }`}
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>

            {/* Tab: Wallet */}
            <button
              onClick={() => setCurrentView("wallet")}
              className={`flex flex-col items-center gap-1 cursor-pointer transition ${
                currentView === "wallet" ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"
              }`}
              id="footer-tab-wallet"
            >
              <WalletIcon className="w-5 h-5" />
              <span className="text-[9px] font-bold">Solde</span>
            </button>

            {/* Tab: Supervision */}
            <button
              onClick={() => setCurrentView("admin_dashboard")}
              className={`flex flex-col items-center gap-1 cursor-pointer transition ${
                currentView === "admin_dashboard" ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"
              }`}
              id="footer-tab-supervision"
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[9px] font-bold">Supervision</span>
            </button>

          </div>
        )}

        {/* PLUS FLOATING DRAWER MENU POPUP */}
        {showPlusMenu && (
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] z-50 flex items-end justify-center p-4">
            <div className="bg-white w-full rounded-3xl p-6 space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-200">
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Quelle action réaliser ?
                </span>
                <button 
                  className="p-1 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPlusMenu(false)}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3" id="plus-menu-choices">
                
                {/* Choice 1: Publish trip */}
                <button
                  type="button"
                  onClick={() => {
                    setShowPlusMenu(false);
                    setCurrentView("publish_trip");
                  }}
                  className="p-4 bg-slate-50 border border-slate-150 hover:bg-emerald-50 hover:border-emerald-200 rounded-2xl flex flex-col items-center text-center gap-2 transition"
                >
                  <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
                    <Plane className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 block">Déclarer un trajet</span>
                  <span className="text-[9px] text-slate-450 block leading-tight">Voyagez en monétisant l'espace vide</span>
                </button>

                {/* Choice 2: Publish parcel shipment */}
                <button
                  type="button"
                  onClick={() => {
                    setShowPlusMenu(false);
                    setCurrentView("publish_shipment");
                  }}
                  className="p-4 bg-slate-50 border border-slate-150 hover:bg-indigo-50 hover:border-indigo-200 rounded-2xl flex flex-col items-center text-center gap-2 transition"
                >
                  <div className="p-2.5 bg-indigo-100 text-indigo-800 rounded-xl">
                    <Box className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 block">Publier un colis</span>
                  <span className="text-[9px] text-slate-450 block leading-tight">Envoyez des objets sous séquestre sécurisé</span>
                </button>

              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
