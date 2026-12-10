import React from 'react'

export function WoodlandWave({
  fill = '#f3ead8',
  flip = false,
}: {
  fill?: string
  flip?: boolean
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        lineHeight: 0,
        transform: flip ? 'scaleY(-1)' : undefined,
        marginTop: flip ? -1 : 0,
        marginBottom: flip ? 0 : -1,
      }}
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        style={{ width: '100%', height: 48, display: 'block' }}
      >
        <path
          d="M0,36 C160,72 320,4 520,34 C720,64 900,8 1120,38 C1260,56 1360,24 1440,32 L1440,72 L0,72 Z"
          fill={fill}
        />
      </svg>
    </div>
  )
}

export function DottedPeanutTrail() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 900 70"
      fill="none"
      style={{ width: '100%', maxWidth: 820, height: 54, display: 'block', margin: '0 auto' }}
    >
      <path
        d="M16 42 C 130 8, 250 64, 380 34 C 510 4, 650 62, 884 26"
        stroke="#b88454"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="2 12"
      />
      <circle cx="150" cy="28" r="4" fill="#c95d46" opacity="0.6" />
      <circle cx="445" cy="24" r="4.5" fill="#e2953c" opacity="0.7" />
      <circle cx="715" cy="41" r="4" fill="#6f8f69" opacity="0.65" />
    </svg>
  )
}
