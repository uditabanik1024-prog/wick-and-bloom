import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Download, Gift as GiftIcon, RotateCcw } from 'lucide-react'
import { Candle } from './Candle'
import { Gift } from './Gift'
import { Design, fonts, initial, jars } from './design'

const steps = ['Jar', 'Wax', 'Wick', 'Label', 'Decorate', 'Gift']

export default function App() {
  const [d, setD] = useState<Design>(initial)
  const [step, setStep] = useState(0)
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const packed = step === 5
  const set = <K extends keyof Design>(k: K, v: Design[K]) => setD(o => ({ ...o, [k]: v }))
  const pick = <K extends keyof Design>(k: K, list: Design[K][]) =>
    <div className="chips">{list.map(v => <button key={String(v)} aria-pressed={d[k] === v} onClick={() => set(k, v)}>{String(v)}</button>)}</div>
  const swatch = (k: 'color' | 'ink' | 'paper' | 'box' | 'ribbon', label: string, list: string[]) =>
    <fieldset><legend>{label}</legend>
      {list.map(c => <button key={c} className="dot" style={{ background: c }} aria-label={`${label} ${c}`} aria-pressed={d[k] === c} onClick={() => set(k, c)} />)}
      <input type="color" aria-label={`Custom ${label}`} value={d[k]} onChange={e => set(k, e.target.value)} />
    </fieldset>
  const save = () => {
    if (!canvas.current) return
    const a = document.createElement('a'); a.download = 'wick-and-bloom.png'
    a.href = canvas.current.toDataURL('image/png'); a.click()
  }
  const panels = [
    <>{pick('jar', Object.keys(jars) as Design['jar'][])}</>,
    <>{pick('wax', ['Creamy', 'Jelly'])}{swatch('color', 'Wax colour', ['#efe3cf', '#d9a6a3', '#b4a5c4', '#a6b397', '#d99a5b'])}</>,
    <>{pick('wick', ['Cotton', 'Wood'])}<label className="row"><input type="checkbox" checked={d.flame} onChange={e => set('flame', e.target.checked)} />Light the flame</label></>,
    <>
      <label>Message<input type="text" maxLength={60} value={d.message} onChange={e => set('message', e.target.value)} /></label>
      {pick('font', Object.keys(fonts) as Design['font'][])}
      <label>Text size<input type="range" min={48} max={120} value={d.size} onChange={e => set('size', +e.target.value)} /></label>
      <label>Label height<input type="range" min={0.3} max={0.58} step={0.01} value={d.labelY} onChange={e => set('labelY', +e.target.value)} /></label>
      {swatch('ink', 'Text colour', ['#5b403b', '#8d5560', '#5f6b53', '#fffaf0'])}
      {swatch('paper', 'Label colour', ['#fbf6ec', '#ead0cc', '#d8cfe2', '#4d443f'])}
    </>,
    <><div className="chips">{['Jute string', 'Satin ribbon', 'Bow', 'Dried flowers', 'Botanicals'].map(n =>
      <button key={n} aria-pressed={d.deco.includes(n)} onClick={() => set('deco', d.deco.includes(n) ? d.deco.filter(x => x !== n) : [...d.deco, n])}>{n}</button>)}</div>
      {swatch('ribbon', 'Ribbon colour', ['#8f9d82', '#c98f95', '#a99bbd', '#f3e8d6'])}</>,
    <>
      {swatch('box', 'Box colour', ['#d9b8b4', '#bcb0c9', '#a9b59c', '#e5d5bd'])}
      {swatch('ribbon', 'Ribbon colour', ['#8f9d82', '#c98f95', '#a99bbd', '#f3e8d6'])}
      <label>Card is for<input type="text" maxLength={24} value={d.to} onChange={e => set('to', e.target.value)} /></label>
      <label>Card message<input type="text" maxLength={60} value={d.note} onChange={e => set('note', e.target.value)} /></label>
      <button className="primary" onClick={save}><Download size={16} />Save picture</button>
    </>,
  ]
  const titles = ['Choose your jar', 'Pour the wax', 'Set the wick', 'Write your message', 'Dress the jar', 'Your gift is ready']
  return <main>
    <header><div><h1>Wick &amp; Bloom</h1><p>Make something that feels like you.</p></div>
      <button onClick={() => { setD(initial); setStep(0) }}><RotateCcw size={15} />Reset</button></header>
    <motion.section key={String(packed)} className="stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }}>
      <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }} camera={{ position: packed ? [0, 6, 8] : [0, 2.6, 6], fov: 36 }}
        onCreated={s => { canvas.current = s.gl.domElement }}>
        <color attach="background" args={['#eee3d6']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={1.8} color="#ffe6c7" castShadow />
        <Environment resolution={256}>
          <Lightformer position={[-4, 2, 3]} scale={[1, 6, 1]} intensity={3} />
          <Lightformer position={[4, 2, 1]} scale={[2, 5, 1]} intensity={1.5} color="#ffd9b0" />
          <Lightformer position={[0, 5, -3]} scale={[8, 2, 1]} intensity={2} />
        </Environment>
        {packed ? <Gift d={d} /> : <Candle d={d} lit />}
        <ContactShadows position={[0, -0.07, 0]} scale={10} blur={2.5} opacity={0.35} />
        <OrbitControls target={[0, 1, 0]} enablePan={false} minDistance={3.5} maxDistance={14} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
    </motion.section>
    <aside>
      <nav>{steps.map((s, i) => <button key={s} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>{s}</button>)}</nav>
      <AnimatePresence mode="wait">
        <motion.div className="panel" key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <h2>{titles[step]}</h2>{panels[step]}
        </motion.div>
      </AnimatePresence>
      <footer>
        <button disabled={!step} onClick={() => setStep(step - 1)}><ArrowLeft size={16} />Back</button>
        {step < 4 && <button className="primary" onClick={() => setStep(step + 1)}>Next<ArrowRight size={16} /></button>}
        {step === 4 && <button className="primary" onClick={() => setStep(5)}><GiftIcon size={16} />PACK MY GIFT</button>}
      </footer>
    </aside>
  </main>
}
