import React, { useState, useRef, useCallback, useEffect } from "react";
import { RotateCcw, Star, Clock, Trophy, ArrowRight } from "lucide-react";

const FONT_STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;700;800&display=swap');

.asg-root * { box-sizing: border-box; }
.asg-root { font-family: 'Nunito', sans-serif; }
.asg-display { font-family: 'Fredoka', sans-serif; }

@keyframes asg-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-8px) rotate(-4deg); }
  40% { transform: translateX(8px) rotate(4deg); }
  60% { transform: translateX(-6px) rotate(-3deg); }
  80% { transform: translateX(6px) rotate(3deg); }
}
.asg-shake { animation: asg-shake 0.45s ease; }

@keyframes asg-pop {
  0% { transform: scale(0.3); opacity: 0; }
  60% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
.asg-pop { animation: asg-pop 0.35s ease-out; }

@keyframes asg-bob {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}
.asg-bob { animation: asg-bob 2.6s ease-in-out infinite; }

@keyframes asg-float-cloud {
  0% { transform: translateX(0); }
  100% { transform: translateX(24px); }
}
.asg-cloud { animation: asg-float-cloud 5s ease-in-out infinite alternate; }

@keyframes asg-confetti-fall {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(70px) rotate(360deg); opacity: 0; }
}
.asg-confetti { animation: asg-confetti-fall 0.9s ease-out forwards; }

@keyframes asg-plus {
  0% { transform: translateY(0) scale(0.8); opacity: 1; }
  100% { transform: translateY(-40px) scale(1.2); opacity: 0; }
}
.asg-plus { animation: asg-plus 0.8s ease-out forwards; }

@keyframes asg-trophy-bounce {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(-6deg); }
}
.asg-trophy { animation: asg-trophy-bounce 1.1s ease-in-out infinite; }

@keyframes asg-urgent-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}
.asg-urgent { animation: asg-urgent-pulse 0.5s ease-in-out infinite; }

@keyframes asg-bar-flash {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
.asg-bar-flash { animation: asg-bar-flash 0.7s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .asg-bob, .asg-cloud, .asg-shake, .asg-pop, .asg-confetti, .asg-plus, .asg-trophy, .asg-urgent, .asg-bar-flash { animation: none !important; }
}
`;

// Full animal roster per habitat, ordered so easier/more-familiar animals come first
const ROSTER = {
  farm: [
    { id: "cow", emoji: "🐮", name: "Cow" },
    { id: "pig", emoji: "🐷", name: "Pig" },
    { id: "chick", emoji: "🐔", name: "Chicken" },
    { id: "sheep", emoji: "🐑", name: "Sheep" },
    { id: "horse", emoji: "🐴", name: "Horse" },
    { id: "duck", emoji: "🦆", name: "Duck" },
  ],
  ocean: [
    { id: "fish", emoji: "🐠", name: "Fish" },
    { id: "octopus", emoji: "🐙", name: "Octopus" },
    { id: "dolphin", emoji: "🐬", name: "Dolphin" },
    { id: "crab", emoji: "🦀", name: "Crab" },
    { id: "turtle", emoji: "🐢", name: "Turtle" },
    { id: "whale", emoji: "🐋", name: "Whale" },
  ],
  jungle: [
    { id: "lion", emoji: "🦁", name: "Lion" },
    { id: "elephant", emoji: "🐘", name: "Elephant" },
    { id: "giraffe", emoji: "🦒", name: "Giraffe" },
    { id: "monkey", emoji: "🐒", name: "Monkey" },
    { id: "zebra", emoji: "🦓", name: "Zebra" },
    { id: "tiger", emoji: "🐯", name: "Tiger" },
  ],
  arctic: [
    { id: "polarbear", emoji: "🐻‍❄️", name: "Polar Bear" },
    { id: "penguin", emoji: "🐧", name: "Penguin" },
    { id: "seal", emoji: "🦭", name: "Seal" },
    { id: "reindeer", emoji: "🦌", name: "Reindeer" },
    { id: "owl", emoji: "🦉", name: "Snowy Owl" },
  ],
  desert: [
    { id: "camel", emoji: "🐫", name: "Camel" },
    { id: "scorpion", emoji: "🦂", name: "Scorpion" },
    { id: "snake", emoji: "🐍", name: "Snake" },
    { id: "lizard", emoji: "🦎", name: "Lizard" },
    { id: "fennec", emoji: "🦊", name: "Fennec Fox" },
  ],
};

const HOMES = {
  farm: { label: "Farm", bg: "#E8B14C", dark: "#B5792A", roofColor: "#A63D2F", shape: "barn" },
  ocean: { label: "Ocean", bg: "#3AAFC9", dark: "#1F7A91", roofColor: "#1B5E75", shape: "wave" },
  jungle: { label: "Jungle", bg: "#5DA83B", dark: "#356B1F", roofColor: "#274F13", shape: "arch", icons: ["🌿", "🌿", "🌿"] },
  arctic: { label: "Arctic", bg: "#CFEBF7", dark: "#2E6E86", roofColor: "#8AD0E8", shape: "arch", icons: ["❄️", "❄️", "❄️"] },
  desert: { label: "Desert", bg: "#F0D89A", dark: "#8A5A1E", roofColor: "#DDAE55", shape: "arch", icons: ["🌵", "☀️", "🌵"] },
};

// Progressive difficulty with time limits per stage
const STAGES = [
  { id: 1, name: "Easy", homes: ["farm", "ocean", "jungle"], perHome: 3, timeLimit: 60 },
  { id: 2, name: "Medium", homes: ["farm", "ocean", "jungle"], perHome: 6, timeLimit: 120 },
  { id: 3, name: "Hard", homes: ["farm", "ocean", "jungle", "arctic", "desert"], perHome: 99, timeLimit: 180 },
];

function buildStageAnimals(stage) {
  const list = [];
  stage.homes.forEach((homeKey) => {
    const pool = ROSTER[homeKey].slice(0, stage.perHome);
    pool.forEach((a) => list.push({ ...a, home: homeKey, uid: `${stage.id}-${homeKey}-${a.id}` }));
  });
  return list;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s.toString().padStart(2, "0")}s` : `${s}s`;
}

