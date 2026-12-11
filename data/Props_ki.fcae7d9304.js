// 🗂️ FAMILY ki START — 🏺 kitchen + clay jars (Avateer Island 1: Grandma's kitchen corner, Thai river garden)
window.ThreeProps.family('ki', P => {
  const {lathe, rod, tube, wear, tone, mound, bev, leaf} = P;
  P.add('ki-ong1', {name: 'glazed water jar (โอ่ง) + dipper', tags: 'jar ong clay glaze water kitchen garden thai island1', kind: 'hero', size: [0.94, 0.78, 0.94], story: 'Grandma keeps rain water for the garden', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, st = x.story === undefined ? 'moss' : x.story;
    const prof = [[0, 0], [0.19, 0], [0.25, 0.03], [0.34, 0.17], [0.39, 0.36], [0.37, 0.54], [0.29, 0.67], [0.21, 0.73], [0.205, 0.765], [0.23, 0.79], [0.215, 0.815], [0.185, 0.8], [0.175, 0.75], [0.25, 0.66], [0.33, 0.5], [0.33, 0.3], [0.24, 0.14], [0.12, 0.09], [0, 0.09]];
    b.paintV(lathe(prof, 20, 2), wear(pal.glaze, {foot: 0.16, top: 0.12, speck: 0.03, story: st, storyH: 0.3, dir: [0, -1], bands: [[0.43, 0.48, pal.bandGold], [0.495, 0.51, pal.bandGold]]}), x.M());
    if(x.on('dipper')){ b.paintV(lathe([[0, 0], [0.05, 0.005], [0.075, 0.035], [0.08, 0.06], [0.07, 0.06], [0.065, 0.04], [0, 0.02]], 14, 2), wear('#5B4130', {foot: 0, top: 0.2}), x.M(0.17, 0.79, 0.1, 0.25, 0, -0.5));
      b.paintV(rod(0.38, 0.013, 6), wear(pal.woodDry, {foot: 0, top: 0.2}), x.M(0.19, 0.81, 0.11, 0, 0, -1.25)); }
    if(x.on('water')){ const w = new x.T.Mesh(new x.T.CircleGeometry(0.28, 20), x.WATER); w.renderOrder = -1; x.extra(w, x.M(0, 0.62, 0, -Math.PI / 2, 0, 0)); } });
  P.add('ki-cook1', {name: 'clay cooking pot (หม้อดิน) on a 3-stone hearth', tags: 'pot cook clay hearth fire stones soot kitchen thai island1', kind: 'hero', size: [0.46, 0.63, 0.57], story: 'soot from many suppers', by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V} = x;
    for(let i = 0; i < 3; i++){ const an = i / 3 * Math.PI * 2 + 0.3; b.paintV(bev(0.15, 0.16, 0.13, 0.05), wear(tone(pal.stone, V.tone()), {foot: 0.04, top: 0.1, story: 'soottop', storyH: 0.1}), x.M(Math.cos(an) * 0.16, 0.08, Math.sin(an) * 0.16, V.lean() * 3, an, V.lean() * 3)); }
    b.paintV(mound(0.2, 0.025, 10), wear(pal.ash, {foot: 0, top: 0, speck: 0.12}), x.M(0, -0.005, 0));
    if(x.on('wood')) for(const [dx, dz, ry] of [[-0.03, 0.05, 0.4], [0.05, -0.05, -0.5]]) b.paintV(rod(0.34, 0.025, 6), wear(pal.coal, {foot: 0, top: 0, story: 'soottop', storyH: 0}), x.M(dx, 0.03, dz, Math.PI / 2, ry, 0));
    const prof = [[0, 0], [0.09, 0.005], [0.18, 0.05], [0.23, 0.13], [0.22, 0.22], [0.17, 0.28], [0.175, 0.3], [0.2, 0.32], [0.185, 0.335], [0.155, 0.32], [0.15, 0.28], [0.19, 0.21], [0.19, 0.13], [0.12, 0.06], [0, 0.04]];
    b.paintV(lathe(prof, 18, 2), wear(pal.clay, {y0: 0.16, foot: 0, top: 0.18, story: 'soot', storyH: 0.17}), x.M(0, 0.16, 0));
    if(x.on('lid')) b.paintV(lathe([[0, 0], [0.17, 0], [0.16, 0.02], [0.06, 0.05], [0.04, 0.08], [0, 0.08]], 18, 2), wear(pal.clayDark, {foot: 0, top: 0.2}), x.M(0, 0.485, 0)); });
  P.add('ki-jug1', {name: 'small clay jug, rope handle', tags: 'jug clay water kitchen thai island1', kind: 'small', size: [0.3, 0.3, 0.43], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, prof = [[0, 0], [0.08, 0], [0.12, 0.03], [0.15, 0.12], [0.14, 0.21], [0.09, 0.27], [0.07, 0.32], [0.085, 0.35], [0.075, 0.36], [0.055, 0.34], [0.055, 0.3], [0, 0.3]];
    b.paintV(lathe(prof, 12, 2), wear(pal.clayDark, {foot: 0.1, top: 0.2}), x.M());
    if(x.on('handle')) b.paintV(tube([[0.065, 0.33, 0], [0, 0.42, 0], [-0.065, 0.33, 0]], 0.014, 8, 5), wear(pal.rope, {foot: 0, top: 0.1}), x.M()); });
  P.add('ki-bowls1', {name: 'stack of 3 clay bowls', tags: 'bowl clay stack kitchen island1', kind: 'small', size: [0.27, 0.27, 0.13], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b} = x, prof = [[0, 0], [0.07, 0], [0.1, 0.02], [0.13, 0.06], [0.135, 0.075], [0.12, 0.07], [0.09, 0.035], [0, 0.025]];
    [['#B98A62', 0, 1], ['#A9784F', 0.035, 0.92], ['#C29A6A', 0.068, 0.84]].forEach(([c, y, s]) => x.b.paintV(lathe(prof, 12, 1), wear(c, {foot: 0, top: 0.2}), x.M(0, y, 0, 0, 0, 0, s, s, s))); });
  P.add('ki-basil1', {name: 'clay planter with basil', tags: 'planter pot plant basil herb garden kitchen island1', kind: 'small', size: [0.34, 0.34, 0.27], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, prof = [[0, 0], [0.1, 0], [0.12, 0.02], [0.15, 0.18], [0.17, 0.2], [0.165, 0.215], [0.14, 0.21], [0.125, 0.2], [0, 0.18]];
    b.paintV(lathe(prof, 12, 1), wear(pal.clay, {foot: 0.08, top: 0.25, story: x.story === undefined ? 'moss' : x.story, storyH: 0.12}), x.M());
    b.paintV(mound(0.12, 0.03, 8), wear(pal.soil, {foot: 0, top: 0}), x.M(0, 0.17, 0));
    if(x.on('plant')) for(let i = 0; i < 5; i++){ const an = i * 2.6, r = 0.03 + (i % 3) * 0.025; b.add(leaf(0.09 + (i % 2) * 0.02, 0.06, 0.35), tone(pal.leaf, (i % 3 - 1) * 0.05), x.M(Math.cos(an) * r, 0.19 + (i % 3) * 0.03, Math.sin(an) * r, -0.55 + (i % 3) * 0.15, an + Math.PI / 2, 0)); } });
  P.add('ki-mat1', {name: 'woven mat, red edge stripes', tags: 'mat woven floor rug kitchen picnic island1', kind: 'small', size: [0.8, 0.55, 0.03], story: '', by: '3dkit 3d-pr1'}, x => {
    const {pal} = x, c1 = new x.T.Color(pal.mat), c2 = new x.T.Color(pal.mat2), c3 = new x.T.Color(pal.cloth);
    x.b.paint(new x.T.BoxGeometry(0.8, 0.03, 0.55, 16, 1, 1), (f, g) => { const p = g.attributes.position.array, i = f * 9, gx = Math.round(((p[i] + p[i + 3] + p[i + 6]) / 3 - x.M().elements[12]) / 0.05 + 8.5); return gx === 2 || gx === 13 ? c3 : gx % 2 ? c2 : c1; }, x.M(0, 0.015, 0)); });
  P.add('ki-corner1', {name: "Grandma's kitchen corner (jar · hearth pot · mat · jug · bowls · basil)", tags: 'set kitchen corner jar pot hearth mat garden thai island1', kind: 'set', size: [1.63, 1.43, 0.94], story: "Grandma's garden kitchen", by: '3dkit 3d-pr1'}, x => {
    x.use('ki-ong1', x.M(-0.55, 0, -0.15, 0, 0.3, 0)); x.use('ki-cook1', x.M(0.45, 0, 0.05)); x.use('ki-mat1', x.M(0.1, 0, 0.62));
    x.use('ki-jug1', x.M(-0.12, 0.03, 0.66, 0, 0.5, 0)); x.use('ki-bowls1', x.M(0.27, 0.03, 0.6)); x.use('ki-basil1', x.M(-0.65, 0, 0.6)); });
});
// 🗂️ FAMILY ki END
