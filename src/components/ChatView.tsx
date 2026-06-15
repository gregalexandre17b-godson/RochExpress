/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  ArrowLeft, 
  Send, 
  Sparkles, 
  Languages, 
  User, 
  Check, 
  CheckCheck,
  Info 
} from "lucide-react";
import { DirectMessage, UserProfile } from "../types";

interface ChatProps {
  shipmentId: string;
  sender: UserProfile;
  onBack: () => void;
}

export default function ChatView({ shipmentId, sender, onBack }: ChatProps) {
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [partner, setPartner] = useState<{ name: string; avatar: string; role: string }>({
    name: "Marc D. (Voyageur)",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
    role: "Transporteur"
  });
  const [isSending, setIsSending] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/chat/messages/${shipmentId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (err) {
      console.error("Error fetching chat messages", err);
    }
  };

  useEffect(() => {
    fetchMessages();
    // Poll messages every 6 seconds to simulate real-time chat updates
    const interval = setInterval(fetchMessages, 6000);
    return () => clearInterval(interval);
  }, [shipmentId]);

  useEffect(() => {
    // Scroll to bottom when messages load
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsSending(true);
    const textToSend = inputText;
    setInputText("");

    try {
      const response = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipmentId,
          text: textToSend
        })
      });

      if (response.ok) {
        fetchMessages();
      } else {
        console.error("Failed to post message");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Messaging Header */}
      <div className="bg-white px-4 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-30" id="chat-header">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onBack}
            className="p-1 px-2.5 bg-slate-50 border border-slate-150 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5">
            <img 
              src={partner.avatar} 
              alt={partner.name} 
              className="w-10 h-10 rounded-full object-cover border border-slate-100"
              referrerPolicy="no-referrer"
            />
            <div className="text-left">
              <span className="text-sm font-bold text-slate-800 tracking-tight block">
                {partner.name}
              </span>
              <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-wide block">
                {partner.role} • En ligne
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-100 p-1 px-2.5 rounded-full text-[10px] text-indigo-700 font-bold shrink-0">
          <Languages className="w-3.5 h-3.5" />
          <span>Traduction Auto (FR-EN)</span>
        </div>
      </div>

      {/* Info notification panel */}
      <div className="p-3 bg-indigo-50/50 border-b border-indigo-100/50 flex items-start gap-2 text-left" id="chat-eco-info">
        <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-500 leading-tight">
          Roche Xpress intègre une intelligence artificielle traductrice. Vous pouvez parler français, votre interlocuteur anglophone lira en anglais instantanément et inversement.
        </p>
      </div>

      {/* Messaging Bubbles Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4" id="chat-messages-container">
        {messages.length > 0 ? (
          messages.map((msg) => {
            const isMe = msg.senderId === "USER-CURRENT-MOCK" || msg.senderId === sender.id;
            
            return (
              <div 
                key={msg.id} 
                className={`flex flex-col max-w-[80%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
              >
                {/* Bubble Main block */}
                <div 
                  className={`p-3.5 rounded-2xl relative ${
                    isMe 
                      ? "bg-slate-800 text-white rounded-tr-none" 
                      : "bg-white border border-slate-205 text-slate-850 rounded-tl-none shadow-sm"
                  }`}
                >
                  <p className="text-xs font-semibold leading-relaxed text-left block select-all">
                    {msg.text}
                  </p>

                  {/* Auto-translation result sub-text from Gemini */}
                  {msg.translatedText && msg.translatedText !== msg.text && (
                    <div className={`mt-2 pt-2 border-t text-[10.5px] leading-relaxed italic text-left block flex items-start gap-1 ${
                      isMe ? "border-white/10 text-slate-300" : "border-slate-100 text-slate-500"
                    }`}>
                      <Sparkles className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                      <div>
                        <span className="font-bold not-italic block uppercase text-[8px] tracking-wide mb-0.5">Traduit</span>
                        <span>{msg.translatedText}</span>
                      </div>
                    </div>
                  )}

                  {/* Timestamp & signature */}
                  <div className="flex items-center justify-end gap-1 text-[9px] mt-1.5 opacity-60">
                    <span>{msg.timestamp.split(" ")[1] || "14:20"}</span>
                    {isMe && <CheckCheck className="w-3 h-3 text-emerald-400" />}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 text-xs py-12 space-y-2">
            <Languages className="w-8 h-8 text-slate-300" />
            <span>Aucun message échangé. Écrivez un message ci-dessous.</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Message input trigger form */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 sticky bottom-0 z-20 flex gap-2" id="chat-form">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:outline-none focus:border-emerald-500 transition"
          placeholder="Écrivez votre message en français ou anglais..."
          disabled={isSending}
        />
        <button
          type="submit"
          id="btn-chat-send"
          disabled={!inputText.trim() || isSending}
          className="p-3 bg-emerald-55 border border-emerald-100 hover:bg-emerald-600 active:scale-[0.98] disabled:bg-emerald-300 text-emerald-800 rounded-xl transition cursor-pointer"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </form>
    </div>
  );
}