function loadBestTimes() {
  try {
    return JSON.parse(localStorage.getItem("asg-best-times") || "{}");
  } catch {
    return {};
  }
}

function saveBestTimes(bt) {
  try {
    localStorage.setItem("asg-best-times", JSON.stringify(bt));
  } catch {
    // localStorage unavailable — ignore
  }
}

function BinShape({ homeKey, children }) {
  const h = HOMES[homeKey];
  if (h.shape === "barn") {
    return (
      <div style={{ position: "relative" }}>
        <svg width="100%" height="30" viewBox="0 0 200 30" preserveAspectRatio="none" style={{ display: "block" }}>
          <polygon points="0,30 100,0 200,30" fill={h.roofColor} />
        </svg>
        <div style={{ background: h.bg, borderRadius: "0 0 18px 18px" }}>{children}</div>
      </div>
    );
  }
  if (h.shape === "wave") {
    return (
      <div style={{ position: "relative" }}>
        <svg width="100%" height="26" viewBox="0 0 200 26" preserveAspectRatio="none" style={{ display: "block" }}>
          <path d="M0,17 Q25,0 50,17 T100,17 T150,17 T200,17 V26 H0 Z" fill={h.roofColor} />
        </svg>
        <div style={{ background: h.bg, borderRadius: "0 0 18px 18px" }}>{children}</div>
      </div>
    );
  }
  return (
    <div>
      <div style={{ background: h.roofColor, borderRadius: "24px 24px 0 0", height: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
        {h.icons.map((ic, i) => (
          <span key={i} style={{ fontSize: 12 }}>{ic}</span>
        ))}
      </div>
      <div style={{ background: h.bg, borderRadius: "0 0 18px 18px" }}>{children}</div>
    </div>
  );
}

export default function AnimalSortingGame() {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = STAGES[stageIndex];
  const isLastStage = stageIndex === STAGES.length - 1;

  const [order, setOrder] = useState(() => shuffle(buildStageAnimals(STAGES[0])));
  const [placed, setPlaced] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });
  const [wrongShake, setWrongShake] = useState(null);
  const [hint, setHint] = useState("Tap an animal, then tap its home! Or drag it there.");
  const [confetti, setConfetti] = useState([]);
  const [plusFloats, setPlusFloats] = useState([]);
  const [remaining, setRemaining] = useState(() => STAGES[0].timeLimit);
  const [timeUp, setTimeUp] = useState(false);
  const [bestTimes, setBestTimes] = useState(() => loadBestTimes());
  const [finishedTime, setFinishedTime] = useState(null);
  const [justBeatBest, setJustBeatBest] = useState(false);

  const binRefs = useRef({});
  const startPos = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);

  const total = order.length;
  const placedCount = Object.keys(placed).length;
  const isComplete = total > 0 && placedCount === total;
  const gameOver = timeUp && !isComplete;

  // Derived timer visuals
  const timeRatio = remaining / stage.timeLimit;
  const isUrgent = remaining <= 15 && remaining > 0 && !isComplete;

  // Countdown timer
  useEffect(() => {
    if (isComplete || timeUp) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setTimeUp(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isComplete, timeUp, stageIndex]);

  // Capture finish time once when stage completes
  useEffect(() => {
    if (isComplete && finishedTime === null) {
      const timeUsed = stage.timeLimit - remaining;
      setFinishedTime(timeUsed);
      setBestTimes((bt) => {
        const prevBest = bt[stage.id];
        if (prevBest === undefined || timeUsed < prevBest) {
          setJustBeatBest(prevBest !== undefined);
          const newBt = { ...bt, [stage.id]: timeUsed };
          saveBestTimes(newBt);
          return newBt;
        }
        return bt;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete]);

  const spawnConfetti = useCallback((x, y) => {
    const colors = ["#FFC93C", "#FF6B6B", "#4ECDC4", "#95E06C", "#FF9F45"];
    const pieces = Array.from({ length: 10 }).map((_, i) => ({
      id: `${Date.now()}-${i}-${Math.random()}`,
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 10,
      color: colors[i % colors.length],
      rot: Math.random() * 360,
    }));
    setConfetti((c) => [...c, ...pieces]);
    setTimeout(() => {
      setConfetti((c) => c.filter((p) => !pieces.find((np) => np.id === p.id)));
    }, 900);
  }, []);

  const placeAnimal = useCallback(
    (animal, clientX, clientY) => {
      let target = null;
      for (const key of Object.keys(binRefs.current)) {
        const el = binRefs.current[key];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
          target = key;
          break;
        }
      }
      if (!target) return false;

      if (target === animal.home) {
        setPlaced((p) => ({ ...p, [animal.uid]: target }));
        setHint(`Yes! ${animal.name} lives at the ${HOMES[target].label}! 🎉`);
        const el = binRefs.current[target];
        if (el) {
          const r = el.getBoundingClientRect();
          spawnConfetti(r.left + r.width / 2, r.top + r.height / 3);
        }
        const floatId = `${animal.uid}-${Date.now()}`;
        setPlusFloats((f) => [...f, { id: floatId, x: clientX, y: clientY }]);
        setTimeout(() => setPlusFloats((f) => f.filter((x) => x.id !== floatId)), 800);
      } else {
        setWrongShake(animal.uid);
        setHint(`Not quite! ${animal.name} lives at the ${HOMES[animal.home].label}. Try again! 🤔`);
        setTimeout(() => setWrongShake(null), 450);
      }
      return true;
    },
    [spawnConfetti]
  );

  const onPointerDown = (e, animal) => {
    if (timeUp || isComplete) return;
    e.preventDefault();
    startPos.current = { x: e.clientX, y: e.clientY };
    movedRef.current = false;
    setDragId(animal.uid);
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    if (!dragId) return;
    const animal = order.find((a) => a.uid === dragId);

    const onMove = (e) => {
      const dx = e.clientX - startPos.current.x;
      const dy = e.clientY - startPos.current.y;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) movedRef.current = true;
      setDragPos({ x: e.clientX, y: e.clientY });
    };

    const onUp = (e) => {
      if (movedRef.current) {
        placeAnimal(animal, e.clientX, e.clientY);
      } else {
        setSelectedId((cur) => (cur === animal.uid ? null : animal.uid));
      }
      setDragId(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragId, order, placeAnimal]);

  const onBinClick = (homeKey) => {
    if (!selectedId || timeUp) return;
    const animal = order.find((a) => a.uid === selectedId);
    const el = binRefs.current[homeKey];
    if (!el) return;
    const r = el.getBoundingClientRect();
    placeAnimal(animal, r.left + r.width / 2, r.top + r.height / 2);
    setSelectedId(null);
  };

  const startStage = (index) => {
    const s = STAGES[index];
    setStageIndex(index);
    setOrder(shuffle(buildStageAnimals(s)));
    setPlaced({});
    setSelectedId(null);
    setRemaining(s.timeLimit);
    setTimeUp(false);
    setFinishedTime(null);
    setJustBeatBest(false);
    setHint("Tap an animal, then tap its home! Or drag it there.");
  };

  const dockAnimals = order.filter((a) => !placed[a.uid]);
  const activeHomes = stage.homes;

  // Timer bar color based on remaining time
  const barColor = isUrgent ? "#FF4444" : timeRatio > 0.5 ? "#4ECDC4" : "#FFC93C";

  return (
    <div
      className="asg-root"
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "linear-gradient(180deg, #8FD9EE 0%, #BEEAD8 60%, #DFF3C8 100%)",
        position: "relative",
        overflow: "hidden",
        paddingBottom: 40,
      }}
    >
      <style>{FONT_STYLE}</style>

      <div className="asg-bob" style={{ position: "absolute", top: 18, right: 24, width: 60, height: 60, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFE58A, #FFC93C)", boxShadow: "0 0 24px rgba(255,201,60,0.6)" }} />
      <div className="asg-cloud" style={{ position: "absolute", top: 26, left: 20, width: 70, height: 26, background: "white", borderRadius: 30, opacity: 0.9 }} />
      <div className="asg-cloud" style={{ position: "absolute", top: 56, left: 90, width: 46, height: 18, background: "white", borderRadius: 30, opacity: 0.8, animationDelay: "1s" }} />

      {/* Stage indicator */}
      <div style={{ textAlign: "center", paddingTop: 14, position: "relative", zIndex: 2 }}>
        <div style={{ display: "inline-flex", gap: 8, alignItems: "center", background: "rgba(255,255,255,0.7)", borderRadius: 20, padding: "5px 14px" }}>
          {STAGES.map((s, i) => (
            <React.Fragment key={s.id}>
              <span
                className="asg-display"
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: i === stageIndex ? "#2B5B3E" : i < stageIndex ? "#7AAE8A" : "#B7C9BC",
                  textDecoration: i < stageIndex ? "underline" : "none",
                }}
              >
                {s.name}
              </span>
              {i < STAGES.length - 1 && <span style={{ color: "#B7C9BC" }}>›</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Header */}
      <div style={{ textAlign: "center", paddingTop: 10, position: "relative", zIndex: 2 }}>
        <h1 className="asg-display" style={{ fontSize: 32, fontWeight: 700, color: "#2B5B3E", margin: 0, textShadow: "0 2px 0 rgba(255,255,255,0.6)" }}>
          Where Do I Live? 🏡
        </h1>
        <p aria-live="polite" style={{ marginTop: 6, fontSize: 16, color: "#2B5B3E", fontWeight: 700, maxWidth: 420, marginLeft: "auto", marginRight: "auto" }}>{hint}</p>
      </div>

      {/* Timer + progress */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, marginTop: 8, position: "relative", zIndex: 2, flexWrap: "wrap" }}>
        <div
          role="timer"
          aria-label={`${formatTime(remaining)} remaining`}
          className={isUrgent ? "asg-urgent" : ""}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            background: isUrgent ? "rgba(255,68,68,0.9)" : "rgba(255,255,255,0.7)",
            borderRadius: 14,
            padding: "4px 10px",
            transition: "background 0.3s ease",
          }}
        >
          <Clock size={16} color={isUrgent ? "white" : "#2B5B3E"} />
          <span className="asg-display" style={{ fontWeight: 600, color: isUrgent ? "white" : "#2B5B3E", fontSize: 14 }}>
            {formatTime(remaining)}
          </span>
        </div>
        {bestTimes[stage.id] !== undefined && (
          <div style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.7)", borderRadius: 14, padding: "4px 10px" }}>
            <Trophy size={16} color="#E8A400" />
            <span className="asg-display" style={{ fontWeight: 600, color: "#B5792A", fontSize: 14 }}>Best: {formatTime(bestTimes[stage.id])}</span>
          </div>
        )}
        <div style={{ display: "flex", gap: 4 }} aria-label={`${placedCount} of ${total} animals sorted`}>
          {Array.from({ length: total }).map((_, i) => (
            <Star key={i} size={16} fill={i < placedCount ? "#FFC93C" : "none"} color={i < placedCount ? "#E8A400" : "#ffffffaa"} strokeWidth={2} />
          ))}
        </div>
      </div>

      {/* Countdown progress bar */}
      <div style={{ maxWidth: 420, width: "88%", margin: "8px auto 0", position: "relative", zIndex: 2 }}>
        <div
          role="progressbar"
          aria-valuenow={remaining}
          aria-valuemin={0}
          aria-valuemax={stage.timeLimit}
          aria-label="Time remaining"
          style={{ background: "rgba(255,255,255,0.35)", borderRadius: 8, height: 10, overflow: "hidden" }}
        >
          <div
            className={isUrgent ? "asg-bar-flash" : ""}
            style={{
              width: `${timeRatio * 100}%`,
              height: "100%",
              background: barColor,
              borderRadius: 8,
              transition: "width 1s linear, background 0.5s ease",
            }}
          />
        </div>
      </div>

      {/* Dock of animals */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, padding: "20px 20px", position: "relative", zIndex: 2, minHeight: 100 }}>
        {dockAnimals.map((animal) => {
          const isDragging = dragId === animal.uid;
          const isSelected = selectedId === animal.uid;
          const isWrong = wrongShake === animal.uid;
          const style = isDragging
            ? { position: "fixed", left: dragPos.x - 40, top: dragPos.y - 40, zIndex: 50, pointerEvents: "none" }
            : { position: "relative" };
          return (
            <div
              key={animal.uid}
              role="button"
              aria-label={`${animal.name} — drag to its home`}
              tabIndex={timeUp || isComplete ? -1 : 0}
              onPointerDown={(e) => onPointerDown(e, animal)}
              className={isWrong ? "asg-shake" : ""}
              style={{
                ...style,
                width: 80,
                height: 80,
                background: isSelected ? "#FFF3C4" : "white",
                borderRadius: 18,
                border: isSelected ? "4px solid #FFC93C" : "4px solid transparent",
                boxShadow: "0 6px 0 rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 40,
                cursor: timeUp ? "not-allowed" : "grab",
                touchAction: "none",
                userSelect: "none",
                transform: isSelected ? "scale(1.08)" : "scale(1)",
                transition: "transform 0.15s ease, background 0.15s ease",
                opacity: timeUp ? 0.5 : 1,
              }}
            >
              {animal.emoji}
            </div>
          );
        })}
        {dockAnimals.length === 0 && !isComplete && <div style={{ color: "#2B5B3E", fontWeight: 700 }}>Sorting complete!</div>}
      </div>

      {/* Bins */}
      <div style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap", padding: "10px 16px", position: "relative", zIndex: 2 }}>
        {activeHomes.map((key) => {
          const h = HOMES[key];
          const loadedAnimals = order.filter((a) => placed[a.uid] === key);
          return (
            <div key={key} style={{ width: 170 }}>
              <div
                ref={(el) => (binRefs.current[key] = el)}
                role="button"
                aria-label={`${h.label} habitat — drop animals here`}
                onClick={() => onBinClick(key)}
                style={{ cursor: selectedId && !timeUp ? "pointer" : "default" }}
              >
                <BinShape homeKey={key}>
                  <div style={{ minHeight: 80, display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: 5, padding: "8px 10px" }}>
                    {loadedAnimals.map((a) => (
                      <span key={a.uid} className="asg-pop" role="img" aria-label={a.name} style={{ fontSize: 24 }}>{a.emoji}</span>
                    ))}
                  </div>
                </BinShape>
              </div>
              <div className="asg-display" style={{ textAlign: "center", marginTop: 6, fontWeight: 600, fontSize: 16, color: h.dark }}>{h.label}</div>
            </div>
          );
        })}
      </div>

      {/* Confetti */}
      {confetti.map((p) => (
        <div key={p.id} className="asg-confetti" style={{ position: "fixed", left: p.x, top: p.y, width: 8, height: 8, background: p.color, borderRadius: 2, transform: `rotate(${p.rot}deg)`, zIndex: 60, pointerEvents: "none" }} />
      ))}

      {/* +1 floats */}
      {plusFloats.map((f) => (
        <div key={f.id} className="asg-plus asg-display" style={{ position: "fixed", left: f.x, top: f.y, color: "#E8A400", fontWeight: 700, fontSize: 22, zIndex: 60, pointerEvents: "none" }}>+1 ⭐</div>
      ))}

      {/* Time's Up overlay */}
      {gameOver && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(120,30,30,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div className="asg-pop" style={{ background: "white", borderRadius: 28, padding: "30px 26px", textAlign: "center", maxWidth: 360, boxShadow: "0 10px 0 rgba(0,0,0,0.15)" }}>
            <div style={{ fontSize: 54 }}>⏰</div>
            <h2 className="asg-display" style={{ fontSize: 26, color: "#A63D2F", margin: "8px 0" }}>
              Time's Up!
            </h2>
            <p style={{ color: "#4a4a4a", fontWeight: 700, marginBottom: 6 }}>
              You sorted {placedCount} of {total} animals!
            </p>
            <p style={{ color: "#7A7A7A", fontWeight: 700, marginBottom: 18, fontSize: 14 }}>
              Don't worry — try again and you'll do great! 💪
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                onClick={() => startStage(stageIndex)}
                className="asg-display"
                style={{ background: "#4ECDC4", border: "none", borderRadius: 16, padding: "12px 22px", fontSize: 17, fontWeight: 600, color: "#0B4F49", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: "0 4px 0 #2E9A91" }}
              >
                <RotateCcw size={18} /> Try Again
              </button>
              {stageIndex > 0 && (
                <button
                  onClick={() => startStage(stageIndex - 1)}
                  className="asg-display"
                  style={{ background: "#F0F0F0", border: "none", borderRadius: 16, padding: "12px 18px", fontSize: 15, fontWeight: 600, color: "#555", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  Go back to {STAGES[stageIndex - 1].name}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Completion overlay */}
      {isComplete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(43,91,62,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div className="asg-pop" style={{ background: "white", borderRadius: 28, padding: "30px 26px", textAlign: "center", maxWidth: 360, boxShadow: "0 10px 0 rgba(0,0,0,0.15)" }}>
            <div className={isLastStage ? "asg-trophy" : ""} style={{ fontSize: 54 }}>{isLastStage ? "🏆" : "🎉"}</div>
            <h2 className="asg-display" style={{ fontSize: 26, color: "#2B5B3E", margin: "8px 0" }}>
              {isLastStage ? "You're a Habitat Hero!" : `${stage.name} stage complete!`}
            </h2>
            <p style={{ color: "#4a4a4a", fontWeight: 700, marginBottom: 2 }}>
              Finished in {formatTime(finishedTime ?? (stage.timeLimit - remaining))}{justBeatBest ? " — new best time! 🥇" : ""}
            </p>
            <p style={{ color: "#7AAE8A", fontWeight: 700, marginBottom: 10, fontSize: 14 }}>
              ⏱️ {formatTime(remaining)} to spare!
            </p>
            {!isLastStage && (
              <p style={{ color: "#7A7A7A", fontWeight: 700, marginBottom: 18, fontSize: 14 }}>
                Ready for {STAGES[stageIndex + 1].name} mode? More animals, more homes!
              </p>
            )}
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              {!isLastStage ? (
                <button
                  onClick={() => startStage(stageIndex + 1)}
                  className="asg-display"
                  style={{ background: "#4ECDC4", border: "none", borderRadius: 16, padding: "12px 22px", fontSize: 17, fontWeight: 600, color: "#0B4F49", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: "0 4px 0 #2E9A91" }}
                >
                  Next Stage <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  onClick={() => startStage(0)}
                  className="asg-display"
                  style={{ background: "#FFC93C", border: "none", borderRadius: 16, padding: "12px 22px", fontSize: 17, fontWeight: 600, color: "#5A3E00", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: "0 4px 0 #C79600" }}
                >
                  <RotateCcw size={18} /> Restart from Easy
                </button>
              )}
              <button
                onClick={() => startStage(stageIndex)}
                className="asg-display"
                style={{ background: "#F0F0F0", border: "none", borderRadius: 16, padding: "12px 18px", fontSize: 15, fontWeight: 600, color: "#555", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <RotateCcw size={16} /> Replay
              </button>
            </div>
          </div>
        </div>
      )}

      {!isComplete && !timeUp && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 10, position: "relative", zIndex: 2 }}>
          <button
            onClick={() => startStage(stageIndex)}
            className="asg-display"
            style={{ background: "white", border: "none", borderRadius: 14, padding: "8px 18px", fontSize: 14, fontWeight: 600, color: "#2B5B3E", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, boxShadow: "0 3px 0 rgba(0,0,0,0.12)" }}
          >
            <RotateCcw size={16} /> Shuffle again
          </button>
        </div>
      )}
    </div>
  );
}
