import React from 'react'
import { Html, Line } from '@react-three/drei'

const Callout = ({ position, text, type = 'default' }) => {
  let className = 'floating-label'
  if (type === 'yellow') className += ' yellow'
  if (type === 'red') className += ' red'
  if (type === 'green') className += ' green'

  return (
    <Html position={position} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <div className={className}>{text}</div>
    </Html>
  )
}

const DimLine = ({ start, end, label, offset = [0, 0, 0] }) => {
  const p1 = [start[0] + offset[0], start[1] + offset[1], start[2] + offset[2]]
  const p2 = [end[0] + offset[0], end[1] + offset[1], end[2] + offset[2]]
  const mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2]

  return (
    <group>
      <Line points={[p1, p2]} color="#38bdf8" lineWidth={1.5} dashed dashSize={0.08} gapSize={0.04} />
      <Html position={mid} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            color: '#38bdf8',
            fontWeight: 'bold',
            fontSize: '11px',
            fontFamily: 'monospace',
            background: 'rgba(11, 17, 29, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.45)',
            padding: '2px 6px',
            borderRadius: '4px',
            whiteSpace: 'nowrap'
          }}
        >
          {label}
        </div>
      </Html>
    </group>
  )
}

export default function Labels({ dim }) {
  const { width, depth, height, frontOpenW } = dim

  const hw = width / 2
  const hd = depth / 2

  return (
    <group>
      {/* Mode Callouts */}
      <Callout position={[0, -hd - 0.2, height + 0.35]} text="9 FT HYDRAULIC PICK STATION" type="yellow" />
      <Callout position={[0, -hd, 1.95]} text="FRONT HYDRAULIC DOOR" />
      <Callout position={[0, -hd, 1.72]} text="LOCKED DURING NORMAL PICK" type="red" />
      <Callout position={[0, -hd, 1.48]} text="OPENS FOR FULL PALLET MODE" type="yellow" />

      <Callout position={[-hw, 0, 1.8]} text="LEFT PICK ACCESS — ALWAYS OPEN" type="green" />
      <Callout position={[hw, 0, 1.8]} text="RIGHT PICK ACCESS — ALWAYS OPEN" type="green" />

      <Callout position={[frontOpenW / 2 + 0.2, -hd + 0.1, 1.55]} text="HYDRAULIC CYLINDERS" />
      <Callout position={[-frontOpenW / 2 - 0.25, -hd - 0.2, 1.0]} text="SAFETY LIGHT CURTAINS" />
      <Callout position={[hw, hd + 0.25, 0.12]} text="FLOOR ANCHORED BASE PLATES" />

      {/* 3D CAD Dimension Lines */}
      <DimLine
        start={[hw + 0.25, -hd, 0]}
        end={[hw + 0.25, -hd, height]}
        label="9 FT / 2743.2 mm"
      />
      <DimLine
        start={[-hw, hd + 0.25, 0.05]}
        end={[hw, hd + 0.25, 0.05]}
        label="3000 mm OVERALL WIDTH"
      />
      <DimLine
        start={[-hw - 0.25, -hd, 0.05]}
        end={[-hw - 0.25, hd, 0.05]}
        label="2200 mm OVERALL DEPTH"
      />
      <DimLine
        start={[-frontOpenW / 2, -hd - 0.25, 0.05]}
        end={[frontOpenW / 2, -hd - 0.25, 0.05]}
        label="1600 mm FRONT DOOR"
      />
      <DimLine
        start={[-hw - 0.15, -0.65, 0.2]}
        end={[-hw - 0.15, 0.65, 0.2]}
        label="1300 mm SIDE ACCESS"
      />
    </group>
  )
}
