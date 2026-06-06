# WhatsApp-Style UI - Code Snippet Reference

Quick copy-paste code snippets for the messaging system.

## 1. Import Statements

```typescript
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Search, Phone, Info, MoreVertical } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
```

## 2. Route Export

```typescript
export const Route = createFileRoute("/_authenticated/messages")({
  component: MessagesPage,
});
```

## 3. State Declarations

```typescript
const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
const [searchQuery, setSearchQuery] = useState("");
const [messageText, setMessageText] = useState("");
const [isTyping, setIsTyping] = useState(false);
const messagesEndRef = useRef<HTMLDivElement>(null);
const qc = useQueryClient();
```

## 4. Patients Query

```typescript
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
```

## 5. Messages Query

```typescript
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
```

## 6. Last Messages Query

```typescript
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
```

## 7. Auto-Scroll Effect

```typescript
useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);
```

## 8. Real-Time Subscription

```typescript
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
```

## 9. Send Message Function

```typescript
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

  setMessageText("");
  toast.success("Message sent");
}
```

## 10. Patient Filtering

```typescript
const filteredPatients = patients.filter((p) =>
  (p.nom || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
  (p.email || "").toLowerCase().includes(searchQuery.toLowerCase())
);
```

## 11. Left Sidebar - Header

```typescript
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
```

## 12. Patient List Item

```typescript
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
```

## 13. Chat Header

```typescript
<div className="bg-white border-b border-slate-200 p-4 flex items-center justify-between shadow-sm">
  <div>
    <h2 className="text-lg font-semibold text-slate-900">
      {selectedPatient?.nom}
    </h2>
    <p className="text-sm text-slate-500">
      {selectedPatient?.email}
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
```

## 14. Message Bubble - Patient

```typescript
<div className="flex justify-end">
  <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow-sm bg-blue-500 text-white rounded-br-none">
    <p className="break-words text-sm leading-relaxed">
      {msg.contenu}
    </p>
    <p className="text-xs mt-1 text-blue-100">
      {format(new Date(msg.created_at), "HH:mm")}
    </p>
  </div>
</div>
```

## 15. Message Bubble - Assistant

```typescript
<div className="flex justify-start">
  <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow-sm bg-slate-200 text-slate-900 rounded-bl-none">
    <p className="break-words text-sm leading-relaxed">
      {msg.contenu}
    </p>
    <p className="text-xs mt-1 text-slate-600">
      {format(new Date(msg.created_at), "HH:mm")}
    </p>
  </div>
</div>
```

## 16. Typing Indicator

```typescript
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
```

## 17. Messages Container

```typescript
<div className="flex-1 overflow-y-auto p-4 space-y-4 messages-container">
  {messages.length === 0 ? (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <MessageSquare className="h-16 w-16 mx-auto mb-4 text-slate-300" />
        <p className="text-slate-500 font-medium">No messages yet</p>
        <p className="text-sm text-slate-400">
          Start a conversation with the assistant
        </p>
      </div>
    </div>
  ) : (
    messages.map((msg) => {
      const isPatient = msg.sender === "patient";
      return (
        <div
          key={msg.id}
          className={`flex ${isPatient ? "justify-end" : "justify-start"}`}
        >
          {/* Message bubble rendering */}
        </div>
      );
    })
  )}
  {isTyping && /* typing indicator */}
  <div ref={messagesEndRef} />
</div>
```

## 18. Message Input Area

```typescript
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
```

## 19. Empty State (No Patient Selected)

```typescript
{!selectedPatient ? (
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
) : (
  /* Chat view */
)}
```

## 20. Layout Container

```typescript
<div className="flex h-screen bg-slate-50">
  {/* Left Sidebar (w-80) */}
  <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
    {/* Header and list */}
  </div>

  {/* Right Chat Area (flex-1) */}
  <div className="flex-1 flex flex-col bg-gradient-to-b from-white to-slate-50">
    {/* Chat header, messages, input */}
  </div>
</div>
```

---

## CSS Classes Reference

### Layout
- `flex` - Flexbox container
- `h-screen` - Full screen height
- `w-80` - Fixed width 320px
- `flex-1` - Take remaining space
- `flex-col` - Column direction
- `items-center` - Center vertically
- `justify-between` - Space between
- `gap-3` - Gap between items

### Colors
- `bg-blue-500` - Blue background
- `bg-slate-200` - Gray background
- `text-white` - White text
- `text-slate-900` - Dark text
- `border-slate-200` - Gray border
- `bg-gradient-to-br` - Gradient background

### Styling
- `rounded-2xl` - Large rounded corners
- `rounded-br-none` - Remove specific corners
- `shadow-sm` - Light shadow
- `shadow-lg` - Heavy shadow
- `p-4` - Padding all sides
- `px-4 py-2` - Horizontal/vertical padding

### Responsive
- `lg:max-w-md` - Large screen max width
- `md:grid-cols-2` - Medium screen columns
- `min-w-0` - Prevent flex overflow

### States
- `hover:bg-slate-50` - Hover color
- `disabled:opacity-50` - Disabled opacity
- `transition-all` - Smooth transition
- `:active` - Active state
- `:focus` - Focus state

---

## TailwindCSS Animations Used

```css
@keyframes bounce-custom {
  0%, 80%, 100% {
    transform: translateY(0);
    opacity: 0.7;
  }
  40% {
    transform: translateY(-8px);
    opacity: 1;
  }
}

.animate-bounce {
  animation: bounce-custom 1.4s infinite;
}

.delay-100 {
  animation-delay: 0.2s;
}

.delay-200 {
  animation-delay: 0.4s;
}
```

---

## Common Patterns

### Conditional Rendering
```typescript
{condition ? <ComponentA /> : <ComponentB />}
```

### Array Mapping
```typescript
{array.map((item) => (
  <div key={item.id}>{item.name}</div>
))}
```

### Classname Conditionals
```typescript
className={`base-class ${condition ? 'true-class' : 'false-class'}`}
```

### Event Prevention
```typescript
const handleKeyPress = (e: React.KeyboardEvent) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    doSomething();
  }
};
```

---

## Performance Tips

1. **Use keys in lists** - React optimization
2. **Memoize expensive calculations** - useMemo hook
3. **Index database queries** - Faster lookups
4. **Lazy load components** - React.lazy
5. **Debounce search** - Reduce API calls
6. **Cache API responses** - TanStack Query
7. **Optimize images** - Use responsive images
8. **Code splitting** - Separate bundles

---

**Happy coding! 🚀**
