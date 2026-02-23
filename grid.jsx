import { useState, useEffect, useRef, useCallback } from "react";

/* ══════════════════════════════════════════
   GRID — Brutalist SaaS Landing Page
   Design: Raw editorial, 3D depth, interactive
   Font: Bebas Neue (display) + DM Mono (body)
══════════════════════════════════════════ */

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300;1,400&display=swap";

/* ─── STYLES ─── */
const css = `
  @import url('${FONT_URL}');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }

  :root {
    --ink: #0a0a0a;
    --paper: #f0ede6;
    --rule: #0a0a0a;
    --muted: #6b6b6b;
    --accent: #ff2d00;
    --card: #ffffff;
    --border-w: 2px;
  }

  body {
    background: var(--paper);
    color: var(--ink);
    font-family: 'DM Mono', monospace;
    overflow-x: hidden;
    cursor: none;
  }

  ::selection { background: var(--ink); color: var(--paper); }
  * { cursor: none !important; }

  @keyframes marqueeLeft {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }
  @keyframes fadeSlash {
    from { opacity: 0; transform: translateY(40px) skewY(-2deg); }
    to   { opacity: 1; transform: translateY(0) skewY(0deg); }
  }
  @keyframes counterUp {
    from { transform: translateY(100%); }
    to   { transform: translateY(0); }
  }
  @keyframes gridPulse {
    0%, 100% { opacity: 0.04; }
    50%       { opacity: 0.09; }
  }
  @keyframes scanline {
    from { transform: translateY(-100%); }
    to   { transform: translateY(100vh); }
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }
  @keyframes rotateIn {
    from { transform: rotate(-8deg) scale(0.92); opacity: 0; }
    to   { transform: rotate(0deg) scale(1); opacity: 1; }
  }

  .reveal {
    opacity: 0;
    transform: translateY(36px);
    transition: opacity 0.65s cubic-bezier(.22,1,.36,1),
                transform 0.65s cubic-bezier(.22,1,.36,1);
  }
  .reveal.in { opacity: 1; transform: none; }
  .delay-1 { transition-delay: 0.1s; }
  .delay-2 { transition-delay: 0.2s; }
  .delay-3 { transition-delay: 0.3s; }
  .delay-4 { transition-delay: 0.4s; }

  /* Brutalist rule lines */
  .h-rule { width: 100%; height: var(--border-w); background: var(--rule); }
  .v-rule { width: var(--border-w); background: var(--rule); }

  /* Brutalist tag */
  .tag {
    display: inline-block;
    font-family: 'DM Mono', monospace;
    font-size: 0.62rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--paper);
    background: var(--ink);
    padding: 0.3rem 0.75rem;
  }

  .tag-outline {
    display: inline-block;
    font-family: 'DM Mono', monospace;
    font-size: 0.62rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink);
    border: var(--border-w) solid var(--ink);
    padding: 0.28rem 0.72rem;
  }

  /* Nav */
  nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 300;
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: stretch;
    border-bottom: var(--border-w) solid var(--rule);
    background: var(--paper);
    height: 56px;
  }

  .nav-logo {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1.8rem;
    letter-spacing: 0.1em;
    color: var(--ink);
    padding: 0 1.5rem;
    display: flex; align-items: center;
    border-right: var(--border-w) solid var(--rule);
  }

  .nav-links {
    display: flex; align-items: stretch;
    list-style: none;
    padding: 0 1rem;
    gap: 0;
  }

  .nav-links li a {
    display: flex; align-items: center;
    padding: 0 1.1rem;
    font-size: 0.62rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
    text-decoration: none;
    border-bottom: var(--border-w) solid transparent;
    transition: color 0.15s, border-color 0.15s;
  }
  .nav-links li a:hover,
  .nav-links li a.active { color: var(--ink); border-bottom-color: var(--ink); }

  .nav-cta {
    display: flex; align-items: center; gap: 0;
    border-left: var(--border-w) solid var(--rule);
  }

  /* Brutalist button */
  .btn {
    font-family: 'DM Mono', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 0 1.5rem;
    height: 100%;
    border: none;
    background: transparent;
    color: var(--muted);
    border-right: var(--border-w) solid var(--rule);
    transition: background 0.15s, color 0.15s;
    white-space: nowrap;
  }
  .btn:hover { background: var(--ink); color: var(--paper); }
  .btn.solid {
    background: var(--ink); color: var(--paper);
    border-right: none;
  }
  .btn.solid:hover { background: var(--accent); }
  .btn.accent { background: var(--accent); color: var(--paper); }
  .btn.accent:hover { background: var(--ink); }

  /* Noise texture */
  .noise::before {
    content: '';
    position: absolute; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E");
    background-size: 200px;
    pointer-events: none;
    z-index: 0;
  }

  /* 3D card */
  .card-3d {
    transition: transform 0.08s ease-out, box-shadow 0.08s ease-out;
    transform-style: preserve-3d;
  }

  /* Playground */
  .playground-canvas {
    width: 100%;
    height: 440px;
    border: var(--border-w) solid var(--rule);
    position: relative;
    overflow: hidden;
    background: var(--ink);
  }

  /* Stat number clip */
  .stat-clip { overflow: hidden; }

  /* Checkbox brutalist */
  .bru-check {
    width: 14px; height: 14px;
    border: var(--border-w) solid var(--ink);
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    margin-top: 2px;
    font-size: 0.55rem;
  }

  @media (max-width: 768px) {
    .nav-links { display: none; }
    .hero-grid { grid-template-columns: 1fr !important; }
    .features-grid { grid-template-columns: 1fr !important; }
    .stats-row { grid-template-columns: 1fr 1fr !important; }
    .pricing-grid { grid-template-columns: 1fr !important; }
  }
`;

