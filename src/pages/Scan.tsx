import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { OcrEntry } from '../lib/data';
import { OCR_INDEX, getPlay, getPokemon } from '../lib/data';
import { buzz, usePrefs } from '../lib/prefs';
import { IconBack, IconTorch } from '../ui/icons';
import { Block, Button, Card, IconButton, KindBadge, Seg } from '../ui/kit';
import { BottomNav, Unofficial } from '../ui/layout';
import { PokemonBody, CardHead } from '../ui/pokemon';
import { Viewfinder } from '../ui/scan';

/*
 * 掃描頁（固定深色：data-surface="scan"）。
 * 目前完成：鏡頭預覽、取景框、三種狀態（對準中／辨識成功／辨識不到）與手動查卡備案。
 * OCR（Tesseract.js）在 P2 接上：辨識到文字後呼叫 setFound(entry) 即可。
 * 預覽狀態：?demo=result（可加 &text=ピカチュウ）或 ?demo=fail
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
  hint: { color: '#fff', fontWeight: 'var(--fw-bold)', textAlign: 'center', paddingInline: 16, position: 'relative', zIndex: 2, textShadow: '0 1px 4px rgba(0,0,0,.8)' },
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
    paddingTop: 8,
    paddingInline: 16,
    paddingBottom: 16,
    display: 'grid',
    gap: 12,
    maxHeight: '62dvh',
    overflowY: 'auto',
    zIndex: 'var(--z-sheet)',
    // B：抽屜像抽牌一樣滑上來
    animationName: draw,
    animationDuration: 'var(--dur-draw)',
    animationTimingFunction: 'var(--ease-bounce)',
  },
  grip: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'var(--border-strong)', justifySelf: 'center' },
  pickNote: { color: 'var(--text-sub)', fontSize: 'var(--fs-small)', marginBottom: 4 },
  tip: { display: 'grid', gap: 12 },
  row: { display: 'flex', gap: 8 },
  grow: { flex: 1, paddingInline: 12 },
});

function useCamera(video: React.RefObject<HTMLVideoElement | null>) {
  const [cam, setCam] = useState<Cam>('starting');
  const [torch, setTorch] = useState<{ on: boolean; set: (on: boolean) => void } | null>(null);
  useEffect(() => {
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
  }, [video]);
  return { cam, torch };
}

function ResultSheet({ entry, onClose }: { entry: OcrEntry; onClose: () => void }) {
  const { expert } = usePrefs();
  const [pick, setPick] = useState(entry.cardIds[entry.cardIds.length - 1]);
  useEffect(() => { buzz(15); }, []);

  if (entry.kind === 'play') {
    const c = getPlay(entry.cardIds[0]);
    if (!c) return null;
    return (
      <section aria-label="辨識結果" {...stylex.props(st.sheet)}>
        <span aria-hidden="true" {...stylex.props(st.grip)} />
        <CardHead as="h2" ja={c.nameJa.join('｜')} zh={c.nameZh.join('｜')} badge={<KindBadge kind={c.type} />} />
        <Block><p>{c.effect}</p></Block>
        <div {...stylex.props(st.row)}>
          <Button variant="secondary" onClick={onClose} sx={st.grow}>繼續掃描</Button>
          <Button to={`/cards/play/${c.id}`} sx={st.grow}>看完整說明</Button>
        </div>
      </section>
    );
  }

  const card = getPokemon(pick);
  if (!card) return null;
  return (
    <section aria-label="辨識結果" {...stylex.props(st.sheet)}>
      <span aria-hidden="true" {...stylex.props(st.grip)} />
      {entry.needsLevelPick && (
        <div>
          <p {...stylex.props(st.pickNote)}>同名卡有 {entry.cardIds.length} 個等級，請選你手上的</p>
          <Seg label="等級" value={pick} onChange={setPick}
            options={entry.cardIds.map((id) => ({ value: id, label: `Lv${getPokemon(id)?.level}` }))} />
        </div>
      )}
      <PokemonBody card={card} expert={expert} headingAs="h2" />
      <div {...stylex.props(st.row)}>
        <Button variant="secondary" onClick={onClose} sx={st.grow}>繼續掃描</Button>
        <Button to={`/cards/pokemon/${card.id}`} sx={st.grow}>看完整說明</Button>
      </div>
    </section>
  );
}

export default function Scan() {
  const [params, setParams] = useSearchParams();
  const video = useRef<HTMLVideoElement>(null);
  const { cam, torch } = useCamera(video);
  const demo = params.get('demo');
  const demoText = params.get('text') ?? 'ギャラドス';
  const [found, setFound] = useState<OcrEntry | null>(null);

  useEffect(() => {
    if (demo === 'result') setFound(OCR_INDEX.find((e) => e.text === demoText) ?? null);
    else setFound(null);
  }, [demo, demoText]);

  const failed = demo === 'fail';
  const noCam = !demo && (cam === 'denied' || cam === 'unsupported');
  const hint = found ? '已辨識到卡名' : noCam ? '無法使用鏡頭' : '把卡名對準框內';

  return (
    <div data-surface="scan" {...stylex.props(st.root)}>
      <div {...stylex.props(st.bar)}>
        <IconButton to="/" label="返回首頁"><IconBack size={22} /></IconButton>
        <h1 {...stylex.props(st.title)}>掃描卡片</h1>
        <Unofficial />
        {torch && (
          <IconButton label={torch.on ? '關閉手電筒' : '開啟手電筒'} pressed={torch.on} onClick={() => torch.set(!torch.on)}><IconTorch /></IconButton>
        )}
      </div>

      <div {...stylex.props(st.cam)}>
        <video ref={video} muted playsInline aria-hidden="true" {...stylex.props(st.video)} />
        <p {...stylex.props(st.hint)} aria-live="polite">{hint}</p>
        <Viewfinder still={!!found || failed || noCam} />
        {failed && (
          <div role="status" {...stylex.props(st.toast)}>
            <span>稍微傾斜避開反光</span>
            <Button variant="ghost" to="/cards">改用手動查卡</Button>
          </div>
        )}
      </div>

      {found ? (
        <ResultSheet key={found.text} entry={found}
          onClose={() => { setFound(null); if (demo) setParams({}, { replace: true }); }} />
      ) : failed ? (
        <Card as="div" sx={st.tip}>
          <p><b>讀不到卡名。</b>換個角度、補點光，或把卡片靠近一點。</p>
          <Button to="/cards" block>改用手動查卡</Button>
        </Card>
      ) : noCam ? (
        <Card as="div" sx={st.tip}>
          <p><b>{cam === 'unsupported' ? '這個瀏覽器不支援鏡頭。' : '沒有鏡頭權限。'}</b>{cam === 'unsupported' ? '請改用 Safari 或 Chrome 開啟。' : '請在瀏覽器設定允許使用相機，或先用手動查卡。'}</p>
          <Button to="/cards" block>改用手動查卡</Button>
        </Card>
      ) : (
        <Card as="div" sx={st.tip}>
          <Button to="/cards" variant="secondary" block>改用手動查卡</Button>
        </Card>
      )}

      <BottomNav sticky={false} />
    </div>
  );
}
