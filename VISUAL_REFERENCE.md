# WhatsApp-Style UI - Visual Reference Guide

## 🎨 Component Hierarchy

```
≡ MedLab Header
├─ Dashboard Link
├─ Messages Link ← YOU ARE HERE
├─ Results Link
└─ Settings Link

📧 Messages Page (Full Screen)
│
├─ ┌─────────────────────────────────────────────────┐
│  │                                                  │
│  │  LEFT SIDEBAR (w-80)          RIGHT CHAT (flex) │
│  │                                                  │
│  │  ┌──────────────────┐  ┌────────────────────┐   │
│  │  │ Messages         │  │ Patient Name       │   │
│  │  │ 🔍 Search...     │  │ patient@email.com  │   │
│  │  └──────────────────┘  │ ☎️ ℹ️ ⋮           │   │
│  │                        └────────────────────┘   │
│  │  ┌──────────────────┐  ┌────────────────────┐   │
│  │  │ 👤 Patient 1     │  │ Messages:          │   │
│  │  │ Last message...  │  │                    │   │
│  │  ├──────────────────┤  │ ┌────────────────┐ │   │
│  │  │ 👤 Patient 2 ◄──│  │ │   Your    ◄─►  │ │   │
│  │  │ Last message...  │  │ │ MessageBlue     │ │   │
│  │  ├──────────────────┤  │ │   20:15         │ │   │
│  │  │ 👤 Patient 3 ◄──│  │ └────────────────┘ │   │
│  │  │ Last message...  │  │                    │   │
│  │  ├──────────────────┤  │ ┌────────────────┐ │   │
│  │  │ 👤 Patient 4     │  │ │Assistant◄─┘ │   │
│  │  │ No messages yet  │  │ │ MessageGray │   │
│  │  └──────────────────┘  │ │   20:16     │   │
│  │                        │ └────────────────┘ │   │
│  │                        │                    │   │
│  │                        │ [Type message...] ► │   │
│  │                        └────────────────────┘   │
│  │                                                  │
│  └─────────────────────────────────────────────────┘
│
└─ Notifications area (bottom right)
```

---

## 📐 Spacing & Layout Grid

```
                        FULL SCREEN (w-screen, h-screen)
        ────────────────────────────────────────────────────

            SIDEBAR (w-80)    │    CHAT AREA (flex-1)
           ═══════════════════╤═════════════════════════
            4px padding       │
            ┌─────────────────┤
            │ Messages Header │ Chat Header
            │ text-2xl bold   │ text-lg semibold
            │ mb-4            │ with action buttons
            ├─────────────────┼─────────────────────────
            │ Search Input    │ Messages Container
            │ ph-10 h-10      │ flex-1 overflow-y-auto
            │ rounded         │ p-4 space-y-4
            ├─────────────────┤
            │ Patient List    │ Message Bubbles
            │ divide-y        │ max-w-xs lg:max-w-md
            │ divide-slate-200│ px-4 py-2
            │                 │ rounded-2xl
            │ Each Item:      │ shadow-sm
            │ ┌─────────────┐ │
            │ │👤 Name      │ │ Patient Message (Right)
            │ │Last message │ │ ┌─────────────────────┐
            │ └─────────────┘ │ │   Blue bubble  ►    │
            │ p-4 hover bg    │ │       20:15         │
            │                 │ └─────────────────────┘
            │                 │
            │                 │ Assistant Message (Left)
            │                 │ ┌─────────────────────┐
            │                 │ │ ◄  Gray bubble      │
            │                 │ │     20:16           │
            │                 │ └─────────────────────┘
            │                 │
            │                 │ Typing Indicator
            │                 │ ┌─────────────────────┐
            │                 │ │ ◄ • • • (animated)  │
            │                 │ └─────────────────────┘
            │                 │
            ├─────────────────┼─────────────────────────
            │                 │ Input Area
            │                 │ flex gap-2
            │                 │ ├─ Input field
            │                 │ │  rounded-full
            │                 │ │  flex-1
            │                 │ │  placeholder
            │                 │ │
            │                 │ └─ Send Button
            │                 │    rounded-full
            │                 │    h-10 w-10
            │                 │    bg-blue-500
            │                 │    shadow-lg
            │                 │
            └─────────────────┴─────────────────────────
```

---

## 🎨 Color Palette Visual