/* ─── HOOKS ─── */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); }
    }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function use3DTilt(strength = 12) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * strength;
      const y = -((e.clientY - r.top) / r.height - 0.5) * strength;
      el.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg) scale(1.02)`;
      el.style.boxShadow = `${-x * 2}px ${y * 2}px 40px rgba(0,0,0,0.18)`;
    };
    const leave = () => {
      el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
      el.style.boxShadow = "none";
    };
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => { el.removeEventListener("mousemove", move); el.removeEventListener("mouseleave", leave); };
  }, [strength]);
  return ref;
}

function useScrollSpy(ids) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const fn = () => {
      let cur = "";
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el && window.scrollY + 80 >= el.offsetTop) cur = id;
      });
      setActive(cur);
    };
    window.addEventListener("scroll", fn, { passive: true });
    fn();
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return active;
}

/* ─── CURSOR ─── */
function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const mouse = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const [hov, setHov] = useState(false);
  const [clicking, setClicking] = useState(false);

  useEffect(() => {
    const mv = e => { mouse.current = { x: e.clientX, y: e.clientY }; };
    const dn = () => setClicking(true);
    const up = () => setClicking(false);

    const addHov = () => {
      document.querySelectorAll("a,button,[data-hover]").forEach(el => {
        el.addEventListener("mouseenter", () => setHov(true));
        el.addEventListener("mouseleave", () => setHov(false));
      });
    };

    document.addEventListener("mousemove", mv);
    document.addEventListener("mousedown", dn);
    document.addEventListener("mouseup", up);
    setTimeout(addHov, 500);

    let raf;
    const tick = () => {
      ringPos.current.x += (mouse.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (mouse.current.y - ringPos.current.y) * 0.12;
      if (dot.current) {
        dot.current.style.left = mouse.current.x + "px";
        dot.current.style.top = mouse.current.y + "px";
      }
      if (ring.current) {
        ring.current.style.left = ringPos.current.x + "px";
        ring.current.style.top = ringPos.current.y + "px";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { document.removeEventListener("mousemove", mv); cancelAnimationFrame(raf); };
  }, []);

  const base = { position: "fixed", pointerEvents: "none", zIndex: 9999, transform: "translate(-50%,-50%)" };
  return (
    <>
      <div ref={dot} style={{
        ...base,
        width: clicking ? 6 : hov ? 18 : 8,
        height: clicking ? 6 : hov ? 18 : 8,
        background: hov ? "var(--accent)" : "var(--ink)",
        borderRadius: "50%",
        transition: "width 0.2s, height 0.2s, background 0.2s",
      }} />
      <div ref={ring} style={{
        ...base, zIndex: 9998,
        width: hov ? 48 : 32, height: hov ? 48 : 32,
        border: `2px solid ${hov ? "var(--accent)" : "var(--ink)"}`,
        borderRadius: "50%",
        opacity: hov ? 0.4 : 0.35,
        transition: "width 0.25s, height 0.25s, border-color 0.2s, opacity 0.2s",
      }} />
    </>
  );
}

/* ─── NAV ─── */
const NAV = [
  { href: "product", label: "Product" },
  { href: "features", label: "Features" },
  { href: "playground", label: "Playground" },
  { href: "pricing", label: "Pricing" },
];

function Nav() {
  const active = useScrollSpy(["product", "features", "playground", "pricing"]);
  const [open, setOpen] = useState(false);

  const go = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  };

  return (
    <nav>
      <div className="nav-logo">GRID</div>
      <ul className="nav-links">
        {NAV.map(n => (
          <li key={n.href}>
            <a href={`#${n.href}`}
              className={active === n.href ? "active" : ""}
              onClick={e => { e.preventDefault(); go(n.href); }}
            >{n.label}</a>
          </li>
        ))}
      </ul>
      <div className="nav-cta">
        <button className="btn" onClick={() => go("pricing")}>Log In</button>
        <button className="btn solid" onClick={() => go("pricing")}>Start Free →</button>
      </div>
    </nav>
  );
}

