// Robot Buddy 2.0 SVG mascot with 11 emotional expressions (100% inline SVG, zero external assets).
const FACES={
  happy:{
    tilt:0,
    eyes:`<ellipse cx="32.4" cy="28.4" rx="2.7" ry="3.95" fill="#c3d7ff"/><ellipse cx="49.8" cy="28.4" rx="2.7" ry="3.95" fill="#c3d7ff"/><circle cx="31.6" cy="26.9" r=".8" fill="#fff"/><circle cx="49" cy="26.9" r=".8" fill="#fff"/>`,
    mouth:`<path stroke="#c3d7ff" stroke-width="2.05" fill="none" d="M34.75 35.55c4.2 4.74 8.4 4.74 12.64 0"/>`,
    accent:`<path stroke="#83a4f4" stroke-width="1.18" d="M75 34l2.4-3.2M77.4 38.7l3.2-1.6"/>`
  },
  excited:{
    tilt:4,
    eyes:`<path fill="#c3d7ff" d="M32.4 24.5l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z"/><path fill="#c3d7ff" d="M49.8 24.5l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z"/>`,
    mouth:`<path fill="#c3d7ff" d="M35 35h12.2c0 4.5-2.7 6.8-6.1 6.8S35 39.5 35 35z"/>`,
    accent:`<circle cx="8" cy="14" r="2.2" fill="#2653cb"/><circle cx="74" cy="13" r="1.8" fill="#2653cb"/>`
  },
  laughing:{
    tilt:-6,
    eyes:`<path stroke="#c3d7ff" stroke-width="2.2" fill="none" d="M29 29.5c2-2.6 4.8-2.6 6.8 0M46.4 29.5c2-2.6 4.8-2.6 6.8 0"/>`,
    mouth:`<path fill="#c3d7ff" d="M34.5 34.5h13.2c0 5.2-2.9 7.6-6.6 7.6s-6.6-2.4-6.6-7.6z"/>`,
    accent:`<path stroke="#83a4f4" stroke-width="1.3" d="M72 14l4-4M74 19l5-1"/>`
  },
  curious:{
    tilt:8,
    eyes:`<ellipse cx="32.4" cy="28.8" rx="2.4" ry="3.2" fill="#c3d7ff"/><ellipse cx="49.8" cy="27.8" rx="3.4" ry="4.4" fill="#c3d7ff"/><path stroke="#c3d7ff" stroke-width="1.8" fill="none" d="M46.5 22c2-1.5 4.8-1.5 6.8 0"/>`,
    mouth:`<circle cx="42.5" cy="37" r="2.2" fill="#c3d7ff"/>`,
    accent:`<path stroke="#83a4f4" stroke-width="1.3" fill="none" d="M74 16c0-2.5 3.6-2.5 3.6 0 0 1.6-1.8 2-1.8 3.6"/><circle cx="75.8" cy="22.4" r=".9" fill="#83a4f4"/>`
  },
  thinking:{
    tilt:4,
    eyes:`<ellipse cx="33.5" cy="26.5" rx="2.4" ry="3.4" fill="#c3d7ff"/><ellipse cx="50.9" cy="26.5" rx="2.4" ry="3.4" fill="#c3d7ff"/>`,
    mouth:`<circle cx="37" cy="36.8" r="1.2" fill="#c3d7ff"/><circle cx="41.1" cy="36.8" r="1.2" fill="#c3d7ff"/><circle cx="45.2" cy="36.8" r="1.2" fill="#c3d7ff"/>`,
    accent:`<circle cx="72" cy="17" r="1.6" fill="#83a4f4"/><circle cx="76.5" cy="12" r="2" fill="#2653cb"/>`
  },
  listening:{
    tilt:-1,
    eyes:`<ellipse cx="32.4" cy="28.4" rx="2.9" ry="4.2" fill="#c3d7ff"/><ellipse cx="49.8" cy="28.4" rx="2.9" ry="4.2" fill="#c3d7ff"/>`,
    mouth:`<path stroke="#c3d7ff" stroke-width="2.1" d="M37 36.5h8.2"/>`,
    accent:`<path stroke="#83a4f4" stroke-width="1.4" fill="none" d="M74 26c2.5 2.5 2.5 7.5 0 10"/>`
  },
  empathetic:{
    tilt:3,
    eyes:`<path stroke="#c3d7ff" stroke-width="2" fill="none" d="M29 25l6.5-1.5M53.2 25l-6.5-1.5"/><ellipse cx="32.4" cy="29.8" rx="2.4" ry="2.8" fill="#c3d7ff"/><ellipse cx="49.8" cy="29.8" rx="2.4" ry="2.8" fill="#c3d7ff"/>`,
    mouth:`<path stroke="#c3d7ff" stroke-width="2" fill="none" d="M36.5 36.8c3 1.8 6.2 1.8 9.2 0"/>`,
    accent:''
  },
  sad:{
    tilt:-2,
    eyes:`<path stroke="#c3d7ff" stroke-width="2" fill="none" d="M29 26.5l6.2 1.2M53.2 26.5l-6.2 1.2"/><ellipse cx="32.4" cy="31" rx="2.2" ry="2.6" fill="#c3d7ff"/><ellipse cx="49.8" cy="31" rx="2.2" ry="2.6" fill="#c3d7ff"/>`,
    mouth:`<path stroke="#c3d7ff" stroke-width="2" fill="none" d="M36 38.2c3.4-2.6 6.8-2.6 10.2 0"/>`,
    accent:''
  },
  playfully_grumpy:{
    tilt:6,
    eyes:`<path stroke="#c3d7ff" stroke-width="2.2" fill="none" d="M29 25.5l6.5 2.2M53.2 25.5l-6.5 2.2"/><circle cx="32.4" cy="30.2" r="2.2" fill="#c3d7ff"/><circle cx="49.8" cy="30.2" r="2.2" fill="#c3d7ff"/>`,
    mouth:`<path stroke="#c3d7ff" stroke-width="2" fill="none" d="M36 37.5c3.4-2 6.8-2 10.2 0"/>`,
    accent:`<path stroke="#83a4f4" stroke-width="1.4" fill="none" d="M72 13l3 3-3 3"/>`
  },
  determined:{
    tilt:-4,
    eyes:`<path stroke="#c3d7ff" stroke-width="2.1" fill="none" d="M29 25.5l6.5 1.8M53.2 25.5l-6.5 1.8"/><rect x="29.8" y="28.2" width="5.2" height="4.2" rx="1.5" fill="#c3d7ff"/><rect x="47.2" y="28.2" width="5.2" height="4.2" rx="1.5" fill="#c3d7ff"/>`,
    mouth:`<path stroke="#c3d7ff" stroke-width="2.1" fill="none" d="M36.5 36.8h9.2"/>`,
    accent:`<path stroke="#83a4f4" stroke-width="1.4" d="M75 36l4-2M75 40h4"/>`
  },
  proud:{
    tilt:0,
    eyes:`<path stroke="#c3d7ff" stroke-width="2.2" fill="none" d="M28.8 28.5c2.2 2.4 5 2.4 7.2 0M46.2 28.5c2.2 2.4 5 2.4 7.2 0"/>`,
    mouth:`<path stroke="#c3d7ff" stroke-width="2.1" fill="none" d="M35.2 35.8c3.8 4 7.8 4 11.8 0"/>`,
    accent:`<path fill="#2653cb" d="M73 14l1 2.4 2.5.3-1.8 1.7.4 2.5-2.1-1.2-2.1 1.2.4-2.5-1.8-1.7 2.5-.3z"/>`
  }
};
const ALIAS={greeting:'happy',idle:'happy',responding:'proud'};

