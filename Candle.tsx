import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Design, H, fonts, jars } from './design'

type V3 = [number, number, number]
const lathe = (p: [number, number][], seg = 96, start = 0, arc = Math.PI * 2) =>
  new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), seg, start, arc)

export function textTexture(text: string, family: string, ink: string, paper: string, size: number) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = paper; g.fillRect(0, 0, 1024, 512)
  g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(28, 28, 968, 456)
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.font = `600 ${size}px "${family}", serif`
  const lines: string[] = ['']
  text.split(' ').forEach(w => {
    const i = lines.length - 1, next = (lines[i] + ' ' + w).trim()
    if (lines[i] && g.measureText(next).width > 880) lines.push(w); else lines[i] = next
  })
  lines.forEach((l, i) => g.fillText(l, 512, 256 + (i - (lines.length - 1) / 2) * size * 1.1, 900))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

export function Flower({ position, color, s = 1 }: { position: V3; color: string; s?: number }) {
  return <group position={position} scale={s}>
    {[0, 1, 2, 3, 4, 5].map(i => <group key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
      <mesh position={[0.09, 0, 0]} rotation={[0, 0, 0.3]} scale={[1, 0.25, 0.55]}><sphereGeometry args={[0.1, 12, 8]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
    </group>)}
    <mesh><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#c99a4b" /></mesh>
    <mesh position={[0.1, -0.05, 0.1]} rotation={[0, -0.8, 0]} scale={[1.8, 0.15, 0.7]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color="#8f9d82" /></mesh>
  </group>
}

function Flame({ y }: { y: number }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, f = Math.sin(t * 11) * 0.05 + Math.sin(t * 23) * 0.03
    ref.current.scale.set(1 - f / 2, 1 + f, 1 - f / 2); ref.current.rotation.z = Math.sin(t * 3) * 0.04
  })
  const outer = useMemo(() => lathe([[0, 0], [0.07, 0.05], [0.085, 0.12], [0.045, 0.25], [0, 0.4]], 32), [])
  return <group ref={ref} position={[0, y, 0]}>
    <mesh geometry={outer}><meshBasicMaterial color="#ffad42" transparent opacity={0.85} toneMapped={false} /></mesh>
    <mesh position={[0, 0.1, 0]} scale={[1, 2, 1]}><sphereGeometry args={[0.035, 16, 12]} /><meshBasicMaterial color="#fff4c4" toneMapped={false} /></mesh>
    <pointLight position={[0, 0.2, 0]} color="#ffb765" intensity={2} distance={5} />
  </group>
}

