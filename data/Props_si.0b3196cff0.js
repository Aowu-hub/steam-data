// 🗂️ FAMILY si START — 🧺 Sortopus items: 🔗 LINKED (the 🧊 Sortopus Items chat owns SortopusItems.html + _<world> parts; nothing copied). PR.make('si-sea', {id: 'pail', traits: {colour: 'blue'}}) · PR.ids('si-sea')
window.ThreeProps.family('si', P => {
  const W = (w, file, name, tags, story) => P.link('si-' + w, {name, tags: tags + ' sortopus', size: [1, 1, 1], story, kit: 'SortopusItems', world: w, file, by: '🧊 Sortopus Items (linked, 3d-pr3)'});
  W('sea', 'SortopusItems_sea', '🌊 beach + tide-pool items, trash, shells', 'beach sea shell toy trash bottle can', 'Tide Pool Shop');
  W('laundry', 'SortopusItems_laundry', '👕 clothes, socks + laundry targets', 'laundry clothes sock shirt cloth', 'wash day');
  W('market', 'SortopusItems_market', '🛒 market food, jars + daily things (_daily too)', 'market food fruit shop daily kitchen', 'the market shelf');
  W('toys', 'SortopusItems_toys', '🧸 toys: blocks, car, doll, teddy, puzzles', 'toy block car doll teddy puzzle', 'the toy box');
  W('home', 'SortopusItems_home', '🏠 home things: kettle, book, hammer, specs', 'home kettle book tool room', 'tidy the house');
  W('space', 'SortopusItems_space', '🚀 space cargo: crates, fuel, food pouch, moon rock', 'space rocket cargo crate fuel moon', 'the Moon Base bay');
});
// 🗂️ FAMILY si END
