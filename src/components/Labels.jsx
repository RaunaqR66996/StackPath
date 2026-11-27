import React from 'react'
import { Html } from '@react-three/drei'

const Callout = ({ position, text, type = 'default' }) => {
  let className = 'floating-label'
  if (type === 'yellow') className += ' yellow'
  if (type === 'red') className += ' red'
  if (type === 'green') className += ' green'

  return (
    <Html position={position} center zIndexRange={[100, 0]}>
      <div className={className}>{text}</div>
    </Html>
  )
}

// Draw a simple 3D line for dimensioning
const DimLine = ({ start, end, label, offset = [0, 0, 0] }) => {
  const points = [
    start[0]+offset[0], start[1]+offset[1], start[2]+offset[2],
    end[0]+offset[0], end[1]+offset[1], end[2]+offset[2]
  ]
  
  const midX = (start[0] + end[0]) / 2 + offset[0]
  const midY = (start[1] + end[1]) / 2 + offset[1]
  const midZ = (start[2] + end[2]) / 2 + offset[2]

  return (
    <group>
      <mesh>
        <tubeGeometry args={[
          new class extends require('three').Curve {
            getPoint(t) {
              return new (require('three').Vector3)(
                start[0]+offset[0] + (end[0]-start[0])*t,
                start[1]+offset[1] + (end[1]-start[1])*t,
                start[2]+offset[2] + (end[2]-start[2])*t
              )
            }
          }(), 
          2, 0.005, 8, false
        ]} />
        <meshBasicMaterial color="#0ea5e9" />
      </mesh>
      <Html position={[midX, midY, midZ]} center>
        <div style={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '12px', background: 'rgba(0,0,0,0.7)', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          {label}
        </div>
      </Html>
    </group>
  )
}

export default function Labels({ dim }) {
  const { width, depth, height, frontOpenW, sideOpenW } = dim
  
  const hw = width / 2
  const hd = depth / 2

  return (
    <group>
      {/* Mode Labels */}
      <Callout position={[0, -hd - 0.2, height + 0.3]} text="9 FT SAFETY CAGE" type="yellow" />
      <Callout position={[0, -hd, 1.8]} text="FRONT HYDRAULIC DOOR" />
      <Callout position={[0, -hd, 1.6]} text="LOCKED DURING NORMAL PICK" type="red" />
      <Callout position={[0, -hd, 1.4]} text="OPENS ONLY FOR FULL PALLET PICK" type="yellow" />
      
      <Callout position={[-hw, 0, 1.8]} text="LEFT PICK ACCESS — ALWAYS OPEN" type="green" />
      <Callout position={[hw, 0, 1.8]} text="RIGHT PICK ACCESS — ALWAYS OPEN" type="green" />
      
      <Callout position={[frontOpenW/2 + 0.1, -hd + 0.1, 1.5]} text="HYDRAULIC CYLINDERS" />
      <Callout position={[-frontOpenW/2 - 0.2, -hd - 0.2, 1.0]} text="SAFETY LIGHT CURTAINS" />
      <Callout position={[hw, hd + 0.2, 0.1]} text="FLOOR ANCHORED BASE PLATES" />

      {/* Dimension Labels (Simulated lines via HTML or just text if tube fails) */}
      <Html position={[hw + 0.2, -hd, height/2]} center>
        <div style={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '12px', background: 'rgba(0,0,0,0.7)', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          9 ft / 2743.2 mm
        </div>
      </Html>

      <Html position={[0, hd + 0.2, 0]} center>
        <div style={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '12px', background: 'rgba(0,0,0,0.7)', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          3000 mm Overall Width
        </div>
      </Html>

      <Html position={[-hw - 0.2, 0, 0]} center>
        <div style={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '12px', background: 'rgba(0,0,0,0.7)', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          2200 mm Overall Depth
        </div>
      </Html>

      <Html position={[0, -hd, 0.2]} center>
        <div style={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '12px', background: 'rgba(0,0,0,0.7)', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          1600 mm Front Opening
        </div>
      </Html>

      <Html position={[-hw, 0, 0.2]} center>
        <div style={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '12px', background: 'rgba(0,0,0,0.7)', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          1300 mm Left Opening
        </div>
      </Html>

      <Html position={[hw, 0, 0.2]} center>
        <div style={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '12px', background: 'rgba(0,0,0,0.7)', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          1300 mm Right Opening
        </div>
      </Html>
    </group>
  )
}
