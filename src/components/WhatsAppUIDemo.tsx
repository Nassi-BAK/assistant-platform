import { MessageSquare, Send, Search, Phone, Info, MoreVertical, Copy, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function WhatsAppStyleUIDemo() {
  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold mb-2">WhatsApp-Style Medical Chat UI</h1>
        <p className="text-lg text-gray-600">Modern professional healthcare conversation interface built for CareFlow Matrix</p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Feature 1: Two-Panel Layout */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Two-Panel Layout
            </CardTitle>
            <CardDescription>Split view with patient list and chat</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h4 className="font-semibold text-sm mb-2">Left Sidebar (w-80)</h4>
              <ul className="text-sm space-y-1 text-gray-600">
                <li>✓ Search patients by name/email</li>
                <li>✓ Last message preview</li>
                <li>✓ Active patient highlight</li>
                <li>✓ Patient avatar with gradient</li>
                <li>✓ Empty state messaging</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Feature 2: Message Bubbles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Smart Message Bubbles
            </CardTitle>
            <CardDescription>Sender-specific styling and positioning</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h4 className="font-semibold text-sm mb-2">Patient Messages</h4>
              <div className="bg-blue-500 text-white rounded-2xl rounded-br-none px-4 py-2 w-fit text-sm shadow-sm">
                <p>Right-aligned with blue styling</p>
                <p className="text-xs mt-1 text-blue-100">20:15</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Assistant Messages</h4>
              <div className="bg-slate-200 text-gray-900 rounded-2xl rounded-bl-none px-4 py-2 w-fit text-sm shadow-sm">
                <p>Left-aligned with gray styling</p>
                <p className="text-xs mt-1 text-gray-600">20:16</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature 3: Real-Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              ⚡ Real-Time Features
            </CardTitle>
            <CardDescription>Supabase subscriptions & live updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm font-mono bg-gray-100 p-2 rounded">
              supabase.channel()
              <br />
              .on("postgres_changes", ...)
              <br />
              .subscribe()
            </p>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>✓ Auto-refresh on new messages</li>
              <li>✓ Per-patient subscriptions</li>
              <li>✓ Typing indicator animation</li>
              <li>✓ Auto-scroll to latest</li>
            </ul>
          </CardContent>
        </Card>

        {/* Feature 4: UX Polish */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              ✨ UX Polish
            </CardTitle>
            <CardDescription>Professional medical dashboard feel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="text-sm space-y-1 text-gray-700">
              <li>✓ Smooth scroll animations</li>
              <li>✓ Light shadows for depth</li>
              <li>✓ Gradient avatars</li>
              <li>✓ Responsive design (mobile+desktop)</li>
              <li>✓ Toast notifications</li>
              <li>✓ Enter key support</li>
              <li>✓ Disabled states</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            Integration Code
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto space-y-2">
            <div className="text-blue-400">// Fetch messages for selected patient</div>
            <div><span className="text-purple-400">const</span> {'{ data: messages } ='} useQuery({'{'})</div>
            <div className="ml-4">queryKey: ['messages', selectedPatientId],</div>
            <div className="ml-4">queryFn: <span className="text-cyan-400">async</span> () =&gt; supabase</div>
            <div className="ml-8">.from('messages')</div>
            <div className="ml-8">.select('*')</div>
            <div className="ml-8">.eq('patient_id', selectedPatientId)</div>
            <div className="ml-8">.order('created_at', {'{ ascending: true }'})</div>
            <div className="ml-4">{'})'};</div>
          </div>
        </CardContent>
      </Card>

      {/* Color Palette */}
      <Card>
        <CardHeader>
          <CardTitle>Color Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <div className="h-12 bg-blue-500 rounded-lg shadow-sm"></div>
              <p className="text-xs text-gray-600 mt-2 font-mono">bg-blue-500</p>
              <p className="text-xs text-gray-500">Patient msgs</p>
            </div>
            <div>
              <div className="h-12 bg-slate-200 rounded-lg shadow-sm border border-gray-300"></div>
              <p className="text-xs text-gray-600 mt-2 font-mono">bg-slate-200</p>
              <p className="text-xs text-gray-500">Assistant msgs</p>
            </div>
            <div>
              <div className="h-12 bg-blue-50 rounded-lg shadow-sm border border-blue-200"></div>
              <p className="text-xs text-gray-600 mt-2 font-mono">bg-blue-50</p>
              <p className="text-xs text-gray-500">Active item</p>
            </div>
            <div>
              <div className="h-12 bg-slate-50 rounded-lg shadow-sm border border-gray-200"></div>
              <p className="text-xs text-gray-600 mt-2 font-mono">bg-slate-50</p>
              <p className="text-xs text-gray-500">Background</p>
            </div>
            <div>
              <div className="h-12 bg-white rounded-lg shadow-sm border border-gray-300"></div>
              <p className="text-xs text-gray-600 mt-2 font-mono">bg-white</p>
              <p className="text-xs text-gray-500">Card bg</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Responsive Design */}
      <Card>
        <CardHeader>
          <CardTitle>Responsive Breakpoints</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="font-semibold mb-2">Mobile</p>
              <p className="text-sm text-gray-600">Full-width messages, touch-optimized buttons, collapsible sidebar</p>
            </div>
            <div>
              <p className="font-semibold mb-2">Tablet</p>
              <p className="text-sm text-gray-600">Two-column layout starting, sidebar width: 20rem</p>
            </div>
            <div>
              <p className="font-semibold mb-2">Desktop</p>
              <p className="text-sm text-gray-600">Full sidebar + chat area, max message width: 28rem (lg breakpoint)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Getting Started */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="text-green-900">✅ Getting Started</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm">
            <li><span className="font-semibold">1.</span> Navigate to <code className="bg-green-100 px-2 py-1 rounded">/messages</code></li>
            <li><span className="font-semibold">2.</span> Select a patient from the left sidebar</li>
            <li><span className="font-semibold">3.</span> Messages load automatically from Supabase</li>
            <li><span className="font-semibold">4.</span> Type a message and press Enter or click Send</li>
            <li><span className="font-semibold">5.</span> Watch real-time updates as messages arrive</li>
          </ol>
        </CardContent>
      </Card>

      {/* Tech Stack */}
      <Card>
        <CardHeader>
          <CardTitle>Tech Stack</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {[
              "React 18+",
              "TypeScript",
              "TailwindCSS",
              "TanStack Router",
              "TanStack Query",
              "Supabase",
              "Lucide Icons",
              "date-fns",
              "Sonner",
              "Radix UI",
            ].map((item) => (
              <div key={item} className="bg-gray-100 p-3 rounded text-center font-medium">
                {item}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default WhatsAppStyleUIDemo;
