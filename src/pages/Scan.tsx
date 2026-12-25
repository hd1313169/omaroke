import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PICK_PATH, clearPick, stillInPickFlow } from '../lib/pickHelper';
import type { Worker } from 'tesseract.js';
import type { OcrEntry } from '../lib/data';
import { OCR_INDEX, getPlay, getPokemon } from '../lib/data';
import { createOcr, scanFrame } from '../lib/ocr';
import { effectParas } from '../lib/paras';
import type { ScanTarget } from '../lib/scanTargets';
import { buzz, usePrefs } from '../lib/prefs';
import { IconBack, IconLock, IconTorch } from '../ui/icons';
import { Block, Button, Card, IconButton, KindBadge, Seg } from '../ui/kit';
import { BottomNav, Unofficial } from '../ui/layout';
import { PokemonBody, CardHead } from '../ui/pokemon';
import { rich } from '../ui/rich';
import { Viewfinder } from '../ui/scan';

/*
 * 掃描頁（深色；全站只有夜間模式）。
 * 鏡頭預覽 → 每 700ms 裁切取景框 → Tesseract.js（本機 Web Worker）讀卡名 → 模糊比對（lib/ocrMatch）
 * → 連續 2 次同一張卡才顯示結果。5 秒都沒結果就顯示「辨識不到」提示，但會繼續掃描。
 * 預覽狀態：?demo=result（可加 &text=ピカチュウ）或 ?demo=fail（demo 時不跑辨識）
 */

type Cam = 'starting' | 'live' | 'denied' | 'unsupported';

const draw = stylex.keyframes({ from: { transform: 'translateY(40%)' }, to: { transform: 'none' } });

const st = stylex.create({
  root: {
    height: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    paddingTop: 12,
    paddingInline: 'var(--gutter)',
    paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
    backgroundColor: 'var(--bg-page)',
    color: 'var(--text-main)',
    maxWidth: 'var(--content-max)',
    marginInline: 'auto',
  },
  bar: { display: 'flex', alignItems: 'center', gap: 4, minHeight: 48 },
  title: { fontFamily: 'var(--font-heading)', fontWeight: 'var(--fw-heading)', fontSize: 'var(--fs-h2)', lineHeight: 'var(--lh-tight)', flex: 1 },
  cam: {
    position: 'relative',
    overflow: 'hidden',
    flex: '1 1 0',
    minHeight: 160,
    backgroundImage: 'repeating-linear-gradient(135deg, #222 0 12px, #1b1b1b 12px 24px)',
    display: 'grid',
    placeItems: 'center',
    alignContent: 'center',
    gap: 16,
    borderRadius: 'var(--radius-card)',
  },
  video: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
  hint: { color: '#fff', fontWeight: 'var(--fw-bold)', textAlign: 'center', paddingInline: 16, position: 'absolute', top: 12, left: 0, right: 0, zIndex: 2, textShadow: '0 1px 4px rgba(0,0,0,.8)' },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    zIndex: 'var(--z-toast)',
    backgroundColor: 'var(--text-main)',
    color: 'var(--bg-card)',
    borderRadius: 'var(--radius-input)',
    paddingBlock: 8,
    paddingRight: 8,
    paddingLeft: 16,
    boxShadow: 'var(--shadow-toast)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0 8px',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontWeight: 'var(--fw-bold)',
  },
  sheet: {
    marginInline: 'calc(-1 * var(--gutter))',
    backgroundColor: 'var(--bg-card)',
    borderTopLeftRadius: 'var(--radius-sheet)',
    borderTopRightRadius: 'var(--radius-sheet)',
    boxShadow: 'var(--shadow-sheet)',
    paddingTop: 16,
    paddingInline: 16,
    paddingBottom: 16,
    flex: '1 1 0',
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    zIndex: 'var(--z-sheet)',
    // B：抽屜像抽牌一樣滑上來
    animationName: draw,
    animationDuration: 'var(--dur-draw)',
    animationTimingFunction: 'var(--ease-bounce)',
  },
  sheetBody: { flex: '1 1 0', minHeight: 0, overflowY: 'auto', display: 'grid', gap: 12, alignContent: 'start' },
  sheetActions: { flex: 'none', display: 'grid', gap: 8, paddingTop: 12 },
  hidden: { display: 'none' },
  privacy: { fontSize: 'var(--fs-small)', color: 'var(--text-sub)', lineHeight: 'var(--lh-body)' },
  privacyLink: { textDecoration: 'none', color: 'var(--nav-active)', fontWeight: 'var(--fw-bold)', marginLeft: 4 },
  pickNote: { color: 'var(--text-sub)', fontSize: 'var(--fs-small)', marginBottom: 4 },
  tip: { display: 'grid', gap: 12 },
  row: { display: 'flex', gap: 8 },
  guesses: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  grow: { flex: 1, paddingInline: 12 },
});