```
┌─────────────────────────────────────────────────────┐
│ PRIMARY (Patient Messages)                          │
│ ████████████████████ bg-blue-500                    │
│ COLOR: #3B82F6   |   RGB(59, 130, 246)             │
│ Usage: Patient messages, primary action buttons    │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ SECONDARY (Assistant Messages)                      │
│ ████████████████████ bg-slate-200                   │
│ COLOR: #E2E8F0   |   RGB(226, 232, 240)             │
│ Usage: Assistant messages, secondary elements      │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ ACCENT (Active State)                              │
│ ████████████████████ bg-blue-50                     │
│ COLOR: #EFF6FF   |   RGB(239, 246, 255)             │
│ Usage: Active patient highlight, hover states      │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ NEUTRAL (Borders)                                  │
│ ████████████████████ border-slate-200               │
│ COLOR: #E2E8F0   |   RGB(226, 232, 240)             │
│ Usage: Dividers, subtle borders                    │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ BACKGROUND (Main)                                  │
│ ████████████████████ bg-slate-50                    │
│ COLOR: #F8FAFC   |   RGB(248, 250, 252)             │
│ Usage: Page background, empty spaces               │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ SURFACE (Cards)                                    │
│ ████████████████████ bg-white                       │
│ COLOR: #FFFFFF   |   RGB(255, 255, 255)             │
│ Usage: Sidebar, message containers                 │
└─────────────────────────────────────────────────────┘
```

---

## 📱 Responsive Breakpoints

```
┌──────────────────┬──────────────────┬──────────────────┐
│   MOBILE         │     TABLET       │    DESKTOP       │
│  < 768px         │  768px - 1024px  │    ≥ 1024px      │
├──────────────────┼──────────────────┼──────────────────┤
│                  │                  │                  │
│ ┌──────────────┐ │ ┌─────────┐      │ ┌──────────┐     │
│ │   CHAT       │ │ │SIDEBAR  │      │ │SIDEBAR   │     │
│ │              │ │ │         │      │ │          │     │
│ │ [Patient]    │ │ │Patient1 │      │ │ Patient1 │     │
│ │              │ │ │Patient2 │      │ │ Patient2 │     │
│ │ ┌─────────┐  │ │ │Patient3 │      │ │ Patient3 │     │
│ │ │Message  │  │ │ └─────────┤      │ │ Patient4 │     │
│ │ │        ◄   │ │           │      │ │          │     │
│ │ │   20:15 │  │ │ ┌──────────┐    │ │ ┌──────────────┐│
│ │ └─────────┘  │ │ │          │    │ │ │ Patient Name ││
│ │              │ │ │ Chat     │    │ │ │ ☎️ ℹ️ ⋮    ││
│ │ ┌─────────┐  │ │ │ Area     │    │ │ │ ──────────────││
│ │ │Message  │  │ │ │          │    │ │ │ Messages    ││
│ │ │    ►    │  │ │ │          │    │ │ │             ││
│ │ │   20:16 │  │ │ │          │    │ │ │ Input field││
│ │ └─────────┘  │ │ │          │    │ │ │ [Send button]││
│ │              │ │ │          │    │ │ └──────────────┘│
│ │ [Input]  ► │ │ │          │    │ │                  │
│ │              │ │ │          │    │ │                  │
│ └──────────────┘ │ └──────────┤    │ └──────────────────┘
│                  │                  │                  │
│ Drawer/Collapse  │ Split view       │ Full split view  │
│ Sidebar          │ visible sidebar  │ optimized layout │
│ Max msg: max-w-xs│ Max msg: max-w-xs│ Max msg: lg:w-md │
│                  │                  │                  │
└──────────────────┴──────────────────┴──────────────────┘
```

---

## 🔤 Typography Scale

```
┌─────────────────────────────────────────────────────┐
│ Heading (Page Title)                                │
│ text-2xl font-bold text-slate-900                   │
│ Messages                                             │
│ 24px, bold, dark gray                               │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Subheading (Patient Info)                           │
│ text-lg font-semibold text-slate-900                │
│ John Doe                                             │
│ 18px, semibold, dark gray                           │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Body (Message Content)                              │
│ text-sm text-slate-900                              │
│ This is a message content                           │
│ 14px, regular, dark gray                            │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Caption (Timestamps, Subtitles)                     │
│ text-xs text-slate-500                              │
│ 20:15 • john@email.com                              │
│ 12px, regular, light gray                           │
└─────────────────────────────────────────────────────┘
```

---

## 📦 Message Bubble Anatomy

```
Patient Message (Right-Aligned, Blue)
────────────────────────────────────────

                    ┌─────────────────────────┐
                    │   This is my message    │
                    │                         │
                    │        20:15            │
                    └─────────────────────────┘
                      ▲
                      │
            Shadow: shadow-sm
            Background: bg-blue-500
            Text: text-white text-sm
            Padding: px-4 py-2
            Rounded: rounded-2xl rounded-br-none
            Max Width: max-w-xs (lg: max-w-md)


Assistant Message (Left-Aligned, Gray)
────────────────────────────────────────

┌─────────────────────────────┐
│ This is assistant response  │
│                             │
│        20:16                │
└─────────────────────────────┘
  ▲
  │
  Shadow: shadow-sm
  Background: bg-slate-200
  Text: text-slate-900 text-sm
  Padding: px-4 py-2
  Rounded: rounded-2xl rounded-bl-none (flat corner)
  Max Width: max-w-xs (lg: max-w-md)
```

