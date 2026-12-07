import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Compass,
  Gauge,
  GraduationCap,
  Layers3,
  LayoutDashboard,
  Maximize2,
  MousePointer2,
  RotateCcw,
  Send,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import FanScene from "./scene/FanScene";
import { fan, componentById, type ComponentId } from "./data/appliances";
import { useScene, type Speed } from "./store/scene";
import "./styles.css";

type Page =
  | "Dashboard"
  | "Appliance Library"
  | "Learning Lab"
  | "Repair Lab"
  | "My Progress";
const nav: { name: Page; icon: typeof Box }[] = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Appliance Library", icon: Box },
  { name: "Learning Lab", icon: GraduationCap },
  { name: "Repair Lab", icon: Wrench },
  { name: "My Progress", icon: Gauge },
];
const icons: Record<ComponentId, string> = {
  "front-grille": "◉",
  "rear-grille": "◎",
  blades: "✿",
  "motor-housing": "▣",
  "motor-assembly": "◈",
  shaft: "╍",
  stand: "╎",
  base: "▰",
  controls: "◌",
};
// The app coordinates navigation and chat while the scene store owns viewer state.
function App() {
  const [page, setPage] = useState<Page>("Learning Lab");
  const [tab, setTab] = useState<"parts" | "info">("parts");
  const selected = useScene((s) => s.selected);
  const select = useScene((s) => s.select);
  const exploded = useScene((s) => s.exploded);
  const setExploded = useScene((s) => s.setExploded);
  const speed = useScene((s) => s.speed);
  const setSpeed = useScene((s) => s.setSpeed);
  const reset = useScene((s) => s.reset);
  const part = selected ? componentById(selected) : undefined;
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<
    { role: "assistant" | "user"; text: string }[]
  >([
    {
      role: "assistant",
      text: "Hi there! I’m your learning companion. Curious about how this fan works? Select a part or ask me anything to get started.",
    },
  ]);
  const [busy, setBusy] = useState(false);
  // Send a question to the mock service and validate any returned scene command.
  async function ask(text: string) {
    if (!text.trim() || busy) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appliance_id: fan.id, question: text }),
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      setMessages((m) => [...m, { role: "assistant", text: data.answer }]);
      if (data.scene_command) useScene.getState().execute(data.scene_command);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: "I couldn’t reach the learning service. Start the backend to ask a question. You can still explore the fan and select its parts.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandmark">
            <Sparkles size={18} />
          </div>
          <div>
            <strong>
              I-KNOW<span>.</span>
            </strong>
            <small>LEARN BY EXPLORING</small>
          </div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {nav.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={page === name ? "nav-item active" : "nav-item"}
              onClick={() => setPage(name)}
            >
              <Icon size={18} />
              <span>{name}</span>
              {page === name && <span className="active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-card">
            <div className="side-card-icon">
              <Sparkles size={17} />
            </div>
            <strong>Curiosity looks good on you.</strong>
            <p>Keep exploring, one part at a time.</p>
          </div>
          <div className="profile">
            <div className="avatar">L</div>
            <div>
              <strong>Learning explorer</strong>
              <small>Beginner</small>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{page}</strong>
          </div>
          <div className="top-right">
            <span className="safe-pill">
              <span /> A safe place to learn
            </span>
            <CircleHelp size={19} />
            <div className="avatar small">L</div>
          </div>
        </header>
        {page === "Learning Lab" ? (
          <>
            <div className="page-heading">
              <div>
                <div className="eyebrow">
                  <span /> INTERACTIVE LEARNING
                </div>
                <h1>
                  Let’s take a closer look<span>.</span>
                </h1>
                <p>
                  Explore the parts, see how they fit together, and learn at
                  your own pace.
                </p>
              </div>
              <div className="appliance-chip">
                <div className="chip-icon">✳</div>
                <div>
                  <small>NOW EXPLORING</small>
                  <strong>Pedestal fan</strong>
                </div>
                <ChevronDown size={16} />
              </div>
            </div>
            <div className="workspace">
              <section className="panel parts-panel">
                <div className="panel-header">
                  <div>
                    <span className="section-kicker">EXPLORE THE MODEL</span>
                    <h2>Component library</h2>
                  </div>
                  <span className="count">09</span>
                </div>
                <p className="panel-description">
                  Every part has a purpose. Select one to learn more.
                </p>
                <div className="tabs">
                  <button
                    className={tab === "parts" ? "selected" : ""}
                    onClick={() => setTab("parts")}
                  >
                    All parts <span>9</span>
                  </button>
                  <button
                    className={tab === "info" ? "selected" : ""}
                    onClick={() => setTab("info")}
                  >
                    About
                  </button>
                </div>
                {tab === "parts" ? (
                  <div className="part-list">
                    {fan.components.map((c, i) => (
                      <button
                        key={c.id}
                        className={
                          "part-row " +
                          (selected === c.id ? "part-selected" : "")
                        }
                        onClick={() => select(c.id)}
                      >
                        <span className="part-icon">{icons[c.id]}</span>
                        <span className="part-copy">
                          <strong>{c.name}</strong>
                          <small>{c.category}</small>
                        </span>
                        <span className="part-number">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="about-copy">
                    <h3>A little breeze, a lot to learn.</h3>
                    <p>
                      A pedestal fan moves air using a motor and angled blades.
                      Explore its parts to see how they work together.
                    </p>
                    <p>
                      This simplified model is for learning, not real-world
                      repair.
                    </p>
                  </div>
                )}
                <div className="parts-footer">
                  <span className="mini-dot" /> 9 components to discover
                </div>
              </section>
              <section className="viewer panel">
                <div className="viewer-top">
                  <div>
                    <span className="section-kicker">3D EXPLORER</span>
                    <h2>
                      Pedestal fan{" "}
                      <span className="viewer-tag">INTERACTIVE</span>
                    </h2>
                  </div>
                  <button
                    className="icon-button"
                    onClick={reset}
                    title="Reset view"
                    aria-label="Reset view"
                  >
                    <RotateCcw size={17} />
                  </button>
                </div>
                <div className="canvas-wrap">
                  <FanScene />
                  <div className="viewer-hint">
                    <MousePointer2 size={14} /> Drag to rotate <span>·</span>{" "}
                    Scroll to zoom
                  </div>
                  <div className="view-label">
                    <span /> LIVE 3D MODEL
                  </div>
                  {part && (
                    <div className="part-popover">
                      <button
                        onClick={() => select(null)}
                        aria-label="Close component information"
                      >
                        <X size={14} />
                      </button>
                      <span className="section-kicker">SELECTED COMPONENT</span>
                      <h3>{part.name}</h3>
                      <p>{part.description}</p>
                      <div>
                        <Sparkles size={14} /> {part.fact}
                      </div>
                    </div>
                  )}
                </div>
                <div className="viewer-controls">
                  <div className="explode-control">
                    <div className="control-title">
                      <Layers3 size={16} />
                      <strong>Exploded view</strong>
                      <span>{Math.round(exploded * 100)}%</span>
                    </div>
                    <input
                      aria-label="Exploded view"
                      type="range"
                      min="0"
                      max="100"
                      value={exploded * 100}
                      onChange={(e) =>
                        setExploded(Number(e.target.value) / 100)
                      }
                    />
                    <div className="range-labels">
                      <span>Assembled</span>
                      <button onClick={() => setExploded(0)}>Reassemble</button>
                      <span>Exploded</span>
                    </div>
                  </div>
                  <div className="speed-control">
                    <div className="control-title">
                      <span className="speed-symbol">◴</span>
                      <strong>Fan speed</strong>
                    </div>
                    <div className="speed-buttons">
                      {(["off", "low", "medium", "high"] as Speed[]).map(
                        (s) => (
                          <button
                            key={s}
                            className={speed === s ? "on" : ""}
                            onClick={() => setSpeed(s)}
                          >
                            {s}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </section>
              <section className="panel assistant">
                <div className="assistant-header">
                  <div className="assistant-icon">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h2>Ask I-KNOW</h2>
                    <p>
                      <span /> Your learning companion
                    </p>
                  </div>
                  <span className="beta">BETA</span>
                </div>
                <div className="chat-body">
                  <div className="chat-date">HERE TO HELP YOU LEARN</div>
                  {messages.map((m, i) => (
                    <div key={i} className={"message " + m.role}>
                      {m.role === "assistant" && (
                        <div className="chat-avatar">
                          <Sparkles size={13} />
                        </div>
                      )}
                      <div className="bubble">{m.text}</div>
                    </div>
                  ))}
                  {busy && <div className="thinking">Thinking…</div>}
                  {messages.length === 1 && (
                    <div className="suggestions">
                      <span>NOT SURE WHERE TO START?</span>
                      {[
                        "How does a fan work?",
                        "What do the blades do?",
                        "Why might a fan not spin?",
                      ].map((q) => (
                        <button key={q} onClick={() => ask(q)}>
                          {q}
                          <ChevronRight size={14} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="chat-compose">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      ask(message);
                    }}
                  >
                    <input
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask me anything..."
                      aria-label="Ask I-KNOW"
                    />
                    <button
                      aria-label="Send question"
                      disabled={busy || !message.trim()}
                    >
                      <Send size={17} />
                    </button>
                  </form>
                  <p>
                    <span>✧</span> Learning only. Ask an adult for help with
                    real appliances.
                  </p>
                </div>
              </section>
            </div>
            <div className="workspace-note">
              <span>
                <span className="mini-dot" /> Made for curious minds
              </span>
              <span>Explore safely. Learn confidently.</span>
            </div>
          </>
        ) : (
          <OtherPage page={page} openLab={() => setPage("Learning Lab")} />
        )}
      </main>
    </div>
  );
}
// Phase 1 navigation pages provide a route back to the first learning experience.
function OtherPage({ page, openLab }: { page: Page; openLab: () => void }) {
  const content: Record<
    Exclude<Page, "Learning Lab">,
    { label: string; title: string; description: string }
  > = {
    Dashboard: {
      label: "YOUR LEARNING SPACE",
      title: "Welcome, explorer.",
      description:
        "A little curiosity can take you a long way. Pick up where you left off.",
    },
    "Appliance Library": {
      label: "DISCOVER & EXPLORE",
      title: "Appliance library.",
      description: "Explore the everyday objects that make our world work.",
    },
    "Repair Lab": {
      label: "PRACTICE SAFELY",
      title: "Repair lab.",
      description:
        "Explore possible fan problems through safe, virtual learning.",
    },
    "My Progress": {
      label: "YOUR JOURNEY",
      title: "Every discovery counts.",
      description: "Your learning journey starts with a little curiosity.",
    },
  };
  const c = content[page as Exclude<Page, "Learning Lab">];
  return (
    <div className="other-page">
      <div className="eyebrow">
        <span /> {c.label}
      </div>
      <h1>{c.title}</h1>
      <p>{c.description}</p>
      <div className="feature-card">
        <div className="feature-art">
          <span>✳</span>
        </div>
        <div>
          <span className="section-kicker">
            {page === "Repair Lab"
              ? "VIRTUAL SIMULATION"
              : "ELECTRIC FANS · BEGINNER"}
          </span>
          <h2>
            {page === "My Progress"
              ? "Start your first exploration"
              : "Meet the pedestal fan"}
          </h2>
          <p>
            {page === "Repair Lab"
              ? "Ask the learning companion about symptoms and explore possible causes. Electrical repairs require a qualified adult or technician."
              : "Get to know the parts of a fan and discover how they work together in 3D."}
          </p>
          <button className="primary-button" onClick={openLab}>
            {page === "Repair Lab"
              ? "Explore fan questions"
              : "Open learning lab"}{" "}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="other-note">
        <BookOpen size={18} /> More learning experiences will be added as I-KNOW
        grows.
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