/** 頁面是否在前景；切到背景時關鏡頭、停辨識 */
function useVisible() {
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return visible;
}

function useCamera(video: React.RefObject<HTMLVideoElement | null>, visible: boolean) {
  const [cam, setCam] = useState<Cam>('starting');
  const [torch, setTorch] = useState<{ on: boolean; set: (on: boolean) => void } | null>(null);
  useEffect(() => {
    if (!visible) { setCam('starting'); setTorch(null); return; }
    let stream: MediaStream | null = null;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) { setCam('unsupported'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (video.current) { video.current.srcObject = s; void video.current.play().catch(() => {}); }
        setCam('live');
        const track = s.getVideoTracks()[0];
        const caps = (track.getCapabilities?.() ?? {}) as { torch?: boolean };
        if (caps.torch) {
          const set = (on: boolean) => {
            void track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
            setTorch({ on, set });
          };
          setTorch({ on: false, set });
        }
      })
      .catch(() => { if (!cancelled) setCam('denied'); });
    // 離開頁面就關鏡頭；畫面只在本機處理，不上傳、不儲存
    return () => { cancelled = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, [video, visible]);
  return { cam, torch };
}

type Ocr = 'loading' | 'ready' | 'error';
const INTERVAL = 700;   // 每次辨識間隔（上一張還在辨識就等它）
const STUCK_MS = 5000;  // 這麼久都沒結果就顯示提示

/** 鏡頭畫面 → 卡名。active 為 false 時暫停（顯示結果中、背景、demo）。 */
function useRecognizer(
  video: React.RefObject<HTMLVideoElement | null>,
  frame: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
  active: boolean,
  onFound: (e: OcrEntry, level: number | null) => void,
) {
  const [ocr, setOcr] = useState<Ocr>('loading');
  const [stuck, setStuck] = useState(false);
  const [guesses, setGuesses] = useState<ScanTarget[]>([]);
  const worker = useRef<Worker | null>(null);
  const found = useRef(onFound);
  found.current = onFound;

  // 進入掃描頁時建立 worker，離開時結束
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    createOcr()
      .then((w) => { if (alive) { worker.current = w; setOcr('ready'); } else void w.terminate(); })
      .catch(() => { if (alive) setOcr('error'); });
    return () => { alive = false; void worker.current?.terminate(); worker.current = null; };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !active || ocr !== 'ready') return;
    setStuck(false);
    setGuesses([]);
    let stop = false;
    let timer = 0;
    let last: string | null = null;
    let lastLevel: number | null = null;
    const since = Date.now();
    const canvases: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] = [document.createElement('canvas'), document.createElement('canvas'), document.createElement('canvas')];
    const tick = async () => {
      const w = worker.current, v = video.current, f = frame.current;
      if (stop || !w || !v || !f) return;
      const res = await scanFrame(w, v, f, canvases).catch(() => null);
      if (stop) return;
      if (res) {
        const hit = res.best;
        const key = hit ? hit.entry.cardIds.join(',') : null;
        if (hit && key === last) { found.current(hit.entry, res.level ?? lastLevel); return; } // 連續 2 次同一張才算
        last = key;
        lastLevel = res.level;
        if (res.candidates.length) setGuesses(res.candidates); // 不確定時留著，讀不到時讓使用者點
        if (Date.now() - since > STUCK_MS) setStuck(true);
      }
      timer = window.setTimeout(tick, INTERVAL);
    };
    timer = window.setTimeout(tick, INTERVAL);
    return () => { stop = true; clearTimeout(timer); };
  }, [enabled, active, ocr, video, frame]);

  return { ocr, stuck, guesses };
}

/** 鏡頭使用的隱私說明：掃描頁一打開就看得到 */
function PrivacyNote() {
  return (
    <p {...stylex.props(st.privacy)}>
      <IconLock size={16} style={{ verticalAlign: '-3px', marginRight: 4 }} />鏡頭畫面只在這支手機上辨識卡名，不會上傳、也不會儲存。<Link to="/privacy" {...stylex.props(st.privacyLink)}>隱私說明</Link>
    </p>
  );
}