export function Candle({ d, lit }: { d: Design; lit: boolean }) {
  const r = (y: number) => jars[d.jar](y / H)
  const [ready, setReady] = useState(0)
  useEffect(() => { document.fonts.load(`600 40px "${fonts[d.font]}"`).then(() => setReady(n => n + 1)) }, [d.font])
  const fill = H * 0.72
  const geo = useMemo(() => {
    const span = (a: number, b: number, off: number) =>
      Array.from({ length: 41 }, (_, i): [number, number] => { const y = a + ((b - a) * i) / 40; return [r(y) + off, y] })
    const glass = lathe([[0, 0], [r(0) - 0.08, 0], ...span(0.08, H, 0)], 160)
    if (d.jar === 'Vintage') {
      const p = glass.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), y = p.getY(i)
        if (y > 0.1 && y < H * 0.8) { const k = 1 + 0.022 * Math.cos(Math.atan2(x, z) * 28); p.setX(i, x * k); p.setZ(i, z * k) }
      }
      glass.computeVertexNormals()
    }
    return { glass, wax: lathe([[0, 0.09], ...span(0.12, fill, -0.07), [0, fill]]), span }
  }, [d.jar])
  const y0 = d.labelY * H - 0.4
  const label = useMemo(() => lathe(geo.span(y0, y0 + 0.8, 0.032), 48, -0.8, 1.6), [geo, y0])
  const tex = useMemo(() => textTexture(d.message, fonts[d.font], d.ink, d.paper, d.size), [d.message, d.font, d.ink, d.paper, d.size, ready])
  useEffect(() => () => tex.dispose(), [tex])
  const has = (n: string) => d.deco.includes(n)
  const band = (y: number, tube: number, color: string, flat = 1, rough = 0.9) =>
    <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, flat]}>
      <torusGeometry args={[r(y) + 0.035, tube, 12, 128]} /><meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  const frosted = d.jar === 'Frosted', jelly = d.wax === 'Jelly'
  const top = H * 0.86
  return <group>
    <mesh geometry={geo.wax}>
      {jelly
        ? <meshPhysicalMaterial key="j" color={d.color} transmission={0.92} thickness={0.8} ior={1.35} roughness={0.06} attenuationColor={d.color} attenuationDistance={1.6} clearcoat={1} />
        : <meshPhysicalMaterial key="c" color={d.color} roughness={0.72} sheen={0.5} clearcoat={0.15} emissive={d.color} emissiveIntensity={0.08} />}
    </mesh>
    {jelly && [...Array(18)].map((_, i) => <mesh key={i} position={[Math.sin(i * 2.4) * 0.6, 0.25 + ((i * 0.37) % 1.1), Math.cos(i * 2.4) * 0.6]}>
      <sphereGeometry args={[0.012 + (i % 3) * 0.008, 8, 8]} /><meshStandardMaterial color="#fff" roughness={0.1} />
    </mesh>)}
    <mesh geometry={geo.glass} renderOrder={2}>
      <meshPhysicalMaterial color={d.jar === 'Vintage' ? '#c8a66a' : '#eef6f5'} transparent opacity={frosted ? 0.5 : d.jar === 'Vintage' ? 0.32 : 0.16}
        roughness={frosted ? 0.75 : 0.03} clearcoat={frosted ? 0 : 1} envMapIntensity={1.8} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    {band(H, 0.035, d.jar === 'Vintage' ? '#b99a68' : '#e3ecea', 1, 0.1)}
    {d.message.trim() && <mesh geometry={label} renderOrder={3}><meshStandardMaterial map={tex} roughness={0.85} /></mesh>}
    {d.wick === 'Cotton'
      ? <mesh position={[0, fill + 0.13, 0]}><cylinderGeometry args={[0.02, 0.026, 0.28, 8]} /><meshStandardMaterial color="#e8dcc0" roughness={1} /></mesh>
      : <mesh position={[0, fill + 0.11, 0]}><boxGeometry args={[0.2, 0.24, 0.035]} /><meshStandardMaterial color="#8a5d38" roughness={0.8} /></mesh>}
    {lit && d.flame && <Flame y={fill + 0.24} />}
    {has('Jute string') && [0, 1, 2, 3].map(i => <group key={i}>{band(top - i * 0.045, 0.018, '#b18b58')}</group>)}
    {has('Satin ribbon') && band(H * 0.14, 0.03, d.ribbon, 3.5, 0.3)}
    {has('Bow') && <group position={[0, top - 0.06, r(top) + 0.09]}>
      {[-1, 1].map(s => <group key={s}>
        <mesh position={[s * 0.14, 0.02, 0]} rotation={[0, 0, s * 0.3]} scale={[1.4, 0.8, 1]}><torusGeometry args={[0.1, 0.028, 10, 32]} /><meshStandardMaterial color={d.ribbon} roughness={0.3} /></mesh>
        <mesh position={[s * 0.09, -0.2, 0]} rotation={[0, 0, s * 0.35]}><boxGeometry args={[0.07, 0.36, 0.015]} /><meshStandardMaterial color={d.ribbon} roughness={0.3} /></mesh>
      </group>)}
      <mesh><sphereGeometry args={[0.05, 12, 12]} /><meshStandardMaterial color={d.ribbon} /></mesh>
    </group>}
    {has('Dried flowers') && [-0.5, -0.72, -0.94].map((a, i) =>
      <Flower key={a} position={[Math.sin(a) * (r(top) + 0.09), top - 0.05 - (i % 2) * 0.13, Math.cos(a) * (r(top) + 0.09)]} color={['#c99aa0', '#e9d8b8', '#a99bbd'][i]} />)}
    {has('Botanicals') && [...Array(9)].map((_, i) => { const a = 0.45 + i * 0.075, y = top - 0.15 + Math.sin(i) * 0.04
      return <mesh key={i} position={[Math.sin(a) * (r(y) + 0.06), y, Math.cos(a) * (r(y) + 0.06)]} rotation={[0, a, i % 2 ? 0.8 : -0.8]} scale={[0.4, 1, 0.15]}>
        <sphereGeometry args={[0.11, 10, 8]} /><meshStandardMaterial color="#76876a" roughness={0.9} /></mesh> })}
  </group>
}
