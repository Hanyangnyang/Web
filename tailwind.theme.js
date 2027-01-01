// 라이트/다크 테마 색상 정의.
// Tailwind 색상 클래스(bg-white, border-slate-200, text-text-main 등)가 고정 hex 대신 CSS 변수를 가리키게 하고,
// <html class="dark">일 때 변수 값만 바꿔서 컴포넌트를 고치지 않고 다크모드를 적용한다.
// 라이트 값은 기존 hex와 완전히 같다 — 라이트 화면은 이 파일 도입 전후로 달라지지 않는다.
import defaultColors from 'tailwindcss/colors'

const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']

// 앱에서 실제로 쓰는 팔레트만 변수화한다 (새 팔레트를 쓰게 되면 여기에 추가)
const NEUTRALS = ['slate', 'gray']
const CHROMATICS = ['red', 'rose', 'pink', 'orange', 'amber', 'lime', 'emerald', 'teal', 'sky', 'blue', 'indigo', 'violet', 'purple']

// ─── 다크 테마 기준색 ───
const DARK_APP_BG = '#0F1216' // 앱 배경 (surface)
const DARK_CARD = '#191D24' // 카드·시트 배경 (bg-white)

// 무채색: 배경·테두리용 (밝은 단계만 어둡게 뒤집고, 500 이상은 원래도 어두워서 그대로 둔다 — bg-slate-900 + text-white 배너 유지)
const DARK_NEUTRAL_BG = { 50: '#1E232B', 100: '#252B34', 200: '#303743', 300: '#414A58', 400: '#5B6675' }
// 무채색: 글자용 (전 단계를 뒤집는다 — 진한 글자는 밝게, 연한 글자는 어둡게)
const DARK_NEUTRAL_TEXT = {
  50: '#252B34', 100: '#303743', 200: '#3A4350', 300: '#4D5766', 400: '#7C8796',
  500: '#97A3B4', 600: '#B6C0CD', 700: '#CBD5E1', 800: '#E2E8F0', 900: '#F1F5F9', 950: '#F8FAFC',
}

// 다크 화면의 primary — 테마 전환 버튼처럼 라이트에서도 이 밝기를 그대로 쓰는 곳이 있어 이름을 붙여 둔다
const PRIMARY_BRIGHT = '#2B6CB0'

// ─── 의미 토큰: [라이트, 다크] ───
const SEMANTIC = {
  surface: ['#FCFCFD', DARK_APP_BG],
  card: ['#FFFFFF', DARK_CARD],
  'text-main': ['#212529', '#E9ECEF'],
  'text-sub': ['#6C757D', '#A3ADB8'],
  'text-hint': ['#94A3B8', '#76828F'],
  primary: ['#0E4A84', PRIMARY_BRIGHT], // 배경·테두리용 — 다크에서도 흰 글자가 읽히는 밝기
  'primary-text': ['#0E4A84', '#7FB2EA'], // 글자용 — 남색은 어두운 배경에서 안 읽혀서 밝은 파랑으로
  'success-dark': ['#1A7A42', '#4ADE80'],
  'warning-dark': ['#9A6200', '#FBBF24'],
}

const toRgb = (hex) => {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
}
const channels = (hex) => toRgb(hex).join(' ')
// a에 b를 ratio만큼 섞는다 (ratio 0 = a, 1 = b)
const mix = (a, b, ratio) => {
  const [x, y] = [toRgb(a), toRgb(b)]
  return x.map((v, i) => Math.round(v + (y[i] - v) * ratio)).join(' ')
}

const ref = (name) => `rgb(var(--${name}) / <alpha-value>)`

// 팔레트 하나를 { 50: 'rgb(var(--slate-50) / <alpha-value>)', ... } 형태로 만든다
const paletteRefs = (palette, suffix = '') =>
  Object.fromEntries(SHADES.map((shade) => [shade, ref(`${palette}-${shade}${suffix}`)]))

