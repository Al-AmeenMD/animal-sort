import React, { useState, useRef, useCallback, useEffect } from "react";
import { RotateCcw, Star, Clock, Trophy, ArrowRight, Lightbulb, Volume2, VolumeX, Zap, Settings, User, Users } from "lucide-react";

// ──────────────────────────────────────────────
// Sound engine (Web Audio API — zero external files)
// ──────────────────────────────────────────────
const AudioCtx = typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : null;
let _actx = null;
function getAudioCtx() {
  if (!_actx && AudioCtx) _actx = new AudioCtx();
  return _actx;
}

function playTone(freq, duration, type = "sine", vol = 0.18) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function sfxCorrect() {
  playTone(523, 0.12, "sine", 0.2);
  setTimeout(() => playTone(659, 0.12, "sine", 0.2), 80);
  setTimeout(() => playTone(784, 0.18, "sine", 0.2), 160);
}

// Gentle wrong boop
function sfxWrong() {
  playTone(200, 0.15, "square", 0.1);
  setTimeout(() => playTone(180, 0.2, "square", 0.1), 120);
}

function sfxTick() {
  playTone(900, 0.05, "sine", 0.08);
}

function sfxVictory() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => playTone(n, 0.2, "sine", 0.15), i * 120));
}

function sfxStreak() {
  playTone(880, 0.1, "triangle", 0.12);
  setTimeout(() => playTone(1100, 0.15, "triangle", 0.15), 80);
}

// ──────────────────────────────────────────────
// Styles & Animation definitions
// ──────────────────────────────────────────────
const FONT_STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;700;800&display=swap');

.asg-root * { box-sizing: border-box; }
.asg-root { font-family: 'Nunito', sans-serif; transition: background 0.5s ease, color 0.5s ease; }
.asg-display { font-family: 'Fredoka', sans-serif; }

/* Custom Focus Ring styling for Keyboard navigation */
.asg-focusable:focus-visible {
  outline: 4px dashed #FFC93C !important;
  outline-offset: 4px;
  transform: scale(1.08) !important;
  z-index: 10;
}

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

@keyframes asg-streak-glow {
  0% { box-shadow: 0 0 0 rgba(255,201,60,0); }
  50% { box-shadow: 0 0 30px rgba(255,201,60,0.6); }
  100% { box-shadow: 0 0 0 rgba(255,201,60,0); }
}
.asg-streak-glow { animation: asg-streak-glow 0.8s ease-out; }

@keyframes asg-streak-toast {
  0% { transform: scale(0.5) translateY(10px); opacity: 0; }
  30% { transform: scale(1.15) translateY(0); opacity: 1; }
  80% { transform: scale(1) translateY(0); opacity: 1; }
  100% { transform: scale(0.9) translateY(-10px); opacity: 0; }
}
.asg-streak-toast { animation: asg-streak-toast 1.2s ease-out forwards; }

@keyframes asg-hint-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(78,205,196,0); }
  50% { box-shadow: 0 0 0 12px rgba(78,205,196,0.35); }
}
.asg-hint-pulse { animation: asg-hint-pulse 0.7s ease-in-out 3; }

@media (prefers-reduced-motion: reduce) {
  .asg-bob, .asg-cloud, .asg-shake, .asg-pop, .asg-confetti, .asg-plus, .asg-trophy,
  .asg-urgent, .asg-bar-flash, .asg-streak-glow, .asg-streak-toast, .asg-hint-pulse { animation: none !important; }
}

/* Responsive layout */
@media (max-width: 600px) {
  .asg-bins-row { flex-direction: column !important; align-items: center !important; }
  .asg-bin-wrap { width: 90% !important; max-width: 340px !important; }
  .asg-dock { gap: 10px !important; padding: 14px 10px !important; }
  .asg-dock-card { width: 68px !important; height: 68px !important; font-size: 32px !important; }
  .asg-title { font-size: 24px !important; }
  .asg-card-label { font-size: 10px !important; }
}
@media (min-width: 601px) and (max-width: 900px) {
  .asg-bin-wrap { width: 160px !important; }
  .asg-dock-card { width: 72px !important; height: 72px !important; font-size: 36px !important; }
}

