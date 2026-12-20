/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{ts,tsx}'],
  theme:{extend:{
    colors:{carbon:'#0B0D10',graphite:'#171A21',graphite2:'#1E232E',race:'#FF1801',cyan2:'#00E5FF',frost:'#F5F7FA',tele:'#00E676',muted:'#9AA3B2'},
    fontFamily:{orbit:['Orbitron','sans-serif'],cond:['"Barlow Condensed"','sans-serif'],inter:['Inter','system-ui','sans-serif']},
  }},
  plugins:[],
}
