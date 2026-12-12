import { useId, type ReactNode } from 'react'
import { ink, Lighthouse, Pilou, Pines, Star } from './Island'
import type { Card } from './data'
const gold = '#ecc168',
  coral = '#d77d59',
  foam = '#efe6c8',
  sea = '#60999b',
  leaf = '#568069',
  brown = '#a57b55'
const p = (d: string, fill = 'none') => <path d={d} fill={fill} />
const circle = (x: number, y: number, r: number, fill: string) => (
  <circle cx={x} cy={y} r={r} fill={fill} />
)
const ellipse = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} />
const line = (d: string) => p(d)
function Shell() {
  return (
    <>
      {p(
        'M42 77Q35 75 17 49Q8 34 21 32Q18 19 30 22Q32 8 44 16Q51 4 59 16Q72 10 76 25Q90 21 87 35Q99 37 87 53L59 78Z',
        coral,
      )}
      {line(
        'm43 70-18-32m22 31-13-41m16 40-3-47m6 47 7-46m-4 49 15-40m-12 42 21-33',
      )}
      {p('m41 77 17 0 4 7H38Z', gold)}
    </>
  )
}
function Compass() {
  return (
    <>
      {circle(50, 15, 7, gold)}
      {circle(50, 53, 33, gold)}
      {circle(50, 53, 26, foam)}
      {p('m64 32-10 26-18 17 9-27Z', coral)}
      {p('m54 58-18 17 9-27Z', sea)}
      {circle(50, 53, 3, ink)}
      {line('M50 29v4m24 20h-4m-20 23v-4m-24-19h4')}
    </>
  )
}
function Lantern() {
  return (
    <>
      {p('M35 28q-4-31 16-23 13 3 12 23', 'none')}
      {p('m30 30 9-8h23l9 8-3 5H32Z', gold)}
      {p('m34 35-5 41 8 7h28l7-7-6-41Z', sea)}
      {p('m40 40-4 33 6 4h18l5-4-6-33Z', foam)}
      {p('M46 69q-9-8 7-23-1 10 4 12 6 12-6 14Z', gold)}
      {p('M32 80h37l4 7H28Z', gold)}
    </>
  )
}
function Boat() {
  return (
    <>
      {p('M15 61q32 10 73-3L72 78Q42 91 23 75Z', brown)}
      {line('m25 69 47 1m-45 5q16 4 30 2')}
      {p('M47 57V17L21 55Z', foam)}
      {p('m51 24 22 29-22 2Z', coral)}
      {line('M48 13v46')}
      {p('m49 13 16 3-16 5Z', gold)}
    </>
  )
}
function Crab() {
  return (
    <>
      {p(
        'M28 52Q6 48 11 31l9 8 1-13q18 5 12 21m38 6q18 0 17-17l-9 5-2-12q-14 3-11 18',
        coral,
      )}
      {line('m32 59-15-2-8 8m25 1-15 2-6 9m52-17 17-3 9 8m-24 0 14 4 5 8')}
      {ellipse(50, 57, 23, 15, coral)}
      {line('m41 46-2-9m18 8 3-9')}
      {circle(39, 37, 2, ink)}
      {circle(60, 36, 2, ink)}
      {p('M44 60q5 5 12-1')}
    </>
  )
}
const pieces: Record<string, () => ReactNode> = {
  compass: Compass,
  rose: Compass,
  shell: Shell,
  lantern: Lantern,
  boat: Boat,
  crab: Crab,
  scope: () => (
    <g transform="rotate(-24 50 50)">
      {p('m12 46 28-2v11l-28-1Z', sea)}
      {p('m36 42 24-2v18l-24-1Z', gold)}
      {p('m55 36 27-2v29l-27-2Z', brown)}
      {p('m77 32 9-1 2 34-10 1Z', gold)}
      {p('M10 44h7v13h-7Z', gold)}
      {line('m43 43 2 13m19-20 2 24')}
    </g>
  ),
  chest: () => (
    <>
      {p('M19 48q0-24 19-25h27q16 1 17 20v33l-59 5Z', brown)}
      {p('m19 48 62-5 1 9-62 6Z', gold)}
      {p(
        'm29 27 9-4q10-2 12 21l-8 1q-2-17-13-18Zm33-4q12-1 15 20l-7 1q-2-18-8-21Z',
        gold,
      )}
      {p('m44 48 12-1v13l-12 1Z', gold)}
      {circle(50, 54, 1.3, ink)}
    </>
  ),
  crew: () => (
    <>
      {circle(34, 36, 12, brown)}
      {p('M12 75q0-28 22-26 22 0 23 26Z', sea)}
      {circle(65, 32, 14, foam)}
      {p('M43 75q0-30 23-29 22 1 23 29Z', coral)}
    </>
  ),
  sign: () => (
    <>
      {p('m43 15 10-1 4 71-10 1Z', brown)}
      {p('m17 24 55-4 14 10-12 10-56 4Z', gold)}
      {p('m24 49 47-3 3 15-48 5-13-8Z', brown)}
      {line('m28 30 31-2m-30 29 24-2')}
    </>
  ),
  brush: () => (
    <g transform="rotate(32 50 50)">
      {p('m46 50 8-1-2 33q-1 10-5 0Z', coral)}
      {p('m42 41 16-1-3 16-11 1Z', gold)}
      {p('M42 42Q28 29 52 10q0 12 7 19 6 8-1 12Z', sea)}
      {line('m48 41 4-10')}
    </g>
  ),
  wave: () => (
    <>
      {p(
        'M6 67q18-1 27-23 10-25 34-24 15 1 17 17-12-10-24 0-19 18-3 29 11 9 35 1-16 20-40 11-11-6-21 0Q15 82 6 67Z',
        sea,
      )}
      {p(
        'M27 58q17-38 34-34 7-5 12 3 10-2 11 10-9-8-16-2-5-3-10 4-9 0-14 10',
        foam,
      )}
    </>
  ),
  star: () =>
    p('m50 10 12 25 27 5-20 21 4 28-24-14-25 13 5-28L9 40l28-5Z', gold),
  weather: () => (
    <>
      {circle(61, 35, 18, gold)}
      {pieces.cloud()}
    </>
  ),
  cloud: () =>
    p(
      'M22 68q-19-3-13-18 3-9 17-10 6-24 27-17 11 2 15 14 15-6 20 7 13 23-13 25Z',
      '#d4e4df',
    ),
  rain: () => (
    <>
      {pieces.cloud()}
      {line('m31 74-5 9m23-9-6 12m22-12-5 9')}
    </>
  ),
  sun: () => (
    <>
      {circle(50, 48, 21, gold)}
      {line(
        'M50 13v8m0 54v9M15 48h8m54 0h8M23 22l6 7m42 40 7 7M22 75l7-6m41-40 7-7',
      )}
    </>
  ),
  moon: () =>
    p(
      'M65 11q-34 13-21 44 10 22 37 16Q65 91 40 80 13 68 18 42 24 14 65 11Z',
      gold,
    ),
  cap: () => (
    <>
      {p('M21 57q-2-35 30-35 26 0 28 31l-33 10Z', coral)}
      {p('m22 53 24 3q36-12 43 0 2 8-28 10l-38-4Z', gold)}
      {line('M49 24q-15 10-14 28')}
      {circle(51, 21, 3, gold)}
    </>
  ),
  cape: () => (
    <>
      {p('m37 21 24-1q6 35 24 49L52 82l-37-8q18-27 22-53Z', coral)}
      {p('m37 21 12 10 12-11-2 12-11 3-11-5Z', gold)}
      {line('m38 36-9 31m28-31 12 33')}
    </>
  ),
  bag: () => (
    <>
      {p('M38 26q0-23 17-16 8 3 7 16', gold)}
      {p(
        'M24 39q0-13 12-16h28q13 6 13 19l2 31q0 12-16 12H34q-13-1-13-14Z',
        sea,
      )}
      {p('m25 35 49-1-5 20-39 1Z', leaf)}
      {p('M39 59h23l2 17H37Z', gold)}
      {p('M45 45h10v13H45Z', brown)}
    </>
  ),
  scarf: () => (
    <>
      {p('M27 31q-1-13 24-13 33 1 25 20-9 15-38 15-11-2-11-22Z', gold)}
      {p('m45 49 16-7 19 29-13-2-5 10Z', gold)}
      {p('m30 48 18 3-8 30-6-8-11 2Z', coral)}
      {line('m36 32 27-2m0 31 9-6')}
    </>
  ),
  boots: () => (
    <>
      {p('M26 27h20l-1 30q-3 4 9 7 12 10 0 14H23Z', gold)}
      {p('M52 20h21l-1 29q-2 7 10 9 13 8 1 14H53Z', coral)}
      {line('m25 32 19 1m9-7 17 1M25 73h27m3-6h26')}
    </>
  ),
  hut: () => (
    <>
      {p('m17 46 34-29 35 30-6 4-30-22-29 23Z', gold)}
      {p('m25 49 25-18 27 18-2 32H26Z', brown)}
      {p('M46 80V58q5-7 11 0v22Z', ink)}
      {line('m31 55 1 19m6-23v24m29-25-1 23')}
    </>
  ),
  fox: () => (
    <>
      {p('m18 17 23 13q10-4 19 0l23-14-4 34q-3 22-29 34-26-12-31-32Z', coral)}
      {p('m24 25 12 9-11 10Zm41 9 13-10-3 19Z', brown)}
      {p('M21 52q16 1 29 18 14-18 28-19-6 23-28 32Q26 71 21 52Z', foam)}
      {circle(37, 49, 2, ink)}
      {circle(64, 49, 2, ink)}
      {p('m44 69 12-1-6 7Z', ink)}
    </>
  ),
  music: () => (
    <>
      {p('M39 60V29l37-9v39l-6 3V33l-25 7v24Z', coral)}
      {ellipse(33, 67, 12, 8, gold)}
      {ellipse(64, 64, 12, 8, gold)}
    </>
  ),
  book: () => (
    <>
      {p('M10 26q22-8 40 5 18-12 40-6v48Q66 67 50 80 29 69 10 74Z', brown)}
      {p('M15 21q20-4 35 9 18-12 35-10v46q-20-2-35 10-15-12-35-9Z', foam)}
      {line('M50 31v44m-27-42 17 5m-17 5 16 5m20-9 17-7m-17 17 17-6')}
    </>
  ),
  ball: () => (
    <>
      {circle(50, 50, 32, foam)}
      {p('m41 40 15-3 11 12-8 13-17-2Z', sea)}
      {line('m41 40-12-9m27 6 4-15m7 27 15 2M59 62l7 14m-24-16-11 13')}
    </>
  ),
  planet: () => (
    <>
      {circle(50, 48, 24, gold)}
      {p(
        'M28 45Q2 54 7 65q3 10 46-3 48-18 40-31-4-6-21 0l3 5q11-2 10 1-3 8-36 19-41 13-33 4l12-8Z',
        coral,
      )}
      {line('m42 32 10-3m4 10 7-2')}
    </>
  ),
  cake: () => (
    <>
      {p('m20 46 59-2v34H20Z', gold)}
      {p(
        'M18 45q0-15 14-14h34q16 0 16 14l-2 10q-6 7-12-4-5 12-14 1-7 12-14 0-8 11-13-1-7 9-9 1Z',
        foam,
      )}
      {line('m23 66 52-1')}
      {circle(50, 26, 7, coral)}
      {line('m50 21 6-9')}
    </>
  ),
  forest: () => (
    <>
      <Pines x={31} y={79} s={0.67} />
      <Pines x={57} y={82} s={1} color="#477461" />
      <Pines x={78} y={78} s={0.6} />
    </>
  ),
  space: () => pieces.planet(),
  ocean: () => (
    <>
      {p('M18 50q24-34 51-6l18-13-1 32-18-10Q42 80 18 50Z', sea)}
      {circle(34, 47, 2, ink)}
      {line('M44 40q9 10 0 20')}
      {circle(17, 30, 3, foam)}
    </>
  ),
  castle: () => (
    <>
      {p('M18 36h17v18h29V33h17v47H18Z', brown)}
      {p('m13 36 14-17 14 17Zm45-3 14-18 14 18Z', coral)}
      {p('M42 80V65q7-11 15 0v15Z', ink)}
      {line('m49 53 1-29')}
      {p('m51 24 16 3-16 6Z', gold)}
    </>
  ),
  robot: () => (
    <>
      {p('M21 31h58v43H21Z', sea)}
      {line('M49 30V19')}
      {circle(49, 16, 5, gold)}
      {circle(36, 48, 6, foam)}
      {circle(64, 48, 6, foam)}
      {line('M36 63h28m-21-3v6m8-6v6m7-6v6')}
    </>
  ),
  dino: () => (
    <>
      {p(
        'M12 62q14 6 24-7 10-15 28-6l3-24q0-13 13-12 13 1 12 10-1 7-12 7l-4 35-8 6-1 12h-9l-1-12-12 1-2 11h-9l1-15Q18 75 12 62Z',
        leaf,
      )}
      {circle(81, 19, 1.5, ink)}
      {p('m39 51 3-9 6 5 5-10 6 10', gold)}
    </>
  ),
  puzzle: () =>
    p(
      'M22 24h18q-6-14 6-14 13 0 8 14h21v19q14-5 14 7 0 10-14 6v20H56q5-15-7-15-12 0-6 15H22V56q-12 4-12-7 0-10 12-5Z',
      gold,
    ),
  cave: () => (
    <>
      {p('m9 78 8-31 19-24 23-7 23 23 11 39Z', '#86938a')}
      {p('m29 76 7-24 15-11 17 14 6 22Z', ink)}
      {p('M43 76V58q8-11 15 0v19Z', brown)}
      {circle(54, 65, 1.5, gold)}
    </>
  ),
  door: () => pieces.cave(),
  lens: () => (
    <>
      {p('m58 60 8-7 24 24-9 9Z', brown)}
      {circle(44, 43, 23, gold)}
      {circle(44, 43, 16, '#c4e0d9')}
      {line('m33 44 10-12')}
    </>
  ),
  map: () => (
    <>
      {p('m12 28 22-7 25 8 26-10 2 54-25 8-26-9-22 9Z', foam)}
      {line('m34 25 2 44m23-38 3 46')}
      {p('m65 52 9-10m-9 1 10 9')}
    </>
  ),
  clock: () => (
    <>
      {circle(50, 49, 31, foam)}
      {circle(50, 49, 26, gold)}
      {line('M50 30v20l13 8')}
    </>
  ),
  hand: () =>
    p(
      'M31 52 22 36q-2-8 5-6l10 12-6-28q2-9 8-2l8 24-3-27q5-8 9 0l5 25 2-21q5-7 9 1l-1 26 6-12q8-6 9 3L73 59q-4 18-17 24-16 6-23-9L20 58q-4-12 5-10Z',
      foam,
    ),
  heart: () =>
    p('M49 81Q6 51 14 31 26 11 49 30 70 9 85 29 99 48 49 81Z', coral),
  dice: () => (
    <>
      {p('m23 24 52-1 2 52-52 2Z', foam)}
      {[32, 65].map((x) => (
        <g key={x}>
          {circle(x, 34, 4, ink)}
          {circle(x, 65, 4, ink)}
        </g>
      ))}
      {circle(49, 49, 4, ink)}
    </>
  ),
  sand: () => (
    <>
      {p('M17 76l3-32h9v8h9v-9h9v9h9V33h8v8h9v-8h8l3 43Z', gold)}
      {p('M41 76v-9q6-10 13 0v9Z', brown)}
      {line('m61 32 1-20')}
      {p('m63 12 18 4-18 6Z', coral)}
    </>
  ),
  storm: () => (
    <>
      {pieces.cloud()}
      {p('m49 55-13 19h12l-4 15 23-28-14 2 8-10Z', gold)}
    </>
  ),
  bolt: () => p('m51 10-26 43h21l-9 35 40-56-26 5 11-27Z', gold),
  numbers: () => (
    <>
      {[23, 46, 69].map((x, i) => (
        <g key={x}>
          {circle(x, 50, 10, gold)}
          <text
            x={x}
            y="54"
            textAnchor="middle"
            stroke="none"
            fill={ink}
            fontSize="13"
          >
            {i + 1}
          </text>
        </g>
      ))}
    </>
  ),
  speech: () => p('M18 22h64v43H46L28 80l4-15H18Z', foam),
  slide: () => (
    <>
      {p('M21 23h21q6 36 43 45v10q-40-3-52-43H21Z', coral)}
      {line('M19 24 10 77m21-40-7 41M16 43l12 1m-15 13 13 1m-16 14 13 1')}
    </>
  ),
  beach: () => (
    <>
      {p('M10 76q42-29 80-9v9Z', gold)}
      {line('m45 65 9-46')}
      {p('M24 37q12-27 32-21 22-2 31 22-10-6-18 1-9-8-19-4-11-6-26 2Z', coral)}
      {line('M56 18q-11 1-15 14')}
    </>
  ),
  party: () => (
    <>
      {line('M8 21Q48 45 92 20')}
      {p('m16 27 4 21 14-16Z', coral)}
      {p('m42 34 9 19 9-20Z', gold)}
      {p('m67 31 14 15 4-21Z', sea)}
      {p('m33 82 16-29 16 29Z', coral)}
      {circle(49, 52, 4, gold)}
    </>
  ),
  reading: () => (
    <>
      <Pilou x={50} y={38} s={0.5} />
      <g transform="translate(22 46) scale(.57)">{pieces.book()}</g>
    </>
  ),
  lighthouse: () => <Lighthouse x={50} y={86} s={0.55} />,
  hill: () => (
    <>
      {p('M4 78q34-50 67-35 18 9 27 35Z', leaf)}
      <Lighthouse x={61} y={51} s={0.32} />
    </>
  ),
  bridge: () => (
    <>
      {line('M13 21v60m74-61v61M12 33q38 34 75-1')}
      {p('M11 53q39 32 78-1v8q-40 32-78 0Z', brown)}
      {line('m30 45 1 18m19-10v18m18-23v18')}
    </>
  ),
  pencil: () => (
    <g transform="rotate(33 50 50)">
      {p('M44 15h13v55l-7 16-6-16Z', gold)}
      {p('m44 70 13 0-7 16Z', foam)}
      {p('m47 79 6 0-3 7Z', ink)}
      {p('M44 15q6-8 13 0v8H44Z', coral)}
    </g>
  ),
  bulb: () => (
    <>
      {p('M39 64q0-8-9-18-10-18 4-30 18-15 34 1 12 13 1 29-9 11-10 18Z', gold)}
      {p('M39 65h21v11l-8 6h-6l-7-6Z', sea)}
      {line('m44 62 1-22 6 7 7-8-5 23')}
    </>
  ),
  flag: () => (
    <>
      {line('M30 84V15')}
      {p('M31 16q14-10 30 0l18-3-6 28q-12 5-23-1-10-5-19 1Z', coral)}
    </>
  ),
  mountain: () => (
    <>
      {p('m6 79 30-49 14 20 14-35 31 64Z', leaf)}
      {p('m48 52 16-37 14 31-14-9-7 14Z', foam)}
    </>
  ),
  otter: () => <Pilou x={47} y={30} s={0.59} />,
}
export function Glyph({ name }: { name: string }) {
  return (
    <g
      stroke={ink}
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {pieces[name]?.()}
    </g>
  )
}
export function Mark({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="4 4 92 92">
      <Glyph name={name} />
    </svg>
  )
}