/* Certificate Print layout style */
@media print {
  body, .asg-root {
    background: white !important;
    background-image: none !important;
    color: black !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: auto !important;
  }
  /* Hide all regular UI when printing */
  .asg-root > *:not(.asg-print-cert-wrap) {
    display: none !important;
  }
  .asg-print-cert-wrap {
    display: block !important;
    position: static !important;
    width: 100% !important;
    max-width: 100% !important;
    box-shadow: none !important;
    border: 10px double #E8A400 !important;
    padding: 50px 30px !important;
    text-align: center !important;
    background: white !important;
    color: #333 !important;
    border-radius: 0 !important;
    margin: 0 auto !important;
  }
}
`;

// ──────────────────────────────────────────────
// Animal data with fun facts
// ──────────────────────────────────────────────
const ROSTER = {
  farm: [
    { id: "cow", emoji: "🐮", name: "Cow", fact: "Cows have best friends and get stressed when separated!" },
    { id: "pig", emoji: "🐷", name: "Pig", fact: "Pigs are smarter than most dogs and can play video games!" },
    { id: "chick", emoji: "🐔", name: "Chicken", fact: "Chickens can remember over 100 different faces!" },
    { id: "sheep", emoji: "🐑", name: "Sheep", fact: "Sheep can recognize emotions on human faces!" },
    { id: "horse", emoji: "🐴", name: "Horse", fact: "Horses can sleep both standing up and lying down!" },
    { id: "duck", emoji: "🦆", name: "Duck", fact: "Ducks' quacks don't echo — and nobody knows why!" },
  ],
  ocean: [
    { id: "fish", emoji: "🐠", name: "Fish", fact: "Some fish can recognize themselves in a mirror!" },
    { id: "octopus", emoji: "🐙", name: "Octopus", fact: "Octopuses have 3 hearts and blue blood!" },
    { id: "dolphin", emoji: "🐬", name: "Dolphin", fact: "Dolphins give each other unique names using whistles!" },
    { id: "crab", emoji: "🦀", name: "Crab", fact: "Crabs can walk in all directions, not just sideways!" },
    { id: "turtle", emoji: "🐢", name: "Turtle", fact: "Sea turtles can hold their breath for up to 5 hours!" },
    { id: "whale", emoji: "🐋", name: "Whale", fact: "A blue whale's heart is the size of a small car!" },
  ],
  jungle: [
    { id: "lion", emoji: "🦁", name: "Lion", fact: "A lion's roar can be heard from 5 miles away!" },
    { id: "elephant", emoji: "🐘", name: "Elephant", fact: "Elephants are the only animals that can't jump!" },
    { id: "giraffe", emoji: "🦒", name: "Giraffe", fact: "Every giraffe has a unique pattern, like fingerprints!" },
    { id: "monkey", emoji: "🐒", name: "Monkey", fact: "Monkeys peel bananas from the bottom, not the top!" },
    { id: "zebra", emoji: "🦓", name: "Zebra", fact: "No two zebras have the same stripe pattern!" },
    { id: "tiger", emoji: "🐯", name: "Tiger", fact: "Tigers' stripes are on their skin, not just their fur!" },
  ],
  arctic: [
    { id: "polarbear", emoji: "🐻‍❄️", name: "Polar Bear", fact: "Polar bears have black skin under their white fur!" },
    { id: "penguin", emoji: "🐧", name: "Penguin", fact: "Penguins propose with a pebble they search for carefully!" },
    { id: "seal", emoji: "🦭", name: "Seal", fact: "Seals can sleep underwater and come up to breathe automatically!" },
    { id: "reindeer", emoji: "🦌", name: "Reindeer", fact: "Reindeer eyes change color from gold to blue in winter!" },
    { id: "owl", emoji: "🦉", name: "Snowy Owl", fact: "Snowy owls can turn their heads almost all the way around!" },
  ],
  desert: [
    { id: "camel", emoji: "🐫", name: "Camel", fact: "Camels store fat in their humps, not water!" },
    { id: "scorpion", emoji: "🦂", name: "Scorpion", fact: "Scorpions glow bright blue-green under UV light!" },
    { id: "snake", emoji: "🐍", name: "Snake", fact: "Snakes smell with their tongues, not their noses!" },
    { id: "lizard", emoji: "🦎", name: "Lizard", fact: "Some lizards can detach their tail to escape predators!" },
    { id: "fennec", emoji: "🦊", name: "Fennec Fox", fact: "Fennec foxes have huge ears to stay cool in the desert!" },
  ],
};

const HOMES = {
  farm: { label: "Farm", bg: "#E8B14C", dark: "#B5792A", roofColor: "#A63D2F", shape: "barn", hint: "🌾 Barn animals" },
  ocean: { label: "Ocean", bg: "#3AAFC9", dark: "#1F7A91", roofColor: "#1B5E75", shape: "wave", hint: "🌊 Sea creatures" },
  jungle: { label: "Jungle", bg: "#5DA83B", dark: "#356B1F", roofColor: "#274F13", shape: "arch", icons: ["🌿", "🌿", "🌿"], hint: "🌴 Wild animals" },
  arctic: { label: "Arctic", bg: "#CFEBF7", dark: "#2E6E86", roofColor: "#8AD0E8", shape: "arch", icons: ["❄️", "❄️", "❄️"], hint: "🧊 Cold-weather animals" },
  desert: { label: "Desert", bg: "#F0D89A", dark: "#8A5A1E", roofColor: "#DDAE55", shape: "arch", icons: ["🌵", "☀️", "🌵"], hint: "🏜️ Hot & dry animals" },
};

const STAGES = [
  { id: 1, name: "Easy", homes: ["farm", "ocean", "jungle"], perHome: 3, timeLimit: 60, maxHints: 3 },
  { id: 2, name: "Medium", homes: ["farm", "ocean", "jungle"], perHome: 6, timeLimit: 120, maxHints: 2 },
  { id: 3, name: "Hard", homes: ["farm", "ocean", "jungle", "arctic", "desert"], perHome: 99, timeLimit: 180, maxHints: 1 },
];

const THEMES = {
  sky: {
    bg: "linear-gradient(180deg, #8FD9EE 0%, #BEEAD8 60%, #DFF3C8 100%)",
    text: "#2B5B3E",
    accent: "#FFC93C",
    shadow: "rgba(0,0,0,0.12)"
  },
  sunset: {
    bg: "linear-gradient(180deg, #FF7E5F 0%, #FEB47B 60%, #FFEFC6 100%)",
    text: "#6D2E1E",
    accent: "#FF9F45",
    shadow: "rgba(109,46,30,0.15)"
  },
  night: {
    bg: "linear-gradient(180deg, #0F2027 0%, #203A43 50%, #2C5364 100%)",
    text: "#81E6D9",
    accent: "#FFE58A",
    shadow: "rgba(0,0,0,0.4)"
  },
  winter: {
    bg: "linear-gradient(180deg, #E0F2FE 0%, #BAE6FD 60%, #F1F5F9 100%)",
    text: "#0369A1",
    accent: "#38BDF8",
    shadow: "rgba(3,105,161,0.12)"
  }
};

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
  try { return JSON.parse(localStorage.getItem("asg-best-times") || "{}"); } catch { return {}; }
}
function saveBestTimes(bt) {
  try { localStorage.setItem("asg-best-times", JSON.stringify(bt)); } catch {}
}

function loadLeaderboard() {
  try { return JSON.parse(localStorage.getItem("asg-leaderboard") || "[]"); } catch { return []; }
}
function saveLeaderboard(lb) {
  try { localStorage.setItem("asg-leaderboard", JSON.stringify(lb)); } catch {}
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

// ──────────────────────────────────────────────
// Main Game Component
// ──────────────────────────────────────────────
export default function AnimalSortingGame() {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = STAGES[stageIndex];
  const isLastStage = stageIndex === STAGES.length - 1;

  // Student Name & Leaderboard states
  const [studentName, setStudentName] = useState(() => localStorage.getItem("asg-student-name") || "");
  const [showNamePrompt, setShowNamePrompt] = useState(!studentName);
  const [tempName, setTempName] = useState("");
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard());
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardTab, setLeaderboardTab] = useState(1);

  // Difficulty Settings states
  const [showSettings, setShowSettings] = useState(false);
  const [showAnimalNames, setShowAnimalNames] = useState(true);
  const [showHabitatHints, setShowHabitatHints] = useState(false);
  const [customTimeLimits, setCustomTimeLimits] = useState({ 1: 60, 2: 120, 3: 180 });
  const [currentTheme, setCurrentTheme] = useState("sky");

  // Classroom Local Hotseat Multiplayer states
  const [isHotseatMode, setIsHotseatMode] = useState(false);
  const [hotseatSessionState, setHotseatSessionState] = useState("setup"); // 'setup' | 'playing' | 'pass_device' | 'summary'
  const [playerCount, setPlayerCount] = useState(2);
  const [hotseatPlayers, setHotseatPlayers] = useState([]); // [{ name, score, time, completed, mistakes, maxStageIndex }]
  const [currentHotseatPlayerIndex, setCurrentHotseatPlayerIndex] = useState(0);
  const [hotseatSetupNames, setHotseatSetupNames] = useState(["Explorer 1", "Explorer 2", "Explorer 3", "Explorer 4", "Explorer 5", "Explorer 6", "Explorer 7", "Explorer 8"]);
  
  // Track cumulative time spent by a player across advanced stages in their turn
  const [hotseatCumulativeTime, setHotseatCumulativeTime] = useState(0);

  // Game Engine state
  const stageTimeLimit = customTimeLimits[stage.id] ?? stage.timeLimit;
  const [order, setOrder] = useState(() => shuffle(buildStageAnimals(STAGES[0])));
  const [placed, setPlaced] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });
  const [wrongShake, setWrongShake] = useState(null);
  const [hint, setHint] = useState("Tap an animal, then tap its home! Or drag it there.");
  const [confetti, setConfetti] = useState([]);
  const [plusFloats, setPlusFloats] = useState([]);
  const [remaining, setRemaining] = useState(stageTimeLimit);
  const [timeUp, setTimeUp] = useState(false);
  const [bestTimes, setBestTimes] = useState(() => loadBestTimes());
  const [finishedTime, setFinishedTime] = useState(null);
  const [justBeatBest, setJustBeatBest] = useState(false);

  // Gameplay configuration states
  const [soundOn, setSoundOn] = useState(true);
  const [learnMode, setLearnMode] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [streakToast, setStreakToast] = useState(null);
  const [hintsLeft, setHintsLeft] = useState(STAGES[0].maxHints);
  const [hintedBin, setHintedBin] = useState(null);
  const [mistakes, setMistakes] = useState(0);

  // Keyboard navigation focus state
  const [keyboardFocusIndex, setKeyboardFocusIndex] = useState(-1);

  const binRefs = useRef({});
  const startPos = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const prevTickRef = useRef(null);

  const total = order.length;
  const placedCount = Object.keys(placed).length;
  const isComplete = total > 0 && placedCount === total;
  const gameOver = timeUp && !isComplete;

  const activeTheme = THEMES[currentTheme] || THEMES.sky;

  // Derived timer visuals
  const timeRatio = remaining / stageTimeLimit;
  const isUrgent = remaining <= 15 && remaining > 0 && !isComplete && !learnMode;

  const dockAnimals = order.filter((a) => !placed[a.uid]);
  const activeHomes = stage.homes;

  // Countdown timer
  useEffect(() => {
    if (isComplete || timeUp || learnMode || showNamePrompt || showSettings || showLeaderboard) return;
    if (isHotseatMode && hotseatSessionState !== "playing") return;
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
  }, [isComplete, timeUp, stageIndex, learnMode, showNamePrompt, showSettings, showLeaderboard, isHotseatMode, hotseatSessionState]);

  // Urgency tick sound
  useEffect(() => {
    if (isUrgent && soundOn && remaining !== prevTickRef.current && remaining > 0) {
      sfxTick();
    }
    prevTickRef.current = remaining;
  }, [remaining, isUrgent, soundOn]);

  // Capture finish time once when stage completes
  useEffect(() => {
    if (isComplete && finishedTime === null) {
      const timeUsed = learnMode ? 0 : stageTimeLimit - remaining;
      setFinishedTime(timeUsed);
      if (soundOn) sfxVictory();
      
      // Save best times only in single player mode
      if (!learnMode && !isHotseatMode) {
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

        // Add to local Leaderboard
        const entry = {
          name: studentName || "Explorer",
          stageId: stage.id,
          stageName: stage.name,
          score: score,
          time: timeUsed,
          date: new Date().toLocaleDateString()
        };
        const updatedLeaderboard = [...loadLeaderboard(), entry];
        updatedLeaderboard.sort((a, b) => {
          if (a.stageId !== b.stageId) return a.stageId - b.stageId;
          if (b.score !== a.score) return b.score - a.score;
          return a.time - b.time;
        });
        saveLeaderboard(updatedLeaderboard);
        setLeaderboard(updatedLeaderboard);
      }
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

  const showStreakToast = useCallback((newStreak) => {
    let msg = null;
    if (newStreak === 3) msg = "🔥 On Fire!";
    else if (newStreak === 5) msg = "⚡ Unstoppable!";
    else if (newStreak === 8) msg = "🌟 LEGENDARY!";
    else if (newStreak > 0 && newStreak % 5 === 0) msg = `💥 ${newStreak} Streak!`;
    if (msg) {
      setStreakToast(msg);
      setTimeout(() => setStreakToast(null), 1200);
    }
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
        setHint(`✅ ${animal.name} → ${HOMES[target].label}! ${animal.fact}`);
        setHintedBin(null);
        if (soundOn) sfxCorrect();

        const el = binRefs.current[target];
        if (el) {
          const r = el.getBoundingClientRect();
          spawnConfetti(r.left + r.width / 2, r.top + r.height / 3);
        }

        const newStreak = streak + 1;
        const multiplier = newStreak >= 5 ? 3 : newStreak >= 3 ? 2 : 1;
        const points = 10 * multiplier;
        setScore((s) => s + points);
        setStreak(newStreak);
        showStreakToast(newStreak);
        if (newStreak >= 3 && soundOn) sfxStreak();

        const floatId = `${animal.uid}-${Date.now()}`;
        const floatText = multiplier > 1 ? `+${points} ⭐ x${multiplier}` : `+${points} ⭐`;
        setPlusFloats((f) => [...f, { id: floatId, x: clientX, y: clientY, text: floatText }]);
        setTimeout(() => setPlusFloats((f) => f.filter((x) => x.id !== floatId)), 800);
      } else {
        setWrongShake(animal.uid);
        setHint(`Not quite! ${animal.name} lives at the ${HOMES[animal.home].label}. Try again! 🤔`);
        setStreak(0);
        setScore((s) => Math.max(0, s - 3));
        setMistakes((m) => m + 1);
        if (soundOn) sfxWrong();
        setTimeout(() => setWrongShake(null), 450);
      }
      return true;
    },
    [spawnConfetti, soundOn, streak, showStreakToast]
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
    setKeyboardFocusIndex(-1);
  };

  const useHint = () => {
    const target = selectedId ? order.find((a) => a.uid === selectedId) : dockAnimals[0];
    if (!target || hintsLeft <= 0) return;
    setHintsLeft((h) => h - 1);
    setHintedBin(target.home);
    setSelectedId(target.uid);
    setHint(`💡 ${target.name} belongs in the ${HOMES[target.home].label}!`);
    setScore((s) => Math.max(0, s - 5));
    setTimeout(() => setHintedBin(null), 2100);
  };

  const startStage = (index) => {
    const s = STAGES[index];
    setStageIndex(index);
    setOrder(shuffle(buildStageAnimals(s)));
    setPlaced({});
    setSelectedId(null);
    setRemaining(customTimeLimits[s.id] ?? s.timeLimit);
    setTimeUp(false);
    setFinishedTime(null);
    setJustBeatBest(false);
    setScore(0);
    setStreak(0);
    setStreakToast(null);
    setHintsLeft(s.maxHints);
    setHintedBin(null);
    setMistakes(0);
    setKeyboardFocusIndex(-1);
    setHint("Tap an animal, then tap its home! Or drag it there.");
  };

  // Keyboard accessibility handler
  const handleKeyDown = useCallback((e) => {
    if (showNamePrompt || showSettings || showLeaderboard || gameOver || isComplete) return;
    if (isHotseatMode && hotseatSessionState !== "playing") return;

    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      setKeyboardFocusIndex((prev) => {
        if (dockAnimals.length === 0) return -1;
        const next = prev + dir;
        if (next < 0) return dockAnimals.length - 1;
        if (next >= dockAnimals.length) return 0;
        return next;
      });
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (keyboardFocusIndex >= 0 && keyboardFocusIndex < dockAnimals.length) {
        const animal = dockAnimals[keyboardFocusIndex];
        setSelectedId((cur) => (cur === animal.uid ? null : animal.uid));
      }
    }

    if (["1", "2", "3", "4", "5"].includes(e.key)) {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < activeHomes.length) {
        const selectedAnimal = selectedId 
          ? order.find((a) => a.uid === selectedId) 
          : (keyboardFocusIndex >= 0 ? dockAnimals[keyboardFocusIndex] : null);

        if (selectedAnimal) {
          e.preventDefault();
          const targetHome = activeHomes[idx];
          const el = binRefs.current[targetHome];
          if (el) {
            const r = el.getBoundingClientRect();
            placeAnimal(selectedAnimal, r.left + r.width / 2, r.top + r.height / 2);
            setSelectedId(null);
            setKeyboardFocusIndex(-1);
          }
        }
      }
    }
  }, [dockAnimals, selectedId, order, activeHomes, placeAnimal, keyboardFocusIndex, showNamePrompt, showSettings, showLeaderboard, gameOver, isComplete, isHotseatMode, hotseatSessionState]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Adjust remaining timer if customTimeLimits changes
  useEffect(() => {
    if (!isComplete && !timeUp) {
      setRemaining(customTimeLimits[stage.id] ?? stage.timeLimit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customTimeLimits]);

  // Timer bar color based on remaining time
  const barColor = isUrgent ? "#FF4444" : timeRatio > 0.5 ? "#4ECDC4" : "#FFC93C";

  // ──────────────────────────────────────────────
  // Hotseat Mode Handlers
  // ──────────────────────────────────────────────
  
  const startHotseatSession = (namesList, selectedCount) => {
    // Session always starts at stage index 0 (Easy) for the first player
    const s = STAGES[0];
    const initialPlayers = Array.from({ length: selectedCount }).map((_, i) => ({
      name: namesList[i]?.trim() || `Explorer ${i + 1}`,
      score: 0,
      time: 0,
      completed: false,
      mistakes: 0,
      maxStageIndex: 0, // Reached stage index (0 = Easy, 1 = Medium, 2 = Hard)
    }));
    
    setPlayerCount(selectedCount);
    setHotseatPlayers(initialPlayers);
    setCurrentHotseatPlayerIndex(0);
    setStageIndex(0);
    setHotseatCumulativeTime(0);
    
    // Reset active gameplay states
    setOrder(shuffle(buildStageAnimals(s)));
    setPlaced({});
    setSelectedId(null);
    setRemaining(customTimeLimits[s.id] ?? s.timeLimit);
    setTimeUp(false);
    setFinishedTime(null);
    setJustBeatBest(false);
    setScore(0);
    setStreak(0);
    setStreakToast(null);
    setHintsLeft(s.maxHints);
    setHintedBin(null);
    setMistakes(0);
    setKeyboardFocusIndex(-1);
    
    setHotseatSessionState("playing");
    setIsHotseatMode(true);
    setHint(`👧 ${initialPlayers[0].name}'s Turn — Sort the animals!`);
  };

  const handlePlayerTurnFinished = () => {
    // Cumulative calculations for score, mistakes, and time used
    const finalTimeUsed = hotseatCumulativeTime + (learnMode ? 0 : stageTimeLimit - remaining);
    const finalScore = score;
    const finalMistakes = mistakes;
    const finalCompleted = isComplete && isLastStage; // Finished last stage

    setHotseatPlayers((prev) => {
      const copy = [...prev];
      copy[currentHotseatPlayerIndex] = {
        ...copy[currentHotseatPlayerIndex],
        score: finalScore,
        time: finalTimeUsed,
        completed: finalCompleted,
        mistakes: finalMistakes,
        maxStageIndex: stageIndex,
      };
      return copy;
    });

    if (currentHotseatPlayerIndex === playerCount - 1) {
      setHotseatSessionState("summary");
    } else {
      setHotseatSessionState("pass_device");
    }
  };

  const startNextPlayerTurn = () => {
    const nextIdx = currentHotseatPlayerIndex + 1;
    setCurrentHotseatPlayerIndex(nextIdx);
    
    // Next player starts fresh at stage 0 (Easy)
    setStageIndex(0);
    setHotseatCumulativeTime(0);
    const s = STAGES[0];
    
    // Reset active game state for next player
    setOrder(shuffle(buildStageAnimals(s)));
    setPlaced({});
    setSelectedId(null);
    setRemaining(customTimeLimits[s.id] ?? s.timeLimit);
    setTimeUp(false);
    setFinishedTime(null);
    setJustBeatBest(false);
    setScore(0);
    setStreak(0);
    setStreakToast(null);
    setHintsLeft(s.maxHints);
    setHintedBin(null);
    setMistakes(0);
    setKeyboardFocusIndex(-1);
    
    setHotseatSessionState("playing");
    setHint(`👧 ${hotseatPlayers[nextIdx]?.name || `Explorer ${nextIdx + 1}`}'s Turn — Sort the animals!`);
  };

  const replayHotseatSession = () => {
    const resetPlayers = hotseatPlayers.map(p => ({
      ...p,
      score: 0,
      time: 0,
      completed: false,
      mistakes: 0,
      maxStageIndex: 0,
    }));
    setHotseatPlayers(resetPlayers);
    setCurrentHotseatPlayerIndex(0);
    
    // Reset stage index back to 0 (Easy)
    setStageIndex(0);
    setHotseatCumulativeTime(0);
    const s = STAGES[0];
    
    setOrder(shuffle(buildStageAnimals(s)));
    setPlaced({});
    setSelectedId(null);
    setRemaining(customTimeLimits[s.id] ?? s.timeLimit);
    setTimeUp(false);
    setFinishedTime(null);
    setJustBeatBest(false);
    setScore(0);
    setStreak(0);
    setStreakToast(null);
    setHintsLeft(s.maxHints);
    setHintedBin(null);
    setMistakes(0);
    setKeyboardFocusIndex(-1);
    
    setHotseatSessionState("playing");
    setHint(`👧 ${resetPlayers[0].name}'s Turn — Sort the animals!`);
  };

  // Sort players for summary: Reached Level desc, Reached final completion desc, score desc, time asc, mistakes asc
  const rankedHotseatPlayers = [...hotseatPlayers].sort((a, b) => {
    if (a.maxStageIndex !== b.maxStageIndex) return b.maxStageIndex - a.maxStageIndex;
    if (a.completed !== b.completed) return a.completed ? -1 : 1;
    if (b.score !== a.score) return b.score - a.score;
    if (a.time !== b.time) return a.time - b.time;
    return a.mistakes - b.mistakes;
  });

  // ──────────────────────────────────────────────
  // Hotseat Sub-renders
  // ──────────────────────────────────────────────

  // Render Setup Screen
  if (isHotseatMode && hotseatSessionState === "setup") {
    return (
      <div className="asg-root" style={{ minHeight: "100vh", background: activeTheme.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, color: activeTheme.text }}>
        <style>{FONT_STYLE}</style>
        <div className="asg-pop" style={{ background: "white", borderRadius: 28, padding: 30, maxWidth: 500, width: "100%", boxShadow: "0 10px 25px rgba(0,0,0,0.15)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 className="asg-display" style={{ fontSize: 26, margin: 0, color: "#2B5B3E", display: "flex", alignItems: "center", gap: 8 }}>
              <Users size={28} /> Group Play Setup
            </h2>
            <button
              onClick={() => {
                setIsHotseatMode(false);
                startStage(stageIndex);
              }}
              style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", fontWeight: "bold", color: "#888" }}
            >
              ✕
            </button>
          </div>

          <p style={{ fontSize: 13, color: "#777", fontWeight: 700, margin: "0 0 16px 0", background: "#FEF3C7", padding: "8px 12px", borderRadius: 10, borderLeft: "4px solid #F59E0B" }}>
            ⭐ <strong>Hotseat Challenge Rule:</strong> Everyone starts at <strong>Easy</strong>. Beat a level to advance to the next! If you fail, the device is passed to the next player.
          </p>

          {/* Select Player Count */}
          <div style={{ marginBottom: 18 }}>
            <h4 className="asg-display" style={{ fontSize: 15, margin: "0 0 6px 0", color: "#555" }}>1. How many players?</h4>
            <div style={{ display: "flex", gap: 6 }}>
              {[2, 3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  onClick={() => setPlayerCount(num)}
                  className="asg-display asg-focusable"
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    border: "none",
                    borderRadius: 12,
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: "pointer",
                    background: playerCount === num ? "#FFC93C" : "#F3F4F6",
                    color: playerCount === num ? "#5A3E00" : "#555"
                  }}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Enter Names */}
          <div style={{ marginBottom: 24 }}>
            <h4 className="asg-display" style={{ fontSize: 15, margin: "0 0 6px 0", color: "#555" }}>2. Enter explorer names:</h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, maxHeight: 180, overflowY: "auto", paddingRight: 4 }}>
              {Array.from({ length: playerCount }).map((_, idx) => (
                <div key={idx}>
                  <label className="asg-display" style={{ fontSize: 11, fontWeight: 700, color: "#888", display: "block", marginBottom: 2 }}>Player {idx + 1}</label>
                  <input
                    type="text"
                    value={hotseatSetupNames[idx] || ""}
                    onChange={(e) => {
                      const updated = [...hotseatSetupNames];
                      updated[idx] = e.target.value;
                      setHotseatSetupNames(updated);
                    }}
                    className="asg-focusable"
                    style={{ width: "100%", padding: "8px 12px", borderRadius: 10, border: "2px solid #E5E7EB", fontWeight: 700, fontSize: 14 }}
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => startHotseatSession(hotseatSetupNames, playerCount)}
            className="asg-display asg-focusable"
            style={{ width: "100%", background: "#FF9F45", border: "none", color: "white", padding: "14px 0", borderRadius: 16, fontWeight: 700, fontSize: 18, cursor: "pointer", boxShadow: "0 4px 0 #CD6E1B" }}
          >
            Start Challenge! 🚀
          </button>
        </div>
      </div>
    );
  }

  // Render Pass the Device Transition Screen
  if (isHotseatMode && hotseatSessionState === "pass_device") {
    const prevPlayer = hotseatPlayers[currentHotseatPlayerIndex];
    const nextPlayer = hotseatPlayers[currentHotseatPlayerIndex + 1];
    return (
      <div className="asg-root" style={{ minHeight: "100vh", background: activeTheme.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, color: activeTheme.text }}>
        <style>{FONT_STYLE}</style>
        <div className="asg-pop" style={{ background: "white", borderRadius: 28, padding: 35, maxWidth: 440, width: "100%", textAlign: "center", boxShadow: "0 10px 25px rgba(0,0,0,0.15)" }}>
          <div style={{ fontSize: 60 }}>👦➡️👧</div>
          <h2 className="asg-display" style={{ fontSize: 28, color: "#2B5B3E", margin: "12px 0 6px" }}>Turn Finished!</h2>
          
          <div style={{ background: "#F9FAFB", borderRadius: 18, padding: 16, margin: "16px 0 24px" }}>
            <p style={{ margin: 0, fontWeight: 700, color: "#555", fontSize: 15 }}>
              Explorer <strong>{prevPlayer?.name}</strong> finished their run:
            </p>
            <p style={{ margin: "6px 0 0 0", fontWeight: 800, color: "#B5792A", fontSize: 18 }}>
              Score: {prevPlayer?.score} pts ({prevPlayer?.completed ? "Cleared All! 🏆" : `Reached ${STAGES[prevPlayer?.maxStageIndex]?.name}`})
            </p>
            <p style={{ margin: "2px 0 0 0", color: "#888", fontSize: 13 }}>
              Mistakes: {prevPlayer?.mistakes} | Total Time: {formatTime(prevPlayer?.time)}
            </p>
          </div>

          <h3 className="asg-display" style={{ fontSize: 20, color: "#FF9F45", marginBottom: 20 }}>
            Pass the device to: <strong style={{ textDecoration: "underline" }}>{nextPlayer?.name}</strong>
          </h3>

          <p style={{ fontSize: 12, color: "#999", fontWeight: 700, marginTop: -10, marginBottom: 20 }}>
            ({nextPlayer?.name} will start fresh at the <strong>Easy</strong> Level)
          </p>

          <button
            onClick={startNextPlayerTurn}
            className="asg-display asg-focusable"
            style={{ width: "100%", background: "#4ECDC4", border: "none", color: "#0B4F49", padding: "14px 0", borderRadius: 16, fontWeight: 700, fontSize: 18, cursor: "pointer", boxShadow: "0 4px 0 #2E9A91" }}
          >
            I am Ready! 🏁
          </button>
        </div>
      </div>
    );
  }

  // Render Session Summary Podium Leaderboard
  if (isHotseatMode && hotseatSessionState === "summary") {
    return (
      <div className="asg-root" style={{ minHeight: "100vh", background: activeTheme.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, color: activeTheme.text }}>
        <style>{FONT_STYLE}</style>
        <div className="asg-pop" style={{ background: "white", borderRadius: 28, padding: 30, maxWidth: 500, width: "100%", boxShadow: "0 10px 25px rgba(0,0,0,0.15)" }}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 50 }}>🏆</div>
            <h2 className="asg-display" style={{ fontSize: 28, margin: "6px 0", color: "#2B5B3E" }}>Session Standings</h2>
            <p style={{ margin: 0, color: "#888", fontWeight: 700, fontSize: 14 }}>Classroom local group challenge results</p>
          </div>

          {/* Podium block design */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 10, margin: "20px 0 24px", height: 140 }}>
            {/* 2nd Place */}
            {rankedHotseatPlayers[1] && (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ fontSize: 24 }}>🥈</span>
                <span className="asg-display" style={{ fontSize: 12, fontWeight: 700, color: "#666", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 90 }}>{rankedHotseatPlayers[1].name}</span>
                <div style={{ width: "100%", background: "#E5E7EB", height: 60, borderRadius: "8px 8px 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#374151" }}>
                  <span style={{ fontSize: 14, fontWeight: 800 }}>{rankedHotseatPlayers[1].score}</span>
                  <span style={{ fontSize: 9, fontWeight: 700, color: "#666" }}>{STAGES[rankedHotseatPlayers[1].maxStageIndex]?.name}</span>
                </div>
              </div>
            )}

            {/* 1st Place */}
            {rankedHotseatPlayers[0] && (
              <div style={{ flex: 1.2, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ fontSize: 34, animation: "asg-bob 2.6s ease-in-out infinite" }}>👑🥇</span>
                <span className="asg-display" style={{ fontSize: 14, fontWeight: 800, color: "#D97706", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 110 }}>{rankedHotseatPlayers[0].name}</span>
                <div style={{ width: "100%", background: "#FEF3C7", height: 85, border: "2px solid #F59E0B", borderRadius: "10px 10px 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#92400E" }}>
                  <span style={{ fontSize: 18, fontWeight: 900 }}>{rankedHotseatPlayers[0].score}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#B45309" }}>{rankedHotseatPlayers[0].completed ? "Completed!" : STAGES[rankedHotseatPlayers[0].maxStageIndex]?.name}</span>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {rankedHotseatPlayers[2] && (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ fontSize: 24 }}>🥉</span>
                <span className="asg-display" style={{ fontSize: 12, fontWeight: 700, color: "#666", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 90 }}>{rankedHotseatPlayers[2].name}</span>
                <div style={{ width: "100%", background: "#FEE2E2", height: 45, borderRadius: "8px 8px 0 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#991B1B" }}>
                  <span style={{ fontSize: 13, fontWeight: 800 }}>{rankedHotseatPlayers[2].score}</span>
                  <span style={{ fontSize: 9, fontWeight: 700, color: "#EF4444" }}>{STAGES[rankedHotseatPlayers[2].maxStageIndex]?.name}</span>
                </div>
              </div>
            )}
          </div>

          {/* Remaining ranks in list format */}
          {rankedHotseatPlayers.length > 3 && (
            <div style={{ borderTop: "2px dashed #E5E7EB", paddingTop: 10, marginBottom: 20 }}>
              {rankedHotseatPlayers.slice(3).map((p, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "4px 8px", fontSize: 13, color: "#666", fontWeight: 700 }}>
                  <span>{idx + 4}. {p.name}</span>
                  <span>{p.score} pts ({STAGES[p.maxStageIndex]?.name} | {formatTime(p.time)})</span>
                </div>
              ))}
            </div>
          )}

          {/* Detailed Leaderboard list for teacher review */}
          <div style={{ overflowY: "auto", maxHeight: 150, border: "1px solid #E5E7EB", borderRadius: 12, padding: "8px 12px", marginBottom: 20 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #E5E7EB", color: "#888", fontWeight: 700 }}>
                  <th>Name</th>
                  <th>Limit Reached</th>
                  <th>Score</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {rankedHotseatPlayers.map((p, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #F3F4F6", fontWeight: 600 }}>
                    <td style={{ padding: "6px 0" }}>{p.name}</td>
                    <td style={{ padding: "6px 0", color: "#4B5563" }}>{p.completed ? "Beat Game 🏆" : STAGES[p.maxStageIndex]?.name}</td>
                    <td style={{ padding: "6px 0", color: "#B5792A" }}>{p.score} pts</td>
                    <td style={{ padding: "6px 0" }}>{formatTime(p.time)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              onClick={replayHotseatSession}
              className="asg-display asg-focusable"
              style={{ width: "100%", background: "#4ECDC4", border: "none", color: "#0B4F49", padding: "12px 0", borderRadius: 14, fontWeight: 700, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #2E9A91" }}
            >
              Challenge Again 🔄
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setHotseatSessionState("setup")}
                className="asg-display asg-focusable"
                style={{ flex: 1, background: "#FFC93C", border: "none", color: "#5A3E00", padding: "11px 0", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer" }}
              >
                New Session setup
              </button>
              <button
                onClick={() => {
                  setIsHotseatMode(false);
                  startStage(stageIndex);
                }}
                className="asg-display asg-focusable"
                style={{ flex: 1, background: "#F3F4F6", border: "none", color: "#555", padding: "11px 0", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer" }}
              >
                Exit Group Mode
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────
  // Turn State Checks for rendering gameplay overlays
  // ──────────────────────────────────────────────
  const showTurnEndOverlay = isHotseatMode && (gameOver || (isComplete && isLastStage));
  const showAdvanceStageOverlay = isHotseatMode && isComplete && !isLastStage;

  return (
    <div
      className="asg-root"
      style={{
        minHeight: "100vh",
        width: "100%",
        background: activeTheme.bg,
        position: "relative",
        overflow: "hidden",
        paddingBottom: 40,
        color: activeTheme.text,
      }}
    >
      <style>{FONT_STYLE}</style>

      {/* Background decorations */}
      <div className="asg-bob" style={{ position: "absolute", top: 18, right: 24, width: 60, height: 60, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFE58A, #FFC93C)", boxShadow: `0 0 24px ${activeTheme.accent}` }} />
      <div className="asg-cloud" style={{ position: "absolute", top: 26, left: 20, width: 70, height: 26, background: "white", borderRadius: 30, opacity: 0.9 }} />
      <div className="asg-cloud" style={{ position: "absolute", top: 56, left: 90, width: 46, height: 18, background: "white", borderRadius: 30, opacity: 0.8, animationDelay: "1s" }} />

      {/* Top controls bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px 0", position: "relative", zIndex: 2 }}>
        
        {/* Left Actions */}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {!isHotseatMode ? (
            <>
              <button
                onClick={() => {
                  setLearnMode((m) => !m);
                  if (!learnMode) {
                    setTimeUp(false);
                    setHint("🎓 Learn Mode — no timer, take your time!");
                  } else {
                    setRemaining(stageTimeLimit);
                    setHint("Tap an animal, then tap its home! Or drag it there.");
                  }
                }}
                className="asg-display asg-focusable"
                style={{
                  background: learnMode ? "#A78BFA" : "rgba(255,255,255,0.7)",
                  border: "none",
                  borderRadius: 14,
                  padding: "5px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  color: learnMode ? "white" : "#2B5B3E",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  boxShadow: `0 2px 4px ${activeTheme.shadow}`,
                }}
              >
                {learnMode ? "🎓 Learn" : "⏱️ Timed"}
              </button>

              <button
                onClick={() => setShowNamePrompt(true)}
                className="asg-display asg-focusable"
                style={{
                  background: "rgba(255,255,255,0.7)",
                  border: "none",
                  borderRadius: 14,
                  padding: "5px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#2B5B3E",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  boxShadow: `0 2px 4px ${activeTheme.shadow}`,
                }}
              >
                <User size={14} />
                <span>{studentName || "Explorer"}</span>
              </button>
            </>
          ) : (
            <div className="asg-display" style={{ background: "rgba(255,255,255,0.75)", color: "#9E5900", fontWeight: 800, fontSize: 13, padding: "5px 12px", borderRadius: 14, boxShadow: `0 2px 4px ${activeTheme.shadow}` }}>
              👦 explorer: {hotseatPlayers[currentHotseatPlayerIndex]?.name} ({currentHotseatPlayerIndex + 1}/{playerCount}) — Level: {stage.name}
            </div>
          )}
        </div>

        {/* Stage indicator */}
        <div style={{ display: "inline-flex", gap: 8, alignItems: "center", background: "rgba(255,255,255,0.7)", borderRadius: 20, padding: "5px 14px", boxShadow: `0 2px 4px ${activeTheme.shadow}` }}>
          {STAGES.map((s, i) => (
            <React.Fragment key={s.id}>
              <button
                onClick={() => !isHotseatMode && startStage(i)}
                className="asg-display asg-focusable"
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  border: "none",
                  background: "transparent",
                  color: i === stageIndex ? "#2B5B3E" : i < stageIndex ? "#7AAE8A" : "#B7C9BC",
                  cursor: isHotseatMode ? "not-allowed" : "pointer",
                  textDecoration: i < stageIndex ? "underline" : "none",
                }}
                disabled={isHotseatMode}
              >
                {s.name}
              </button>
              {i < STAGES.length - 1 && <span style={{ color: "#B7C9BC" }}>›</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Right Actions */}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          
          <button
            onClick={() => {
              if (isHotseatMode) {
                if (window.confirm("Exit Group Competition? Your current session standings will be reset.")) {
                  setIsHotseatMode(false);
                  setHotseatSessionState("setup");
                  startStage(stageIndex);
                }
              } else {
                setHotseatSessionState("setup");
                setIsHotseatMode(true);
              }
            }}
            className="asg-focusable"
            style={{
              background: isHotseatMode ? "#FFC93C" : "rgba(255,255,255,0.7)",
              border: "none",
              borderRadius: 14,
              padding: "5px 10px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              boxShadow: `0 2px 4px ${activeTheme.shadow}`,
            }}
            aria-label="Play with Friends"
          >
            <Users size={18} color="#2B5B3E" />
          </button>

          {!isHotseatMode && (
            <button
              onClick={() => setShowLeaderboard(true)}
              className="asg-focusable"
              style={{
                background: "rgba(255,255,255,0.7)",
                border: "none",
                borderRadius: 14,
                padding: "5px 10px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                boxShadow: `0 2px 4px ${activeTheme.shadow}`,
              }}
              aria-label="View Leaderboard"
            >
              <Trophy size={18} color="#E8A400" />
            </button>
          )}

          <button
            onClick={() => setSoundOn((s) => !s)}
            className="asg-focusable"
            style={{
              background: "rgba(255,255,255,0.7)",
              border: "none",
              borderRadius: 14,
              padding: "5px 10px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              boxShadow: `0 2px 4px ${activeTheme.shadow}`,
            }}
            aria-label={soundOn ? "Mute sounds" : "Unmute sounds"}
          >
            {soundOn ? <Volume2 size={18} color="#2B5B3E" /> : <VolumeX size={18} color="#999" />}
          </button>

          <button
            onClick={() => setShowSettings(true)}
            className="asg-focusable"
            style={{
              background: "rgba(255,255,255,0.7)",
              border: "none",
              borderRadius: 14,
              padding: "5px 10px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              boxShadow: `0 2px 4px ${activeTheme.shadow}`,
            }}
            aria-label="Game Settings"
          >
            <Settings size={18} color="#2B5B3E" />
          </button>
        </div>
      </div>

      {/* Header */}
      <div style={{ textAlign: "center", paddingTop: 6, position: "relative", zIndex: 2 }}>
        <h1 className="asg-display asg-title" style={{ fontSize: 32, fontWeight: 700, margin: 0, textShadow: "0 2px 0 rgba(255,255,255,0.6)" }}>
          Where Do I Live? 🏡
        </h1>
        <p aria-live="polite" style={{ marginTop: 4, fontSize: 14, fontWeight: 700, maxWidth: 460, marginLeft: "auto", marginRight: "auto", minHeight: 40, padding: "0 12px" }}>{hint}</p>
      </div>

      {/* Score + Timer + Progress row */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 4, position: "relative", zIndex: 2, flexWrap: "wrap", padding: "0 12px" }}>
        {/* Score */}
        <div style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.7)", borderRadius: 14, padding: "4px 10px" }}>
          <Zap size={14} color="#E8A400" />
          <span className="asg-display" style={{ fontWeight: 600, color: "#B5792A", fontSize: 14 }}>{score}</span>
          {streak >= 3 && (
            <span style={{ fontSize: 12, marginLeft: 2, color: "#D35400", fontWeight: 700 }}>🔥x{streak >= 5 ? 3 : 2}</span>
          )}
        </div>

        {/* Timer */}
        {!learnMode && (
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
            <Clock size={14} color={isUrgent ? "white" : "#2B5B3E"} />
            <span className="asg-display" style={{ fontWeight: 600, color: isUrgent ? "white" : "#2B5B3E", fontSize: 14 }}>
              {formatTime(remaining)}
            </span>
          </div>
        )}

        {/* Best time */}
        {bestTimes[stage.id] !== undefined && !learnMode && !isHotseatMode && (
          <div style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(255,255,255,0.7)", borderRadius: 14, padding: "4px 10px" }}>
            <Trophy size={14} color="#E8A400" />
            <span className="asg-display" style={{ fontWeight: 600, color: "#B5792A", fontSize: 13 }}>Best: {formatTime(bestTimes[stage.id])}</span>
          </div>
        )}

        {/* Star progress */}
        <div style={{ display: "flex", gap: 3 }} aria-label={`${placedCount} of ${total} animals sorted`}>
          {Array.from({ length: total }).map((_, i) => (
            <Star key={i} size={14} fill={i < placedCount ? "#FFC93C" : "none"} color={i < placedCount ? "#E8A400" : "#ffffffaa"} strokeWidth={2} />
          ))}
        </div>

        {/* Hint button */}
        {hintsLeft > 0 && !isComplete && !gameOver && (
          <button
            onClick={useHint}
            style={{
              background: "rgba(255,255,255,0.7)",
              border: "none",
              borderRadius: 14,
              padding: "4px 10px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontSize: 13,
              fontWeight: 600,
              color: "#2B5B3E",
            }}
            className="asg-display asg-focusable"
            aria-label={`Use hint (${hintsLeft} remaining)`}
          >
            <Lightbulb size={14} color="#E8A400" /> {hintsLeft}
          </button>
        )}
      </div>

      {/* Countdown progress bar */}
      {!learnMode && (
        <div style={{ maxWidth: 420, width: "88%", margin: "6px auto 0", position: "relative", zIndex: 2 }}>
          <div
            role="progressbar"
            aria-valuenow={remaining}
            aria-valuemin={0}
            aria-valuemax={stageTimeLimit}
            aria-label="Time remaining"
            style={{ background: "rgba(255,255,255,0.35)", borderRadius: 8, height: 8, overflow: "hidden" }}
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
      )}

      {/* Streak toast */}
      {streakToast && (
        <div style={{ display: "flex", justifyContent: "center", position: "relative", zIndex: 10 }}>
          <div
            className="asg-streak-toast asg-display"
            style={{
              background: "linear-gradient(135deg, #FFC93C, #FF9F45)",
              color: "#5A3E00",
              fontWeight: 700,
              fontSize: 18,
              padding: "6px 18px",
              borderRadius: 16,
              boxShadow: "0 4px 12px rgba(255,159,69,0.4)",
              marginTop: 6,
            }}
          >
            {streakToast}
          </div>
        </div>
      )}

      {/* Keyboard navigation HUD */}
      {keyboardFocusIndex >= 0 && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 8, position: "relative", zIndex: 2 }}>
          <div className="asg-display" style={{ background: "rgba(255,255,255,0.85)", padding: "4px 14px", borderRadius: 12, fontSize: 12, color: "#333", fontWeight: 700, boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}>
            ⌨️ Keyboard Navigation: Use numbers <strong>1 to {activeHomes.length}</strong> to place selected animal!
          </div>
        </div>
      )}

      {/* Dock of animals */}
      <div className="asg-dock" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, padding: "16px 16px", position: "relative", zIndex: 2, minHeight: 90 }}>
        {dockAnimals.map((animal, index) => {
          const isDragging = dragId === animal.uid;
          const isSelected = selectedId === animal.uid;
          const isWrong = wrongShake === animal.uid;
          const isKbFocused = keyboardFocusIndex === index;
          
          const style = isDragging
            ? { opacity: 0, pointerEvents: "none" }
            : { position: "relative" };
          
          return (
            <div
              key={animal.uid}
              role="button"
              aria-label={`${animal.name} — drag to its home`}
              tabIndex={timeUp || isComplete ? -1 : 0}
              onPointerDown={(e) => onPointerDown(e, animal)}
              onClick={() => {
                setKeyboardFocusIndex(index);
                setSelectedId((cur) => (cur === animal.uid ? null : animal.uid));
              }}
              className={`asg-dock-card asg-focusable ${isWrong ? "asg-shake" : ""} ${isSelected ? "asg-streak-glow" : ""}`}
              style={{
                ...style,
                width: 80,
                height: 80,
                background: isSelected ? "#FFF3C4" : "white",
                borderRadius: 18,
                border: isSelected ? "4px solid #FFC93C" : isKbFocused ? "4px dashed #FF9F45" : "4px solid transparent",
                boxShadow: `0 6px 0 rgba(0,0,0,0.12), 0 8px 16px ${activeTheme.shadow}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                cursor: timeUp ? "not-allowed" : "grab",
                touchAction: "none",
                userSelect: "none",
                transform: isSelected || isKbFocused ? "scale(1.08)" : "scale(1)",
                transition: "transform 0.15s ease, background 0.15s ease",
                opacity: timeUp ? 0.5 : 1,
                gap: 0,
              }}
            >
              <span style={{ lineHeight: 1 }}>{animal.emoji}</span>
              {showAnimalNames && (
                <span className="asg-card-label" style={{ fontSize: 11, fontWeight: 700, color: "#555", lineHeight: 1, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 70, textAlign: "center" }}>
                  {animal.name}
                </span>
              )}
            </div>
          );
        })}
        {dockAnimals.length === 0 && !isComplete && <div style={{ color: "#2B5B3E", fontWeight: 700 }}>Sorting complete!</div>}
      </div>

      {/* Bins */}
      <div className="asg-bins-row" style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap", padding: "6px 16px", position: "relative", zIndex: 2 }}>
        {activeHomes.map((key, index) => {
          const h = HOMES[key];
          const loadedAnimals = order.filter((a) => placed[a.uid] === key);
          const isHinted = hintedBin === key;
          return (
            <div key={key} className="asg-bin-wrap" style={{ width: 170 }}>
              <div
                ref={(el) => (binRefs.current[key] = el)}
                role="button"
                aria-label={`${h.label} habitat — drop animals here`}
                tabIndex={0}
                onClick={() => onBinClick(key)}
                className={`asg-focusable ${isHinted ? "asg-hint-pulse" : ""}`}
                style={{
                  cursor: selectedId && !timeUp ? "pointer" : "default",
                  borderRadius: 18,
                  outline: isHinted ? "3px solid #4ECDC4" : "none",
                  transition: "outline 0.2s",
                }}
              >
                <BinShape homeKey={key}>
                  <div style={{ minHeight: 70, display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: 5, padding: "8px 10px" }}>
                    {loadedAnimals.map((a) => (
                      <span key={a.uid} className="asg-pop" role="img" aria-label={a.name} style={{ fontSize: 22 }}>{a.emoji}</span>
                    ))}
                  </div>
                </BinShape>
              </div>
              <div className="asg-display" style={{ textAlign: "center", marginTop: 4, fontWeight: 600, fontSize: 15, color: h.dark }}>
                {index + 1}. {h.label}
              </div>
              {(learnMode || showHabitatHints) && (
                <div style={{ textAlign: "center", fontSize: 11, color: h.dark, opacity: 0.7, fontWeight: 600 }}>{h.hint}</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Confetti */}
      {confetti.map((p) => (
        <div key={p.id} className="asg-confetti" style={{ position: "fixed", left: p.x, top: p.y, width: 8, height: 8, background: p.color, borderRadius: 2, transform: `rotate(${p.rot}deg)`, zIndex: 60, pointerEvents: "none" }} />
      ))}

      {/* Score floats */}
      {plusFloats.map((f) => (
        <div key={f.id} className="asg-plus asg-display" style={{ position: "fixed", left: f.x, top: f.y, color: "#E8A400", fontWeight: 700, fontSize: 20, zIndex: 60, pointerEvents: "none" }}>{f.text}</div>
      ))}

      {/* ────────────────────────────────────────────── */}
      {/* STANDARD SINGLE PLAYER OVERLAYS                */}
      {/* ────────────────────────────────────────────── */}

      {/* 1. Time's Up single player */}
      {gameOver && !isHotseatMode && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(120,30,30,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div className="asg-pop" style={{ background: "white", borderRadius: 28, padding: "30px 26px", textAlign: "center", maxWidth: 360, boxShadow: "0 10px 0 rgba(0,0,0,0.15)" }}>
            <div style={{ fontSize: 54 }}>⏰</div>
            <h2 className="asg-display" style={{ fontSize: 26, color: "#A63D2F", margin: "8px 0" }}>
              Time's Up!
            </h2>
            <p style={{ color: "#4a4a4a", fontWeight: 700, marginBottom: 4 }}>
              You sorted {placedCount} of {total} animals!
            </p>
            <p style={{ color: "#B5792A", fontWeight: 700, marginBottom: 6, fontSize: 16 }}>
              Score: {score} points
            </p>
            <p style={{ color: "#7A7A7A", fontWeight: 700, marginBottom: 18, fontSize: 14 }}>
              Don't worry — try again and you'll do great! 💪
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                onClick={() => startStage(stageIndex)}
                className="asg-display asg-focusable"
                style={{ background: "#4ECDC4", border: "none", borderRadius: 16, padding: "12px 22px", fontSize: 17, fontWeight: 600, color: "#0B4F49", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: "0 4px 0 #2E9A91" }}
              >
                <RotateCcw size={18} /> Try Again
              </button>
              {stageIndex > 0 && (
                <button
                  onClick={() => startStage(stageIndex - 1)}
                  className="asg-display asg-focusable"
                  style={{ background: "#F0F0F0", border: "none", borderRadius: 16, padding: "12px 18px", fontSize: 15, fontWeight: 600, color: "#555", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  Go back to {STAGES[stageIndex - 1].name}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Stage Completion single player */}
      {isComplete && !isHotseatMode && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(43,91,62,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div className="asg-pop" style={{ background: "white", borderRadius: 28, padding: "30px 26px", textAlign: "center", maxWidth: 380, boxShadow: "0 10px 0 rgba(0,0,0,0.15)" }}>
            <div className={isLastStage ? "asg-trophy" : ""} style={{ fontSize: 54 }}>{isLastStage ? "🏆" : "🎉"}</div>
            <h2 className="asg-display" style={{ fontSize: 26, color: "#2B5B3E", margin: "8px 0" }}>
              {isLastStage ? "You're a Habitat Hero!" : `${stage.name} stage complete!`}
            </h2>
            {!learnMode && (
              <>
                <p style={{ color: "#4a4a4a", fontWeight: 700, marginBottom: 2 }}>
                  Finished in {formatTime(finishedTime ?? (stageTimeLimit - remaining))}{justBeatBest ? " — new best time! 🥇" : ""}
                </p>
                <p style={{ color: "#7AAE8A", fontWeight: 700, marginBottom: 4, fontSize: 14 }}>
                  ⏱️ {formatTime(remaining)} to spare!
                </p>
              </>
            )}
            <p style={{ color: "#B5792A", fontWeight: 700, marginBottom: 4, fontSize: 16 }}>
              Score: {score} points {mistakes === 0 ? "— Perfect! ⭐" : ""}
            </p>
            {mistakes > 0 && (
              <p style={{ color: "#999", fontWeight: 600, marginBottom: 8, fontSize: 13 }}>
                {mistakes} mistake{mistakes !== 1 ? "s" : ""} made
              </p>
            )}
            {!isLastStage && (
              <p style={{ color: "#7A7A7A", fontWeight: 700, marginBottom: 18, fontSize: 14 }}>
                Ready for {STAGES[stageIndex + 1].name} mode? More animals, more homes!
              </p>
            )}
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              
              {isLastStage && (
                <button
                  onClick={() => window.print()}
                  className="asg-display asg-focusable"
                  style={{ background: "#FFD700", border: "none", borderRadius: 16, padding: "12px 18px", fontSize: 15, fontWeight: 700, color: "#8B6508", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, boxShadow: "0 4px 0 #CD9B1D" }}
                >
                  🖨️ Print Certificate
                </button>
              )}

              {!isLastStage ? (
                <button
                  onClick={() => startStage(stageIndex + 1)}
                  className="asg-display asg-focusable"
                  style={{ background: "#4ECDC4", border: "none", borderRadius: 16, padding: "12px 22px", fontSize: 17, fontWeight: 600, color: "#0B4F49", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: "0 4px 0 #2E9A91" }}
                >
                  Next Stage <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  onClick={() => startStage(0)}
                  className="asg-display asg-focusable"
                  style={{ background: "#FFC93C", border: "none", borderRadius: 16, padding: "12px 22px", fontSize: 17, fontWeight: 600, color: "#5A3E00", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: "0 4px 0 #C79600" }}
                >
                  <RotateCcw size={18} /> Restart from Easy
                </button>
              )}
              <button
                onClick={() => startStage(stageIndex)}
                className="asg-display asg-focusable"
                style={{ background: "#F0F0F0", border: "none", borderRadius: 16, padding: "12px 18px", fontSize: 15, fontWeight: 600, color: "#555", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <RotateCcw size={16} /> Replay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────── */}
      {/* HOTSEAT OVERLAY — LEVEL CLEARED (ADVANCE)      */}
      {/* ────────────────────────────────────────────── */}
      {showAdvanceStageOverlay && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(43,91,62,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div className="asg-pop animate-pop" style={{ background: "white", borderRadius: 28, padding: "32px 26px", textAlign: "center", maxWidth: 380, boxShadow: "0 10px 0 rgba(0,0,0,0.15)" }}>
            <div style={{ fontSize: 54 }}>🎉</div>
            <h2 className="asg-display" style={{ fontSize: 26, color: "#2B5B3E", margin: "8px 0" }}>
              {stage.name} Cleared!
            </h2>
            <p style={{ color: "#4a4a4a", fontWeight: 700, margin: "0 0 12px 0" }}>
              Great job, {hotseatPlayers[currentHotseatPlayerIndex]?.name}! You cleared the level!
            </p>
            <div style={{ background: "#F3F4F6", borderRadius: 14, padding: 12, marginBottom: 20, textAlign: "left", fontSize: 13, fontWeight: 700, color: "#555" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span>Cumulative Score:</span>
                <span style={{ color: "#B5792A" }}>{score} pts</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Mistakes so far:</span>
                <span>{mistakes}</span>
              </div>
            </div>
            <button
              onClick={() => {
                // Save time used so far
                setHotseatCumulativeTime((prev) => prev + (learnMode ? 0 : stageTimeLimit - remaining));
                
                // Load next stage
                const nextStageIdx = stageIndex + 1;
                const nextStage = STAGES[nextStageIdx];
                setStageIndex(nextStageIdx);
                
                // Keep cumulative score & mistakes, but load fresh stage board
                setOrder(shuffle(buildStageAnimals(nextStage)));
                setPlaced({});
                setSelectedId(null);
                setRemaining(customTimeLimits[nextStage.id] ?? nextStage.timeLimit);
                setTimeUp(false);
                setFinishedTime(null);
                setJustBeatBest(false);
                setStreak(0);
                setStreakToast(null);
                setHintsLeft(nextStage.maxHints);
                setHintedBin(null);
                setKeyboardFocusIndex(-1);

                setHint(`🌟 ${hotseatPlayers[currentHotseatPlayerIndex]?.name} is now playing ${nextStage.name} Level!`);
              }}
              className="asg-display asg-focusable"
              style={{ width: "100%", background: "#4ECDC4", border: "none", color: "#0B4F49", padding: "12px 0", borderRadius: 14, fontWeight: 700, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #2E9A91" }}
            >
              Advance to {STAGES[stageIndex + 1].name} Level! ➡️
            </button>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────── */}
      {/* HOTSEAT OVERLAY — TURN FINISHED (Victory/Fail) */}
      {/* ────────────────────────────────────────────── */}
      {showTurnEndOverlay && (
        <div style={{ position: "fixed", inset: 0, background: isComplete ? "rgba(43,91,62,0.6)" : "rgba(120,30,30,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div className="asg-pop animate-pop" style={{ background: "white", borderRadius: 28, padding: "32px 26px", textAlign: "center", maxWidth: 380, boxShadow: "0 10px 0 rgba(0,0,0,0.15)" }}>
            <div style={{ fontSize: 54 }}>{isComplete ? "👑" : "⏰"}</div>
            <h2 className="asg-display" style={{ fontSize: 26, color: isComplete ? "#2B5B3E" : "#A63D2F", margin: "8px 0" }}>
              {isComplete ? "Habitat Hero Run!" : "Turn Ended!"}
            </h2>
            <p style={{ color: "#4a4a4a", fontWeight: 700, margin: "0 0 4px 0" }}>
              explorer <strong>{hotseatPlayers[currentHotseatPlayerIndex]?.name}</strong>'s run finished:
            </p>
            <p style={{ color: "#B5792A", fontWeight: 700, marginBottom: 8, fontSize: 16 }}>
              Score: {score} points ({isComplete ? "Completed All Stages! 🏆" : `Reached ${stage.name}`})
            </p>
            <p style={{ color: "#999", fontWeight: 600, marginBottom: 20, fontSize: 13 }}>
              Total Mistakes: {mistakes} | Time: {formatTime(hotseatCumulativeTime + (learnMode ? 0 : stageTimeLimit - remaining))}
            </p>
            
            <button
              onClick={handlePlayerTurnFinished}
              className="asg-display asg-focusable"
              style={{ width: "100%", background: "#FF9F45", border: "none", color: "white", padding: "12px 0", borderRadius: 14, fontWeight: 700, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #CD6E1B" }}
            >
              {currentHotseatPlayerIndex === playerCount - 1 ? "See Standings 🏆" : "Pass Device ➡️"}
            </button>
          </div>
        </div>
      )}

      {/* Shuffle button (practice only) */}
      {!isComplete && !timeUp && !isHotseatMode && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 8, position: "relative", zIndex: 2 }}>
          <button
            onClick={() => startStage(stageIndex)}
            className="asg-display asg-focusable"
            style={{ background: "white", border: "none", borderRadius: 14, padding: "8px 18px", fontSize: 14, fontWeight: 600, color: "#2B5B3E", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, boxShadow: "0 3px 0 rgba(0,0,0,0.12)" }}
          >
            <RotateCcw size={16} /> Shuffle again
          </button>
        </div>
      )}

      {/* ────────────────────────────────────────────── */}
      {/* STANDARD SINGLE PLAYER MODALS                  */}
      {/* ────────────────────────────────────────────── */}

      {/* 1. Student Name Prompt Modal */}
      {showNamePrompt && !isHotseatMode && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div className="asg-pop" style={{ background: "white", borderRadius: 24, padding: 30, maxWidth: 400, width: "100%", textAlign: "center", boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}>
            <span style={{ fontSize: 50 }}>🐾</span>
            <h2 className="asg-display" style={{ fontSize: 24, margin: "10px 0 6px", color: "#2B5B3E" }}>Explorer Profile</h2>
            <p style={{ fontSize: 14, color: "#666", marginBottom: 20, fontWeight: 600 }}>Enter your name to track your best times and high scores!</p>
            <input
              type="text"
              placeholder="Your Name..."
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="asg-focusable"
              style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "2px solid #D1D5DB", fontSize: 16, fontWeight: 600, marginBottom: 20 }}
            />
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => {
                  const finalName = tempName.trim() || "Explorer";
                  setStudentName(finalName);
                  localStorage.setItem("asg-student-name", finalName);
                  setShowNamePrompt(false);
                }}
                className="asg-display asg-focusable"
                style={{ flex: 1, background: "#4ECDC4", border: "none", color: "#0B4F49", padding: "12px 0", borderRadius: 14, fontWeight: 700, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #2E9A91" }}
              >
                Let's Play!
              </button>
              <button
                onClick={() => {
                  if (!studentName) {
                    setStudentName("Explorer");
                    localStorage.setItem("asg-student-name", "Explorer");
                  }
                  setShowNamePrompt(false);
                }}
                className="asg-display asg-focusable"
                style={{ flex: 1, background: "#F3F4F6", border: "none", color: "#555", padding: "12px 0", borderRadius: 14, fontWeight: 700, fontSize: 16, cursor: "pointer" }}
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Leaderboard Modal */}
      {showLeaderboard && !isHotseatMode && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div className="asg-pop" style={{ background: "white", borderRadius: 24, padding: "24px 20px", maxWidth: 460, width: "100%", boxShadow: "0 10px 25px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", maxHeight: "85vh" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 className="asg-display" style={{ fontSize: 24, margin: 0, color: "#2B5B3E", display: "flex", alignItems: "center", gap: 6 }}>
                <Trophy color="#E8A400" size={24} /> High Scores 🏆
              </h2>
              <button
                onClick={() => setShowLeaderboard(false)}
                className="asg-focusable"
                style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", fontWeight: "bold", color: "#666" }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
              {STAGES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setLeaderboardTab(s.id)}
                  className="asg-display asg-focusable"
                  style={{
                    flex: 1,
                    padding: "6px 0",
                    border: "none",
                    borderRadius: 10,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                    background: leaderboardTab === s.id ? "#FFC93C" : "#F3F4F6",
                    color: leaderboardTab === s.id ? "#5A3E00" : "#555"
                  }}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div style={{ overflowY: "auto", flex: 1, minHeight: 180 }}>
              {leaderboard.filter(e => e.stageId === leaderboardTab).length === 0 ? (
                <div style={{ textAlign: "center", color: "#888", padding: "40px 0", fontWeight: 600 }}>
                  No scores recorded yet! Complete this stage to enter the leaderboard. 🚀
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 14 }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #E5E7EB", color: "#777", fontWeight: 700 }}>
                      <th style={{ padding: "8px 4px" }}>Rank</th>
                      <th style={{ padding: "8px 4px" }}>Explorer</th>
                      <th style={{ padding: "8px 4px" }}>Score</th>
                      <th style={{ padding: "8px 4px" }}>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard
                      .filter((e) => e.stageId === leaderboardTab)
                      .slice(0, 5)
                      .map((entry, idx) => (
                        <tr key={idx} style={{ borderBottom: "1px solid #F3F4F6", fontWeight: 600, color: "#333" }}>
                          <td style={{ padding: "10px 4px" }}>
                            {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}`}
                          </td>
                          <td style={{ padding: "10px 4px" }}>{entry.name}</td>
                          <td style={{ padding: "10px 4px", color: "#B5792A" }}>{entry.score} ⭐</td>
                          <td style={{ padding: "10px 4px" }}>{formatTime(entry.time)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </div>

            <button
              onClick={() => {
                if (window.confirm("Clear all leaderboard entries?")) {
                  localStorage.removeItem("asg-leaderboard");
                  setLeaderboard([]);
                }
              }}
              style={{ alignSelf: "flex-end", marginTop: 14, fontSize: 11, background: "none", border: "none", color: "#FF4444", textDecoration: "underline", cursor: "pointer", fontWeight: 600 }}
            >
              Reset Scores
            </button>
          </div>
        </div>
      )}

      {/* 3. Settings Modal */}
      {showSettings && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div className="asg-pop" style={{ background: "white", borderRadius: 24, padding: 24, maxWidth: 440, width: "100%", boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 className="asg-display" style={{ fontSize: 24, margin: 0, color: "#2B5B3E", display: "flex", alignItems: "center", gap: 6 }}>
                <Settings size={24} /> Settings ⚙️
              </h2>
              <button
                onClick={() => setShowSettings(false)}
                className="asg-focusable"
                style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", fontWeight: "bold", color: "#666" }}
              >
                ✕
              </button>
            </div>

            {/* Toggle options */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                <span>🏷️ Show animal names on cards</span>
                <input
                  type="checkbox"
                  checked={showAnimalNames}
                  onChange={(e) => setShowAnimalNames(e.target.checked)}
                  className="asg-focusable"
                  style={{ width: 18, height: 18 }}
                />
              </label>

              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                <span>💡 Show habitat hints on bins</span>
                <input
                  type="checkbox"
                  checked={showHabitatHints}
                  onChange={(e) => setShowHabitatHints(e.target.checked)}
                  className="asg-focusable"
                  style={{ width: 18, height: 18 }}
                />
              </label>
            </div>

            {/* Theme Selector */}
            <div style={{ marginBottom: 20 }}>
              <h4 className="asg-display" style={{ fontSize: 15, margin: "0 0 8px 0", color: "#555" }}>🎨 Choose Theme</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                {Object.keys(THEMES).map((themeKey) => {
                  const isActive = currentTheme === themeKey;
                  const th = THEMES[themeKey];
                  return (
                    <button
                      key={themeKey}
                      onClick={() => setCurrentTheme(themeKey)}
                      className="asg-display asg-focusable"
                      style={{
                        padding: "8px 4px",
                        borderRadius: 10,
                        border: isActive ? "3px solid #333" : "2px solid #E5E7EB",
                        background: th.bg,
                        color: themeKey === "night" ? "white" : "#333",
                        fontWeight: 700,
                        fontSize: 11,
                        textTransform: "capitalize",
                        cursor: "pointer"
                      }}
                    >
                      {themeKey}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Customize stage time limits */}
            <div style={{ marginBottom: 20 }}>
              <h4 className="asg-display" style={{ fontSize: 15, margin: "0 0 8px 0", color: "#555" }}>⏱️ Customize Stage Timers (seconds)</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {STAGES.map((s) => {
                  const currentVal = customTimeLimits[s.id] ?? s.timeLimit;
                  return (
                    <div key={s.id} style={{ display: "flex", alignItems: "center", justifyItems: "center", gap: 12 }}>
                      <span className="asg-display" style={{ width: 60, fontSize: 13, fontWeight: 600 }}>{s.name}:</span>
                      <input
                        type="range"
                        min="15"
                        max="300"
                        step="5"
                        value={currentVal}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setCustomTimeLimits((prev) => ({ ...prev, [s.id]: val }));
                        }}
                        className="asg-focusable"
                        style={{ flex: 1 }}
                      />
                      <span className="asg-display" style={{ width: 40, fontSize: 13, fontWeight: 700, textAlign: "right" }}>{currentVal}s</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button
                onClick={() => {
                  if (window.confirm("Reset all settings to default?")) {
                    setShowAnimalNames(true);
                    setShowHabitatHints(false);
                    setCustomTimeLimits({ 1: 60, 2: 120, 3: 180 });
                    setCurrentTheme("sky");
                  }
                }}
                style={{ fontSize: 12, background: "none", border: "none", color: "#FF4444", textDecoration: "underline", cursor: "pointer", fontWeight: 600 }}
              >
                Reset Defaults
              </button>

              <button
                onClick={() => setShowSettings(false)}
                className="asg-display asg-focusable"
                style={{ background: "#4ECDC4", border: "none", color: "#0B4F49", padding: "8px 20px", borderRadius: 12, fontWeight: 700, cursor: "pointer" }}
              >
                Close Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────── */}
      {/* PRINT CERTIFICATE HIDDEN CONTENT BLOCK         */}
      {/* ────────────────────────────────────────────── */}
      <div className="asg-print-cert-wrap" style={{ display: "none" }}>
        <div style={{ border: "4px solid #E8A400", padding: "40px 20px", background: "white" }}>
          <h1 style={{ fontFamily: "'Fredoka', sans-serif", color: "#E8A400", fontSize: "36px", margin: "0 0 10px" }}>🏆 HABITAT HERO 🏆</h1>
          <h3 style={{ textTransform: "uppercase", letterSpacing: "2px", margin: "0 0 25px", color: "#555" }}>Certificate of Achievement</h3>
          <p style={{ fontSize: "18px", margin: "10px 0" }}>This certificate is proudly awarded to</p>
          <h2 style={{ fontSize: "32px", borderBottom: "2px solid #333", display: "inline-block", padding: "0 35px 5px", margin: "10px 0 25px", fontFamily: "'Fredoka', sans-serif" }}>{studentName || "Explorer"}</h2>
          <p style={{ fontSize: "18px", maxWidth: "600px", margin: "10px auto 30px", lineHeight: 1.6 }}>
            for successfully sorting all animals in the <strong>{stage.name} Stage</strong> of the <strong>Animal Sorting Game</strong>!
            <br />
            They achieved an outstanding score of <strong>{score} Points</strong>!
          </p>
          <div style={{ marginTop: "40px", display: "flex", justifyContent: "space-around" }}>
            <div>
              <span style={{ fontSize: "24px" }}>🎖️</span>
              <p style={{ margin: "5px 0 0", fontSize: "14px", fontWeight: "bold" }}>Animal Sorting Game</p>
            </div>
            <div>
              <span style={{ borderBottom: "1px solid #999", display: "block", width: "150px", height: "30px" }}></span>
              <p style={{ margin: "5px 0 0", fontSize: "14px", color: "#666" }}>Date: {new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Drag preview floating card */}
      {dragId && (() => {
        const animal = order.find((a) => a.uid === dragId);
        if (!animal) return null;
        return (
          <div
            style={{
              position: "fixed",
              left: dragPos.x - 40,
              top: dragPos.y - 40,
              width: 80,
              height: 80,
              background: "white",
              borderRadius: 18,
              border: "4px solid #FFC93C",
              boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              zIndex: 9999, // on top of everything!
              pointerEvents: "none",
            }}
          >
            <span style={{ lineHeight: 1 }}>{animal.emoji}</span>
            {showAnimalNames && (
              <span className="asg-card-label" style={{ fontSize: 11, fontWeight: 700, color: "#555", lineHeight: 1, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 70, textAlign: "center" }}>
                {animal.name}
              </span>
            )}
          </div>
        );
      })()}

    </div>
  );
}
