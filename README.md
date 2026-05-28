# Adaptive Airport Baggage Flow Optimization System

<div align="center">

✈️ **A Futuristic Smart-Airport Operations Dashboard**

*Simulate and optimize airport baggage movement using Data Structures and Algorithms in real time*

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=for-the-badge&logo=socket.io&logoColor=white)

</div>

---

## 🎯 Overview

The **Adaptive Airport Baggage Flow Optimization System** is a full-stack web application that simulates airport baggage handling operations using a graph-based model. It demonstrates how advanced algorithms (Dijkstra's, A*, BFS/DFS, Priority Queues, Load Balancing) can optimize baggage routing in real-time, handling congestion, failures, and emergency scenarios.

The application features a premium, aviation-inspired UI with dark/light mode support, live animations, and an interactive control panel — designed to feel like a real airport operations control room.

## ✨ Key Features

### 🔄 Live Airport Simulation
- Real-time baggage movement visualization on an interactive graph
- Animated conveyor belts with direction indicators
- Color-coded congestion levels (Green → Yellow → Orange → Red)
- Dynamic bag spawning with priority levels (Normal, Priority, Urgent)

### 🧠 Algorithm Implementations
- **Dijkstra's Algorithm** — Shortest path routing for standard bags
- **A\* Search** — Heuristic-based intelligent routing for urgent bags
- **BFS / DFS** — Emergency rerouting when conveyors fail
- **Priority Queue (Min-Heap)** — Urgent bag prioritization
- **Greedy Load Balancing** — Congestion redistribution
- **Queue Scheduling** — Junction management with aging

### 📊 Performance Analytics
- Real-time KPI dashboard (throughput, delivery time, congestion %)
- Animated charts (line, bar, area)
- Before vs. After optimization comparison
- Live congestion heatmaps

### 🚨 Emergency Simulation
- Conveyor belt failures
- Scanner breakdowns
- Peak hour rush
- Emergency flight priority
- Automatic rerouting with visual feedback

### 🎨 Premium UI/UX
- Futuristic airport operations center aesthetic
- Glassmorphism cards with neon accents
- Dark mode (default) and Light mode with toggle
- Smooth Framer Motion animations throughout
- Interactive graph with zoom, pan, and click
- Animated particle backgrounds

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | TailwindCSS v4 |
| Animation | Framer Motion |
| Graph Viz | React Flow (@xyflow/react) |
| Charts | Recharts |
| Icons | Lucide React |
| State | Zustand |
| Backend | Node.js + Express |
| Real-time | Socket.IO |

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ installed
- **npm** 9+ installed

### Installation

```bash
# Clone or navigate to the project
cd airport-baggage-optimizer

# Install root dependencies
npm install

# Install all dependencies (server + client)
npm run install:all
```

### Running the Application

```bash
# Run both server and client concurrently
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend (port 3001)
cd server && npm run dev

# Terminal 2 - Frontend (port 5173)
cd client && npm run dev
```

Then open **http://localhost:5173** in your browser.

## 📁 Project Structure

```
airport-baggage-optimizer/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── layout/         # Navbar, Layout, ThemeToggle
│   │   │   ├── simulation/     # Graph view, nodes, edges
│   │   │   ├── controls/       # Control panel, emergency buttons
│   │   │   ├── algorithms/     # Algorithm cards, visualizers
│   │   │   ├── analytics/      # KPIs, charts, comparison
│   │   │   ├── architecture/   # System architecture diagram
│   │   │   └── common/         # GlassCard, buttons, counters
│   │   ├── pages/              # 6 main application pages
│   │   ├── hooks/              # Custom React hooks
│   │   ├── stores/             # Zustand state stores
│   │   └── lib/                # Constants, utilities
│   └── ...
├── server/                     # Node.js + Express Backend
│   ├── src/
│   │   ├── algorithms/         # DSA implementations
│   │   ├── simulation/         # Simulation engine
│   │   ├── generators/         # Airport & bag generators
│   │   ├── routes/             # REST API endpoints
│   │   └── websocket/          # Socket.IO handlers
│   └── ...
└── README.md
```

## 🎮 How to Use

### Simulation Controls
1. Navigate to the **Simulation** page
2. Click **Play** to start the simulation
3. Use sliders to adjust speed, bag rate, and congestion
4. Watch bags flow through the airport graph in real-time

### Emergency Mode
- Click emergency buttons to trigger failures
- Watch the system automatically reroute bags
- Compare recovery metrics in the analytics dashboard

### Algorithms Page
- Browse all implemented algorithms
- See visual demonstrations for each
- Compare time/space complexity
- Understand real-world applications

### Performance Dashboard
- Monitor KPIs in real-time
- View historical trend charts
- Compare traditional vs optimized routing

## 📊 Algorithms & Complexity

| Algorithm | Time Complexity | Space Complexity | Use Case |
|-----------|----------------|-----------------|----------|
| Dijkstra's | O((V+E) log V) | O(V) | Standard shortest path routing |
| A* Search | O(E) best case | O(V) | Urgent/priority bag routing |
| BFS | O(V+E) | O(V) | Emergency alternative paths |
| DFS | O(V+E) | O(V) | Connectivity checking |
| Priority Queue | O(log n) ops | O(n) | Bag prioritization |
| Load Balancing | O(E log E) | O(E) | Congestion redistribution |

## 🎨 Design Philosophy

The UI is inspired by real airport operations centers and aviation software:
- **Dark mode default** — mimics control room displays
- **Neon accents** — draws attention to critical information
- **Glassmorphism** — modern, premium feel
- **Grid overlays** — subtle radar/control room aesthetic
- **Smooth animations** — professional, polished interactions

## 📝 Simulation Presets

| Preset | Description |
|--------|-------------|
| Normal Operations | Standard airport traffic |
| Peak Hour Rush | High volume, all conveyors busy |
| Conveyor Failure Cascade | Sequential belt failures |
| VIP Emergency | Many urgent/priority bags |
| Stress Test | Maximum load on all systems |

## 📄 License

This project is built for educational and demonstration purposes.

---

<div align="center">
  <strong>Built with ❤️ for aviation optimization</strong>
</div>
