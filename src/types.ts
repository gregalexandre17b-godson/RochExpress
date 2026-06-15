/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "sender" | "carrier" | "both" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: UserRole;
  verifiedLevel: 1 | 2 | 3;
  badges: string[]; // e.g. ["Membre Vérifié", "Éco-Champion", "Voyageur Fréquent"]
  walletBalance: number;
  totalGains: number;
  totalDeliveries: number;
  ratingAverage: number;
}

export type TransportMode = "AVION" | "VOITURE" | "BUS" | "TRAIN";
export type CapacityVolume = "PETIT" | "MOYEN" | "GRAND";

export interface TripDeclaration {
  id: string;
  userId: string;
  user?: UserProfile;
  departure: string;
  arrival: string;
  departureDate: string;
  departureTime: string;
  flexible: boolean;
  mode: TransportMode;
  capacity: CapacityVolume;
  priceSuggestedMin: number;
  priceSuggestedMax: number;
  flightCode?: string; // e.g. AF702 or AF948
}

export type ShipmentStatus = 
  | "PUBLIE"      // Posted by sender
  | "CONFIRME"    // MATCH SELECTED, security deposit locked
  | "RECUPERE"    // Loaded by carrier, verified weights
  | "TRANSIT"     // Flight in transit 
  | "PROCHE"      // Carrier near destination
  | "LIVRE";      // Delivered and confirmed

export interface Shipment {
  id: string;
  senderId: string;
  sender?: UserProfile;
  carrierId?: string;
  carrier?: UserProfile;
  departure: string;
  arrival: string;
  desiredDate: string;
  desiredTime?: string;
  flexibilityDays?: number;
  
  // Package description
  contentType: string; // e.g., "Documents", "Vêtements", "Électronique"
  volume: CapacityVolume;
  weight: number; // in kg
  actualWeight?: number; // Verified at pickup
  description: string;
  declaredValue: number; // in EUR
  isFragile: boolean;
  isInsured: boolean;
  priceOffered: number; // in EUR
  
  status: ShipmentStatus;
  trackingNumber: string; // e.g. RX-8829, RX-45892
  
  // Photos at different stages
  senderPhotos: string[]; // Step 3 photos
  carrierPhotos?: string[]; // Checked in photos
  deliveryPhoto?: string;
  
  // Ratings given by sender after delivery
  ratingScore?: number;
  ratingTags?: string[]; // ["Ponctuel", "Soin du colis", "Communicatif"]
  ratingFeedback?: string;
  carbonSaved: number; // kg of CO2 avoided
}

export type TransactionType = "DEPOT" | "RETRAIT" | "FRAIS" | "GARANTIE_BLOQUEE" | "LIVRAISON_RECOLTE" | "COMMISSION_RX";

export interface WalletTransaction {
  id: string;
  shipmentId?: string;
  type: TransactionType;
  amount: number; // Positive for income, negative for expense
  date: string;
  reference: string;
}

export interface DirectMessage {
  id: string;
  shipmentId: string;
  senderId: string;
  senderName: string;
  text: string;
  translatedText?: string;
  timestamp: string;
}

export interface Dispute {
  id: string;
  shipmentId: string;
  shipmentCode: string;
  status: "URGENT" | "EN_COURS" | "RESOLU";
  openedAt: string;
  senderName: string;
  senderRating: number;
  carrierName: string;
  carrierRating: number;
  recipientName: string;
  reason: string; // e.g. "Colis endommagé"
  description: string;
  provenance: string; // e.g. "Paris -> Yaoundé"
  valueInPlay: number;
  isInsured: boolean;
  insurancePremium: number;
  logs: string[];
  evidencePhotos: string[];
  resolutionDecision?: string;
}

export interface BackOfficeStats {
  usersCount: number;
  verifiedCarriersCount: number;
  activeShipmentsCount: number;
  monthlyRevenue: number; // in EUR
  co2SavedTotal: number; // in Tons
  totalGaranteesEscrow: number;
  freightWeightVolumeTonnes: number;
  co2SavedKilograms: number;
  activeDisputesCount: number;
  dailyActivities: {
    labels: string[];
    shipments: number[];
    deliveries: number[];
    signups: number[];
  };
  alerts: {
    pendingCarrierVerifications: number;
    activeDisputes: number;
    unresolvedSupportTickets: number;
  };
}