/* ─── HERO ─── */
function Hero() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef(null);

  useEffect(() => {
    const fn = (e) => {
      if (!heroRef.current) return;
      const r = heroRef.current.getBoundingClientRect();
      setMousePos({
        x: ((e.clientX - r.left) / r.width - 0.5) * 30,
        y: ((e.clientY - r.top) / r.height - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", fn);
    return () => window.removeEventListener("mousemove", fn);
  }, []);

  return (
    <section ref={heroRef} id="product" style={{
      minHeight: "100vh",
      borderBottom: "2px solid var(--rule)",
      display: "grid",
      gridTemplateRows: "1fr auto",
      paddingTop: 56,
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Animated background grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: `
          linear-gradient(var(--rule) 1px, transparent 1px),
          linear-gradient(90deg, var(--rule) 1px, transparent 1px)
        `,
        backgroundSize: "80px 80px",
        animation: "gridPulse 6s ease-in-out infinite",
        zIndex: 0,
      }} />

      {/* Big diagonal accent */}
      <div style={{
        position: "absolute",
        top: "10%", right: "-5%",
        width: "45%", height: "80%",
        border: "2px solid var(--rule)",
        transform: `rotate(-8deg) translateX(${mousePos.x * 0.4}px) translateY(${mousePos.y * 0.2}px)`,
        transition: "transform 0.1s ease-out",
        zIndex: 0, opacity: 0.12,
      }} />
      <div style={{
        position: "absolute",
        top: "15%", right: "2%",
        width: "35%", height: "65%",
        border: "2px solid var(--accent)",
        transform: `rotate(-8deg) translateX(${mousePos.x * 0.6}px) translateY(${mousePos.y * 0.3}px)`,
        transition: "transform 0.1s ease-out",
        zIndex: 0, opacity: 0.08,
      }} />

      <div style={{
        position: "relative", zIndex: 1,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        alignItems: "center",
        padding: "0 0 0 0",
        className: "hero-grid",
      }}>
        {/* Left */}
        <div style={{ padding: "4rem 3rem 4rem 3rem", borderRight: "2px solid var(--rule)" }}>
          <div style={{ marginBottom: "2rem", animation: "fadeSlash 0.5s 0.1s both" }}>
            <span className="tag">v2.0 — Now in Beta</span>
          </div>

          <h1 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(5rem, 10vw, 10rem)",
            lineHeight: 0.86,
            letterSpacing: "0.01em",
            animation: "fadeSlash 0.6s 0.2s both",
          }}>
            Design<br />
            <span style={{ color: "var(--accent)", WebkitTextStroke: "0px" }}>Without</span><br />
            Rules.
          </h1>

          <div style={{ height: 2, background: "var(--rule)", margin: "2rem 0", animation: "fadeSlash 0.5s 0.4s both" }} />

          <p style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.85rem", lineHeight: 1.85,
            color: "var(--muted)", maxWidth: 400,
            animation: "fadeSlash 0.6s 0.5s both",
          }}>
            GRID is the collaborative design system built for teams who ship fast and break conventions. No templates. No constraints. Just raw creative infrastructure.
          </p>

          <div style={{
            display: "flex", gap: "0", marginTop: "2.5rem",
            border: "2px solid var(--rule)",
            animation: "fadeSlash 0.6s 0.6s both",
          }}>
            <input
              type="email"
              placeholder="your@email.com"
              style={{
                flex: 1, padding: "0.85rem 1rem",
                fontFamily: "'DM Mono', monospace", fontSize: "0.8rem",
                border: "none", background: "transparent",
                color: "var(--ink)", letterSpacing: "0.04em",
              }}
            />
            <button className="btn solid" style={{ height: "auto", padding: "0 1.5rem", borderRight: "none" }}>
              Get Access
            </button>
          </div>

          <p style={{ fontSize: "0.62rem", color: "var(--muted)", marginTop: "0.75rem", letterSpacing: "0.08em" }}>
            NO CREDIT CARD · FREE FOREVER PLAN · 2,400 USERS ON WAITLIST
          </p>
        </div>

        {/* Right — 3D product mockup */}
        <div style={{ padding: "3rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ProductMockup mousePos={mousePos} />
        </div>
      </div>

      {/* Bottom ticker */}
      <HeroTicker />
    </section>
  );
}

function ProductMockup({ mousePos }) {
  return (
    <div style={{
      width: "100%", maxWidth: 480,
      transform: `perspective(1200px) rotateX(${-mousePos.y * 0.4}deg) rotateY(${mousePos.x * 0.5}deg)`,
      transition: "transform 0.12s ease-out",
      transformStyle: "preserve-3d",
    }}>
      {/* Main app window */}
      <div style={{
        background: "var(--ink)",
        border: "2px solid var(--rule)",
        position: "relative",
        transformStyle: "preserve-3d",
      }}>
        {/* Window chrome */}
        <div style={{
          display: "flex", alignItems: "center", gap: "0.5rem",
          padding: "0.6rem 1rem",
          borderBottom: "1px solid #222",
        }}>
          {["#ff2d00","#ffaa00","#00cc44"].map((c,i) => (
            <span key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c, display: "block" }} />
          ))}
          <span style={{ flex: 1, textAlign: "center", fontSize: "0.6rem", color: "#555", letterSpacing: "0.1em", fontFamily: "'DM Mono', monospace" }}>
            GRID — untitled.grid
          </span>
        </div>

        {/* App body */}
        <div style={{ display: "grid", gridTemplateColumns: "48px 1fr", minHeight: 280 }}>
          {/* Sidebar */}
          <div style={{ borderRight: "1px solid #222", padding: "0.75rem 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
            {["⊞","△","○","—","⬡","↗"].map((s,i) => (
              <div key={i} style={{
                width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
                color: i === 0 ? "#fff" : "#444",
                background: i === 0 ? "var(--accent)" : "transparent",
                fontSize: "0.7rem",
              }}>{s}</div>
            ))}
          </div>

          {/* Canvas area */}
          <div style={{ padding: "1rem", position: "relative", overflow: "hidden" }}>
            {/* Grid lines */}
            <div style={{
              position: "absolute", inset: 0,
              backgroundImage: "linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }} />
            {/* Design elements */}
            <MockElement x={12} y={10} w={140} h={60} color="var(--accent)" label="HERO_TEXT" />
            <MockElement x={12} y={82} w={90} h={40} color="#333" label="BODY" />
            <MockElement x={110} y={82} w={60} h={40} color="#333" label="CTA" />
            <MockElement x={12} y={134} w={200} h={80} color="#1a1a1a" label="CARD_GRID" />
            {/* Selection box */}
            <div style={{
              position: "absolute",
              left: 108, top: 80,
              width: 64, height: 44,
              border: "1.5px solid var(--accent)",
              boxShadow: "0 0 0 1px rgba(255,45,0,0.3)",
            }}>
              {[[-3,-3],[57,-3],[-3,39],[57,39]].map(([lx,ly],i) => (
                <div key={i} style={{
                  position: "absolute", left: lx, top: ly,
                  width: 6, height: 6, background: "var(--accent)",
                }} />
              ))}
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div style={{
          display: "flex", gap: "1.5rem", padding: "0.4rem 1rem",
          borderTop: "1px solid #222",
          fontFamily: "'DM Mono', monospace", fontSize: "0.55rem", color: "#444",
          letterSpacing: "0.08em",
        }}>
          <span>W: 140px</span><span>H: 60px</span><span>X: 12</span><span>Y: 10</span>
          <span style={{ marginLeft: "auto", color: "var(--accent)" }}>● LIVE</span>
        </div>
      </div>

      {/* Floating 3D depth layers */}
      <div style={{
        position: "absolute", top: -8, left: -8, right: -8,
        height: 8, background: "#888",
        transform: "translateZ(-20px) rotateX(90deg)",
        transformOrigin: "bottom",
      }} />
    </div>
  );
}

function MockElement({ x, y, w, h, color, label }) {
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, height: h,
      background: color,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <span style={{ fontSize: "0.45rem", color: "#555", fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em" }}>
        {label}
      </span>
    </div>
  );
}

const TICKS = ["SHIP FASTER","NO TEMPLATES","REAL-TIME COLLAB","VERSION CONTROL","OPEN API","BRUTALIST UI","DESIGN TOKENS","COMPONENT SYNC","SHIP FASTER","NO TEMPLATES","REAL-TIME COLLAB","VERSION CONTROL","OPEN API","BRUTALIST UI","DESIGN TOKENS","COMPONENT SYNC"];

function HeroTicker() {
  return (
    <div style={{
      borderTop: "2px solid var(--rule)",
      overflow: "hidden", height: 42,
      display: "flex", alignItems: "center",
      background: "var(--ink)",
    }}>
      <div style={{
        display: "flex", gap: "3rem",
        width: "max-content",
        animation: "marqueeLeft 20s linear infinite",
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "1rem", letterSpacing: "0.2em",
        color: "var(--paper)", whiteSpace: "nowrap",
      }}>
        {TICKS.map((t, i) => (
          <span key={i} style={{ display: "flex", alignItems: "center", gap: "3rem" }}>
            {t}
            <span style={{ color: "var(--accent)", fontSize: "0.6rem" }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── STATS ─── */
function Stats() {
  const ref = useReveal();
  const stats = [
    { n: "24K+", label: "Active Teams" },
    { n: "99.9%", label: "Uptime SLA" },
    { n: "0.3s", label: "Avg Render Time" },
    { n: "∞", label: "Version History" },
  ];

  return (
    <section style={{ borderBottom: "2px solid var(--rule)" }}>
      <div ref={ref} className="reveal stats-row" style={{
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
      }}>
        {stats.map((s, i) => (
          <div key={i} style={{
            padding: "3rem 2rem",
            borderRight: i < 3 ? "2px solid var(--rule)" : "none",
          }}>
            <div style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(3rem, 5vw, 5rem)",
              lineHeight: 1, letterSpacing: "0.02em",
              color: i === 2 ? "var(--accent)" : "var(--ink)",
            }}>{s.n}</div>
            <div style={{
              fontSize: "0.68rem", letterSpacing: "0.14em",
              textTransform: "uppercase", color: "var(--muted)", marginTop: "0.5rem",
            }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── FEATURES ─── */
const FEATURES = [
  {
    num: "01",
    title: "BRUTAL GRID SYSTEM",
    desc: "A real column-based layout engine that forces intentional design decisions. No auto-magic alignment — you place every element.",
    tag: "LAYOUT",
    checks: ["12-column responsive grid", "Snap-to-rule precision", "Custom breakpoint editor"],
    accent: false,
  },
  {
    num: "02",
    title: "LIVE MULTIPLAYER",
    desc: "See every cursor, every change, every conflict — resolved in real time. Built on CRDTs, not lock-based collaboration.",
    tag: "COLLAB",
    checks: ["Up to 50 simultaneous editors", "Cursor presence + names", "Conflict-free merging"],
    accent: true,
  },
  {
    num: "03",
    title: "DESIGN TOKENS",
    desc: "Define once. Propagate everywhere. Tokens sync to your codebase automatically via our GitHub integration.",
    tag: "SYSTEM",
    checks: ["JSON / CSS / Tailwind export", "GitHub auto-sync", "Semantic token naming"],
    accent: false,
  },
  {
    num: "04",
    title: "VERSION DIFF",
    desc: "Visual diff between any two saves. Pixel-level change detection with annotated history and rollback.",
    tag: "CONTROL",
    checks: ["Infinite version history", "Pixel-diff engine", "One-click rollback"],
    accent: false,
  },
];

function FeatureCard({ f, i }) {
  const ref = useReveal();
  const tiltRef = use3DTilt(8);

  return (
    <div ref={ref} className={`reveal delay-${i % 3}`}>
      <div ref={tiltRef} className="card-3d" style={{
        border: "2px solid var(--rule)",
        background: f.accent ? "var(--ink)" : "var(--card)",
        color: f.accent ? "var(--paper)" : "var(--ink)",
        padding: "2.5rem",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Number watermark */}
        <div style={{
          position: "absolute", top: "-0.5rem", right: "1rem",
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "7rem", lineHeight: 1,
          color: f.accent ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)",
          userSelect: "none", pointerEvents: "none",
          letterSpacing: "0.02em",
        }}>{f.num}</div>

        <div style={{ marginBottom: "1rem" }}>
          <span style={{
            display: "inline-block",
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.58rem", letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: f.accent ? "var(--accent)" : "var(--accent)",
            border: `1px solid ${f.accent ? "var(--accent)" : "var(--accent)"}`,
            padding: "0.2rem 0.6rem",
          }}>{f.tag}</span>
        </div>

        <h3 style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
          letterSpacing: "0.04em",
          lineHeight: 1,
          marginBottom: "1.25rem",
        }}>{f.title}</h3>

        <div style={{ height: 1, background: f.accent ? "#333" : "var(--border)", marginBottom: "1.25rem" }} />

        <p style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "0.78rem", lineHeight: 1.8,
          color: f.accent ? "#aaa" : "var(--muted)",
          marginBottom: "1.5rem",
        }}>{f.desc}</p>

        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {f.checks.map((c, ci) => (
            <li key={ci} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
              <span className="bru-check" style={{ borderColor: f.accent ? "#444" : "var(--ink)", color: f.accent ? "var(--paper)" : "var(--ink)" }}>✓</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.72rem", color: f.accent ? "#888" : "var(--muted)" }}>{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Features() {
  const ref = useReveal();
  return (
    <section id="features" style={{ borderBottom: "2px solid var(--rule)" }}>
      {/* Section header */}
      <div ref={ref} className="reveal" style={{
        display: "grid", gridTemplateColumns: "1fr 1fr",
        borderBottom: "2px solid var(--rule)",
      }}>
        <div style={{ padding: "4rem 3rem", borderRight: "2px solid var(--rule)" }}>
          <p style={{ fontSize: "0.62rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--muted)", marginBottom: "1rem" }}>
            — What GRID does
          </p>
          <h2 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(3.5rem, 7vw, 7rem)",
            lineHeight: 0.9, letterSpacing: "0.02em",
          }}>
            Built<br />
            for the<br />
            <span style={{ color: "var(--accent)" }}>Edges.</span>
          </h2>
        </div>
        <div style={{ padding: "4rem 3rem", display: "flex", alignItems: "center" }}>
          <p style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "1rem", lineHeight: 1.8,
            color: "var(--muted)", fontStyle: "italic",
          }}>
            "Most design tools sand down the rough edges. GRID keeps them — because rough edges are where the interesting decisions happen."
            <br /><br />
            <span style={{ fontSize: "0.68rem", letterSpacing: "0.1em", fontStyle: "normal" }}>— GRID DESIGN MANIFESTO, 2024</span>
          </p>
        </div>
      </div>

      {/* Feature cards */}
      <div className="features-grid" style={{
        display: "grid", gridTemplateColumns: "1fr 1fr",
        gap: 0,
      }}>
        {FEATURES.map((f, i) => (
          <div key={i} style={{
            borderRight: i % 2 === 0 ? "2px solid var(--rule)" : "none",
            borderBottom: i < 2 ? "2px solid var(--rule)" : "none",
            padding: "3rem",
          }}>
            <FeatureCard f={f} i={i} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── PLAYGROUND ─── */
function Playground() {
  const ref = useReveal();
  const canvasRef = useRef(null);
  const [blocks, setBlocks] = useState([
    { id: 1, x: 30, y: 40, w: 200, h: 80, color: "#ff2d00", label: "HEADLINE", zIndex: 1 },
    { id: 2, x: 260, y: 40, w: 120, h: 80, color: "#0a0a0a", label: "IMAGE", zIndex: 2 },
    { id: 3, x: 30, y: 150, w: 150, h: 60, color: "#555", label: "BODY TEXT", zIndex: 3 },
    { id: 4, x: 200, y: 150, w: 180, h: 60, color: "#0a0a0a", label: "CTA BUTTON", zIndex: 4 },
    { id: 5, x: 30, y: 240, w: 350, h: 100, color: "#1a1a1a", label: "FEATURE GRID", zIndex: 5 },
  ]);
  const [dragging, setDragging] = useState(null);
  const [selected, setSelected] = useState(null);
  const [tool, setTool] = useState("select");
  const [snapLines, setSnapLines] = useState([]);

  const drag = useRef(null);

  const onMouseDown = (e, id) => {
    e.stopPropagation();
    if (tool !== "select") return;
    const b = blocks.find(b => b.id === id);
    drag.current = { id, ox: e.clientX - b.x, oy: e.clientY - b.y };
    setSelected(id);
    setBlocks(bs => bs.map(b => b.id === id ? { ...b, zIndex: Math.max(...bs.map(x=>x.zIndex))+1 } : b));
  };

  const onMouseMove = (e) => {
    if (!drag.current || !canvasRef.current) return;
    const r = canvasRef.current.getBoundingClientRect();
    let nx = e.clientX - drag.current.ox;
    let ny = e.clientY - drag.current.oy;

    // Snap to 10px grid
    nx = Math.round(nx / 10) * 10;
    ny = Math.round(ny / 10) * 10;

    // Snap lines
    const snaps = [];
    blocks.forEach(b => {
      if (b.id === drag.current.id) return;
      if (Math.abs(nx - b.x) < 8) { nx = b.x; snaps.push({ type: "v", x: b.x }); }
      if (Math.abs(ny - b.y) < 8) { ny = b.y; snaps.push({ type: "h", y: b.y }); }
    });
    setSnapLines(snaps);

    setBlocks(bs => bs.map(b =>
      b.id === drag.current.id ? { ...b, x: nx, y: ny } : b
    ));
  };

  const onMouseUp = () => { drag.current = null; setSnapLines([]); };

  const addBlock = () => {
    const colors = ["#ff2d00","#0a0a0a","#333","#555","#888"];
    const id = Date.now();
    setBlocks(bs => [...bs, {
      id, x: 80 + Math.random() * 150, y: 80 + Math.random() * 100,
      w: 120 + Math.random() * 80, h: 50 + Math.random() * 40,
      color: colors[Math.floor(Math.random() * colors.length)],
      label: ["BLOCK","CARD","HERO","TEXT","IMG"][Math.floor(Math.random()*5)],
      zIndex: Math.max(...blocks.map(b=>b.zIndex))+1,
    }]);
  };

  const deleteSelected = () => {
    if (!selected) return;
    setBlocks(bs => bs.filter(b => b.id !== selected));
    setSelected(null);
  };

  const selectedBlock = blocks.find(b => b.id === selected);

  return (
    <section id="playground" style={{ borderBottom: "2px solid var(--rule)" }}>
      {/* Header */}
      <div ref={ref} className="reveal" style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "2rem 3rem",
        borderBottom: "2px solid var(--rule)",
        flexWrap: "wrap", gap: "1rem",
      }}>
        <div>
          <p style={{ fontSize: "0.62rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--muted)", marginBottom: "0.5rem" }}>— Interactive</p>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(2.5rem, 5vw, 4rem)", lineHeight: 1 }}>
            Try the Canvas.
          </h2>
        </div>
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.75rem", color: "var(--muted)", maxWidth: 340, lineHeight: 1.7 }}>
          Drag blocks. Snap to grid. Feel the precision. This is a live mini-version of GRID — no signup needed.
        </p>
      </div>

      {/* Toolbar */}
      <div style={{
        display: "flex", alignItems: "center", gap: 0,
        borderBottom: "2px solid var(--rule)",
        background: "var(--card)",
      }}>
        {[
          { t: "select", label: "⊹ SELECT" },
          { t: "add", label: "+ ADD BLOCK", action: addBlock },
          { t: "delete", label: "⌫ DELETE", action: deleteSelected, disabled: !selected },
        ].map(({ t, label, action, disabled }) => (
          <button key={t}
            onClick={action || (() => setTool(t))}
            disabled={disabled}
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "0.65rem", letterSpacing: "0.12em",
              padding: "0.75rem 1.5rem",
              border: "none",
              borderRight: "2px solid var(--rule)",
              background: tool === t && !action ? "var(--ink)" : "transparent",
              color: disabled ? "var(--border)" : (tool === t && !action ? "var(--paper)" : "var(--muted)"),
              transition: "background 0.15s, color 0.15s",
            }}
            onMouseEnter={e => { if (!disabled) e.target.style.background = "var(--tag)"; }}
            onMouseLeave={e => { e.target.style.background = tool === t && !action ? "var(--ink)" : "transparent"; }}
          >{label}</button>
        ))}

        {/* Properties panel in toolbar */}
        {selectedBlock && (
          <div style={{
            marginLeft: "auto",
            display: "flex", alignItems: "center", gap: "1.5rem",
            padding: "0 1.5rem",
            fontFamily: "'DM Mono', monospace", fontSize: "0.62rem",
            color: "var(--muted)", letterSpacing: "0.08em",
          }}>
            <span>X: <b style={{color:"var(--ink)"}}>{Math.round(selectedBlock.x)}</b></span>
            <span>Y: <b style={{color:"var(--ink)"}}>{Math.round(selectedBlock.y)}</b></span>
            <span>W: <b style={{color:"var(--ink)"}}>{Math.round(selectedBlock.w)}</b></span>
            <span>H: <b style={{color:"var(--ink)"}}>{Math.round(selectedBlock.h)}</b></span>
            <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
              Fill:
              <span style={{ width: 12, height: 12, background: selectedBlock.color, display: "inline-block", border: "1px solid #ccc" }} />
            </span>
          </div>
        )}
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="playground-canvas"
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onClick={() => setSelected(null)}
        style={{ cursor: "none", userSelect: "none" }}
      >
        {/* Grid dots */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "radial-gradient(circle, #333 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          pointerEvents: "none",
        }} />

        {/* Snap lines */}
        {snapLines.map((s, i) => s.type === "v"
          ? <div key={i} style={{ position: "absolute", left: s.x, top: 0, bottom: 0, width: 1, background: "var(--accent)", opacity: 0.8, pointerEvents: "none" }} />
          : <div key={i} style={{ position: "absolute", top: s.y, left: 0, right: 0, height: 1, background: "var(--accent)", opacity: 0.8, pointerEvents: "none" }} />
        )}

        {/* Blocks */}
        {blocks.sort((a,b)=>a.zIndex-b.zIndex).map(b => (
          <div
            key={b.id}
            onMouseDown={e => onMouseDown(e, b.id)}
            style={{
              position: "absolute",
              left: b.x, top: b.y, width: b.w, height: b.h,
              background: b.color,
              zIndex: b.zIndex,
              display: "flex", alignItems: "center", justifyContent: "center",
              outline: selected === b.id ? "2px solid var(--accent)" : "none",
              outlineOffset: 2,
              transition: "outline 0.1s",
              boxShadow: selected === b.id ? "0 8px 32px rgba(0,0,0,0.4)" : "none",
            }}
          >
            <span style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "0.55rem", letterSpacing: "0.12em",
              color: "rgba(255,255,255,0.5)", userSelect: "none",
            }}>{b.label}</span>
            {selected === b.id && (
              <>
                {[[-4,-4],[b.w-4,-4],[-4,b.h-4],[b.w-4,b.h-4]].map(([lx,ly],i) => (
                  <div key={i} style={{
                    position: "absolute", left: lx, top: ly,
                    width: 8, height: 8, background: "var(--accent)",
                    border: "1px solid var(--paper)",
                  }} />
                ))}
              </>
            )}
          </div>
        ))}

        {/* Empty hint */}
        {blocks.length === 0 && (
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'DM Mono', monospace", fontSize: "0.75rem",
            color: "#444", letterSpacing: "0.1em",
          }}>
            + ADD BLOCK to start
          </div>
        )}
      </div>

      {/* Canvas footer */}
      <div style={{
        borderTop: "2px solid var(--rule)",
        padding: "0.75rem 1.5rem",
        display: "flex", gap: "2rem",
        fontFamily: "'DM Mono', monospace", fontSize: "0.6rem",
        color: "var(--muted)", letterSpacing: "0.1em",
      }}>
        <span>{blocks.length} OBJECTS</span>
        <span>SNAP: 10px GRID</span>
        <span style={{ color: "var(--accent)" }}>● LIVE CANVAS</span>
        <span style={{ marginLeft: "auto" }}>CLICK + DRAG TO MOVE · CLICK CANVAS TO DESELECT</span>
      </div>
    </section>
  );
}

/* ─── PRICING ─── */
const PLANS = [
  {
    name: "FREE", price: "$0", period: "/forever",
    tag: "NO CARD",
    desc: "For solo designers who want to experience the raw power of GRID.",
    items: ["1 active project","3 collaborators","Community support","GRID watermark on export"],
    cta: "Start Free", solid: false,
  },
  {
    name: "STUDIO", price: "$29", period: "/seat/mo",
    tag: "MOST USED",
    desc: "For teams shipping real work on tight deadlines with no room for broken tools.",
    items: ["Unlimited projects","Unlimited collaborators","Version history — infinite","Token sync to GitHub","Priority support","No watermark"],
    cta: "Start Studio", solid: true, accent: true,
  },
  {
    name: "ENTERPRISE", price: "Custom", period: "",
    tag: "SCALE",
    desc: "For organizations that need SSO, audit logs, and a dedicated account manager.",
    items: ["Everything in Studio","SSO + SAML","Audit logs","SLA guarantee","On-premise option"],
    cta: "Talk to Sales", solid: false,
  },
];

function PricingCard({ plan, i }) {
  const ref = useReveal();
  const tiltRef = use3DTilt(6);
  const [hover, setHover] = useState(false);

  return (
    <div ref={ref} className={`reveal delay-${i}`}>
      <div
        ref={tiltRef}
        className="card-3d"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          border: plan.accent ? "2px solid var(--accent)" : "2px solid var(--rule)",
          background: plan.accent ? "var(--ink)" : "var(--card)",
          color: plan.accent ? "var(--paper)" : "var(--ink)",
          padding: "2.5rem",
          height: "100%",
          display: "flex", flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
          <span style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "1.4rem", letterSpacing: "0.1em",
          }}>{plan.name}</span>
          <span style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.55rem", letterSpacing: "0.16em",
            border: `1px solid ${plan.accent ? "var(--accent)" : "var(--rule)"}`,
            color: plan.accent ? "var(--accent)" : "var(--muted)",
            padding: "0.2rem 0.6rem",
          }}>{plan.tag}</span>
        </div>

        <div style={{ marginBottom: "0.25rem" }}>
          <span style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(3rem, 5vw, 4.5rem)",
            lineHeight: 1, letterSpacing: "0.02em",
          }}>{plan.price}</span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.7rem", color: plan.accent ? "#888" : "var(--muted)", marginLeft: "0.3rem" }}>
            {plan.period}
          </span>
        </div>

        <div style={{ height: 1, background: plan.accent ? "#222" : "var(--border)", margin: "1.5rem 0" }} />

        <p style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "0.75rem", lineHeight: 1.75,
          color: plan.accent ? "#888" : "var(--muted)",
          marginBottom: "1.5rem",
        }}>{plan.desc}</p>

        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem", flex: 1, marginBottom: "2rem" }}>
          {plan.items.map((item, ii) => (
            <li key={ii} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
              <span className="bru-check" style={{ borderColor: plan.accent ? "#444" : "var(--ink)", color: plan.accent ? "var(--paper)" : "var(--ink)", marginTop: 2 }}>✓</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.72rem", color: plan.accent ? "#888" : "var(--muted)" }}>{item}</span>
            </li>
          ))}
        </ul>

        <button style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "0.7rem", letterSpacing: "0.12em",
          textTransform: "uppercase",
          padding: "0.85rem",
          border: `2px solid ${plan.accent ? "var(--accent)" : "var(--rule)"}`,
          background: plan.accent
            ? hover ? "var(--accent)" : "transparent"
            : hover ? "var(--ink)" : "transparent",
          color: plan.accent
            ? hover ? "var(--paper)" : "var(--accent)"
            : hover ? "var(--paper)" : "var(--ink)",
          transition: "background 0.15s, color 0.15s",
          width: "100%",
        }}>{plan.cta} →</button>
      </div>
    </div>
  );
}

