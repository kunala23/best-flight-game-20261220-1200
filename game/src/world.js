// Ember Strait: a curved coast, harbour towns, islands and courier rings.
export const MISSIONS = [
  { id: 'rings', name: '1 · Dawn Ring Courier', goal: 'Thread 8 amber rings along the strait', rings: 8, time: 150 },
  { id: 'lighthouse', name: '2 · Lighthouse Low Pass', goal: 'Skim 5 low rings past the lighthouse', rings: 5, time: 110 },
  { id: 'landing', name: '3 · Floating Strip Landing', goal: 'Clear 3 rings, then land gear-down on the strip', rings: 3, time: 130 },
];

export function coastOffset(distance) {
  return Math.sin(distance * 0.0016) * 260 + Math.sin(distance * 0.00043 + 1.7) * 190;
}

export function terrainHeight(distance, lateral) {
  const coast = coastOffset(distance);
  const inland = lateral - coast;
  if (inland < -40) return 0;
  const ridge = Math.max(0, Math.sin(distance * 0.004 + lateral * 0.002)) * 90;
  return Math.min(260, Math.max(0, inland * 0.42) + ridge * Math.min(1, inland / 300));
}

export function makeRings(missionIndex) {
  const base = [420, 760, 1120, 1500, 1900, 2320, 2760, 3220];
  const count = MISSIONS[missionIndex].rings;
  return base.slice(0, count).map((distance, i) => ({
    distance,
    lateral: coastOffset(distance) + (missionIndex === 1 ? -190 + (i % 2) * 150 : Math.sin(i * 1.9) * 230),
    altitude: missionIndex === 1 ? 150 + (i % 3) * 45 : 330 + Math.sin(i * 1.35) * 150,
    radius: missionIndex === 1 ? 82 : 105,
    taken: false,
  }));
}

export const LANDMARKS = [
  { kind: 'lighthouse', distance: 1180, lateralShift: -260, label: 'Vesper Light' },
  { kind: 'town', distance: 720, lateralShift: 330, label: 'Port Sable' },
  { kind: 'town', distance: 2050, lateralShift: 380, label: 'Ternwick' },
  { kind: 'island', distance: 1650, lateralShift: -620, label: 'Gull Island' },
  { kind: 'island', distance: 2860, lateralShift: -540, label: 'Ash Isle' },
];

export const RUNWAY = { distance: 3560, length: 620, width: 150, lateralShift: -120 };
export function runwayLateral() { return coastOffset(RUNWAY.distance) + RUNWAY.lateralShift; }
