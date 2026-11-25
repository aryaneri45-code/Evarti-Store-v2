// Coordinates of the two complete photo panels in Evarti's 960 × 960 gallery images.
const standardPanels = { beforeX: 88, afterX: 486, top: 200, width: 381, height: 525 };
const kodakPanels = { beforeX: 111, afterX: 500, top: 170, width: 348, height: 532 };

const comparisonsFromFirstPhoto = new Set([
  "MkJ2Pvv", "MonvKqw", "QkAqLNM", "9aq5LyG", "vov90yg",
  "gDYwqN5", "9bxLo5G", "KVzor21", "amoONo3", "xXv2e5B", "7nKoGBe",
  "k7OyVVB", "d0z47Rp", "xgwxl3p", "5p6QExZ", "x67nZx0",
  "zlaqlly", "Yal2aAJ", "ZkjmJGY", "97vKxRk", "A3WpmwO",
]);
const comparisonsAfterCover = new Set([
  "dD7AYK5", "WEy3zVL", "JAx2V2W", "2j09Yq0", "V7ZmYpQ", "2ewzVDz",
  "yR4aovY", "M8mZryz", "rN8Jw6g", "RKLjvJJ", "VXAL4Gv",
]);

export function presetComparison(src) {
  const photo = /^\/assets\/img\/presets\/([a-z0-9]+)-([1-5])\.webp$/i.exec(src);
  if (!photo) return null;
  const [, series, position] = photo;
  if (series === "291pl072wx1l" && position !== "1") return kodakPanels;
  if (comparisonsFromFirstPhoto.has(series) || (position !== "1" && comparisonsAfterCover.has(series)))
    return standardPanels;
  return null;
}
