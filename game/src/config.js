// Skyline Courier — shared tuning and mission data.
// One small file so every other module reads the same numbers.
// Loaded as a classic script; everything lives on window.SKY.

window.SKY = window.SKY || {};

SKY.VIEW_WIDTH = 1280;
SKY.VIEW_HEIGHT = 720;
SKY.GROUND_LINE = 620; // y of the sea-level line in world space

SKY.PLANE = {
  startX: 120,
  startY: 380,
  minSpeed: 60,
  maxSpeed: 320,
  cruiseThrottle: 62,
  climbRate: 150,
  sinkRate: 46,
  fuelMax: 100,
  fuelBurn: 0.55, // per second at full throttle
};

SKY.ROUTE_LENGTH = 15200;
SKY.RUNWAY = { x: 14200, width: 900, y: 620 };

// The eight delivery rings along the route: x, height above ground,
// and the name of the place each one guards.
SKY.RINGS = [
  { x: 1800, height: 210, place: "Meadow Gate" },
  { x: 3400, height: 150, place: "Hillcrest Arch" },
  { x: 5200, height: 260, place: "Bay Breeze Loop" },
  { x: 6900, height: 170, place: "Lighthouse Turn" },
  { x: 8600, height: 240, place: "Harbour Light" },
  { x: 10400, height: 160, place: "Cinder Towers" },
  { x: 12100, height: 230, place: "Rooftop Pass" },
  { x: 13600, height: 150, place: "Final Approach" },
];

SKY.FUEL_RINGS = [
  { x: 4300, height: 200 },
  { x: 9500, height: 200 },
];

SKY.MISSIONS = [
  {
    id: "morning-mail",
    name: "Morning Mail Run",
    brief:
      "Fly the mail plane from Meadow Field to Cinder City. Thread all 8 delivery rings, mind your fuel, and land on the runway past the city.",
    reward: 500,
  },
];

SKY.SCORE = {
  ring: 100,
  ringCenter: 50,
  fuelPickup: 25,
  landing: 500,
  fuelBonusPerUnit: 4,
  timeBonusPerSecond: 2,
};

SKY.COLORS = {
  skyTop: "#7ec8f2",
  skyMid: "#bfe6fa",
  skyLow: "#ffe9c4",
  sun: "#ffd94d",
  hillFar: "#8fb8d8",
  hillNear: "#5da24a",
  meadow: "#69b455",
  sea: "#2f7fc4",
  seaDeep: "#1d5f9e",
  sand: "#e8d39a",
  city: "#5a6b7d",
  cityDark: "#3d4a59",
  cityLit: "#ffd166",
  runway: "#3a3f46",
  runwayMark: "#f5f5f5",
  planeBody: "#fff3d6",
  planeTrim: "#0e7c7b",
  planeAccent: "#e4572e",
};