export function mascot(w=50,state='happy'){
  const key=ALIAS[state]||state;
  const f=FACES[key]||FACES.happy;
  const h=Math.round(w*76/83);
  return `<svg width="${w}" height="${h}" viewBox="0 0 83 76" fill="none" stroke="#2653cb" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path stroke-width="3.95" d="M28.4 56.1C22.6 59.8 17.9 59 14.2 53.7"/><circle cx="14.2" cy="53.7" r="3.64" fill="#dfe8ff" stroke-width="1.42"/>
<g class="arm wave"><path stroke-width="3.95" d="M53.7 58.5C61.6 57.9 67.7 52.1 71.9 41.1"/><circle cx="71.9" cy="41.1" r="3.64" fill="#dfe8ff" stroke-width="1.42"/></g>
<g transform="rotate(${f.tilt} 41.1 38)">
  <path stroke-width="2.37" d="M41.1 14.2V7.9"/><circle cx="41.1" cy="7.5" r="2.77" fill="#2653cb" stroke="none"/>
  <rect x="26.3" y="48.8" width="29.6" height="15.8" rx="6.5" fill="#dfe8ff" stroke-width="1.97"/>
  <path stroke="none" fill="#fff" d="M27.6 54.5c0-2.6 1.6-3.9 4.8-3.9h17.4c3.2 0 4.7 1.3 4.7 3.9v2.4c0 2.9-1.5 4.3-4.7 4.3H32.4c-3.2 0-4.8-1.4-4.8-4.3z"/>
  <circle cx="41.1" cy="57.3" r="2.17" fill="#2653cb" stroke="none"/>
  <g fill="#2653cb" stroke="none"><rect x="9.5" y="26.1" width="7.9" height="11.8" rx="3.55"/><rect x="64.8" y="26.1" width="7.9" height="11.8" rx="3.55"/></g>
  <path stroke="#dfe8ff" stroke-width="1.18" d="M11.85 29.6v2.8M70.3 29.6v2.8"/>
  <rect x="15.2" y="14.4" width="51.75" height="34.4" rx="9.5" fill="#dfe8ff" stroke-width="1.97"/>
  <g stroke="none">
    <path fill="#fff" d="M24.9 15.4h32.4c5.8 0 8.7 2.9 8.7 8.7V34c0 7.1-3.6 11.4-11.5 11.4H27.6c-7.9 0-11.4-4.3-11.4-11.4v-9.9c0-5.8 2.9-8.7 8.7-8.7z"/>
    <rect x="20.5" y="19.75" width="41.1" height="23.7" rx="6.7" fill="#17294e"/>
    ${f.eyes}${f.mouth}
  </g>
</g>
<g>${f.accent}</g></svg>`;
}