function Head({ code }: { code: string }) {
  const hair = [
    'M25 44q-8-36 20-31 20-12 29 16l2 13-12-17q-13 15-33 8Z',
    'M21 77q-4-24 0-46 6-25 31-23 30-2 30 38v33L66 74V35Q53 21 32 36l1 39Z',
    'M23 44q-14-12-3-22-2-12 11-12 7-12 19-5 13-7 21 4 15-1 14 14 9 11-3 22l-5-11q-7 4-12-3-10 6-18-1-11 7-17 2Z',
    'M23 44q-8-33 23-36 30-3 35 34l-8-3Q56 25 51 20 43 34 23 44Z',
    'M23 37q0-24 26-26 26-1 30 26-10-14-27-14-18 1-29 14Z',
  ]
  return (
    <g stroke={ink} strokeWidth="2.4" strokeLinejoin="round">
      <path d="M12 99q0-24 23-31l28-1q23 7 27 32" fill={sea} />
      {ellipse(50, 46, 28, 30, '#d7a47f')}
      {p(hair[code[0] === 'H' ? Number(code.slice(1)) - 1 : 0], '#704c39')}
      {code === 'H4' &&
        [24, 77].map((x) => (
          <g key={x}>
            {[45, 54, 63, 72].map((y) => (
              <ellipse key={y} cx={x} cy={y} rx="6" ry="7" fill="#704c39" />
            ))}
          </g>
        ))}
      {circle(40, 47, 1.8, ink)}
      {circle(60, 47, 1.8, ink)}
      {line('M44 59q6 5 13-1')}
      {code === 'L1' && (
        <>
          {circle(39, 47, 9, 'none')}
          {circle(61, 47, 9, 'none')}
          {line('M49 45h3m-29-3 7 3m40-1 7-3')}
        </>
      )}
    </g>
  )
}
function Scene({ code }: { code: string }) {
  const symbol = (name: string, x: number, y: number, scale: number) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Glyph name={name} />
    </g>
  )
  const night = ['S03', 'S10'].includes(code)
  const scenes: Record<string, ReactNode> = {
    S01: (
      <>
        {symbol('beach', 2, 5, 0.82)}
        <Pines x={132} y={65} s={0.65} />
        {symbol('ball', 87, 47, 0.33)}
      </>
    ),
    S02: (
      <>
        {symbol('hut', 9, 14, 0.62)}
        {symbol('hut', 102, 17, 0.63)}
        <path d="M0 10Q79 43 170 8" fill="none" stroke={ink} />
        {[20, 40, 60, 80, 100, 120, 140].map((x, i) => (
          <path
            key={x}
            d={`m${x} ${i < 3 ? 15 + 3 * i : 24 - 2 * (i - 3)} 7 11 5-10Z`}
            fill={[coral, gold, sea][i % 3]}
          />
        ))}
        {symbol('music', 61, 27, 0.48)}
      </>
    ),
    S03: (
      <>
        {symbol('cave', 45, -6, 1.13)}
        {symbol('lantern', 20, 39, 0.43)}
        <Pines x={149} y={63} s={0.55} />
      </>
    ),
    S04: (
      <>
        <Pilou x={44} y={24} s={0.48} />
        {symbol('cap', 98, 23, 0.64)}
        <path
          d="M79 28q14-9 24-3m-29 12q14-6 26-3"
          stroke={sea}
          strokeWidth="2"
          fill="none"
        />
      </>
    ),
    S05: (
      <>
        {symbol('chest', 33, 0, 0.98)}
        {symbol('puzzle', 76, 26, 0.42)}
        {symbol('puzzle', 115, 51, 0.3)}
      </>
    ),
    S06: (
      <>
        {symbol('bag', 42, -7, 1.04)}
        {symbol('map', 9, 39, 0.49)}
        {symbol('scope', 107, 45, 0.51)}
      </>
    ),
    S07: (
      <>
        <path
          d="m18 59 11-25 23-14 35 4 20 24-15 17-44 4Z"
          fill="#84918b"
          stroke={ink}
          strokeWidth="2"
        />
        <path d="m30 38 24-14 31 4-23 6-16 12Z" fill="#aeb6a4" />
        {symbol('crab', 70, 20, 0.75)}
        <path d="m144 65 3-10 2 9 6-6-3 10" fill={leaf} />
      </>
    ),
    S08: (
      <>
        {symbol('boat', 54, -8, 1.04)}
        {symbol('cap', 77, 41, 0.31)}
        <Lighthouse x={26} y={51} s={0.26} />
      </>
    ),
    S09: (
      <>
        {symbol('sand', 35, -2, 0.96)}
        <path
          d="m110 67 5-17 11 6 6 14Zm23 3 8-11 13 12Z"
          fill={gold}
          stroke={brown}
        />
      </>
    ),
    S10: (
      <>
        {symbol('storm', 35, -10, 0.98)}
        <Lighthouse x={128} y={64} s={0.37} />
        <path
          d="m14 27-4 9m18-22-4 8m114 7-5 9m15 3-4 7"
          stroke="#92b9bc"
          strokeWidth="2"
        />
      </>
    ),
    S11: (
      <>
        <path
          d="M19 54h133v9H19Zm8 9h6v14h-6Zm111 0h6v14h-6Z"
          fill={brown}
          stroke={ink}
        />
        {symbol('cake', 53, -1, 0.76)}
        {symbol('party', 0, -11, 0.49)}
        {symbol('party', 118, -10, 0.49)}
      </>
    ),
    S12: (
      <>
        {symbol('slide', 5, 0, 0.87)}
        {symbol('boat', 92, 14, 0.75)}
      </>
    ),
  }
  return (
    <svg
      viewBox="0 0 170 78"
      className="card-art situation-art"
      aria-hidden="true"
    >
      <rect
        width="170"
        height="78"
        rx="5"
        fill={night ? '#55707a' : '#d7e4d3'}
      />
      <circle cx="131" cy="16" r="10" fill={night ? '#e7d8ac' : '#f3d9a1'} />
      <path
        d="M0 52q24-17 49-9t52-1q42-13 69 0v36H0Z"
        fill={night ? '#657e76' : '#a7c3ab'}
      />
      <path
        d="M0 64q32-8 63-4t62-3q26-4 45 4v17H0Z"
        fill={
          ['S01', 'S07', 'S08', 'S12'].includes(code) ? '#91babb' : '#c3c4a0'
        }
      />
      {scenes[code]}
    </svg>
  )
}
export function CardArt({
  card,
  back = false,
}: {
  card: Card
  back?: boolean
}) {
  const id = useId(),
    world = card.family === 'world',
    paint = card.family === 'art',
    fx = id + 'fx'
  const tone =
    (
      {
        world: '#dad9ca',
        hero: '#c9dfda',
        treasure: '#e8d6a9',
        art: '#d5dbe1',
        scene: '#cbe0ce',
        read: '#d8dfc7',
        trait: '#eee0b9',
        weather: '#d8e6e2',
      } as Record<string, string>
    )[card.family] ?? '#eddfc9'
  if (card.family === 'scene' && !back) return <Scene code={card.code} />
  return (
    <svg
      viewBox="0 0 170 130"
      aria-hidden="true"
      className={paint && !back ? 'card-art paint-' + card.code : 'card-art'}
    >
      <defs>
        <clipPath id={id}>
          <rect width="170" height="130" rx="8" />
        </clipPath>
        {paint && card.code === 'B1' && (
          <filter id={fx} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              baseFrequency=".05"
              numOctaves="3"
              seed="3"
              result="w"
            />
            <feDisplacementMap in="SourceGraphic" in2="w" scale="4" />
          </filter>
        )}
        {paint && card.code === 'B4' && (
          <filter id={fx}>
            <feDropShadow dx="2" dy="3" stdDeviation="1.1" floodOpacity=".33" />
          </filter>
        )}
        {paint && ['B2', 'B3'].includes(card.code) && (
          <pattern
            id={fx}
            width={card.code === 'B2' ? 5 : 4}
            height="4"
            patternUnits="userSpaceOnUse"
          >
            {card.code === 'B2' ? (
              <path
                d="m-2 4 6-5m0 5 6-5"
                fill="none"
                stroke="#6e563f"
                strokeWidth="1.5"
              />
            ) : (
              <circle cx="2" cy="2" r="1" fill="#1e303a" />
            )}
          </pattern>
        )}
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect
          width="170"
          height="130"
          fill={
            back
              ? '#284d5b'
              : paint
                ? {
                    B1: '#94a7ba',
                    B2: '#d6cdb9',
                    B3: '#315b83',
                    B4: '#53576c',
                  }[card.code]
                : tone
          }
        />
        {back || paint ? (
          <>
            {[
              [15, 20],
              [106, 13],
              [148, 51],
              [70, 32],
              [44, 12],
            ].map(([x, y]) => (
              <Star key={x} x={x} y={y} r={2} />
            ))}
            <circle cx="132" cy="25" r="12" fill="#f3d9a1" />
            {paint && !back && card.code === 'B1' && (
              <g opacity=".23" filter={`url(#${fx})`}>
                <ellipse cx="92" cy="31" rx="60" ry="25" fill="#d7bbdb" />
                <ellipse cx="45" cy="68" rx="60" ry="31" fill="#c6d9d4" />
                <ellipse cx="130" cy="55" rx="47" ry="24" fill="#a2c6dd" />
              </g>
            )}
            <path d="M0 94q34-17 63-4t52-1 55 0v41H0Z" fill="#578f95" />
            <path d="M0 105q31-10 59 0t59-1 52 0v26H0Z" fill="#39767c" />
            {back ? (
              <>
                <Lighthouse x={136} y={85} s={0.35} />
                <Pilou x={74} y={50} s={0.74} />
              </>
            ) : (
              <g
                filter={
                  ['B1', 'B4'].includes(card.code) ? `url(#${fx})` : undefined
                }
                opacity={card.code === 'B1' ? 0.83 : 1}
                stroke={card.code === 'B3' ? '#17232e' : ink}
                strokeWidth={card.code === 'B3' ? 4 : 2}
              >
                <Pilou x={82} y={58} s={0.43} />
                <path d="M35 86q48 12 103-6l-15 21q-45 17-77-2Z" fill={coral} />
                <path d="m61 100 48-34" stroke={gold} strokeWidth="4" />
                {card.code === 'B2' &&
                  p('M35 86q48 12 103-6l-15 21q-45 17-77-2Z', `url(#${fx})`)}
              </g>
            )}
            {paint && ['B2', 'B3'].includes(card.code) && (
              <rect
                width="170"
                height="130"
                fill={`url(#${fx})`}
                opacity={card.code === 'B2' ? 0.42 : 0.28}
              />
            )}
            <path
              d="m14 109 13-1m97 8 19-1m-90 4 19-1"
              stroke="#b5d3c7"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="85" cy="56" r="45" fill="#fff2cd" opacity=".54" />
            <path
              d="M0 95q23-13 49-10t50-3q28-10 71 6v42H0Z"
              fill={world ? '#b6c1a8' : '#a7bba3'}
              opacity=".55"
            />
            <path
              d="M0 112q49-13 83-7t87-6v31H0Z"
              fill="#7e9c88"
              opacity=".23"
            />
            <g stroke="#707d65" strokeWidth="1.4" opacity=".45" fill="none">
              <path d="m11 108 3-5 2 5m126-9 2-5 3 4m-99 18h6m74-4h5m-105-9h5" />
            </g>
            {world ? (
              <>
                <g
                  transform="translate(34 -1) scale(1.02)"
                  stroke={ink}
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                >
                  {p('M33 31q-2-27 17-26 19 0 18 26', 'none')}
                  {p('m25 34 13-12h25l14 12-3 5H28Z', gold)}
                  {p('m32 40-6 52 11 12h30l12-12-8-52Z', '#e7c382')}
                  {p(
                    'm38 44-5 45 7 8h24l8-8-6-45Z',
                    card.art === 'space'
                      ? '#597082'
                      : card.art === 'ocean'
                        ? '#b7d7d0'
                        : '#efe2ad',
                  )}
                  <g transform="translate(28 43) scale(.47)">
                    <Glyph name={card.art} />
                  </g>
                  {p('m31 102 43 0 6 7-55 0Z', brown)}
                </g>
              </>
            ) : (
              <g
                transform={
                  card.art === 'head'
                    ? 'translate(36 14) scale(.98)'
                    : 'translate(31 9) scale(1.08)'
                }
              >
                {card.art === 'head' ? (
                  <Head code={card.code} />
                ) : (
                  <Glyph name={card.art} />
                )}
              </g>
            )}
            {card.family === 'trait' && (
              <g transform="translate(105 69) scale(.4)">
                <Glyph name="star" />
              </g>
            )}
          </>
        )}
      </g>
    </svg>
  )
}
