import { themedColors, themedTextColors, themedBackgroundColors, themeVarsPlugin } from './tailwind.theme.js'

/** @type {import('tailwindcss').Config} */
export default {
  // <html class="dark">일 때 다크 — 클래스는 index.html 인라인 스크립트와 src/lib/theme.ts가 붙인다
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // slate·gray·red 등 팔레트와 surface·text-main·primary 같은 의미 토큰은 CSS 변수를 가리킨다.
        // 라이트/다크 실제 값은 tailwind.theme.js에 있다
        ...themedColors,
        secondary: '#AB863F',
        error: '#ef4444',
        'hyu-blue-light': '#3b82f6',
        // 플레이리스트 기능 전용 강조색 — 여러 컴포넌트에 하드코딩된 채로 반복되던 값을 토큰화
        'playlist-primary': '#618CE9', // 검색/공유/정렬 등 대부분의 강조 요소
        'playlist-accent': '#8B5CF6', // 곡 추천하기 FAB 등 "새 곡 추천" 액션 전용 포인트 컬러
      },
      textColor: themedTextColors,
      backgroundColor: themedBackgroundColors,
      borderRadius: {
        card: '12px',
      },
      maxWidth: {
        app: '440px',
      },
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [themeVarsPlugin],
}