function ResultSheet({ entry, level, onClose, pickMode }: { entry: OcrEntry; level: number | null; onClose: () => void; pickMode?: boolean }) {
  const { expert } = usePrefs();
  // 有讀到卡上的 Lv 就直接開那個等級；讀不到（或同名卡沒有那個等級）就請使用者選，不自己猜
  const [pick, setPick] = useState<string | null>(() => {
    if (!entry.needsLevelPick) return entry.cardIds[0];
    return entry.cardIds.find((id) => getPokemon(id)?.level === level) ?? null;
  });
  useEffect(() => { buzz(15); }, []);

  // 設計稿第 7 版：結果出來時鏡頭區收起，結果佔滿中間；內容可捲動，按鈕固定在下方
  const sheet = (body: ReactNode, detail?: string) => (
    <section aria-label="辨識結果" {...stylex.props(st.sheet)}>
      <div {...stylex.props(st.sheetBody)}>{body}</div>
      <div {...stylex.props(st.sheetActions)}>
        {detail && <Button to={detail} block>看完整說明</Button>}
        <Button variant={detail ? 'secondary' : 'primary'} onClick={onClose} block>重新掃描</Button>
      </div>
    </section>
  );

  if (pickMode) {
    // 助手只需要知道是哪個系列，不用選等級
    const first = entry.kind === 'pokemon' ? getPokemon(entry.cardIds[0]) : undefined;
    if (!first) {
      const c = getPlay(entry.cardIds[0]);
      return sheet(<>
        {c && <CardHead as="h2" ja={c.nameJa.join('｜')} zh={c.nameZh.join('｜')} badge={<KindBadge kind={c.type} />} />}
        <p {...stylex.props(st.pickNote)}>這是玩家卡，請掃描寶可夢卡。</p>
      </>);
    }
    return (
      <section aria-label="辨識結果" {...stylex.props(st.sheet)}>
        <div {...stylex.props(st.sheetBody)}>
          <CardHead as="h2" ja={first.nameJa} zh={first.nameZh} />
          <p {...stylex.props(st.pickNote)}>要把這張加入選寶可夢助手的手牌嗎？</p>
        </div>
        <div {...stylex.props(st.sheetActions)}>
          <Button to={`${PICK_PATH}?add=${first.seriesId}`} block viewTransition>加入手牌</Button>
          <Button variant="secondary" onClick={onClose} block>重新掃描</Button>
        </div>
      </section>
    );
  }

  if (entry.kind === 'play') {
    const c = getPlay(entry.cardIds[0]);
    if (!c) return null;
    return sheet(<>
      <CardHead as="h2" ja={c.nameJa.join('｜')} zh={c.nameZh.join('｜')} badge={<KindBadge kind={c.type} />} />
      <Block>{effectParas(c.effect).map((t) => <p key={t}>{rich(t)}</p>)}</Block>
    </>, `/omaroke/cards/play/${c.id}`);
  }

  const card = pick ? getPokemon(pick) : undefined;
  if (!card) {
    const first = getPokemon(entry.cardIds[0]);
    return sheet(<>
      {first && <CardHead as="h2" ja={first.nameJa} zh={first.nameZh} />}
      <p {...stylex.props(st.pickNote)}>讀不到卡上的等級，請選你手上的這張是 Lv 幾</p>
      <div {...stylex.props(st.row)}>
        {entry.cardIds.map((id) => (
          <Button key={id} variant="secondary" onClick={() => setPick(id)} sx={st.grow}>Lv{getPokemon(id)?.level}</Button>
        ))}
      </div>
    </>);
  }
  return sheet(<>
    {entry.needsLevelPick && (
      <div>
        <p {...stylex.props(st.pickNote)}>同名卡有 {entry.cardIds.length} 個等級，請選你手上的</p>
        <Seg label="等級" value={card.id} onChange={setPick}
          options={entry.cardIds.map((id) => ({ value: id, label: `Lv${getPokemon(id)?.level}` }))} />
      </div>
    )}
    <PokemonBody card={card} expert={expert} headingAs="h2" />
  </>, `/omaroke/cards/pokemon/${card.id}`);
}

