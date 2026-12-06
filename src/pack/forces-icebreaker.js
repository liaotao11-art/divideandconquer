/* Divide & Conquer: Indo-Pacific — the Russian icebreakers (arktika)
 *
 * Added 6 Dec 2026. Load after forces-wz7.js (it relies on forces-alaska.js for off-budget groups).
 *
 * The final battle's pack ice (the outline's "The final battle"): two unarmed Russian icebreakers,
 * counted as Red units, arrive at 3:00 and cut lanes through the ice that any side's ships can use
 * and that refreeze an hour later. Russia lends them and fields no fighting units; because they are
 * counted as Red's, Blue and the Grey Team may strike them.
 *
 * They are Project 22220 (the Arktika class), the largest and most powerful icebreakers in service:
 * 173.3 m long, 34 m in the beam, 33,500 tonnes, two reactors and 60 MW, rated to break about 3 m of
 * ice. The Bering Strait's winter ice is first-year ice, mostly 0.5 to 1.5 m, so they move through it
 * at a useful pace. Arktika and Sibir are the pair named in the order of battle.
 *
 * Like the Alaska group, the icebreakers are marked offBudget: they carry no weapons and are part of
 * the level, not of Red's strength budget, which stays at 1,443.
 *
 * The drawing is traced from the plan view of a Project 22220 blueprint: the blunt bow with its anchor
 * windlasses, the bridge block and its mast, the deckhouse with its radomes, lifeboats and cranes, the
 * helideck aft and the towing notch in the stern.
 *
 * Game values are starting estimates. iceSpd is the speed through the Bering Strait's first-year ice
 * while cutting a lane; spd is the open-water speed.
 */
