/**
 * Five more mini-games (Dec 23, 2026). Same reward rules as the first three:
 * every game ends with gameReward(won) — win +15 coins / +12 happiness
 * (+8 with Star Toy) / weight −1; a loss +3 coins / +4 happiness.
 *
 *  - Boba Catch: catch 10 pearls in 25 s with the cup; an ice cube costs one.
 *  - Peekaboo: tap your pal 10 times in 25 s as it pops out of 6 holes;
 *    tapping the storm cloud costs one.
 *  - Copy the Dance: your pal dances a sequence; copy it. Rounds of 3, 4, 5
 *    moves; one wrong move ends the game.
 *  - Treat Stack: drop the sliding mochi onto the stack; stack 8 without
 *    missing by more than half a mochi.
 *  - Hide and Seek: watch which cup your pal hides under, follow the
 *    shuffle, pick the cup. Win 3 of 4 rounds.
 *
 * No scale transforms anywhere (user rule): movement is translate/rotate only.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { audioPlayer } from '../../audio/player';
import { gameReward, useGameStore } from '../../game/store';
import { petStill } from '../../components/AnimatedPet';
import { COLORS } from '../theme';
import { ResultCard, gs, rewardLine } from './kit';

type Phase = 'ready' | 'playing' | 'done';
type Result = { won: boolean; coins: number; happy: number; score: number } | null;

function finish(won: boolean, score: number): NonNullable<Result> {
  const r = gameReward(won);
  audioPlayer.playSfx(won ? 'win' : 'lose');
  return { won, coins: r ? r.coins : 0, happy: r ? r.happy : 0, score };
}

function CloseBtn({ onPress }: { onPress: () => void }) {
  return (
    <Pressable style={gs.miniBtn} onPress={onPress}>
      <Text style={gs.miniBtnText}>✕ Close</Text>
    </Pressable>
  );
}

function StartBtn({ onPress, testID }: { onPress: () => void; testID: string }) {
  return (
    <Pressable style={gs.miniBtn} onPress={onPress} testID={testID}>
      <Text style={gs.miniBtnText}>▶ Start</Text>
    </Pressable>
  );
}

function useActivePet(): string {
  return useGameStore((s) => s.save.activePet);
}

// ---------------------------------------------------------------------------
// Boba Catch — 10 pearls in 25 s
// ---------------------------------------------------------------------------

const LANES = 5;
interface Drop {
  id: number;
  lane: number;
  y: number;
  ice: boolean;
}

export function BobaCatchGame({ onClose }: { onClose: () => void }) {
  const GOAL = 10;
  const TIME = 25;
  const [phase, setPhase] = useState<Phase>('ready');
  const [cup, setCup] = useState(2);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [caught, setCaught] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [result, setResult] = useState<Result>(null);
  const g = useRef({ cup: 2, caught: 0, left: TIME, spawnIn: 0, nextId: 1, drops: [] as Drop[], over: false });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const end = useCallback(
    (won: boolean) => {
      if (g.current.over) return;
      g.current.over = true;
      stop();
      setResult(finish(won, g.current.caught));
      setPhase('done');
    },
    [stop],
  );

  const start = useCallback(() => {
    stop();
    g.current = { cup: 2, caught: 0, left: TIME, spawnIn: 0, nextId: 1, drops: [], over: false };
    setCup(2);
    setDrops([]);
    setCaught(0);
    setLeft(TIME);
    setResult(null);
    setPhase('playing');
    timer.current = setInterval(() => {
      const s = g.current;
      if (s.over) return;
      s.left = Math.max(0, s.left - 0.1);
      setLeft(Math.ceil(s.left));
      if (s.left <= 0) {
        end(false);
        return;
      }
      s.spawnIn -= 100;
      if (s.spawnIn <= 0) {
        s.spawnIn = 750;
        s.drops = [...s.drops, { id: s.nextId++, lane: Math.floor(Math.random() * LANES), y: 0, ice: Math.random() < 0.18 }];
      }
      const next: Drop[] = [];
      for (const d of s.drops) {
        const y = d.y + 5;
        if (y >= 80 && y <= 92 && d.lane === s.cup) {
          if (d.ice) {
            s.caught = Math.max(0, s.caught - 1);
            audioPlayer.playSfx('error');
          } else {
            s.caught += 1;
            audioPlayer.playSfx('tap');
          }
          setCaught(s.caught);
          if (s.caught >= GOAL) {
            s.drops = next;
            setDrops(next);
            end(true);
            return;
          }
          continue;
        }
        if (y > 100) continue;
        next.push({ ...d, y });
      }
      s.drops = next;
      setDrops(next);
    }, 100);
  }, [end, stop]);

  const moveTo = (lane: number) => {
    if (phase !== 'playing') return;
    const l = Math.max(0, Math.min(LANES - 1, lane));
    g.current.cup = l;
    setCup(l);
  };

  return (
    <View style={gs.gameArea} testID="game-boba">
      <Text style={gs.gTitle}>🧋 Boba Catch</Text>
      {phase === 'done' && result ? (
        <ResultCard
          title={result.won ? '🎉 You win!' : "⏰ Time's up!"}
          detail={`Caught ${result.score} / ${GOAL} pearls. ${rewardLine(result.won, result)}`}
          onAgain={start}
          onBack={onClose}
        />
      ) : (
        <>
          <Text style={gs.gStatus}>
            Catch <Text style={gs.bold}>{GOAL} boba pearls</Text> in {TIME} seconds! Tap a spot or use ◀ ▶ to move
            the cup. Ice cubes 🧊 cost a pearl.
          </Text>
          <Text style={gs.gStatus} testID="boba-score">
            Pearls: {caught} / {GOAL} · {left}s left
          </Text>
          <View style={gs.field}>
            {drops.map((d) => (
              <Text
                key={d.id}
                style={[st.drop, { left: `${d.lane * (100 / LANES)}%`, top: `${d.y}%` }]}
                testID={`boba-drop-${d.lane}-${d.ice ? 'ice' : 'pearl'}-${Math.round(d.y)}`}
              >
                {d.ice ? '🧊' : '🟤'}
              </Text>
            ))}
            <Text style={[st.cup, { left: `${cup * (100 / LANES)}%` }]} testID={`boba-cup-${cup}`}>
              🧋
            </Text>
            {phase === 'playing' &&
              Array.from({ length: LANES }, (_, i) => (
                <Pressable
                  key={i}
                  style={[st.lane, { left: `${i * (100 / LANES)}%` }]}
                  onPress={() => moveTo(i)}
                  testID={`boba-lane-${i}`}
                />
              ))}
          </View>
          <View style={gs.row}>
            {phase === 'ready' ? (
              <StartBtn onPress={start} testID="boba-start" />
            ) : (
              <>
                <Pressable style={[gs.miniBtn, gs.bigBtn]} onPress={() => moveTo(g.current.cup - 1)} testID="boba-left">
                  <Text style={[gs.miniBtnText, gs.bigBtnText]}>◀</Text>
                </Pressable>
                <Pressable style={[gs.miniBtn, gs.bigBtn]} onPress={() => moveTo(g.current.cup + 1)} testID="boba-right">
                  <Text style={[gs.miniBtnText, gs.bigBtnText]}>▶</Text>
                </Pressable>
              </>
            )}
            <CloseBtn onPress={() => { stop(); onClose(); }} />
          </View>
        </>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Peekaboo — tap your pal 10 times in 25 s
// ---------------------------------------------------------------------------

const HOLES = 6;

export function PeekabooGame({ onClose }: { onClose: () => void }) {
  const GOAL = 10;
  const TIME = 25;
  const petId = useActivePet();
  const [phase, setPhase] = useState<Phase>('ready');
  const [up, setUp] = useState<{ id: number; hole: number; cloud: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [result, setResult] = useState<Result>(null);
  const g = useRef({ score: 0, left: TIME, over: false, nextId: 1, lastHole: -1, upId: 0 });
  const clock = useRef<ReturnType<typeof setInterval> | null>(null);
  const popper = useRef<ReturnType<typeof setTimeout> | null>(null);
  const popRef = useRef<() => void>(() => {});

  const stop = useCallback(() => {
    if (clock.current) clearInterval(clock.current);
    if (popper.current) clearTimeout(popper.current);
    clock.current = null;
    popper.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const end = useCallback(
    (won: boolean) => {
      if (g.current.over) return;
      g.current.over = true;
      stop();
      setUp(null);
      setResult(finish(won, g.current.score));
      setPhase('done');
    },
    [stop],
  );

  const pop = useCallback(() => {
    const s = g.current;
    if (s.over) return;
    let hole = Math.floor(Math.random() * HOLES);
    if (hole === s.lastHole) hole = (hole + 1 + Math.floor(Math.random() * (HOLES - 1))) % HOLES;
    s.lastHole = hole;
    const id = s.nextId++;
    s.upId = id;
    setUp({ id, hole, cloud: Math.random() < 0.22 });
    // Faster as the clock runs down: 950 ms at the start, ~650 ms at the end.
    const stay = 650 + Math.round(300 * (s.left / TIME));
    popper.current = setTimeout(() => {
      setUp(null);
      popper.current = setTimeout(() => popRef.current(), 180);
    }, stay);
  }, []);
  useEffect(() => {
    popRef.current = pop;
  }, [pop]);

  const start = useCallback(() => {
    stop();
    g.current = { score: 0, left: TIME, over: false, nextId: 1, lastHole: -1, upId: 0 };
    setScore(0);
    setLeft(TIME);
    setResult(null);
    setPhase('playing');
    clock.current = setInterval(() => {
      const s = g.current;
      s.left -= 1;
      setLeft(s.left);
      if (s.left <= 0) end(false);
    }, 1000);
    popper.current = setTimeout(() => popRef.current(), 400);
  }, [end, stop]);

  const tap = () => {
    const s = g.current;
    if (!up || s.over || up.id !== s.upId) return;
    s.upId = 0;
    if (up.cloud) {
      s.score = Math.max(0, s.score - 1);
      audioPlayer.playSfx('error');
    } else {
      s.score += 1;
      audioPlayer.playSfx('squeak');
    }
    setScore(s.score);
    setUp(null);
    if (s.score >= GOAL) {
      end(true);
      return;
    }
    if (popper.current) clearTimeout(popper.current);
    popper.current = setTimeout(() => popRef.current(), 220);
  };

  return (
    <View style={gs.gameArea} testID="game-peekaboo">
      <Text style={gs.gTitle}>🙈 Peekaboo</Text>
      {phase === 'done' && result ? (
        <ResultCard
          title={result.won ? '🎉 Found you!' : "⏰ Time's up!"}
          detail={`Tapped your pal ${result.score} / ${GOAL} times. ${rewardLine(result.won, result)}`}
          onAgain={start}
          onBack={onClose}
        />
      ) : (
        <>
          <Text style={gs.gStatus}>
            Tap your pal <Text style={gs.bold}>{GOAL} times</Text> in {TIME} seconds before it hides! Don&apos;t tap the storm
            cloud ⛈️.
          </Text>
          <Text style={gs.gStatus} testID="peek-score">
            Peekaboos: {score} / {GOAL} · {left}s left
          </Text>
          <View style={st.holeGrid}>
            {Array.from({ length: HOLES }, (_, i) => {
              const here = phase === 'playing' && up && up.hole === i ? up : null;
              return (
                <View key={i} style={st.holeCell}>
                  {here ? (
                    <Pressable
                      onPress={tap}
                      style={st.peeker}
                      testID={here.cloud ? 'peek-cloud' : 'peek-pal'}
                      accessibilityLabel={here.cloud ? 'Storm cloud' : 'Your pal'}
                    >
                      {here.cloud ? (
                        <Text style={{ fontSize: 40 }}>⛈️</Text>
                      ) : (
                        <Image source={petStill(petId, 'happy')} style={st.peekImg} resizeMode="contain" />
                      )}
                    </Pressable>
                  ) : null}
                  <View style={st.hole} />
                </View>
              );
            })}
          </View>
          <View style={gs.row}>
            {phase === 'ready' && <StartBtn onPress={start} testID="peek-start" />}
            <CloseBtn onPress={() => { stop(); onClose(); }} />
          </View>
        </>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Copy the Dance — repeat 3, then 4, then 5 moves
// ---------------------------------------------------------------------------

type Move = 'left' | 'right' | 'up' | 'spin';
const MOVES: Move[] = ['left', 'right', 'up', 'spin'];
const MOVE_ICON: Record<Move, string> = { left: '⬅️', right: '➡️', up: '⬆️', spin: '🔄' };
function randomMove(): Move {
  return MOVES[Math.floor(Math.random() * MOVES.length)];
}

export function DanceGame({ onClose }: { onClose: () => void }) {
  const FIRST = 3;
  const LAST = 5;
  const petId = useActivePet();
  const [phase, setPhase] = useState<'ready' | 'show' | 'input' | 'done'>('ready');
  const [seq, setSeq] = useState<Move[]>([]);
  const [step, setStep] = useState(0);
  const [showing, setShowing] = useState<Move | null>(null);
  const [result, setResult] = useState<Result>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const g = useRef({ seq: [] as Move[], step: 0, over: false });
  const [x] = useState(() => new Animated.Value(0));
  const [y] = useState(() => new Animated.Value(0));
  const [rot] = useState(() => new Animated.Value(0));

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  const later = (ms: number, f: () => void) => {
    timers.current.push(setTimeout(f, ms));
  };

  const dance = useCallback(
    (m: Move) => {
      x.setValue(0);
      y.setValue(0);
      rot.setValue(0);
      const go = (v: Animated.Value, to: number) =>
        Animated.sequence([
          Animated.timing(v, { toValue: to, duration: 160, useNativeDriver: false }),
          Animated.timing(v, { toValue: 0, duration: 160, useNativeDriver: false }),
        ]);
      if (m === 'left') go(x, -40).start();
      else if (m === 'right') go(x, 40).start();
      else if (m === 'up') go(y, -36).start();
      else Animated.timing(rot, { toValue: 1, duration: 340, useNativeDriver: false }).start();
      audioPlayer.playSfx('hop');
    },
    [rot, x, y],
  );

  const playback = useCallback(
    (s: Move[]) => {
      setPhase('show');
      setStep(0);
      g.current.step = 0;
      let t = 650;
      s.forEach((m) => {
        later(t, () => {
          setShowing(m);
          dance(m);
        });
        later(t + 450, () => setShowing(null));
        t += 650;
      });
      later(t, () => setPhase('input'));
    },
    [dance],
  );

  const start = useCallback(() => {
    clearTimers();
    const s = Array.from({ length: FIRST }, randomMove);
    g.current = { seq: s, step: 0, over: false };
    setSeq(s);
    setResult(null);
    playback(s);
  }, [clearTimers, playback]);

  const press = (m: Move) => {
    const s = g.current;
    if (phase !== 'input' || s.over) return;
    dance(m);
    if (m !== s.seq[s.step]) {
      s.over = true;
      setResult(finish(false, s.seq.length - 1));
      setPhase('done');
      return;
    }
    s.step += 1;
    setStep(s.step);
    if (s.step < s.seq.length) return;
    if (s.seq.length >= LAST) {
      s.over = true;
      setResult(finish(true, s.seq.length));
      setPhase('done');
      return;
    }
    audioPlayer.playSfx('ding');
    const next = [...s.seq, randomMove()];
    s.seq = next;
    setSeq(next);
    setPhase('show');
    later(500, () => playback(next));
  };

  const spin = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={gs.gameArea} testID="game-dance">
      <Text style={gs.gTitle}>💃 Copy the Dance</Text>
      {phase === 'done' && result ? (
        <ResultCard
          title={result.won ? '🎉 Great dancing!' : '😵 Oops, wrong move!'}
          detail={`${result.won ? `Copied all ${LAST} moves!` : `You got to ${Math.max(FIRST, seq.length)} moves.`} ${rewardLine(result.won, result)}`}
          onAgain={start}
          onBack={onClose}
        />
      ) : (
        <>
          <Text style={gs.gStatus}>
            Watch your pal dance, then copy the moves! Rounds of 3, 4 and <Text style={gs.bold}>{LAST} moves</Text> to
            win.
          </Text>
          <Text style={gs.gStatus} testID="dance-status">
            {phase === 'ready'
              ? 'Ready?'
              : phase === 'show'
                ? `Watch… (${seq.length} moves)`
                : `Your turn! ${step} / ${seq.length}`}
          </Text>
          <View style={[gs.field, st.danceField]}>
            <Animated.View style={{ transform: [{ translateX: x }, { translateY: y }, { rotate: spin }] }}>
              <Image source={petStill(petId, 'happy')} style={st.dancer} resizeMode="contain" />
            </Animated.View>
            {showing ? (
              <Text style={st.danceCue} testID={`dance-show-${showing}`}>
                {MOVE_ICON[showing]}
              </Text>
            ) : null}
          </View>
          <View style={gs.row}>
            {phase === 'ready' ? (
              <StartBtn onPress={start} testID="dance-start" />
            ) : (
              MOVES.map((m) => (
                <Pressable
                  key={m}
                  style={[gs.miniBtn, gs.bigBtn, phase !== 'input' && st.dim]}
                  disabled={phase !== 'input'}
                  onPress={() => press(m)}
                  testID={`dance-${m}`}
                >
                  <Text style={[gs.miniBtnText, gs.bigBtnText]}>{MOVE_ICON[m]}</Text>
                </Pressable>
              ))
            )}
          </View>
          <View style={gs.row}>
            <CloseBtn onPress={() => { clearTimers(); onClose(); }} />
          </View>
        </>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Treat Stack — stack 8 mochi
// ---------------------------------------------------------------------------

const PIECE_W = 30; // % of field width
const PIECE_H = 20; // px
const MOCHI_COLORS = ['#ffd6e5', '#e7f6d5', '#fff2c7', '#e3e8ff'];

export function StackGame({ onClose }: { onClose: () => void }) {
  const GOAL = 8;
  const [phase, setPhase] = useState<Phase>('ready');
  const [stack, setStack] = useState<number[]>([35]);
  const [mx, setMx] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const g = useRef({ stack: [35] as number[], x: 0, dir: 1, over: false });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const start = useCallback(() => {
    stop();
    g.current = { stack: [35], x: 0, dir: 1, over: false };
    setStack([35]);
    setMx(0);
    setResult(null);
    setPhase('playing');
    timer.current = setInterval(() => {
      const s = g.current;
      const speed = 1.6 + 0.3 * (s.stack.length - 1);
      s.x += s.dir * speed;
      if (s.x >= 100 - PIECE_W) {
        s.x = 100 - PIECE_W;
        s.dir = -1;
      } else if (s.x <= 0) {
        s.x = 0;
        s.dir = 1;
      }
      setMx(s.x);
    }, 30);
  }, [stop]);

  const drop = () => {
    const s = g.current;
    if (phase !== 'playing' || s.over) return;
    const top = s.stack[s.stack.length - 1];
    const off = Math.abs(s.x - top);
    if (off > PIECE_W / 2) {
      s.over = true;
      stop();
      setResult(finish(false, s.stack.length - 1));
      setPhase('done');
      return;
    }
    s.stack = [...s.stack, s.x];
    setStack(s.stack);
    audioPlayer.playSfx(off < 3 ? 'ding' : 'tap');
    if (s.stack.length - 1 >= GOAL) {
      s.over = true;
      stop();
      setResult(finish(true, GOAL));
      setPhase('done');
      return;
    }
    s.x = Math.random() < 0.5 ? 0 : 100 - PIECE_W;
    s.dir = s.x === 0 ? 1 : -1;
  };

  // Show the top 6 pieces; the moving one sits just above them.
  const VISIBLE = 6;
  const shown = stack.slice(-VISIBLE);
  const placed = stack.length - 1;

  return (
    <View style={gs.gameArea} testID="game-stack">
      <Text style={gs.gTitle}>🍡 Treat Stack</Text>
      {phase === 'done' && result ? (
        <ResultCard
          title={result.won ? '🎉 What a tower!' : '💥 It toppled!'}
          detail={`Stacked ${result.score} / ${GOAL} mochi. ${rewardLine(result.won, result)}`}
          onAgain={start}
          onBack={onClose}
        />
      ) : (
        <>
          <Text style={gs.gStatus}>
            Tap DROP to land the sliding mochi on the stack. Stack <Text style={gs.bold}>{GOAL}</Text> without missing!
          </Text>
          <Text style={gs.gStatus} testID="stack-score">
            Stacked: {placed} / {GOAL}
          </Text>
          <Pressable style={gs.field} onPress={drop} disabled={phase !== 'playing'} testID="stack-field">
            {shown.map((x, i) => (
              <View
                key={stack.length - shown.length + i}
                style={[
                  st.mochi,
                  {
                    left: `${x}%`,
                    bottom: 6 + i * PIECE_H,
                    backgroundColor: MOCHI_COLORS[(stack.length - shown.length + i) % MOCHI_COLORS.length],
                  },
                ]}
              />
            ))}
            {phase === 'playing' && (
              <View
                style={[st.mochi, st.mochiMoving, { left: `${mx}%`, bottom: 6 + shown.length * PIECE_H + 18 }]}
                testID={`stack-moving-${Math.round(mx)}-top-${Math.round(stack[stack.length - 1])}`}
              />
            )}
          </Pressable>
          <View style={gs.row}>
            {phase === 'ready' ? (
              <StartBtn onPress={start} testID="stack-start" />
            ) : (
              <Pressable style={[gs.miniBtn, gs.bigBtn]} onPress={drop} testID="stack-drop">
                <Text style={gs.miniBtnText}>⬇️ DROP</Text>
              </Pressable>
            )}
            <CloseBtn onPress={() => { stop(); onClose(); }} />
          </View>
        </>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Hide and Seek — follow the cup, 3 of 4 rounds
// ---------------------------------------------------------------------------

const CUPS = 3;
const ROUNDS = 4;
const NEED = 3;

export function HideSeekGame({ onClose }: { onClose: () => void }) {
  const petId = useActivePet();
  const [phase, setPhase] = useState<'ready' | 'show' | 'shuffle' | 'guess' | 'reveal' | 'done'>('ready');
  const [round, setRound] = useState(0);
  const [wins, setWins] = useState(0);
  const [hid, setHid] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const slotOf = useRef([0, 1, 2]);
  const [xs] = useState(() => Array.from({ length: CUPS }, () => new Animated.Value(0)));
  const [lifts] = useState(() => Array.from({ length: CUPS }, () => new Animated.Value(0)));
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const g = useRef({ round: 0, wins: 0, hid: 0, over: false });

  const cupW = width * 0.26;
  const slotX = useCallback((slot: number) => width * (0.04 + slot * 0.35), [width]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);
  const later = (ms: number, f: () => void) => {
    timers.current.push(setTimeout(f, ms));
  };

  const place = useCallback(() => {
    for (let c = 0; c < CUPS; c++) xs[c].setValue(slotX(slotOf.current[c]));
  }, [slotX, xs]);
  useEffect(() => {
    if (width > 0) place();
  }, [width, place]);

  const lift = (c: number, up: boolean) =>
    Animated.timing(lifts[c], { toValue: up ? -54 : 0, duration: 220, useNativeDriver: false }).start();

  const playRound = useCallback(
    (r: number) => {
      const s = g.current;
      s.round = r;
      setRound(r);
      setPicked(null);
      const h = Math.floor(Math.random() * CUPS);
      s.hid = h;
      setHid(h);
      setPhase('show');
      lift(h, true);
      later(1100, () => lift(h, false));
      const swaps = 3 + r;
      const ms = Math.max(240, 520 - r * 70);
      let t = 1500;
      for (let i = 0; i < swaps; i++) {
        later(t, () => {
          setPhase('shuffle');
          const a = Math.floor(Math.random() * CUPS);
          const b = (a + 1 + Math.floor(Math.random() * (CUPS - 1))) % CUPS;
          const sa = slotOf.current[a];
          slotOf.current[a] = slotOf.current[b];
          slotOf.current[b] = sa;
          Animated.parallel([
            Animated.timing(xs[a], { toValue: slotX(slotOf.current[a]), duration: ms - 40, useNativeDriver: false }),
            Animated.timing(xs[b], { toValue: slotX(slotOf.current[b]), duration: ms - 40, useNativeDriver: false }),
          ]).start();
          audioPlayer.playSfx('tap');
        });
        t += ms;
      }
      later(t + 100, () => setPhase('guess'));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slotX, xs],
  );

  const start = useCallback(() => {
    clearTimers();
    g.current = { round: 0, wins: 0, hid: 0, over: false };
    slotOf.current = [0, 1, 2];
    place();
    lifts.forEach((l) => l.setValue(0));
    setWins(0);
    setResult(null);
    playRound(1);
  }, [clearTimers, lifts, place, playRound]);

  const pick = (c: number) => {
    const s = g.current;
    if (phase !== 'guess' || s.over) return;
    setPicked(c);
    setPhase('reveal');
    const right = c === s.hid;
    if (right) {
      s.wins += 1;
      setWins(s.wins);
      audioPlayer.playSfx('ding');
    } else {
      audioPlayer.playSfx('error');
    }
    lift(c, true);
    if (!right) lift(s.hid, true);
    const lost = s.round - s.wins;
    const decided = s.wins >= NEED || lost > ROUNDS - NEED || s.round >= ROUNDS;
    later(1200, () => {
      lifts.forEach((_, i) => lift(i, false));
      if (decided) {
        s.over = true;
        setResult(finish(s.wins >= NEED, s.wins));
        setPhase('done');
      } else {
        later(350, () => playRound(s.round + 1));
      }
    });
  };

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View style={gs.gameArea} testID="game-hide">
      <Text style={gs.gTitle}>🫣 Hide and Seek</Text>
      {phase === 'done' && result ? (
        <ResultCard
          title={result.won ? '🎉 Found every time!' : '🙈 Too sneaky!'}
          detail={`Found your pal in ${result.score} of ${round} rounds. ${rewardLine(result.won, result)}`}
          onAgain={start}
          onBack={onClose}
        />
      ) : (
        <>
          <Text style={gs.gStatus}>
            Watch which cup your pal hides under, follow the shuffle, then tap that cup. Find it in{' '}
            <Text style={gs.bold}>
              {NEED} of {ROUNDS}
            </Text>{' '}
            rounds!
          </Text>
          <Text style={gs.gStatus} testID="hide-status">
            {phase === 'ready'
              ? 'Ready?'
              : `Round ${round} / ${ROUNDS} · Found ${wins} · ${
                  phase === 'show' ? 'Watch!' : phase === 'shuffle' ? 'Shuffling…' : phase === 'guess' ? 'Which cup?' : picked === hid ? 'Yes! 🎉' : 'Nope!'
                }`}
          </Text>
          <View style={[gs.field, st.cupField]} onLayout={onLayout}>
            {width > 0 &&
              Array.from({ length: CUPS }, (_, c) => (
                <Animated.View
                  key={c}
                  style={[st.cupWrap, { width: cupW, transform: [{ translateX: xs[c] }] }]}
                >
                  {c === hid && phase !== 'ready' ? (
                    <Image source={petStill(petId, 'happy')} style={st.hiddenPal} resizeMode="contain" />
                  ) : null}
                  <Animated.View style={[st.cupBody, { transform: [{ translateY: lifts[c] }] }]}>
                    <Pressable
                      style={st.cupPress}
                      onPress={() => pick(c)}
                      disabled={phase !== 'guess'}
                      testID={`hide-cup-${c}${c === hid ? '-pal' : ''}`}
                    >
                      <View style={st.cupRim} />
                    </Pressable>
                  </Animated.View>
                </Animated.View>
              ))}
          </View>
          <View style={gs.row}>
            {phase === 'ready' && <StartBtn onPress={start} testID="hide-start" />}
            <CloseBtn onPress={() => { clearTimers(); onClose(); }} />
          </View>
        </>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const st = StyleSheet.create({
  drop: {
    position: 'absolute',
    width: `${100 / LANES}%`,
    textAlign: 'center',
    fontSize: 22,
    lineHeight: 26,
  },
  cup: {
    position: 'absolute',
    bottom: 2,
    width: `${100 / LANES}%`,
    textAlign: 'center',
    fontSize: 34,
    lineHeight: 40,
  },
  lane: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: `${100 / LANES}%`,
  },
  holeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#eaf6df',
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#cfe6bd',
    paddingVertical: 6,
  },
  holeCell: {
    width: '33.33%',
    height: 92,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  hole: {
    width: '70%',
    height: 18,
    borderRadius: 999,
    backgroundColor: '#8a6a52',
  },
  peeker: {
    position: 'absolute',
    bottom: 14,
    alignItems: 'center',
  },
  peekImg: {
    width: 62,
    height: 62,
  },
  danceField: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dancer: {
    width: 110,
    height: 110,
  },
  danceCue: {
    position: 'absolute',
    top: 8,
    right: 12,
    fontSize: 34,
  },
  dim: {
    opacity: 0.45,
  },
  mochi: {
    position: 'absolute',
    width: `${PIECE_W}%`,
    height: PIECE_H - 2,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.pinkDark,
  },
  mochiMoving: {
    backgroundColor: '#fff',
    borderStyle: 'dashed',
  },
  cupField: {
    height: 170,
  },
  cupWrap: {
    position: 'absolute',
    bottom: 10,
    height: 96,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  hiddenPal: {
    position: 'absolute',
    bottom: 0,
    width: 64,
    height: 64,
  },
  cupBody: {
    width: '100%',
    height: 84,
  },
  cupPress: {
    flex: 1,
    backgroundColor: COLORS.pink,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 3,
    borderColor: COLORS.pinkDark,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  cupRim: {
    width: '100%',
    height: 10,
    backgroundColor: COLORS.pinkDark,
  },
});
