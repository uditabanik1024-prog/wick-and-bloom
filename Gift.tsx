import { useEffect, useMemo } from 'react'
import { Candle, Flower, textTexture } from './Candle'
import { Design } from './design'

export function Gift({ d }: { d: Design }) {
  const card = useMemo(() => textTexture(`${d.to}: ${d.note}`, 'Cormorant Garamond', '#5b403b', '#fbf6ec', 76), [d.to, d.note])
  useEffect(() => () => card.dispose(), [card])
  const wall = (p: [number, number, number], s: [number, number, number], c = d.box) =>
    <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>
  return <group>
    {wall([0, 0, 0], [4.6, 0.12, 3.6])}
    {wall([0, 0.4, 1.8], [4.6, 0.8, 0.12])}{wall([0, 0.4, -1.8], [4.6, 0.8, 0.12])}
    {wall([2.3, 0.4, 0], [0.12, 0.8, 3.72])}{wall([-2.3, 0.4, 0], [0.12, 0.8, 3.72])}
    <group position={[0, 0.8, -1.86]} rotation={[-0.25, 0, 0]}>
      {wall([0, 1.7, 0], [4.7, 3.4, 0.12])}
      {wall([0, 1.7, 0.08], [0.3, 3.4, 0.03], d.ribbon)}
    </group>
    {wall([0, 0.4, 1.875], [0.34, 0.82, 0.03], d.ribbon)}
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[s * 0.25, 0.62, 1.93]} rotation={[0, 0, s * 0.3]} scale={[1.5, 0.8, 1]}><torusGeometry args={[0.17, 0.05, 10, 32]} /><meshStandardMaterial color={d.ribbon} roughness={0.3} /></mesh>
      {[0, 1, 2].map(i => <mesh key={i} position={[s * (1.35 + i * 0.25), 0.55 + i * 0.07, -0.2 * i]} rotation={[-1.2, s * 0.35, s * i * 0.25]}>
        <coneGeometry args={[0.8, 1.2, 3, 1, true]} /><meshStandardMaterial color="#fff8ee" side={2} transparent opacity={0.7} flatShading /></mesh>)}
    </group>)}
    {[...Array(420)].map((_, i) => { const a = Math.sin(i * 12.9) * 43758.5, b = Math.sin(i * 78.2) * 12543.1
      return <mesh key={i} position={[((a % 1)) * 2.15, 0.12 + (i % 9) * 0.028, (b % 1) * 1.65]} rotation={[(i % 5) * 0.12, i * 2.4, (i % 7) * 0.1]}>
        <boxGeometry args={[0.28, 0.012, 0.025]} /><meshStandardMaterial color={i % 3 ? '#d8c3a0' : '#eadcc3'} /></mesh> })}
    <group position={[0, 0.3, -0.25]} scale={0.9}><Candle d={d} lit={false} /></group>
    {[[-1.6, 0.6], [-1.25, 1.1], [-1.75, -0.35], [1.6, -0.6], [1.75, 0.15], [-1.35, -1]].map(([x, z], i) =>
      <Flower key={i} position={[x, 0.52, z]} s={i % 2 ? 1.7 : 2.2} color={['#c99aa0', '#a99bbd', '#f1e3c9'][i % 3]} />)}
    <mesh position={[1.35, 0.55, 1]} rotation={[-0.7, -0.25, -0.08]}><planeGeometry args={[1.4, 0.7]} /><meshStandardMaterial map={card} /></mesh>
  </group>
}