function Pricing() {
  const ref = useReveal();
  return (
    <section id="pricing" style={{ borderBottom: "2px solid var(--rule)" }}>
      <div ref={ref} className="reveal" style={{
        padding: "4rem 3rem 2rem",
        borderBottom: "2px solid var(--rule)",
        display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "2rem",
      }}>
        <div>
          <p style={{ fontSize: "0.62rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--muted)", marginBottom: "1rem" }}>— Pricing</p>
          <h2 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(3.5rem, 7vw, 7rem)",
            lineHeight: 0.88, letterSpacing: "0.02em",
          }}>
            Honest.<br />
            <span style={{ WebkitTextStroke: "2px var(--ink)", color: "transparent" }}>Brutal.</span><br />
            Pricing.
          </h2>
        </div>
        <p style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "0.8rem", lineHeight: 1.8,
          color: "var(--muted)", maxWidth: 340,
        }}>
          We don't hide features behind paywalls or bait-and-switch. Pick a plan. Use the tool. Ship the work.
        </p>
      </div>

      <div className="pricing-grid" style={{
        display: "grid", gridTemplateColumns: "repeat(3,1fr)",
        gap: 0,
      }}>
        {PLANS.map((plan, i) => (
          <div key={i} style={{
            padding: "3rem",
            borderRight: i < 2 ? "2px solid var(--rule)" : "none",
          }}>
            <PricingCard plan={plan} i={i} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── CTA FOOTER ─── */
function CtaFooter() {
  const ref = useReveal();
  return (
    <section style={{ borderBottom: "2px solid var(--rule)" }}>
      <div ref={ref} className="reveal" style={{
        padding: "6rem 3rem",
        display: "grid", gridTemplateColumns: "1fr 1fr",
        alignItems: "center", gap: "4rem",
      }}>
        <div>
          <h2 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(4rem, 8vw, 9rem)",
            lineHeight: 0.88, letterSpacing: "0.01em",
          }}>
            Ship<br />
            <span style={{ color: "var(--accent)" }}>Bolder.</span>
          </h2>
        </div>
        <div>
          <p style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.9rem", lineHeight: 1.8,
            color: "var(--muted)", marginBottom: "2.5rem",
          }}>
            Stop fighting your design tool. GRID gets out of the way and lets the work breathe.
            2,400 teams are already building something worth looking at.
          </p>
          <div style={{ display: "flex", gap: 0, border: "2px solid var(--rule)" }}>
            <input
              type="email" placeholder="your@studio.com"
              style={{
                flex: 1, padding: "1rem 1.25rem",
                fontFamily: "'DM Mono', monospace", fontSize: "0.82rem",
                border: "none", background: "transparent",
                color: "var(--ink)",
              }}
            />
            <button className="btn accent" style={{ height: "auto", padding: "0 2rem", borderRight: "none" }}>
              JOIN BETA
            </button>
          </div>
          <p style={{ fontSize: "0.6rem", color: "var(--muted)", marginTop: "0.75rem", letterSpacing: "0.08em" }}>
            FREE TO START · SHIPS IN 2 MINUTES · NO SALES CALL
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─── FOOTER ─── */
function Footer() {
  const links = {
    "Product": ["Features","Changelog","Roadmap","Status"],
    "Company": ["About","Blog","Careers","Press"],
    "Legal": ["Privacy","Terms","Security","DPA"],
  };
  return (
    <footer style={{ borderBottom: "2px solid var(--rule)" }}>
      <div style={{
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr",
        gap: 0,
        borderBottom: "2px solid var(--rule)",
      }}>
        {/* Brand col */}
        <div style={{ padding: "3rem", borderRight: "2px solid var(--rule)" }}>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "3rem", letterSpacing: "0.08em",
            marginBottom: "1rem",
          }}>GRID</div>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.72rem", color: "var(--muted)", lineHeight: 1.7, maxWidth: 260 }}>
            Design infrastructure for teams who care about the craft.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
            {["TW","GH","DR","LI"].map(s => (
              <a key={s} href="#" style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: "0.62rem", letterSpacing: "0.1em",
                border: "1px solid var(--border)",
                padding: "0.35rem 0.65rem",
                color: "var(--muted)",
                transition: "border-color 0.15s, color 0.15s",
              }}
                onMouseEnter={e => { e.target.style.borderColor = "var(--ink)"; e.target.style.color = "var(--ink)"; }}
                onMouseLeave={e => { e.target.style.borderColor = "var(--border)"; e.target.style.color = "var(--muted)"; }}
              >{s}</a>
            ))}
          </div>
        </div>

        {/* Link cols */}
        {Object.entries(links).map(([col, items], i) => (
          <div key={col} style={{
            padding: "3rem 2rem",
            borderRight: i < 2 ? "2px solid var(--rule)" : "none",
          }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.62rem", letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "1.5rem" }}>
              {col}
            </div>
            {items.map(item => (
              <a key={item} href="#" style={{
                display: "block",
                fontFamily: "'DM Mono', monospace",
                fontSize: "0.72rem", color: "var(--muted)",
                padding: "0.4rem 0",
                transition: "color 0.15s",
              }}
                onMouseEnter={e => e.target.style.color = "var(--ink)"}
                onMouseLeave={e => e.target.style.color = "var(--muted)"}
              >{item}</a>
            ))}
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "1.25rem 3rem",
        fontFamily: "'DM Mono', monospace",
        fontSize: "0.62rem", color: "var(--muted)",
        letterSpacing: "0.08em", flexWrap: "wrap", gap: "0.5rem",
      }}>
        <span>© 2025 GRID SYSTEMS INC. ALL RIGHTS RESERVED.</span>
        <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00cc44", display: "inline-block", animation: "gridPulse 2s infinite" }} />
          ALL SYSTEMS OPERATIONAL
        </span>
      </div>
    </footer>
  );
}

/* ─── ROOT ─── */
export default function App() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Cursor />
      <Nav />
      <main style={{ paddingTop: 56 }}>
        <Hero />
        <Stats />
        <Features />
        <Playground />
        <Pricing />
        <CtaFooter />
      </main>
      <Footer />
    </>
  );
}
