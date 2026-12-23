// 🗂️ FAMILY so START — 🐙 Sortopus souvenirs + the Memory Shelf (driftwood, Tide Pool Shop) · from 🐙 SortopusReopen sort-b4c (3d-pr3b; its own copy skips once FAM.so is here)
window.ThreeProps.family('so', P => {
  const {bev, lathe, rod, tube, lash, wear, tone} = P;
  /* 🐚 Hermy's spare shell — a turban shell standing on its mouth side, 3 whorls, painted bands, a pale lip */
  P.add('so-shell1', {solid: false, name: 'Hermy\'s spare shell (turban shell)', tags: 'shell hermit crab beach sea souvenir sortopus', kind: 'hero', size: [0.3, 0.3, 0.34], story: 'the hermit crab moves house all the time — this one is for your shelf', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, prof = [[0, 0], [0.11, 0], [0.145, 0.035], [0.15, 0.08], [0.125, 0.12], [0.13, 0.15], [0.115, 0.185], [0.085, 0.21], [0.09, 0.235], [0.065, 0.27], [0.035, 0.31], [0.012, 0.335], [0, 0.34]];
    b.surf('none').finish('gloss'); b.paintV(lathe(prof, 16, 2), wear('#F0C58A', {foot: 0.05, top: 0.15, bands: [[0.1, 0.14, '#D98447'], [0.2, 0.235, '#D98447'], [0.29, 0.31, '#C9733E']]}), x.M());
    b.paintV(new T.SphereGeometry(0.07, 12, 8), wear('#F6DDB4', {foot: 0, top: 0.1}), x.M(0.0, 0.055, 0.115, 0, 0, 0, 1.2, 0.75, 0.55)); });
  /* 🧶 Moji's yarn ball — a round ball with 5 wraps going different ways + a loose strand the cat pulled out */
  P.add('so-yarn1', {solid: false, name: 'Moji\'s yarn ball (wraps + loose strand)', tags: 'yarn ball wool cat laundry souvenir sortopus', kind: 'hero', size: [0.38, 0.3, 0.29], story: 'Granny Mali\'s cat Moji played with it on laundry day', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, C = '#C2547E', R0 = 0.14;
    b.surf('knit').finish('matte'); b.paintV(new T.SphereGeometry(R0, 16, 10), wear(C, {foot: 0.12, top: 0.18}), x.M(0, R0, 0));
    [[0, 0, 0], [0.16, 0, 0], [1.2, 0.3, 0], [1.36, 0.3, 0], [0.4, 1.1, 0.6], [0.4, 1.26, 0.6], [-0.9, 0.2, 1.3], [1.57, 0.9, 0.2]].forEach(([rx, ry, rz], i) => b.paintV(new T.TorusGeometry(R0 * 0.98, 0.012, 4, 18), wear(tone(C, i % 2 ? -0.07 : 0.05), {foot: 0, top: 0.12}), x.M(0, R0, 0, rx, ry, rz)));
    b.paintV(tube([[0.1, 0.06, 0.08], [0.17, 0.012, 0.11], [0.22, 0.012, 0.02], [0.21, 0.012, -0.06]], 0.012, 12, 5), wear(C, {foot: 0, top: 0.1}), x.M()); });
  /* 🪧 Nok's painted sign — a little board on a stick in a sand mound, painted by a kid: sun · hill · 3 colour stripes */
  P.add('so-sign1', {solid: false, name: 'Nok\'s painted sign (board on a stick)', tags: 'sign board painted kid market souvenir sortopus', kind: 'small', size: [0.36, 0.13, 0.53], story: 'Nok painted it for Uncle Kaeng\'s market opening', by: 'sortopus sort-b4c'}, x => {
    const {b, T, pal} = x;
    b.paintV(P.mound(0.07, 0.04, 10), wear('#D8BE8C', {foot: 0, top: 0.1}), x.M());
    b.paintV(rod(0.36, 0.018, 8), wear(pal.woodDry, {foot: 0.1, top: 0.1}), x.M(0, 0.0, 0));
    b.paintV(bev(0.36, 0.24, 0.035, 0.012), wear('#E9DDBF', {foot: 0, top: 0.1}), x.M(0, 0.41, 0.012));
    b.surf('none'); b.add(new T.CylinderGeometry(0.045, 0.045, 0.012, 14), '#D9AE3A', x.M(-0.1, 0.46, 0.034, Math.PI / 2, 0, 0));   /* the sun */
    b.add(new T.CylinderGeometry(0.11, 0.11, 0.012, 16, 1, false, 0, Math.PI), '#6E9A45', x.M(0.0, 0.315, 0.034, Math.PI / 2, Math.PI / 2, 0));   /* a hill (half disc) */
    ['#B5473A', '#3E6E8E', '#C9A43A'].forEach((c, i) => b.add(new T.BoxGeometry(0.13, 0.018, 0.008), c, x.M(0.09, 0.5 - i * 0.03, 0.034, 0, 0, (i - 1) * 0.12)));   /* 3 kid paint strokes, a bit crooked */
    b.surf('auto'); b.paintV(lash(0.02, 2, 0.008), wear(pal.rope, {foot: 0, top: 0}), x.M(0, 0.3, 0)); });
  /* 🥁 Tik's drum — a round wooden drum, cream skin, rim rings, zig-zag cords, two sticks resting on top */
  P.add('so-drum1', {solid: false, name: 'Tik\'s toy drum (with 2 sticks)', tags: 'drum toy music sticks toy room souvenir sortopus', kind: 'hero', size: [0.31, 0.31, 0.25], story: 'Tik drums Bobo to sleep in the toy room', by: 'sortopus sort-b4c'}, x => {
    const {b, T, pal} = x, H = 0.2;
    b.surf('none').finish('gloss'); b.paintV(lathe([[0, 0], [0.12, 0], [0.135, 0.02], [0.142, 0.1], [0.135, 0.18], [0.13, H], [0, H]], 18, 2), wear('#B5473A', {foot: 0.08, top: 0.1}), x.M());
    b.add(new T.CylinderGeometry(0.131, 0.131, 0.012, 20), '#E9DDBF', x.M(0, H + 0.004, 0));
    [0.012, H - 0.004].forEach(y => b.add(new T.TorusGeometry(0.136, 0.012, 4, 22), '#D9AE3A', x.M(0, y, 0, Math.PI / 2, 0, 0)));
    const z = []; for(let i = 0; i <= 12; i++){ const a = i / 12 * Math.PI * 2, y = i % 2 ? 0.03 : H - 0.03; z.push([Math.cos(a) * 0.145, y, Math.sin(a) * 0.145]); } b.add(tube(z, 0.006, 48, 4), '#EDE3CC', x.M());
    b.surf('auto').finish('auto'); [[0.05, 0.5], [-0.04, -0.4]].forEach(([dz, ry]) => b.paintV(rod(0.26, 0.012, 6, 0.8), wear(pal.woodDry, {foot: 0, top: 0.15}), x.M(-0.12, H + 0.022, dz, 0, ry, -Math.PI / 2 + 0.06))); });
  /* 🦴 Biscuit's bone — a chunky chew bone lying down (rod + 4 knobs) */
  P.add('so-bone1', {solid: false, name: 'Biscuit\'s chew bone', tags: 'bone dog puppy chew moving day souvenir sortopus', kind: 'small', size: [0.38, 0.16, 0.09], story: 'Biscuit the puppy carried it to the new house', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, C = '#F6E8C8';
    b.surf('none').finish('satin'); b.paintV(lathe([[0.046, 0], [0.034, 0.05], [0.029, 0.13], [0.034, 0.21], [0.046, 0.26]], 12, 1), wear(C, {foot: 0, top: 0.15}), x.M(-0.13, 0.045, 0, 0, 0, -Math.PI / 2));
    [[-0.145, -0.035], [-0.145, 0.035], [0.145, -0.035], [0.145, 0.035]].forEach(([px, pz]) => b.paintV(new T.SphereGeometry(0.047, 11, 7), wear(tone(C, -0.02), {foot: 0, top: 0.2}), x.M(px, 0.047, pz))); });
  /* 🔩 Zippo's spare bolt — standing on its hex head, threads, a nut halfway up, one yellow paint dab (the dock's colour) */
  P.add('so-bolt1', {solid: false, name: 'Zippo\'s spare bolt + nut', tags: 'bolt nut metal robot space dock souvenir sortopus', kind: 'small', size: [0.15, 0.16, 0.29], story: 'Zippo the robot keeps a spare bolt for Captain Dao\'s rocket', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, ST = '#A9B6C4'; b.surf('none').finish('metal');
    b.paintV(new T.CylinderGeometry(0.075, 0.08, 0.055, 6), wear(ST, {foot: 0.2, top: 0.25}), x.M(0, 0.0275, 0));
    b.paintV(rod(0.24, 0.03, 10), wear(tone(ST, 0.05), {foot: 0, top: 0.2}), x.M(0, 0.05, 0));
    for(let i = 0; i < 6; i++) b.add(new T.TorusGeometry(0.031, 0.006, 3, 12), tone(ST, -0.06), x.M(0, 0.17 + i * 0.018, 0, Math.PI / 2, 0, 0));
    b.paintV(new T.CylinderGeometry(0.052, 0.052, 0.04, 6), wear('#7D8894', {foot: 0, top: 0.2}), x.M(0, 0.12, 0, 0, 0.3, 0));
    b.add(new T.SphereGeometry(0.022, 8, 6), '#D9B23A', x.M(0.055, 0.035, 0.03, 0, 0, 0, 1, 0.5, 1)); });
  /* 🗄️ the Memory Shelf — driftwood the storm washed up, 3 × 2 cubbies, rope-lashed corners, a paper name tag under each cubby */
  P.add('so-memshelf1', {name: 'Memory Shelf (driftwood, 3 × 2 cubbies)', tags: 'shelf cubby driftwood beach shop memory souvenir sortopus set', kind: 'set', size: [2.2, 0.48, 1.56], story: 'built from storm driftwood; one cubby per friend of the journey', by: 'sortopus sort-b4c'}, x => {
    const {b, V, pal} = x, W = 2.2, D = 0.48, H = 1.56, DW = '#9C8B76', DW2 = '#8A7A66';
    [-1, 1].forEach(s => b.paintV(bev(0.1, H, D, 0.03), wear(tone(DW, V.tone() * 0.5), {foot: 0.15, top: 0.25, story: 'tide', storyH: 0.25}), x.M(s * (W / 2 - 0.05), H / 2, 0, 0, 0, V.lean() * 0.3)));
    [[0.035, 0.07], [0.74, 0.07], [H - 0.04, 0.08]].forEach(([y, t], i) => b.paintV(bev(W, t, D, 0.025), wear(tone(i % 2 ? DW2 : DW, V.tone() * 0.4), {foot: 0, top: 0.3, story: i ? null : 'tide', storyH: 0.08}), x.M(0, y, 0)));
    [0.075, 0.775].forEach(y => [-0.35, 0.35].forEach(dx => b.paintV(bev(0.06, 0.665, D - 0.04, 0.02), wear(DW2, {foot: 0, top: 0.2}), x.M(dx, y + 0.3325, -0.01))));
    b.paintV(bev(W - 0.1, H - 0.06, 0.03, 0.01), wear(tone(DW2, -0.06), {foot: 0.1, top: 0}), x.M(0, H / 2, -D / 2 + 0.02));
    [-1, 1].forEach(s => [0.74, H - 0.04].forEach(y => b.paintV(lash(0.06, 2, 0.016), wear(pal.rope, {foot: 0, top: 0}), x.M(s * (W / 2 - 0.05), y, 0, 0, 0, Math.PI / 2))));
    [0.0, 0.705].forEach(y => [-0.7, 0, 0.7].forEach(dx => b.add(new x.T.BoxGeometry(0.22, 0.06, 0.01), '#E9DDBF', x.M(dx, y + 0.035, D / 2 + 0.006)))); });
});
// 🗂️ FAMILY so END
