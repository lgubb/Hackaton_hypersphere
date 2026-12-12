import { useId } from 'react'

export const ink = '#263f43'
export function Pines({
  x = 0,
  y = 0,
  s = 1,
  color = '#35675d',
}: {
  x?: number
  y?: number
  s?: number
  color?: string
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-2 0v-31h4V0" fill="#65554b" />
      <path d="m0-60-13 22h7l-12 17h8l-13 13h46L10-21h8L6-38h7Z" fill={color} />
      <path
        d="m0-55 1 43-15 2 9-12-5 1 8-14-4 1Z"
        fill="#172f39"
        opacity=".22"
      />
    </g>
  )
}
export function Pilou({
  x = 0,
  y = 0,
  s = 1,
}: {
  x?: number
  y?: number
  s?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      stroke="#493c38"
      strokeWidth="2.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M31 70Q63 79 72 49Q76 38 78 49Q83 81 53 89Q34 94 18 86"
        fill="#875c46"
      />
      <path
        d="M-20 27Q-36 56-31 81Q-27 90 2 89Q35 91 35 79Q31 48 19 24"
        fill="#a16f4f"
      />
      <ellipse cx="1" cy="65" rx="18" ry="25" fill="#eac59c" stroke="none" />
      <path d="M-21 81q-14-3-15 5t21 3m27-4q12-9 19-1t-17 7" fill="#85543f" />
      <circle cx="-24" cy="-6" r="10" fill="#ae7d57" />
      <circle cx="23" cy="-5" r="9" fill="#ae7d57" />
      <circle cx="-24" cy="-6" r="4" fill="#6d493d" stroke="none" />
      <circle cx="23" cy="-5" r="4" fill="#6d493d" stroke="none" />
      <path
        d="M-32 6Q-32-14-7-17Q19-22 30-1Q41 23 23 34Q4 47-21 34Q-35 25-32 6Z"
        fill="#ae7d57"
      />
      <path
        d="M-27 18Q-22 9-8 13Q-1 16 4 14Q20 5 27 16Q33 28 17 33Q-9 43-23 32Q-32 27-27 18Z"
        fill="#f3d9b2"
        stroke="none"
      />
      <g fill="#342e2b" stroke="none">
        <ellipse cx="-15" cy="4" rx="2.8" ry="3.6" />
        <ellipse cx="13" cy="3" rx="2.8" ry="3.6" />
        <path d="M-8 13Q-2 10 5 12Q8 15 0 20Q-5 21-8 15Z" />
      </g>
      <path
        d="M-1 20q0 8-7 6m7-5q1 7 8 3m-31-5-13-2m13 7-11 2m60-9 11-3m-10 8 12 1"
        fill="none"
        strokeWidth="1.7"
      />
      <path d="M-26 34Q1 45 26 31L28 39Q8 54-24 44Z" fill="#edb642" />
      <path d="m16 44 14-4 15 20-10-2-3 6Z" fill="#e6a231" />
      <path
        d="M-22 50q-1 11 15 16q6 2 8-5q-3-5-12-11m30-1q-1 9-9 13q-4 6 3 8q12-1 17-11"
        fill="#ae7d57"
      />
    </g>
  )
}
export function Lighthouse({
  x = 0,
  y = 0,
  s = 1,
}: {
  x?: number
  y?: number
  s?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      stroke="#263b40"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M-11-94h22l9 93h-40Z" fill="#f4dcb3" />
      <path
        d="m-13-72 26-9 2 20-30 10Zm-4 45 34-12 2 17-38 12Z"
        fill="#bc5842"
        stroke="none"
      />
      <path d="M4-93h7l9 92H9Z" fill="#574842" opacity=".2" stroke="none" />
      <path d="M-14-96h28v5h-28Z" fill="#52656a" />
      <path d="M-10-117h20v19h-20Z" fill="#ffdf81" />
      <path d="M-2-117v20m8-20v20" fill="none" />
      <path d="m-15-117 15-12 15 12Z" fill="#b3513e" />
      <path d="M0-130v-5m-17 38h34m-32 0v-8m30 8v-8m-30 2h30" fill="none" />
      <path d="M-5-1v-12q5-9 10 0v12" fill="#40545a" />
      <path d="M-1-49v-6q2-4 5 0v6Z" fill="#35525a" />
    </g>
  )
}
export function Star({ x, y, r = 3 }: { x: number; y: number; r?: number }) {
  return (
    <path
      d={`M${x} ${y - r}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}q${r} 0 ${r} -${r}`}
      fill="#f4de9b"
    />
  )
}
function Bird({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      d="M-9 0q5-3 9 2 4-6 10-5"
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="none"
      stroke="#f3d8aa"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  )
}
export function Island() {
  const id = useId()
  return (
    <svg
      className="island-art"
      viewBox="0 0 690 310"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label="Pilou, sa carte en main, devant le phare allumé de l’île"
    >
      <defs>
        <linearGradient id={id} x1="1" y1=".5" x2="0" y2=".6">
          <stop stopColor="#fddc77" stopOpacity=".73" />
          <stop offset="1" stopColor="#f9cf76" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g>
        {[
          [120, 47, 3],
          [190, 68, 4],
          [283, 42, 3],
          [397, 21, 4],
          [585, 32, 3],
          [644, 72, 5],
          [357, 105, 4],
          [250, 111, 2],
          [542, 84, 3],
          [98, 138, 4],
          [461, 65, 2],
          [316, 72, 1.8],
        ].map(([x, y, r]) => (
          <Star key={x} x={x} y={y} r={r} />
        ))}
      </g>
      <circle cx="566" cy="49" r="23" fill="#f4d898" />
      <circle cx="558" cy="41" r="23" fill="#173e4a" />
      <path d="m484 78-362 59 16-102Z" fill={`url(#${id})`} />
      <Bird x={390} y={85} />
      <Bird x={409} y={73} s={0.68} />
      <path
        d="m317 184 35-11 23-19 31 16 27-14 40 14 17-9 41 22 41-14 32 10 27-26 20 9 22-31 23 17v56H317Z"
        fill="#577c7e"
      />
      <path
        d="M126 196q63-15 131-5t144-3q101-16 171-5t122 1v126H53Z"
        fill="#3e777e"
      />
      <path
        d="M357 182q25-21 57-26l33-24 31 6 37-3 8 9 32-1 16 10 20 4 14 19 26 10-48 12-142 1Z"
        fill="#42675c"
      />
      <Lighthouse x={481} y={158} s={0.76} />
      <path d="m390 166 57-11 26 3 22-4 28 5-43 4-30 7-31 1Z" fill="#c2ab76" />
      {[
        [525, 155, 0.53],
        [536, 155, 0.7],
        [549, 158, 0.54],
        [560, 159, 0.6],
        [571, 164, 0.41],
        [430, 156, 0.41],
        [419, 160, 0.3],
      ].map(([x, y, s]) => (
        <Pines key={x} x={x} y={y} s={s} />
      ))}
      <path
        d="m356 182 38-13 30 3 13-9 26-3 32 3 20-6 18 7 41-2 17 8 17 4 5 9 17 3-33 10-22-2-25 7-19-3-21 3-20-5-33 4-30-6-28 1Z"
        fill="#b19a7b"
      />
      <path
        d="m356 182 38-8 16 3 19-4 9 21-28-3-16 1Zm83-11 21-7 16 2-11 8-5 19-13 1Zm46-5 17 0-5 12-14 13 3-13Zm46 4 40-3-21 13-13 17-11 1Zm52 1 25 6 6 6-16 7-16-3Z"
        fill="#756d62"
      />
      <g fill="none" stroke="#92b9af" strokeWidth="2.2" strokeLinecap="round">
        {[
          'M341 201h31m8 0h19',
          'M448 204h62m8 0h14',
          'M573 200h35',
          'M310 222q19-3 32-1m6 0h15',
          'M472 239h29m8 0h13',
          'M570 218h42m8 0h20',
          'M421 258q18-4 43-1',
          'M616 258h49',
          'M362 281h29',
          'M203 201h16',
          'M263 244h25',
        ].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path
        d="M12 259q63-19 114-12l39-15 27 4 28-17 35 4 28 17 30 5 12 15 55 6 24 11 61 5 18 28H0Z"
        fill="#77866a"
      />
      <path
        d="m0 279 60-10 58 4 45-9 24-12 29 3 34-12 44 7 29 13 53 3 26 10 62 8 32 26H0Z"
        fill="#d2b88b"
      />
      <path
        d="m51 296 86-17 33 2-38 10Zm171-29 31-10 39 3-24 6Zm91 12 37-9 30 6-14 4Zm77 15 32-4 31 3-16 4Z"
        fill="#a38d72"
      />
      <Pines x={107} y={251} s={0.88} color="#2a534c" />
      <Pines x={87} y={257} s={0.64} />
      <Pines x={176} y={238} s={0.67} />
      <Pines x={193} y={238} s={0.83} color="#345d50" />
      <Pilou x={279} y={182} s={0.92} />
      <g stroke="#5b5645" strokeWidth="2" strokeLinejoin="round">
        <path d="m252 225 15 4 10-6 20 4-2 22-18-4-10 6-18-7Z" fill="#f6db9d" />
        <path d="m267 230-1 17m11-22-1 17" stroke="#c3a06a" />
        <path
          d="m256 236 4-3 3 6 7 1 10-8 8 4"
          strokeDasharray="2 3"
          fill="none"
        />
      </g>
      <g fill="#36594c">
        <path d="m149 269-9-18 12 12 1-24 5 21 9-11-7 19Zm183 11-5-15 9 10 5-20 1 20 9-4-7 9Z" />
      </g>
      <g fill="#e7bf6a">
        <circle cx="143" cy="253" r="2" />
        <circle cx="166" cy="250" r="2" />
        <circle cx="341" cy="259" r="2" />
      </g>
    </svg>
  )
}