const ALL_PALETTES = [...NEUTRALS, ...CHROMATICS]

// 배경·테두리·그라디언트 등 모든 색상 유틸리티의 기본값
export const themedColors = {
  ...Object.fromEntries(ALL_PALETTES.map((p) => [p, paletteRefs(p)])),
  surface: ref('surface'),
  'text-main': ref('text-main'),
  'text-sub': ref('text-sub'),
  'text-hint': ref('text-hint'),
  primary: {
    DEFAULT: ref('primary'),
    bright: PRIMARY_BRIGHT, // 테마와 상관없이 같은 색
    glow: 'rgba(14, 74, 132, 0.2)',
  },
  success: { DEFAULT: '#27AE60', dark: ref('success-dark') },
  warning: { DEFAULT: '#F39C12', dark: ref('warning-dark') },
}

// 글자색만 따로 덮어쓴다 — 같은 slate-700이라도 배경일 땐 어두운 채로, 글자일 땐 밝게 뒤집혀야 해서
export const themedTextColors = {
  ...Object.fromEntries(ALL_PALETTES.map((p) => [p, paletteRefs(p, '-fg')])),
  primary: { DEFAULT: ref('primary-text') },
}

// bg-white는 "흰 카드 배경"이라 다크에서 어두워져야 하지만, text-white·border-white는
// 색 있는 버튼 위 글자·유리 효과 하이라이트라 그대로 흰색이어야 한다 → 배경 유틸리티만 덮어쓴다
export const themedBackgroundColors = {
  white: ref('card'),
}

function lightVars() {
  const vars = {}
  for (const palette of ALL_PALETTES) {
    for (const shade of SHADES) {
      const value = channels(defaultColors[palette][shade])
      vars[`--${palette}-${shade}`] = value
      vars[`--${palette}-${shade}-fg`] = value
    }
  }
  for (const [name, [light]] of Object.entries(SEMANTIC)) vars[`--${name}`] = channels(light)
  return vars
}

function darkVars() {
  const vars = {}
  for (const palette of NEUTRALS) {
    for (const [shade, hex] of Object.entries(DARK_NEUTRAL_BG)) vars[`--${palette}-${shade}`] = channels(hex)
    for (const [shade, hex] of Object.entries(DARK_NEUTRAL_TEXT)) vars[`--${palette}-${shade}-fg`] = channels(hex)
  }
  for (const palette of CHROMATICS) {
    const c = defaultColors[palette]
    // 배경: 옅은 틴트(50~300)만 카드색에 섞어 어둡게. 400 이상(버튼·뱃지 본색)은 그대로
    vars[`--${palette}-50`] = mix(DARK_CARD, c[900], 0.25)
    vars[`--${palette}-100`] = mix(DARK_CARD, c[900], 0.4)
    vars[`--${palette}-200`] = mix(DARK_CARD, c[800], 0.55)
    vars[`--${palette}-300`] = channels(c[700])
    // 글자: 진한 단계(500~950)만 밝게. 옅은 단계는 색 있는 배경 위 글자라 그대로
    vars[`--${palette}-500-fg`] = channels(c[400])
    vars[`--${palette}-600-fg`] = channels(c[400])
    vars[`--${palette}-700-fg`] = channels(c[300])
    vars[`--${palette}-800-fg`] = channels(c[200])
    vars[`--${palette}-900-fg`] = channels(c[100])
    vars[`--${palette}-950-fg`] = channels(c[50])
  }
  for (const [name, [, dark]] of Object.entries(SEMANTIC)) vars[`--${name}`] = channels(dark)
  return vars
}

// :root / .dark에 변수 값을 주입하는 Tailwind 플러그인
export function themeVarsPlugin({ addBase }) {
  addBase({
    ':root': { 'color-scheme': 'light', ...lightVars() },
    '.dark': { 'color-scheme': 'dark', ...darkVars() },
  })
}
