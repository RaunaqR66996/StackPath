import React from 'react'
import { Html } from '@react-three/drei'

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

export default function SystemLabels({ dim }) {
  const { numSets, setWidth, setLength, gap, totalWidth } = dim

  const labels = []
  let currentX = 0

  for (let i = 0; i < numSets; i++) {
    labels.push(
      <Callout key={`set-lbl-${i}`} position={[currentX + setWidth / 2, setLength + 0.2, 0.55]} text={`LANE ${i + 1}`} type="yellow" />
    )

    if (i < numSets - 1) {
      const isMiddleGap = i === 1
      const currentGapWidth = isMiddleGap ? dim.middleGap : gap
      const gapText = isMiddleGap ? '2.2 m / 7.2 FT WALKWAY' : '914.4 mm / 3 FT GAP'

      labels.push(
        <Callout key={`gap-lbl-${i}`} position={[currentX + setWidth + currentGapWidth / 2, setLength / 2, 0.12]} text={gapText} />,
        <Callout key={`walk-lbl-${i}`} position={[currentX + setWidth + currentGapWidth / 2, setLength / 2 - 0.5, 0.12]} text="OPERATOR SERVICE GAP" type="green" />
      )
      currentX += setWidth + currentGapWidth
    } else {
      currentX += setWidth
    }
  }

  return (
    <group>
      {labels}
      <Callout position={[totalWidth / 2, -0.5, 0.85]} text="FLOOR FIXED PALLET ROLLERS" type="yellow" />
      <Callout position={[totalWidth / 2, -0.5, 0.62]} text="4 AR-GUIDED BUILD LANES" />
      <Callout position={[totalWidth / 2, setLength / 2, 0.85]} text="DO NOT WALK ON ROLLERS" type="red" />
    </group>
  )
}
