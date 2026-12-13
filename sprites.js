// Lilybound • pond miniatures. Paint in layers, without IDs or shared SVG definitions.
(() => {
  'use strict';
  const svg = art => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  const mirror = art => art + `<g transform="translate(100 0) scale(-1 1)">${art}</g>`;
  const spot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

  // A curled rim, two planes of leaf tissue, and a cleft running to the stem.
  const blade = 'M92 31C96 35 97 42 97 48C97 61 90 73 78 80Q68 87 57 87Q54 87 51 89C32 90 15 81 8 67Q3 58 3 48C3 38 7 29 14 23Q17 22 18 19C28 10 42 7 53 8Q68 8 77 15Q79 17 76 20Q65 31 54 46Q73 39 88 31Q91 29 92 31Z';
  const dew = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cy="1.7" rx="5.6" ry="4.6" fill="#125640" opacity=".45"/>
    <circle r="5" fill="#268f74"/>
    <circle cy="-.4" r="4.5" fill="#83e4c3"/>
    <path d="M-4 .6Q.2 2 4-2C5.6 2-1.4 7-4 .6" fill="#c0f8cf"/>
    <ellipse cx="-1.6" cy="-2" rx="2" ry="1.5" fill="#fffef1"/>
    ${spot(2, 1.6, .85, '#fff')}
  </g>`;

  function leaf(underside) {
    const [edge, face, light, rim] = underside
      ? ['#208265', '#36ae79', '#62cd88', '#a1e9a0']
      : ['#3c9954', '#65bc58', '#93d75e', '#daf486'];
    return `
      <path d="${blade.replace('54 46', '50 47')}" fill="#105b49" stroke="#0a4540" stroke-width="2.6" transform="translate(0 4)"/>
      <path d="M13 74Q28 90 51 89Q71 88 87 73Q77 88 54 91Q29 94 13 74" fill="#26885b"/>
      <path d="${blade}" fill="${edge}" stroke="#174f3e" stroke-width="1.75"/>
      <path fill="${face}" d="M92 31Q95 37 94 46Q94 68 69 79Q54 85 38 82Q6 76 4 49C3 40 8 28 14 23Q17 22 18 19C28 10 42 7 53 8Q68 8 77 15Q79 17 76 20L54 46Q74 39 88 31Q91 29 92 31"/>
      <path fill="${light}" d="M4 47Q5 32 16 23L19 19Q34 5 58 9Q70 10 77 16Q78 18 75 20Q62 33 54 46Q73 39 90 31Q90 44 74 52Q67 55 61 56Q32 69 10 60Q5 56 4 47"/>
      <path fill="${rim}" d="M5 45Q6 32 16 23Q18 22 19 19Q34 6 56 9Q66 9 76 16Q58 8 41 14Q12 20 5 45"/>
      <path fill="${rim}" d="M51 48Q70 41 88 31Q92 29 93 35Q91 33 88 35Q65 46 51 48"/>
      <path fill="#194f3a" opacity=".21" d="M49 47Q51 29 56 16Q51 36 51 47Z M48 47Q39 24 30 20Q40 25 50 45Z M47 48Q29 34 14 35Q30 33 49 46Z M47 49Q29 50 13 62Q30 48 47 47Z M49 50Q41 58 32 77Q38 59 47 49Z M51 49Q56 63 54 80Q53 60 49 50Z M53 49Q69 57 77 70Q64 55 51 51Z M55 48Q73 45 89 51Q74 47 54 50Z"/>
      <path d="M30 52L23 48M33 38L28 31M40 30L41 23M42 57L34 61M64 56L74 57M53 61L60 71" fill="none" stroke="#205c3d" stroke-width="1.1" opacity=".17"/>
      <path fill="${rim}" opacity=".6" d="M47 48Q32 46 18 54Q31 48 47 49M46 50Q37 57 33 68Q40 56 46 52M49 51Q50 61 54 74Q52 58 49 51M53 52Q65 62 72 65Q63 56 53 52M47 46Q41 34 28 31Q39 36 47 46"/>
      <ellipse cx="49" cy="49" rx="5.2" ry="3.1" fill="#4f9c50"/>
      <path d="M44 49Q47 53 54 49Q51 55 44 49" fill="${rim}" opacity=".6"/>
      <path fill="${rim}" d="M12 64Q20 75 39 82Q19 78 12 64M62 83Q80 76 90 64Q80 80 62 83" opacity=".62"/>
      <g fill="#f6ffad">
        <path d="M15 32Q18 24 23 23Q26 23 23 26L17 33Q14 35 15 32"/>
        <path d="M26 21Q28 17 34 17Q35 19 28 21Z"/>
        ${spot(12, 38, 1.35, '#effba1')}${spot(66, 17, 1.45, '#d3ef82')}
      </g>
      <g fill="#206748" opacity=".32">
        <ellipse cx="72" cy="72" rx="2.6" ry="1.5"/><ellipse cx="78" cy="68" rx="1.45" ry="1.2"/>
        <circle cx="18" cy="56" r="1.4"/><circle cx="22" cy="55" r=".85"/>
      </g>
      ${underside ? '' : dew(23, 65, .99) + dew(31, 69, .45) + dew(62, 23, .57)}
    `;
  }
  const green = leaf(false);
  const pad = svg(green);
  const double = svg(`
    <g transform="translate(100 22) scale(-.82 .82)">${leaf(true)}</g>
    <g transform="translate(.3 -3.6) scale(.82)">
      <path d="${blade}" fill="#073d38" opacity=".42" transform="translate(2 8)"/>
      ${green}
    </g>`);

  // The frog's silhouette stays dark against a leaf; only the eye hoods break the crown.
  const ink = '#103e32';
  const hindFeet = mirror(`
    <path d="M32 59C15 50 2 64 10 78Q1 79 3 84Q4 87 13 86C8 92 15 95 21 91Q27 95 37 86Z" fill="#62bd3f" stroke="${ink}" stroke-width="2.8"/>
    <path d="M10 74Q7 59 23 59Q14 63 15 74Q14 78 10 74" fill="#a5dd35"/>
    <path d="M11 70Q10 64 16 63Q13 65 11 70" fill="#ecfd82"/>
    <path d="M8 82L14 81M16 88L21 85" fill="none" stroke="#deef54" stroke-width="4"/>
    <path d="M17 79Q16 66 27 68L31 87L18 90Q26 83 17 79" fill="#239051"/>
  `);
  const hands = mirror(`
    <path d="M25 66Q23 73 26 82C16 85 19 92 26 90C24 96 32 98 35 92C42 98 47 92 41 86Q37 81 39 73" fill="#86cf36" stroke="${ink}" stroke-width="2.7"/>
    <path d="M27 68Q26 75 30 83Q35 85 36 81L36 72Z" fill="#b5e945"/>
    <path d="M29 73Q28 78 31 80Q29 76 31 74" fill="#eeff93"/>
    <path d="M24 87L28 85M31 91L32 87M39 90L37 87" stroke="#edf66a" stroke-width="4.6" fill="none"/>
  `);
  const eye = `
    <ellipse cy="1" rx="15.3" ry="15.7" fill="#57932c"/>
    <ellipse rx="15" ry="15.2" fill="#fffbd6"/>
    <ellipse cx="1.3" cy="-.1" rx="11.8" ry="12.6" fill="#18312c"/>
    <path d="M-8 4Q1 9 11 3C10 11-4 15-8 4" fill="#98612e"/>
    <path d="M-5 8Q1 11 9 7Q4 14-5 8" fill="#ffb84d"/>
    <ellipse cx="1.6" cy="-1.8" rx="9.8" ry="10.1" fill="#101f29"/>
  `;
  const frog = svg(`
    ${hindFeet}
    <path d="M24 51C9 78 25 91 50 91S91 78 76 51Z" fill="#46ac40" stroke="#256b36" stroke-width="2.1"/>
    <path d="M35 88Q50 94 65 88" fill="none" stroke="${ink}" stroke-width="3.2"/>
    <ellipse cx="50" cy="74" rx="20" ry="15" fill="#ffde73"/>
    <ellipse cx="50" cy="80" rx="13" ry="6.7" fill="#fff6b3"/>
    ${hands}
    <path d="M49 73C23 73 7 65 7 49Q7 41 10 35C3 13 26-6 43 12Q46 15 47 18Q50 17 53 18C65-6 98 8 90 35Q94 42 93 49C93 65 75 73 49 73Z" fill="#63bc32" stroke="${ink}" stroke-width="3"/>
    <path d="M10 43Q10 40 13 34C6 12 30-2 44 16L46 20Q50 19 54 20C66-3 95 10 87 35Q92 48 86 54C77 65 23 65 14 55Q10 51 10 43" fill="#a7df35"/>
    <path d="M16 19C24 4 39 10 44 21Q50 20 56 21Q60 10 72 10Q85 11 87 26C77 21 65 31 61 38Q50 44 39 38Q23 22 16 19" fill="#c1f14b"/>
    <path d="M13 52C18 59 28 54 37 53Q50 51 63 53C72 54 82 59 87 52C84 76 16 76 13 52" fill="#f7ec86"/>
    <path d="M24 58Q50 51 76 58Q72 68 50 68T24 58" fill="#fff6ae"/>
    ${mirror(`
      <path d="M15 22Q18 11 29 10Q33 11 29 13Q21 14 17 23Q14 26 15 22" fill="#eeffac"/>
      <g transform="translate(29 30)">${eye}</g>
      <ellipse cx="21.5" cy="50.5" rx="8.1" ry="4.9" fill="#ff9271"/>
      <path d="M18 51L19 49M23 52L24 50" stroke="#ffd092" stroke-width="1.9"/>
      <ellipse cx="45.9" cy="44.4" rx="1.45" ry="1.95" fill="#39782f" transform="rotate(-25 45.9 44.4)"/>
    `)}
    ${[28.7, 69].map(x => `<g transform="translate(${x} 28)" fill="#fff">
      <circle cx="-2.5" cy="-2.6" r="4.2"/><circle cx="5.2" cy="2.9" r="2"/>
    </g>`).join('')}
    <path d="M37.8 51Q50 54.9 62.2 51C60 64 40 64 37.8 51Z" fill="#602e2a" stroke="#303321" stroke-width="2.4"/>
    <path d="M42.5 56.7Q50 53.1 57.5 56.7Q50 63 42.5 56.7" fill="#ff886d"/>
    <path d="M35.7 51.3L38.5 49.7M64.3 51.3L61.5 49.7" stroke="#303321" stroke-width="2.3"/>
    ${spot(48, 26, 1.55, '#edfa8f')}${spot(52, 28, 1, '#edfa8f')}
  `);

  // A warm lantern with pearly wings. The glow is part of the SVG, not a CSS filter.
  const halo = Array.from({ length: 22 }, (_, i) => {
    const r = 50 - i;
    const alpha = (.006 + .00023 * i * i).toFixed(3);
    return `<ellipse cx="50" cy="57" rx="${r}" ry="${(r * .85).toFixed(2)}" opacity="${alpha}"/>`;
  }).join('');
  const bug = svg(`
    <g fill="#ffdf24">${halo}</g>
    ${mirror(`
      <path d="M39 44C42 23 13 7 6 23C-1 38 17 54 36 53Z" fill="#96dbca" stroke="#31524a" stroke-width="2.4"/>
      <path d="M36 46C36 28 15 14 9 24C4 32 14 45 36 46" fill="#fffbd5"/>
      <path d="M12 30Q21 28 33 43Q22 36 12 30" fill="#c9eace"/>
      <path d="M47 32Q47 21 37 15" fill="none" stroke="#443428" stroke-width="3.6"/>
      ${spot(36, 14, 3.7, '#503322')}${spot(35.6, 13, 1.8, '#fff097')}
    `)}
    <ellipse cx="50" cy="35" rx="17" ry="14" fill="#443129"/>
    <path d="M38 30Q46 16 61 27Q47 23 38 30" fill="#ad6e36"/>
    ${mirror(spot(43, 30, 2.5, '#fff6b0'))}
    ${spot(50, 61, 28.4, '#99511e')}${spot(50, 60, 26.2, '#ffab16')}
    ${spot(50, 58, 23.7, '#ffda27')}${spot(50, 56.7, 20.8, '#ffed51')}
    ${spot(50, 56, 17.7, '#fff88a')}${spot(50, 55.5, 14.1, '#fffcc0')}${spot(50, 55.5, 10.1, '#fffed8')}
    <path d="M31 58Q31 45 45 42Q52 42 47 46Q38 48 35 58Q32 62 31 58" fill="#fff"/>
    ${spot(36.5, 65, 2.5, '#fff')}
    <path d="M47 81Q61 80 70 67Q65 82 47 81" fill="#fff48b"/>
  `);

  // The blossom is seen just above the waterline. Each petal turns from a
  // blackberry shadow into coral, with a pale peach edge facing the moon.
  const lotus = svg(`
    <g stroke="#9f3256" stroke-width="1.8" fill="#e4406e">
      ${mirror(`
        <path d="M48 72Q14 65 11 27Q31 28 40 38Q31 23 33 14Q51 23 55 46Z"/>
        <path d="M50 80Q22 89 5 72Q20 58 43 61Z"/>
      `)}
      <path d="M50 5C32 20 29 39 50 60C72 39 68 21 50 5Z" fill="#ff8596"/>
    </g>
    <path d="M50 7Q34 24 41 44Q51 51 59 40Q68 24 50 7" fill="#ffb9ad"/>
    <path d="M50 7Q38 22 40 31Q43 20 51 14Q58 20 61 29Q61 18 50 7" fill="#fff1cf"/>
    <path d="M50 15Q53 31 56 34L50 46L45 35Z" fill="#ff878a"/>
    ${mirror(`
      <path d="M13 29Q36 31 46 56Q23 64 13 29" fill="#ff7784"/>
      <path d="M13 28Q32 30 38 42Q27 34 18 34L24 48Q16 42 13 28" fill="#ffcfb8"/>
      <path d="M50 55C34 54 22 39 25 16Q44 20 50 46" fill="#ff8196" stroke="#cb3b63" stroke-width="1.4"/>
      <path d="M26 17Q44 24 48 39Q37 36 30 24Q29 32 33 40Q26 35 26 17" fill="#ffcfbe"/>
      <path d="M26 17Q34 19 39 25L29 22L28 29Q25 24 26 17" fill="#fff4d7"/>
      <path d="M33 29Q41 43 47 45L44 51Q37 46 33 29" fill="#ee527b"/>
      <path d="M2 47C22 38 40 49 50 67C32 77 10 72 2 47Z" fill="#f3567d" stroke="#a43259" stroke-width="1.8"/>
      <path d="M3 47Q32 41 44 62Q24 65 3 47" fill="#ff8e96"/>
      <path d="M3 47Q22 42 35 52Q21 49 11 50L19 60Q9 55 3 47" fill="#ffdbbc"/>
      <path d="M9 72Q21 65 39 70L47 78Q24 85 9 72" fill="#f57289"/>
      <path d="M7 72Q16 68 22 69L14 72Q21 77 30 78Q18 79 7 72" fill="#ffb2a0"/>
    `)}
    <ellipse cx="50" cy="54" rx="22.5" ry="14.5" fill="#d43967"/>
    <ellipse cx="50" cy="54" rx="18" ry="12.5" fill="#ff8a23"/>
    ${mirror(`
      <path d="M42 57L30 47M45 54L37 40M48 50L45 37" stroke="#ffa827" stroke-width="3"/>
      ${spot(30, 47, 3.5, '#ffd74b')}${spot(37, 41, 3.8, '#ffe863')}${spot(45, 38, 3.2, '#fff38b')}
    `)}
    <ellipse cx="50" cy="52" rx="14.3" ry="10.5" fill="#ffdc37"/>
    <ellipse cx="49.5" cy="49.8" rx="10.8" ry="7.2" fill="#fff073"/>
    <path d="M42 49Q46 42 54 46Q47 46 42 49" fill="#fffde2"/>
    ${spot(45, 51, 1.25, '#e98c26')}${spot(51, 48, 1.5, '#e98c26')}${spot(56, 51, 1.25, '#f6a020')}${spot(51, 55, 1.2, '#f6a020')}
    ${mirror(`
      <path d="M51 69C34 55 29 61 13 54C17 79 38 89 52 76Z" fill="#ff7288" stroke="#c13760" stroke-width="1.6"/>
      <path d="M14 55C30 62 37 56 49 68Q34 63 21 61Q27 72 39 77Q25 75 14 55" fill="#ffbaa7"/>
      <path d="M14 55Q21 59 34 60L20 60L23 67Q17 63 14 55" fill="#fff0cb"/>
      <path d="M51 73Q37 67 22 86Q39 95 51 82" fill="#f45c7a" stroke="#aa3057" stroke-width="1.6"/>
      <path d="M23 86Q34 70 47 74L30 84Q32 87 40 87Q33 90 23 86" fill="#ffad9e"/>
    `)}
    <path d="M50 61C36 64 34 80 50 95C66 81 65 65 50 61Z" fill="#ff8492" stroke="#c43761" stroke-width="1.7"/>
    <path d="M50 64C40 66 39 78 50 94Q63 81 57 70Q56 84 51 86Q46 78 50 64" fill="#ffb8aa"/>
    <path d="M42 76Q44 85 50 88Q55 85 59 78Q56 88 50 94Q43 87 42 76" fill="#ffe0bc"/>
  `);

  globalThis.Art = { pad, frog, bug, lotus, double };
})();
