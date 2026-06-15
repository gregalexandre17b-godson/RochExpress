/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  UserProfile, 
  TripDeclaration, 
  Shipment, 
  WalletTransaction, 
  DirectMessage, 
  Dispute,
  BackOfficeStats
} from "./src/types.js";

// Initialize Gemini API securely from server-side environment
const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = geminiApiKey && geminiApiKey !== "MY_GEMINI_API_KEY" ? new GoogleGenAI({
  apiKey: geminiApiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// ==========================================
// IN-MEMORY COMPREHENSIVE REPOSITORY/DATABASE
// ==========================================

// Initial Users
const users: Record<string, UserProfile> = {
  "marcl": {
    id: "marcl",
    name: "Marc L.",
    email: "marc.l@gmail.com",
    phone: "+33 6 12 34 56 78",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    role: "both",
    verifiedLevel: 2,
    badges: ["Membre Vérifié", "Identité Confirmée", "Voyageur Fréquent", "Top Transporteur"],
    walletBalance: 145.80,
    totalGains: 145.0,
    totalDeliveries: 12,
    ratingAverage: 4.8
  },
  "yannicke": {
    id: "yannicke",
    name: "Yannick E.",
    email: "yannick.e@rocheexpress.com",
    phone: "+33 6 88 12 43 99",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    role: "carrier",
    verifiedLevel: 2,
    badges: ["Membre Vérifié", "Identité Confirmée"],
    walletBalance: 250.00,
    totalGains: 450.0,
    totalDeliveries: 18,
    ratingAverage: 4.5
  },
  "sarahk": {
    id: "sarahk",
    name: "Sarah K.",
    email: "sarah.k@gmail.com",
    phone: "+32 460 22 11 33",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    role: "both",
    verifiedLevel: 3,
    badges: ["Membre Vérifié", "Identité Confirmée", "Profil Premium", "Éco-Champion"],
    walletBalance: 320.00,
    totalGains: 1050.0,
    totalDeliveries: 42,
    ratingAverage: 4.9
  },
  "marclefebvre": {
    id: "marclefebvre",
    name: "Marc Lefebvre",
    email: "marc.lefebvre@gmail.com",
    phone: "+33 7 45 67 11 22",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    role: "carrier",
    verifiedLevel: 3,
    badges: ["Membre Vérifié", "Identité Confirmée", "Profil Premium", "Éco-Expert"],
    walletBalance: 88.00,
    totalGains: 1200.0,
    totalDeliveries: 12,
    ratingAverage: 4.9
  },
  "sender_user": {
    id: "sender_user",
    name: "Marc L.", // The user plays both role. In sender views, they see "Bonjour, Marc !"
    email: "marc.l@gmail.com",
    phone: "+33 6 12 34 56 78",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    role: "both",
    verifiedLevel: 2,
    badges: ["Membre Vérifié", "Identité Confirmée", "Voyageur Fréquent"],
    walletBalance: 145.80,
    totalGains: 145.0,
    totalDeliveries: 12,
    ratingAverage: 4.8
  }
};

// Initial Trips (Voyages déclarés)
let trips: TripDeclaration[] = [
  {
    id: "TRIP-101",
    userId: "marcl",
    departure: "Paris, France",
    arrival: "Yaoundé, Cameroun",
    departureDate: "2026-06-22",
    departureTime: "14:30",
    flexible: true,
    mode: "AVION",
    capacity: "MOYEN",
    priceSuggestedMin: 18,
    priceSuggestedMax: 25,
    flightCode: "AF948"
  },
  {
    id: "TRIP-102",
    userId: "sarahk",
    departure: "Paris (ORY)",
    arrival: "Douala (DLA)",
    departureDate: "2026-06-24",
    departureTime: "10:15",
    flexible: false,
    mode: "AVION",
    capacity: "GRAND",
    priceSuggestedMin: 22,
    priceSuggestedMax: 35,
    flightCode: "SN312"
  },
  {
    id: "TRIP-103",
    userId: "yannicke",
    departure: "Paris (CDG)",
    arrival: "Yaoundé (NSI)",
    departureDate: "2026-06-30",
    departureTime: "22:00",
    flexible: true,
    mode: "AVION",
    capacity: "PETIT",
    priceSuggestedMin: 15,
    priceSuggestedMax: 22,
    flightCode: "AF702"
  }
];

// Initial Shipments (Expéditions)
let shipments: Shipment[] = [
  {
    id: "RX-8829",
    senderId: "sender_user",
    carrierId: "marclefebvre",
    departure: "Paris, FR",
    arrival: "Abidjan, CI",
    desiredDate: "2026-06-24",
    contentType: "Multimédia",
    volume: "PETIT",
    weight: 1.5,
    description: "iPhone 15 Pro Max (Scellé dans sa boîte d'origine)",
    declaredValue: 1200,
    isFragile: true,
    isInsured: true,
    priceOffered: 45,
    status: "TRANSIT",
    trackingNumber: "RX-8829",
    senderPhotos: ["https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=200"],
    carrierPhotos: ["https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=200"],
    carbonSaved: 1.2
  },
  {
    id: "RX-45892",
    senderId: "sender_user",
    carrierId: "marcl",
    departure: "Paris",
    arrival: "Yaoundé",
    desiredDate: "2026-06-24",
    contentType: "Électronique",
    volume: "MOYEN",
    weight: 3.5,
    actualWeight: 3.8, // Detected delta alert
    description: "Appareil photo numérique Reflex avec objectif",
    declaredValue: 800,
    isFragile: true,
    isInsured: true,
    priceOffered: 25,
    status: "CONFIRME",
    trackingNumber: "RX-45892",
    senderPhotos: ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=300"],
    carrierPhotos: ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=300"],
    carbonSaved: 2.3
  },
  {
    id: "RX-2904",
    senderId: "sender_user",
    carrierId: "marcl",
    departure: "Paris",
    arrival: "Douala",
    desiredDate: "2026-06-12",
    contentType: "Documents",
    volume: "PETIT",
    weight: 0.4,
    description: "Documents officiels d'admission universitaire",
    declaredValue: 100,
    isFragile: false,
    isInsured: false,
    priceOffered: 15,
    status: "RECUPERE",
    trackingNumber: "RX-2904",
    senderPhotos: ["https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&q=80&w=200"],
    carrierPhotos: ["https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&q=80&w=200"],
    carbonSaved: 0.8
  }
];

// Seed Chat with prepopulated messages exactly matching Screen 5 of user request
let chatMessages: DirectMessage[] = [
  {
    id: "MSG-1",
    shipmentId: "RX-2904",
    senderId: "marcl",
    senderName: "Marc L.",
    text: "Bonjour, je peux prendre votre colis pour Douala. Je pars ce vendredi.",
    translatedText: "Hello, I can carry your package to Douala. I leave this Friday.",
    timestamp: "2026-06-14T14:02:00-07:00"
  },
  {
    id: "MSG-2",
    shipmentId: "RX-2904",
    senderId: "sender_user",
    senderName: "Marc L. (Expéditeur)", // Sender acts as primary user
    text: "Super ! Est-il possible de se voir à l'aéroport CDG pour la remise ?",
    translatedText: "Great! Is it possible to meet at CDG airport for the dropoff?",
    timestamp: "2026-06-14T14:05:00-07:00"
  },
  {
    id: "MSG-3",
    shipmentId: "RX-2904",
    senderId: "marcl",
    senderName: "Marc L.",
    text: "Oui, c'est parfait. Je serai au Terminal 2E vers 15h. Pouvez-vous m'envoyer une photo du colis ?",
    translatedText: "Yes, that's perfect. I will be at Terminal 2E around 3pm. Can you send me a photo of the package?",
    timestamp: "2026-06-14T14:08:00-07:00"
  }
];

// Initial Transactions (aligning with Wallet history from Screenshot 3)
let transactions: WalletTransaction[] = [
  {
    id: "TX-45892",
    shipmentId: "RX-45892",
    type: "LIVRAISON_RECOLTE",
    amount: 12.50, // Gains for Marc L
    date: "Aujourd'hui, 14:20",
    reference: "RX-45892"
  },
  {
    id: "TX-33210",
    shipmentId: "RX-8829",
    type: "FRAIS",
    amount: -36.70, // Sending cost
    date: "12 Oct 2023",
    reference: "RX-33210"
  },
  {
    id: "TX-11002",
    type: "DEPOT",
    amount: 50.00, // Topup card
    date: "10 Oct 2023",
    reference: "TX-11002"
  }
];

// Initial Disputes (matching Dispute manager screen and Cahier des Charges Page 12)
let disputes: Dispute[] = [
  {
    id: "LIT-2026-0012",
    shipmentId: "RX250110-0087",
    shipmentCode: "RX-0087",
    status: "URGENT",
    openedAt: "14/01/2026, 08:15",
    senderName: "Marie DUPONT",
    senderRating: 4.7,
    carrierName: "Jean ESSONO",
    carrierRating: 4.8,
    recipientName: "Paul MANGA",
    reason: "Colis endommagé",
    description: "Le colis est arrivé ouvert, il manque 2 articles (vêtements). L'emballage était clairement forcé.",
    provenance: "Paris ➔ Yaoundé",
    valueInPlay: 200,
    isInsured: true,
    insurancePremium: 25,
    evidencePhotos: [
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=300",
      "https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&q=80&w=300"
    ],
    logs: [
      "14/01/2026, 08:15 - Litige ouvert par Marie DUPONT",
      "14/01/2026, 10:30 - Preuves photos déposées par Paul MANGA",
      "14/01/2026, 11:00 - Note de Jean: 'Le colis était en parfait état lors de l'enregistrement, j'ai une preuve.'"
    ]
  }
];

// Helper to calculate geographical similarity / detour score
function computeGeographicalScore(shipmentDep: string, shipmentArr: string, tripDep: string, tripArr: string): number {
  const norm = (s: string) => s.toLowerCase().trim().replace(/[.,-\s()]/g, "");
  const sD = norm(shipmentDep);
  const sA = norm(shipmentArr);
  const tD = norm(tripDep);
  const tA = norm(tripArr);

  // Exact matches
  if (sD === tD && sA === tA) return 100;

  // Partial match or corridors (e.g. airport matches)
  const isS_Paris = sD.includes("paris") || sD.includes("cdg") || sD.includes("ory");
  const isT_Paris = tD.includes("paris") || tD.includes("cdg") || tD.includes("ory");
  const isS_Cameroun = sA.includes("yaounde") || sA.includes("nsi") || sA.includes("douala") || sA.includes("dla") || sA.includes("cameroun");
  const isT_Cameroun = tA.includes("yaounde") || tA.includes("nsi") || tA.includes("douala") || tA.includes("dla") || tA.includes("cameroun");

  if (isS_Paris && isT_Paris && isS_Cameroun && isT_Cameroun) {
    if (sA.includes("yaounde") && tA.includes("douala")) {
      // Detour is 200km on a 5000km route which is ~4% detour (Score 100)
      return 95;
    }
    return 80; // Good overlap
  }

  // Fallback default similarity
  if (sD.substring(0, 3) === tD.substring(0, 3) || sA.substring(0,3) === tA.substring(0,3)) {
    return 65; // acceptable matching detour
  }

  return 40; // low score
}

// Helper to calculate temporal similarity score (OCR Page 13)
function computeTemporalScore(shipmentDateStr: string, tripDateStr: string): number {
  try {
    const sDate = new Date(shipmentDateStr);
    const tDate = new Date(tripDateStr);
    const deltaMs = Math.abs(sDate.getTime() - tDate.getTime());
    const deltaDays = Math.ceil(deltaMs / (1000 * 60 * 60 * 24));

    if (deltaDays === 0) return 100;
    if (deltaDays <= 1) return 85;
    if (deltaDays <= 2) return 70;
    if (deltaDays <= 7) return 50;
    return 0; // Rejected
  } catch (e) {
    return 70;
  }
}

// Initialize server function definition
async function run() {
  const app = express();
  app.use(express.json());

  // Helper function to inject full detail into Shipments
  const getEnrichedShipment = (ship: Shipment): Shipment => {
    return {
      ...ship,
      sender: users[ship.senderId] || users["sender_user"],
      carrier: ship.carrierId ? users[ship.carrierId] : undefined
    };
  };

  // ==========================================
  // ENDPOINTS - API
  // ==========================================

  // Users Management
  app.get("/api/users/current", (req, res) => {
    res.json(users["sender_user"]);
  });

  app.get("/api/profile", (req, res) => {
    res.json(users["sender_user"]);
  });

  app.put("/api/users/current", (req, res) => {
    const curr = users["sender_user"];
    const update = req.body;
    Object.assign(curr, update);
    res.json(curr);
  });

  // Get list of all registered users
  app.get("/api/users", (req, res) => {
    res.json(Object.values(users));
  });

  // Admin Verification of Carrier (Approve Carrier identity)
  app.post("/api/admin/verify-carrier/:id", (req, res) => {
    const { id } = req.params;
    const user = users[id];
    if (user) {
      user.verifiedLevel = 2; // Identity verified
      if (!user.badges.includes("Identité Confirmée")) {
        user.badges.push("Identité Confirmée");
      }
      res.json({ success: true, user });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  // Declare high fidelity dynamic trips
  app.get("/api/trips", (req, res) => {
    const enrichedTrips = trips.map(t => ({
      ...t,
      user: users[t.userId] || users["marcl"]
    }));
    res.json(enrichedTrips);
  });

  app.post("/api/trips", (req, res) => {
    const { departure, arrival, departureDate, departureTime, flexible, mode, capacity } = req.body;
    
    const newTrip: TripDeclaration = {
      id: "TRIP-" + Math.floor(Math.random() * 900 + 100),
      userId: "sender_user", // Set current user as creator
      departure: departure || "Paris, France",
      arrival: arrival || "Yaoundé, Cameroun",
      departureDate: departureDate || "2026-06-25",
      departureTime: departureTime || "12:00",
      flexible: flexible || false,
      mode: mode || "AVION",
      capacity: capacity || "MOYEN",
      priceSuggestedMin: 18,
      priceSuggestedMax: 25,
      flightCode: "AF" + Math.floor(Math.random() * 900 + 100)
    };

    trips.unshift(newTrip);
    res.status(201).json({ ...newTrip, user: users["sender_user"] });
  });

  // Shipments API
  app.get("/api/shipments", (req, res) => {
    res.json(shipments.map(getEnrichedShipment));
  });

  app.get("/api/shipments/:id", (req, res) => {
    const ship = shipments.find(s => s.id === req.params.id);
    if (ship) {
      res.json(getEnrichedShipment(ship));
    } else {
      res.status(404).json({ error: "Shipment not found" });
    }
  });

  // Post dynamic package publication
  app.post("/api/shipments", (req, res) => {
    const data = req.body;
    
    const newShip: Shipment = {
      id: "RX-" + Math.floor(Math.random() * 90000 + 10000),
      senderId: "sender_user",
      departure: data.departure || "Paris, France",
      arrival: data.arrival || "Douala, Cameroun",
      desiredDate: data.desiredDate || "2026-06-25",
      contentType: data.contentType || "Documents",
      volume: data.volume || "MOYEN",
      weight: parseFloat(data.weight) || 1.5,
      description: data.description || "Colis non spécifié",
      declaredValue: parseFloat(data.declaredValue) || 100,
      isFragile: !!data.isFragile,
      isInsured: !!data.isInsured,
      priceOffered: parseFloat(data.priceOffered) || 25,
      status: "PUBLIE",
      trackingNumber: "RX-" + Math.floor(Math.random() * 90000 + 10000),
      senderPhotos: data.photos || [
        "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=200"
      ],
      carbonSaved: Math.round(((parseFloat(data.weight) || 1.5) * 0.6) * 10) / 10
    };

    shipments.unshift(newShip);
    res.status(201).json(getEnrichedShipment(newShip));
  });

  // Algorithme de compatibilité (Cahier des charges Page 13 & 14)
  app.get("/api/matches/:shipmentId", (req, res) => {
    const { shipmentId } = req.params;
    const shipment = shipments.find(s => s.id === shipmentId);
    
    if (!shipment) {
      return res.status(404).json({ error: "Shipment not found" });
    }

    // Match against trips from other users
    const results = trips
      .filter(t => t.userId !== shipment.senderId)
      .map(trip => {
        const carrier = users[trip.userId] || users["marcl"];
        
        // 1. Geographic detour score (40%)
        const sGeo = computeGeographicalScore(shipment.departure, shipment.arrival, trip.departure, trip.arrival);

        // 2. Temporal date proximity score (30%)
        const sTemp = computeTemporalScore(shipment.desiredDate, trip.departureDate);

        // 3. Capacity volume match score (20%)
        // PETIT size fits MOYEN, GRAND and PETIT. MOYEN fits MOYEN and GRAND. GRAND only fits GRAND.
        const volOrder = { "PETIT": 1, "MOYEN": 2, "GRAND": 3 };
        const shipSizeOrder = volOrder[shipment.volume] || 2;
        const tripSizeOrder = volOrder[trip.capacity] || 2;
        const sCap = tripSizeOrder >= shipSizeOrder ? 100 : 30;

        // 4. Carrier Trust & reliability score (10%)
        // Score_confiance = (Note_moyenne * 0.6 + Tx_réussite * 0.3 + Ancienneté * 0.1) scaled over 100
        const ratingRatio = carrier.ratingAverage / 5; // e.g. 0.96
        const sReliable = Math.round(((ratingRatio * 0.6) + (0.95 * 0.3) + (0.8 * 0.1)) * 100);

        // Global Compatibility Weighted Aggregation Formula (Cahier des charges 4.1.2)
        const globalScore = Math.round((sGeo * 0.4) + (sTemp * 0.3) + (sCap * 0.2) + (sReliable * 0.1));

        return {
          trip,
          carrier,
          geoScore: sGeo,
          tempScore: sTemp,
          capScore: sCap,
          trustScore: sReliable,
          compatibilityScore: globalScore
        };
      })
      // Threshold rating >= 60% as defined in page 14
      .filter(m => m.compatibilityScore >= 60)
      .sort((a,b) => b.compatibilityScore - a.compatibilityScore);

    res.json(results);
  });

  // Select match carrier and lock safety deposit funds
  app.post("/api/shipments/:id/select-carrier", (req, res) => {
    const { id } = req.params;
    const { carrierId } = req.body;
    
    const shipment = shipments.find(s => s.id === id);
    const carrier = users[carrierId];
    const sender = users["sender_user"];

    if (!shipment) return res.status(404).json({ error: "Shipment not found" });
    if (!carrier) return res.status(404).json({ error: "Carrier not found" });

    if (sender.walletBalance < shipment.priceOffered) {
      return res.status(400).json({ error: "Provision du portefeuille insuffisante" });
    }

    // Set carrier and lock status
    shipment.carrierId = carrierId;
    shipment.status = "CONFIRME";

    // Deduct secure funds
    sender.walletBalance -= shipment.priceOffered;
    
    // Log escrow transaction
    transactions.unshift({
      id: "TX-" + Math.floor(Math.random() * 90000 + 10000),
      shipmentId: shipment.id,
      type: "GARANTIE_BLOQUEE",
      amount: -shipment.priceOffered,
      date: "Aujourd'hui, " + new Date().toLocaleTimeString("fr-FR", {hour: '2-digit', minute:'2-digit'}),
      reference: shipment.trackingNumber
    });

    res.json({ success: true, shipment: getEnrichedShipment(shipment), sender });
  });

  // Carrier validation process & photos, check-in weight (Screenshot 4)
  app.post("/api/shipments/:id/checkout-weight", (req, res) => {
    const { id } = req.params;
    const { actualWeight, carrierPhotos } = req.body;
    const shipment = shipments.find(s => s.id === id);

    if (!shipment) return res.status(404).json({ error: "Shipment not found" });

    shipment.actualWeight = parseFloat(actualWeight) || shipment.weight;
    shipment.carrierPhotos = carrierPhotos || shipment.senderPhotos;
    shipment.status = "RECUPERE";

    res.json({ success: true, shipment: getEnrichedShipment(shipment) });
  });

  // Transit progression updates (Simulating real time step checkins)
  app.post("/api/shipments/:id/update-status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const shipment = shipments.find(s => s.id === id);

    if (!shipment) return res.status(404).json({ error: "Shipment not found" });
    shipment.status = status;

    res.json({ success: true, shipment: getEnrichedShipment(shipment) });
  });

  app.post("/api/shipments/:id/transit", (req, res) => {
    const { id } = req.params;
    const shipment = shipments.find(s => s.id === id);

    if (!shipment) return res.status(404).json({ error: "Shipment not found" });
    shipment.status = "TRANSIT";

    res.json({ success: true, shipment: getEnrichedShipment(shipment) });
  });

  // Final confirmation of successful delivery, release escrows and add ecolink badges (Screenshot 5)
  app.post("/api/shipments/:id/deliver", (req, res) => {
    const { id } = req.params;
    const { score, feedback, tags } = req.body;
    const shipment = shipments.find(s => s.id === id);

    if (!shipment) return res.status(404).json({ error: "Shipment not found" });

    shipment.status = "LIVRE";
    shipment.ratingScore = score || 5;
    shipment.ratingFeedback = feedback || "";
    shipment.ratingTags = tags || ["Ponctuel"];

    // Release payment to carrier
    const carrier = users[shipment.carrierId || "marcl"];
    if (carrier) {
      carrier.walletBalance += shipment.priceOffered;
      carrier.totalDeliveries += 1;
      carrier.totalGains += shipment.priceOffered;
      
      // Calculate running average
      carrier.ratingAverage = Math.round(((carrier.ratingAverage * 9) + (score || 5)) / 10 * 10) / 10;
      
      // Update eco metrics and badges
      const currentEcoCarbon = parseFloat(shipment.carbonSaved.toString()) || 1.2;
      
      // Log delivery settlement
      transactions.unshift({
        id: "TX-" + Math.floor(Math.random() * 90000 + 10000),
        shipmentId: shipment.id,
        type: "LIVRAISON_RECOLTE",
        amount: shipment.priceOffered,
        date: "Aujourd'hui, En confirmation",
        reference: shipment.trackingNumber
      });
    }

    res.json({ success: true, shipment: getEnrichedShipment(shipment) });
  });

  // Wallet Actions (Deposit / Withdraw funds)
  app.get("/api/wallet/transactions", (req, res) => {
    res.json(transactions);
  });

  app.post("/api/wallet/deposit", (req, res) => {
    const { amount } = req.body;
    const user = users["sender_user"];
    const depAmt = parseFloat(amount) || 0;
    
    user.walletBalance += depAmt;

    const tx: WalletTransaction = {
      id: "TX-" + Math.floor(Math.random() * 90000 + 10000),
      type: "DEPOT",
      amount: depAmt,
      date: "Aujourd'hui, Recharge",
      reference: "TX-" + Math.floor(Math.random() * 90000 + 10000)
    };
    transactions.unshift(tx);

    res.json({ success: true, balance: user.walletBalance, transactions });
  });

  app.post("/api/wallet/withdraw", (req, res) => {
    const { amount } = req.body;
    const user = users["sender_user"];
    const witAmt = parseFloat(amount) || 0;

    if (user.walletBalance < witAmt) {
      return res.status(400).json({ error: "Solde insuffisant" });
    }

    user.walletBalance -= witAmt;

    const tx: WalletTransaction = {
      id: "TX-" + Math.floor(Math.random() * 90000 + 10000),
      type: "RETRAIT",
      amount: -witAmt,
      date: "Aujourd'hui, Retrait",
      reference: "TX-" + Math.floor(Math.random() * 90000 + 10000)
    };
    transactions.unshift(tx);

    res.json({ success: true, balance: user.walletBalance, transactions });
  });

  // Chat/Messaging API with dynamic Gemini assistant fallback (FR-EN translator)
  app.get("/api/chat/:shipmentId", (req, res) => {
    const filtered = chatMessages.filter(m => m.shipmentId === req.params.shipmentId);
    res.json(filtered);
  });

  app.get("/api/chat/messages/:shipmentId", (req, res) => {
    const filtered = chatMessages.filter(m => m.shipmentId === req.params.shipmentId);
    res.json(filtered);
  });

  app.post("/api/chat/messages", async (req, res) => {
    const { shipmentId, senderId, senderName, text } = req.body;

    let translated = "";
    if (ai) {
      try {
        const prompt = `Translate the following text. If French, translate to English. If English, translate to French. Output ONLY the raw translation, nothing else:\n"${text}"`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        translated = result.text?.trim() || "";
      } catch (err) {
        console.warn("Gemini Translation failed, falling back to offline", err);
      }
    }

    if (!translated) {
      const frenchToEng: Record<string, string> = {
        "bonjour": "hello",
        "oui": "yes",
        "super": "great",
        "merci": "thank you",
        "tu pars quand ?": "when are you leaving?"
      };
      const cleaned = text.toLowerCase().trim();
      translated = frenchToEng[cleaned] || `${text} (Translated)`;
    }

    const newMsg: DirectMessage = {
      id: "MSG-" + Date.now(),
      shipmentId: shipmentId || "RX-2904",
      senderId: senderId || "sender_user",
      senderName: senderName || "Marc L.",
      text,
      translatedText: translated,
      timestamp: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    };

    chatMessages.push(newMsg);
    res.status(201).json(newMsg);
  });

  app.post("/api/chat", async (req, res) => {
    const { shipmentId, senderId, senderName, text } = req.body;

    let translated = "";
    if (ai) {
      try {
        const prompt = `Translate the following text. If French, translate to English. If English, translate to French. Output ONLY the raw translation, nothing else:\n"${text}"`;
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        translated = result.text?.trim() || "";
      } catch (err) {
        console.warn("Gemini Translation failed, falling back to offline", err);
      }
    }

    if (!translated) {
      const frenchToEng: Record<string, string> = {
        "bonjour": "hello",
        "oui": "yes",
        "super": "great",
        "merci": "thank you",
        "tu pars quand ?": "when are you leaving?"
      };
      const cleaned = text.toLowerCase().trim();
      translated = frenchToEng[cleaned] || `${text} (Translated)`;
    }

    const newMsg: DirectMessage = {
      id: "MSG-" + Date.now(),
      shipmentId: shipmentId || "RX-2904",
      senderId: senderId || "sender_user",
      senderName: senderName || "Marc L.",
      text,
      translatedText: translated,
      timestamp: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    };

    chatMessages.push(newMsg);
    res.status(201).json(newMsg);
  });

  // Disputes Dashboard API
  app.get("/api/disputes", (req, res) => {
    res.json(disputes);
  });

  app.get("/api/backoffice/disputes", (req, res) => {
    res.json(disputes);
  });

  app.get("/api/disputes/:shipmentId", (req, res) => {
    const { shipmentId } = req.params;
    let dispute = disputes.find(d => d.shipmentId === shipmentId);
    if (!dispute) {
      const shipment = shipments.find(s => s.id === shipmentId);
      const carrier = shipment?.carrierId ? users[shipment.carrierId] : users["marcl"];
      dispute = {
        id: "LIT-" + Math.floor(Math.random() * 9000 + 1000),
        shipmentId: shipmentId,
        shipmentCode: shipment?.trackingNumber || shipmentId,
        status: "EN_COURS",
        openedAt: new Date().toLocaleDateString("fr-FR"),
        senderName: "Marc L.",
        senderRating: 4.8,
        carrierName: carrier?.name || "Yannick E.",
        carrierRating: carrier?.ratingAverage || 4.5,
        recipientName: "Paul MANGA",
        reason: "Constat amiable / Écart ou dommage colis",
        description: `Le colis enregistré présente des réserves de l'expéditeur lors de la remise : ${shipment?.description || "Colis non spécifié"}. Réclamation ouverte pour vérification.`,
        provenance: `${shipment?.departure || "Paris"} ➔ ${shipment?.arrival || "Douala"}`,
        valueInPlay: shipment?.declaredValue || 150,
        isInsured: shipment?.isInsured || false,
        insurancePremium: shipment?.isInsured ? 15 : 0,
        evidencePhotos: shipment?.senderPhotos || [
          "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=300"
        ],
        logs: [
          `${new Date().toLocaleDateString("fr-FR")} - Tension ou écriture de litige suite à l'état de livraison.`
        ]
      };
      disputes.push(dispute);
    }
    res.json(dispute);
  });

  // Admin Dispute resolution submit endpoint
  app.post("/api/disputes/:id/resolve", (req, res) => {
    const { id } = req.params;
    const { scoreReason, verdictValue, decision } = req.body;

    const disp = disputes.find(d => d.shipmentId === id || d.id === id);
    if (disp) {
      disp.status = "RESOLU";
      if (decision) {
        disp.resolutionDecision = decision === "SENDER_REFUNDED"
          ? "Remboursement intégral de l'Expéditeur validé."
          : decision === "CARRIER_PAID"
          ? "Fonds débloqués en faveur du Voyageur (Transporteur)."
          : "Résolution amiable 50/50 approuvée.";
      } else {
        disp.resolutionDecision = scoreReason || "Litige réglé par arbitrage. Remboursement approuvé.";
      }
      disp.logs.push(`Arbitrage complété le ${new Date().toLocaleDateString("fr-FR")} : ${disp.resolutionDecision}`);
      
      const shipment = shipments.find(s => s.id === disp.shipmentId);
      if (shipment) {
        shipment.status = "LIVRE";
      }
      res.json({ success: true, dispute: disp });
    } else {
      res.status(404).json({ error: "Dispute not found" });
    }
  });

  // Backoffice global stats for analytical dashboard (Screenshot page 11)
  app.get("/api/admin/metrics", (req, res) => {
    const verifiedCarriers = Object.values(users).filter(u => u.verifiedLevel >= 2).length;
    const stats: BackOfficeStats = {
      usersCount: 2847,
      verifiedCarriersCount: verifiedCarriers,
      activeShipmentsCount: shipments.filter(s => s.status !== "LIVRE").length,
      monthlyRevenue: 3420,
      co2SavedTotal: 1.2,
      totalGaranteesEscrow: shipments
        .filter(s => ["CONFIRME", "TRANSIT", "RECUPERE"].includes(s.status))
        .reduce((sum, s) => sum + (s.priceOffered || 0), 0),
      freightWeightVolumeTonnes: Math.round(shipments.reduce((sum, s) => sum + (s.weight || 0), 0) / 100) / 10,
      co2SavedKilograms: Math.round(shipments.reduce((sum, s) => sum + (s.carbonSaved || 0), 0) * 10) / 10,
      activeDisputesCount: disputes.filter(d => d.status !== "RESOLU").length,
      dailyActivities: {
        labels: ["Expéditions", "Livraisons", "Inscriptions"],
        shipments: [42, 38, 45],
        deliveries: [28, 24, 30],
        signups: [18, 15, 23]
      },
      alerts: {
        pendingCarrierVerifications: Object.values(users).filter(u => u.verifiedLevel === 1).length + 3,
        activeDisputes: disputes.filter(d => d.status !== "RESOLU").length,
        unresolvedSupportTickets: 12
      }
    };
    res.json(stats);
  });

  app.get("/api/backoffice/stats", (req, res) => {
    const verifiedCarriers = Object.values(users).filter(u => u.verifiedLevel >= 2).length;
    const stats: BackOfficeStats = {
      usersCount: 2847,
      verifiedCarriersCount: verifiedCarriers,
      activeShipmentsCount: shipments.filter(s => s.status !== "LIVRE").length,
      monthlyRevenue: 3420,
      co2SavedTotal: 1.2,
      totalGaranteesEscrow: shipments
        .filter(s => ["CONFIRME", "TRANSIT", "RECUPERE"].includes(s.status))
        .reduce((sum, s) => sum + (s.priceOffered || 0), 0),
      freightWeightVolumeTonnes: Math.round(shipments.reduce((sum, s) => sum + (s.weight || 0), 0) / 100) / 10,
      co2SavedKilograms: Math.round(shipments.reduce((sum, s) => sum + (s.carbonSaved || 0), 0) * 10) / 10,
      activeDisputesCount: disputes.filter(d => d.status !== "RESOLU").length,
      dailyActivities: {
        labels: ["Expéditions", "Livraisons", "Inscriptions"],
        shipments: [42, 38, 45],
        deliveries: [28, 24, 30],
        signups: [18, 15, 23]
      },
      alerts: {
        pendingCarrierVerifications: Object.values(users).filter(u => u.verifiedLevel === 1).length + 3,
        activeDisputes: disputes.filter(d => d.status !== "RESOLU").length,
        unresolvedSupportTickets: 12
      }
    };
    res.json(stats);
  });

  // AI-Powered Smart Assistant Pricing consultation (Cahier des charges Page 3 & 13)
  app.post("/api/gemini/pricing-advisor", async (req, res) => {
    const { departure, arrival, weight, volume, declaredValue } = req.body;
    
    if (ai) {
      try {
        const prompt = `You are the chief logistical assistant for Roche Xpress. Advise on a fair peer-to-peer delivery price in Euros for a package moving from ${departure} to ${arrival}.
Weight: ${weight} kg, size classification: ${volume}, declared cargo value: ${declaredValue} EUR.
Calculate the estimated CO2 avoiding rate (roughly distance * 0.25 kg CO2).
Provide a concise 3-line expert proposal emphasizing mutual economy. Write in elegant French keeping values matching traditional P2P savings (around 15 - 50 EUR).`;
        
        const result = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });

        res.json({ advice: result.text || "Suggestion de prix estimée: 18 - 25 EUR." });
      } catch (err) {
        res.json({ advice: "Tarif suggérée par notre barème: 18 - 25 EUR. (Calcul d'empreinte carbone optimisé)" });
      }
    } else {
      // Nice offline heuristic standard estimation suggestions
      const estMin = Math.round(15 + (weight * 2));
      const estMax = Math.round(25 + (weight * 3));
      res.json({ advice: `Roche Xpress recommande un tarif entre ${estMin} EUR et ${estMax} EUR pour ce colis, assurant une économie de 50% par rapport aux services traditionnels d'envoi international.` });
    }
  });

  // ==========================================
  // DEV OR PRODUCTION RUN SERVERS
  // ==========================================

  const PORT = 3000;

  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for real time asset transpilation and live feedback
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production assets from /dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Roche Xpress Server] Running full-stack on http://0.0.0.0:${PORT}`);
  });
}

run().catch((err) => {
  console.error("Critical server bootstrap failure", err);
});
