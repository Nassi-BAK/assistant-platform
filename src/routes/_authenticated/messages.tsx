import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Search, Phone, Info, MoreVertical } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { triggerN8nWebhookForPatient } from "@/lib/n8n-webhook";

export const Route = createFileRoute("/_authenticated/messages")({
  component: MessagesPage,
});

function MessagesPage() {
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();

  // Fetch all patients
  const { data: patients = [] } = useQuery({
    queryKey: ["patients-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("id, nom, email")
        .order("nom", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Filter patients by search
  const filteredPatients = patients.filter((p) =>
    (p.nom || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Fetch messages for selected patient
  const { data: messages = [] } = useQuery({
    queryKey: ["messages", selectedPatientId],
    queryFn: async () => {
      if (!selectedPatientId) return [];
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("patient_id", selectedPatientId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!selectedPatientId,
  });

  // Get last message for each patient
  const { data: lastMessages = {} } = useQuery({
    queryKey: ["last-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("patient_id, contenu, created_at");
      if (error) throw error;

      const lastMsgMap: Record<string, { text: string; date: string }> = {};
      data.forEach((msg) => {
        lastMsgMap[msg.patient_id] = {
          text: msg.contenu || "",
          date: msg.created_at,
        };
      });
      return lastMsgMap;
    },
  });

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Real-time subscription
  useEffect(() => {
    if (!selectedPatientId) return;

    const subscription = supabase
      .channel(`messages:${selectedPatientId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `patient_id=eq.${selectedPatientId}`,
        },
        () => {
          qc.invalidateQueries({ queryKey: ["messages", selectedPatientId] });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [selectedPatientId, qc]);

  async function sendMessage() {
    if (!messageText.trim() || !selectedPatientId) return;

    setIsTyping(true);
    const { error } = await supabase.from("messages").insert({
      patient_id: selectedPatientId,
      contenu: messageText.trim(),
      sender: "patient",
      statut: "envoye",
    });

    setIsTyping(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    void triggerN8nWebhookForPatient(selectedPatientId, {
      event: "message_sent",
      sender: "patient",
      contenu: messageText.trim(),
    });
    setMessageText("");
    toast.success("Message sent");
  }

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar - Patients List */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Messages</h1>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10"
            />
          </div>
        </div>

        {/* Patients list */}
        <div className="flex-1 overflow-y-auto">
          {filteredPatients.length === 0 ? (
            <div className="p-4 text-center text-slate-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-30" />
              <p>No patients found</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredPatients.map((patient) => {
                const lastMsg = lastMessages[patient.id];
                const isSelected = selectedPatientId === patient.id;
                return (
                  <div
                    key={patient.id}
                    onClick={() => setSelectedPatientId(patient.id)}
                    className={`p-4 cursor-pointer transition-all ${
                      isSelected
                        ? "bg-blue-50 border-l-4 border-blue-500"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                        {(patient.nom || "P")[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">
                          {patient.nom || "Unknown"}
                        </h3>
                        <p className="text-sm text-slate-500 truncate">
                          {lastMsg ? lastMsg.text : "No messages yet"}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-gradient-to-b from-white to-slate-50">
        {selectedPatient ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-slate-200 p-4 flex items-center justify-between shadow-sm">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {selectedPatient.nom}
                </h2>
                <p className="text-sm text-slate-500">
                  {selectedPatient.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Phone className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Info className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 messages-container">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-500 font-medium">
                      No messages yet
                    </p>
                    <p className="text-sm text-slate-400">
                      Start a conversation with the assistant
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  // Utiliser la colonne direction pour distinguer sortant vs entrant
                  const isSortant = msg.direction === "sortant";
                  const isEntrant = msg.direction === "entrant";
                  
                  const messageContent = msg.contenu || "Contenu vide";
                  
                  return (
                    <div
                      key={msg.id}
                      className={`flex my-2 ${
                        isSortant ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div className="flex flex-col gap-1 max-w-sm">
                        {/* Label: SORTANT ou ENTRANT */}
                        <div className={`text-xs font-bold px-3 py-1 rounded ${
                          isSortant
                            ? "text-blue-600 text-right bg-blue-50"
                            : "text-green-600 bg-green-50"
                        }`}>
                          {isSortant ? "📤 SORTANT (Vous)" : "📥 ENTRANT (Assistant)"}
                        </div>
                        
                        {/* Message Bubble */}
                        <div
                          className={`px-4 py-3 rounded-lg shadow-md ${
                            isSortant
                              ? "bg-blue-500 text-white rounded-br-none"
                              : "bg-green-100 text-slate-900 rounded-bl-none border-l-4 border-green-500"
                          }`}
                        >
                          <p className="break-words text-sm leading-relaxed whitespace-pre-wrap">
                            {messageContent}
                          </p>
                          <p
                            className={`text-xs mt-2 opacity-70`}
                          >
                            {format(new Date(msg.created_at), "HH:mm • dd/MM")}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-200 rounded-2xl rounded-bl-none px-4 py-3">
                    <div className="flex gap-1">
                      <div className="h-2 w-2 bg-slate-500 rounded-full animate-bounce" />
                      <div className="h-2 w-2 bg-slate-500 rounded-full animate-bounce delay-100" />
                      <div className="h-2 w-2 bg-slate-500 rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-white border-t border-slate-200 p-4 shadow-lg">
              <div className="flex gap-2">
                <Input
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Type your message..."
                  className="flex-1 rounded-full"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!messageText.trim() || isTyping}
                  className="rounded-full h-10 w-10 p-0 bg-blue-500 hover:bg-blue-600"
                >
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="h-20 w-20 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500 font-medium text-lg">
                Select a patient to start messaging
              </p>
              <p className="text-sm text-slate-400 mt-2">
                Choose from your patients list
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
