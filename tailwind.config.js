/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 功能色彩 - 求职
        job: {
          primary: '#3B82F6',
          bg: '#EFF6FF',
          light: '#DBEAFE',
        },
        // 功能色彩 - 世界杯观赛
        worldcup: {
          watch: '#10B981',
          analysis: '#059669',
          bg: '#ECFDF5',
          light: '#D1FAE5',
        },
        // 功能色彩 - 睡眠
        sleep: {
          primary: '#8B5CF6',
          bg: '#F5F3FF',
          light: '#EDE9FE',
        },
        // 功能色彩 - 健身
        fitness: {
          primary: '#F97316',
          bg: '#FFF7ED',
          light: '#FFEDD5',
        },
        // 状态色彩
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
      },
    },
  },
  plugins: [],
}
