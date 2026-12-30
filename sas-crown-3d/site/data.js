// One source of truth, in metres. The site frame is turned so that the towers sit square: x along the towers, z towards the road.
// Published figures: 244 m, G+59, 5 blocks (3 towers), 4.5 acres, 8,811 / 6,565 / 6,699 sq ft. Block tops II and V are read from public renders.
export const FH = 4.05, L0 = 5, W = 27.2, D = 29.2;
export const levelY = l => L0 + (l - 1) * FH;
export const blocks = {
  I: { x: -59.2, z: -18.4, top: 59, s: 1, m: 1, sq: 8811, open: 1, heli: 1 },
  II: { x: -29.7, z: -4.8, top: 55, s: 1, m: 1, sq: 8811, open: 1, sky: 1 },
  III: { x: 11.8, z: -20.1, top: 59, s: 1, m: 1, sq: 8811, open: 1, heli: 1 },
  IV: { x: 24.8, z: 19.7, top: 59, s: .88, m: 1, sq: 6565, heli: 1 },
  V: { x: 52.5, z: 23.7, top: 54, s: .88, m: -1, sq: 6699 },
};
export const SKY = 53; // modelled Sky Club levels in Tower II start here (published only as "upper third")
export const units = [];
for (const t in blocks) { const b = blocks[t]; for (let l = 1; l <= b.top; l++) units.push({ i: units.length, id: t + '-' + l, t, l, x: b.x, z: b.z, s: b.s, m: b.m, y: levelY(l), height: Math.round(levelY(l)), sq: b.sq, open: !!b.open && !(b.sky && l >= SKY), sky: b.sky && l >= SKY, plan: 'crown' }); }
export const byId = id => units.find(u => u.id == id);
// eye: x, height, z in the plan. look: heading in degrees, 0 = north (away from the road)
export const rooms = {
  living: { n: 'Living', s: 'Living and multipurpose area, 48 ft across', eye: [1.3, 1.55, -5.2], yaw: -74, pin: [-6, -5.9] },
  family: { n: 'Family & dining', s: 'One long room to the south deck', eye: [.75, 1.55, -2.95], yaw: 195, pin: [-1.3, 1] },
  deck: { n: 'Deck', s: 'Open-air living, 18 ft wide', eye: [1.15, 1.6, -10.5], yaw: -40, pin: [-1.4, -12.6] },
  master: { n: 'Master bedroom', s: 'Glass on two sides', eye: [-4.75, 1.55, 9.6], yaw: -126, pin: [-7.9, 12] },
  kitchen: { n: 'Kitchen', s: 'Dry and wet kitchen', eye: [2.15, 1.55, 6.5], yaw: 148, pin: [3.8, 8.9] },
  office: { n: 'Office', s: 'Its own door from the private lobby', eye: [9.95, 1.55, -9.35], yaw: 32, pin: [11.5, -12] },
};
export const plans = { crown: ['living', 'family', 'deck', 'master', 'kitchen', 'office'] };
export const arrival = {
  pool: { n: 'Pool deck', s: 'Pools and cabanas', pin: [-22, 3, -40] },
  club: { n: 'Clubhouse', s: 'Terraces and lawns', pin: [62, 27, -20] },
  gate: { n: 'Drop-off', s: 'Tower III lobby', pin: [8, 6, -4] },
  lake: { n: 'Lake and towers', s: 'Durgam Cheruvu behind', g: 1 },
  bridge: { n: 'Cable bridge', s: 'Knowledge City side', g: 1 },
  sky: { n: 'Sky Club', s: 'Roof terrace on Tower II', pin: [-34, levelY(56) + 4, -4] },
};