export default function Scan() {
  const [params, setParams] = useSearchParams();
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const visible = useVisible();
  const { cam, torch } = useCamera(video, visible);
  const demo = params.get('demo');
  // 從選寶可夢助手來的：辨識到寶可夢就加回助手的手牌
  const pick = params.get('pick') === '1';
  const manual = pick ? PICK_PATH : '/omaroke/cards';
  useEffect(() => () => { if (pick && !stillInPickFlow()) clearPick(); }, [pick]);
  const demoText = params.get('text') ?? 'ギャラドス';
  const [found, setFound] = useState<OcrEntry | null>(null);
  const [foundLevel, setFoundLevel] = useState<number | null>(null);
  const onFound = (e: OcrEntry | null, level: number | null = null) => { setFound(e); setFoundLevel(level); };
  const { ocr, stuck, guesses } = useRecognizer(video, frame, !demo, visible && cam === 'live' && !found, onFound);
  // 結果畫面會把鏡頭區收起；回到掃描時確保影像繼續播放（iOS 隱藏時可能暫停）
  useEffect(() => { if (!found) void video.current?.play().catch(() => {}); }, [found]);

  useEffect(() => {
    if (demo === 'result') onFound(OCR_INDEX.find((e) => e.text === demoText) ?? null, Number(params.get('level')) || null);
    else onFound(null);
  }, [demo, demoText]);

  const noCam = !demo && (cam === 'denied' || cam === 'unsupported');
  const ocrFailed = !demo && !noCam && ocr === 'error';
  const failed = demo === 'fail' || (!demo && !found && !noCam && stuck);
  const hint = found ? '已辨識到卡名'
    : noCam ? '無法使用鏡頭'
    : ocrFailed ? '辨識功能載入失敗'
    : !demo && ocr === 'loading' && cam === 'live' ? '正在準備辨識…'
    : '把卡片放進框裡，卡名對準黃色框';

  return (
    <div data-surface="scan" {...stylex.props(st.root)}>
      <div {...stylex.props(st.bar)}>
        <IconButton to={pick ? PICK_PATH : '/omaroke'} label={pick ? '返回選寶可夢助手' : '返回首頁'}><IconBack size={22} /></IconButton>
        <h1 {...stylex.props(st.title)}>掃描卡片</h1>
        <Unofficial />
        {torch && (
          <IconButton label={torch.on ? '關閉手電筒' : '開啟手電筒'} pressed={torch.on} onClick={() => torch.set(!torch.on)}><IconTorch /></IconButton>
        )}
      </div>

      <div {...stylex.props(st.cam, !!found && st.hidden)}>
        <video ref={video} muted playsInline aria-hidden="true" {...stylex.props(st.video)} />
        <p {...stylex.props(st.hint)} aria-live="polite">{hint}</p>
        <Viewfinder card ref={frame} still={!!found || noCam || ocrFailed || demo === 'fail'} />
        {failed && (
          <div role="status" {...stylex.props(st.toast)}>
            <span>稍微傾斜避開反光</span>
            <Button variant="secondary" to={manual}>改用手動查卡</Button>
          </div>
        )}
      </div>

      {found ? (
        <ResultSheet key={found.text} entry={found} level={foundLevel} pickMode={pick}
          onClose={() => { setFound(null); if (demo) setParams(pick ? { pick: '1' } : {}, { replace: true }); }} />
      ) : failed ? (
        <Card as="div" sx={st.tip}>
          {guesses.length > 0 ? (
            <>
              <p><b>是這張嗎？</b>點一下就能看效果；都不是的話，把卡名放在框正中間再試一次。</p>
              <div {...stylex.props(st.guesses)}>
                {guesses.map((g) => (
                  <Button key={g.entry.text} variant="secondary" onClick={() => onFound(g.entry)}>
                    <span lang="ja">{g.names.join('｜')}</span>
                  </Button>
                ))}
              </div>
              <Button to={manual} variant="secondary" block>改用手動查卡</Button>
            </>
          ) : (
            <>
              <p><b>讀不到卡名。</b>換個角度、補點光，或把卡片靠近一點。</p>
              <Button to={manual} block>改用手動查卡</Button>
            </>
          )}
        </Card>
      ) : ocrFailed ? (
        <Card as="div" sx={st.tip}>
          <p><b>辨識功能載入失敗。</b>請確認網路連線後重新整理，或先用手動查卡。</p>
          <Button to={manual} block>改用手動查卡</Button>
        </Card>
      ) : noCam ? (
        <Card as="div" sx={st.tip}>
          <p><b>{cam === 'unsupported' ? '這個瀏覽器不支援鏡頭。' : '沒有鏡頭權限。'}</b>{cam === 'unsupported' ? '請改用 Safari 或 Chrome 開啟。' : '請在瀏覽器設定允許使用相機，或先用手動查卡。'}</p>
          <Button to={manual} block>改用手動查卡</Button>
        </Card>
      ) : (
        <Card as="div" sx={st.tip}>
          <PrivacyNote />
          <Button to={manual} variant="secondary" block>改用手動查卡</Button>
        </Card>
      )}

      <BottomNav sticky={false} />
    </div>
  );
}