---

## ⌨️ Keyboard Interactions

```
┌──────────────────────────────────┐
│ Input Field Focus                │
├──────────────────────────────────┤
│ [Type your message here...]      │
│  ▲                               │
│  Focus ring: ring-1 ring-blue    │
│  Placeholder: text-slate-400     │
│  Rounded: rounded-full           │
└──────────────────────────────────┘

Keyboard Shortcuts:
├─ ENTER                 → Send message (single line)
├─ SHIFT + ENTER        → New line in message
├─ TAB                  → Move focus to send button
├─ CTRL + A             → Select all text
└─ ESC                  → Clear input (optional)
```

---

## 🎬 Animation Timeline

```
Message Bubble Entrance
00ms ────> 300ms
FadeIn + SlideUp
0%   opacity: 0, translateY(10px)
100% opacity: 1, translateY(0)   ← Complete

Typing Indicator Bounce
0ms ├─ dot 1
200ms ├─ dot 2
400ms ├─ dot 3
600ms └─ repeat

Auto-Scroll Behavior
Smooth timing: 300-500ms
Easing: ease-in-out
Target: messagesEndRef
```

---

## 🎨 Shadow Hierarchy

```
Level 1 (Subtle)
shadow-sm (0 1px 2px 0 rgba(0, 0, 0, 0.05))
Usage: Message bubbles, small elements

Level 2 (Medium)
shadow-md (0 4px 6px -1px rgba(0, 0, 0, 0.1))
Usage: Cards, hover states

Level 3 (Heavy)
shadow-lg (0 10px 15px -3px rgba(0, 0, 0, 0.1))
Usage: Input bar, modals, overlays
```

---

## 🔘 Button States

```
Default State
bg-blue-500
text-white
rounded-full
h-10 w-10
p-0 (for icon centering)

Hover State
bg-blue-600 (darker blue)

Active State
opacity-90

Disabled State
bg-gray-300
opacity-50
cursor-not-allowed
pointer-events-none

Focus State
outline-none
ring-2 ring-blue-300
```

---

## 🗂️ File Organization

```
src/
├── routes/
│   └── _authenticated/
│       └── messages.tsx ← Main component (350+ lines)
│           ├─ State Management
│           ├─ Queries (TanStack Query)
│           ├─ Real-Time Subscriptions
│           ├─ Render Methods
│           │  ├─ Sidebar
│           │  ├─ Chat Area
│           │  ├─ Message Bubbles
│           │  ├─ Input Area
│           │  └─ Empty States
│           └─ Event Handlers
│
├── components/
│   ├── WhatsAppUIDemo.tsx ← Feature showcase (demo)
│   └── ui/
│       ├─ input.tsx (Radix UI)
│       └─ button.tsx (Radix UI)
│
└── styles.css ← Custom animations
    ├─ @keyframes bounce-custom
    ├─ @keyframes slideInUp
    ├─ .messages-container
    ├─ .animate-bounce
    ├─ .delay-100
    ├─ .delay-200
    ├─ .message-bubble
    └─ .transition-all
```

---

## 📊 Data Structure

```
Patient
├─ id: string (UUID)
├─ nom: string
├─ email: string

Message
├─ id: string (UUID)
├─ patient_id: string (UUID)
├─ contenu: string
├─ sender: 'patient' | 'assistant'
├─ created_at: string (ISO timestamp)
├─ statut: 'envoye' | 'recu' | 'lu'
├─ type: 'texte' | 'fichier'
└─ direction: 'sortant' | 'entrant'

Query Cache Keys
├─ ["patients-messages"]
├─ ["messages", patientId]
└─ ["last-messages"]
```

---

## ✨ Visual Polish Details

```
Gradients
├─ Avatar: from-blue-400 to-blue-600
├─ Background: from-white to-slate-50

Borders
├─ Color: border-slate-200
├─ Width: 1px (default)
├─ Highlight: border-blue-500 (active)

Opacity
├─ Full: opacity-100
├─ High Emphasis: opacity-90
├─ Medium: opacity-75
├─ Low: opacity-50
├─ Disabled: opacity-30

Spacing Scale
├─ gap-1: 0.25rem (4px)
├─ gap-2: 0.5rem (8px)
├─ gap-3: 0.75rem (12px)
├─ p-4: 1rem (16px)
├─ px-4: 1rem (horizontal)
└─ py-2: 0.5rem (vertical)
```

---

**This visual guide provides quick reference for all UI components and their styling!**
