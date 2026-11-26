/* Releases and changelog. One entry per change; newest version first.
   Categories: mechanics, items, evolutions, stats, moves, abilities, encounters, trainers, story, qol.
   spoiler: true = hidden in blind mode. Source: hg_dev hg_doc/IMPLEMENTED_CHANGES.md. */
window.JRH_RELEASES = [
  // patch: path of the .bps file (made from a clean US HeartGold ROM), null while not released
  { version: 'v0.1 Beta', date: null, status: 'in development', patch: null, file: 'Jays-Romhack-v0.1-Beta.nds' }
];

window.JRH_CHANGELOG = [
  { version: 'v0.1 Beta', category: 'items', target: 'Apricorn Lures',
    text: 'New: 18 type lures. Kurt mixes two Apricorns into a lure; your next wild encounter has a 75% chance to be that type (normal odds within the type).' },
  { version: 'v0.1 Beta', category: 'mechanics', target: 'Kurt',
    text: 'Kurt no longer makes Apricorn balls. His Apricorn screen opens twice to mix lures; the amount you pick is the number of lures.' },
  { version: 'v0.1 Beta', category: 'mechanics', target: 'Level caps',
    text: 'Level caps rise at story points: Lv 7 after getting your starter, Lv 9 after the first rival fight, Lv 10, Lv 12 and Lv 15 later in chapter 1. The Trainer Card shows the current cap.' },
  { version: 'v0.1 Beta', category: 'mechanics', target: 'Starter generation',
    text: 'Prof. Elm asks which generation (1–9) your starter should come from.' },
  { version: 'v0.1 Beta', category: 'trainers', target: 'Rival', spoiler: true,
    text: 'Your rival always picks the Gen 3 starter with the type advantage over yours.' },
  { version: 'v0.1 Beta', category: 'items', target: 'Golden Repel',
    text: 'New key item: toggles all wild encounters on or off. Can be registered to Y.' },
  { version: 'v0.1 Beta', category: 'items', target: 'Golden Candy',
    text: 'New: a reusable Rare Candy that is never used up.' },
  { version: 'v0.1 Beta', category: 'mechanics', target: 'Puzzle Room',
    text: 'The three upstairs counters in every Pokémon Center became the Puzzle Room: Puzzle Master (stamps), Coin Keeper (Silver Coins) and a service counter.' },
  { version: 'v0.1 Beta', category: 'qol', target: 'Trainer Card',
    text: 'The back of the Trainer Card shows level cap, puzzle stamps, bosses defeated and Silver Coins earned.' },
  { version: 'v0.1 Beta', category: 'qol', target: 'National Pokédex',
    text: 'The National Pokédex is always on.' },
  { version: 'v0.1 Beta', category: 'evolutions', target: 'Cubone',
    text: 'Evolves into Alolan Marowak at Lv 28 at night.' },
  { version: 'v0.1 Beta', category: 'evolutions', target: 'Koffing',
    text: 'Evolves into Galarian Weezing at Lv 35.' },
  { version: 'v0.1 Beta', category: 'evolutions', target: 'Mime Jr.',
    text: 'Evolves into Galarian Mr. Mime when leveling up while knowing Mimic.' },
  { version: 'v0.1 Beta', category: 'evolutions', target: 'Galarian Linoone',
    text: 'Evolves into Obstagoon at Lv 35 at night.' },
  { version: 'v0.1 Beta', category: 'evolutions', target: 'Hisuian Qwilfish',
    text: 'Evolves into Overqwil when leveling up while knowing Barb Barrage.' },
  { version: 'v0.1 Beta', category: 'mechanics', target: 'Deoxys',
    text: 'The Meteorite changes Deoxys’ form, also in battle.' },
  { version: 'v0.1 Beta', category: 'stats', target: 'EVs',
    text: 'Effort Values are removed. Stats come from base stats, IVs, nature and level only.' }
];