(function (root) {
  const F = root.FORCES;
  if (!F || !F.art) throw new Error('forces-icebreaker.js: load the pack in order; forces-wz7.js first');
  if (F.art.arktika) return;                                        // already loaded

  F.art.arktika = {"kind":"ship","L":173.3,"len":173.3,"beam":34.0,"half":[[86.65,0.0],[86.641,1.075],[86.209,2.15],[85.652,2.923],[83.474,4.922],[79.844,7.389],[75.852,9.718],[71.133,12.045],[67.503,13.479],[62.603,14.912],[58.066,15.848],[54.618,16.386],[53.348,16.403],[51.714,16.744],[48.084,16.753],[47.177,16.931],[-14.346,16.932],[-15.435,16.753],[-31.224,16.752],[-32.132,16.574],[-37.213,16.573],[-38.121,16.395],[-41.932,16.386],[-42.476,16.224],[-44.654,16.207],[-45.199,16.045],[-47.376,16.027],[-47.921,15.865],[-50.28,15.848],[-50.825,15.686],[-52.095,15.669],[-52.64,15.507],[-56.451,15.311],[-57.903,14.97],[-60.443,14.773],[-61.351,14.473],[-62.258,14.415],[-63.529,14.074],[-65.706,13.877],[-66.251,13.715],[-67.703,13.658],[-68.429,13.472],[-69.518,12.681],[-71.877,12.045],[-75.144,10.71],[-77.503,10.611],[-79.681,9.539],[-81.677,8.207],[-82.584,7.789],[-83.492,7.072],[-85.851,4.747],[-86.431,3.942],[-86.65,3.046],[-86.43,2.15],[-85.266,0.358],[-85.225,0.0]],"lines":[[[51.714,-12.363],[51.714,-17.021]],[[-36.669,-12.721],[-36.669,-16.484]]],"parts":[{"k":"deck2","p":[[17.595,-12.363],[-35.398,-12.363],[-36.487,-11.288],[-36.487,11.288],[-35.398,12.363],[17.595,12.363],[18.684,11.288],[18.684,-11.288]]},{"k":"pad","p":[[-47.013,-6.629],[-53.728,-12.542],[-66.614,-12.542],[-73.329,-6.629],[-73.329,6.629],[-66.614,12.542],[-53.728,12.542],[-47.013,6.629]]},{"k":"struct","p":[[51.714,-10.93],[49.536,-12.363],[18.321,-12.363],[18.321,12.363],[49.536,12.363],[51.714,10.93]]},{"k":"struct","p":[[66.414,-4.121],[63.148,-4.121],[62.603,-3.583],[62.603,3.583],[63.148,4.121],[66.414,4.121],[66.959,3.583],[66.959,-3.583]]},{"k":"island","p":[[45.544,-9.855],[43.366,-11.109],[23.403,-11.109],[23.403,11.109],[43.366,11.109],[45.544,9.855]]},{"k":"island","p":[[34.201,-4.479],[34.318,-3.889],[34.653,-3.389],[35.153,-3.054],[35.744,-2.937],[36.334,-3.054],[36.834,-3.389],[37.169,-3.889],[37.286,-4.479],[37.169,-5.07],[36.834,-5.57],[36.334,-5.905],[35.744,-6.022],[35.153,-5.905],[34.653,-5.57],[34.318,-5.07]]},{"k":"island","p":[[34.201,4.479],[34.318,3.889],[34.653,3.389],[35.153,3.054],[35.744,2.937],[36.334,3.054],[36.834,3.389],[37.169,3.889],[37.286,4.479],[37.169,5.07],[36.834,5.57],[36.334,5.905],[35.744,6.022],[35.153,5.905],[34.653,5.57],[34.318,5.07]]},{"k":"island","p":[[-8.629,-7.525],[-8.512,-6.935],[-8.178,-6.434],[-7.677,-6.1],[-7.087,-5.983],[-6.497,-6.1],[-5.996,-6.434],[-5.662,-6.935],[-5.544,-7.525],[-5.662,-8.116],[-5.996,-8.616],[-6.497,-8.95],[-7.087,-9.068],[-7.677,-8.95],[-8.178,-8.616],[-8.512,-8.116]]},{"k":"island","p":[[-8.629,7.525],[-8.512,6.935],[-8.178,6.434],[-7.677,6.1],[-7.087,5.983],[-6.497,6.1],[-5.996,6.434],[-5.662,6.935],[-5.544,7.525],[-5.662,8.116],[-5.996,8.616],[-6.497,8.95],[-7.087,9.068],[-7.677,8.95],[-8.178,8.616],[-8.512,8.116]]},{"k":"hatch","p":[[2.532,-16.126],[-2.55,-16.126],[-3.094,-15.588],[-3.094,-14.334],[-2.55,-13.796],[2.532,-13.796],[3.076,-14.334],[3.076,-15.588]]},{"k":"hatch","p":[[2.532,16.126],[-2.55,16.126],[-3.094,15.588],[-3.094,14.334],[-2.55,13.796],[2.532,13.796],[3.076,14.334],[3.076,15.588]]},{"k":"hatch","p":[[-6.724,-16.126],[-12.168,-16.126],[-12.713,-15.588],[-12.713,-14.334],[-12.168,-13.796],[-6.724,-13.796],[-6.179,-14.334],[-6.179,-15.588]]},{"k":"hatch","p":[[-6.724,16.126],[-12.168,16.126],[-12.713,15.588],[-12.713,14.334],[-12.168,13.796],[-6.724,13.796],[-6.179,14.334],[-6.179,15.588]]},{"k":"bar","p":[[-36.85,-9.855],[-36.754,-9.368],[-36.478,-8.956],[-36.066,-8.681],[-35.58,-8.584],[-35.094,-8.681],[-34.682,-8.956],[-34.406,-9.368],[-34.31,-9.855],[-34.406,-10.341],[-34.682,-10.753],[-35.094,-11.028],[-35.58,-11.125],[-36.066,-11.028],[-36.478,-10.753],[-36.754,-10.341]]},{"k":"bar","p":[[-36.85,9.855],[-36.754,9.368],[-36.478,8.956],[-36.066,8.681],[-35.58,8.584],[-35.094,8.681],[-34.682,8.956],[-34.406,9.368],[-34.31,9.855],[-34.406,10.341],[-34.682,10.753],[-35.094,11.028],[-35.58,11.125],[-36.066,11.028],[-36.478,10.753],[-36.754,10.341]]},{"k":"bar","p":[[-35.58,-10.392],[-14.709,-12.184],[-14.346,-11.467],[-35.58,-9.138]]},{"k":"bar","p":[[-35.58,10.392],[-14.709,12.184],[-14.346,11.467],[-35.58,9.138]]},{"k":"dark","p":[[21.951,-6.629],[19.41,-6.629],[19.047,-6.271],[19.047,6.271],[19.41,6.629],[21.951,6.629],[22.314,6.271],[22.314,-6.271]]},{"k":"dark","p":[[76.396,-3.942],[72.766,-3.942],[72.403,-3.583],[72.403,-2.688],[72.766,-2.329],[76.396,-2.329],[76.759,-2.688],[76.759,-3.583]]},{"k":"dark","p":[[76.396,3.942],[72.766,3.942],[72.403,3.583],[72.403,2.688],[72.766,2.329],[76.396,2.329],[76.759,2.688],[76.759,3.583]]},{"k":"bridge","p":[[45.544,-9.855],[44.818,-10.213],[44.818,10.213],[45.544,9.855]]},{"k":"dark","p":[[-77.14,10.202],[-76.969,10.034],[-77.14,9.771],[-78.047,9.088],[-78.482,8.959],[-79.499,8.01],[-80.407,7.56],[-81.005,6.809],[-81.729,5.554],[-81.949,3.225],[-81.946,-3.583],[-81.771,-4.121],[-81.729,-5.554],[-80.442,-7.525],[-79.499,-8.01],[-78.482,-8.959],[-77.25,-9.675],[-76.969,-10.034],[-77.14,-10.202],[-79.499,-9.012],[-80.044,-8.55],[-81.314,-8.063],[-81.595,-7.525],[-82.222,-6.933],[-82.424,-6.988],[-82.044,-7.525],[-82.222,-7.694],[-82.839,-7.346],[-85.307,-5.09],[-86.086,-4.121],[-86.305,-3.225],[-86.267,-2.329],[-85.435,-1.254],[-84.944,0.0],[-85.435,1.254],[-86.267,2.329],[-86.302,3.583],[-86.086,4.121],[-84.762,5.644],[-82.766,7.399],[-82.222,7.694],[-82.044,7.525],[-82.424,6.988],[-82.222,6.933],[-81.595,7.525],[-81.314,8.063],[-80.044,8.55],[-79.499,9.012]]}],"spots":[{"c":[-60.171,0.0],"r":6.53}],"traced":"Ted's Project 22220 blueprint (the-blueprints.com), plan view, scaled to 173.3 m long and its 34 m beam"};

  // ---- the unit (byId closes over a map built when the pack loaded, so wrap it, as forces-grey-team.js does)
  const unit = {
    id: 'arktika', book: 'new_arktika', name: 'Arktika class', full: 'Project 22220 (Arktika class) nuclear icebreaker',
    side: 'red', nation: 'Russia', kind: 'ship',
    cls: 'Nuclear icebreaker',
    role: 'Cuts lanes through the Bering Strait\u2019s pack ice in the final battle, for any side\u2019s ships to use',
    status: 'In service since 2020: Arktika, Sibir, Ural and Yakutia',
    dims: {len: 173.3, beam: 34.0},
    game: {spd: 22, cruise: 12, iceSpd: 4, range: 'Unlimited (nuclear)', radar: 25, hits: 10},   // the outline: 4 knots in the ice, twice a destroyer's hits,
    load: [], gun: null,
    abil: [
      ['icebreaker', 'Cuts lanes', 'Breaks a lane through the pack ice that any side\u2019s ships can use. It refreezes an hour after it is cut.'],
      ['unarmed', 'Unarmed', 'No weapons at all: it needs escorts and air cover.'],
      ['nuclear', 'Nuclear endurance', 'It never needs to refuel.'],
      ['lent', 'Lent by Russia', 'Crewed by Russia but counted as Red\u2019s, so Blue and the Grey Team may strike it.']
    ]
  };
  F.units.push(unit);
  const byId = F.byId;
  F.byId = id => byId(id) || (id === 'arktika' ? unit : undefined);

  // ---- in Red's order of battle, off the budget
  const red = F.oob.teams.find(t => t.side === 'red');
  if (red && !red.groups.some(g => g.id === 'r-icebreakers')) {
    red.groups.push({
      id: 'r-icebreakers',
      name: 'Russian icebreakers',
      kind: 'Lent by Russia',
      flag: 'Arktika and Sibir',
      offBudget: true,
      note: 'Unarmed, and not part of the strength budget. In the final battle they arrive at 3:00 and cut lanes ' +
        'through the pack ice that refreeze an hour later. Counted as Red\u2019s, so Blue and the Grey Team may strike them.',
      rows: [
        {id: 'arktika', name: 'Arktika class (Project 22220)', n: 2, cat: 'icebreaker', book: 'new_arktika', note: 'Arktika and Sibir'}
      ],
      wings: []
    });
  }
  // a heading of their own in the rosters, ahead of the ground forces
  if (F.oob.cats && !F.oob.cats.some(c => c[1].includes('icebreaker'))) {
    const at = F.oob.cats.findIndex(c => c[1].includes('ground'));
    F.oob.cats.splice(at < 0 ? F.oob.cats.length : at, 0, ['Icebreakers', ['icebreaker']]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
