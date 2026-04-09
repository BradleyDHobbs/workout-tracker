// Machine data extracted from Matrix Fitness Aura G3 catalog
// https://us.matrixfitness.com/eng/strength/catalog?modalities=single-station

const MACHINES = {
  "G3-S10": {
    name: "Aura Chest Press",
    image: "https://assets.jhtbrand.co/files/product/aade812e103cdbcfeebf40679e3a74723a65ef68/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s10-chest-press",
  },
  "G3-S13": {
    name: "Aura Converging Chest Press",
    image: "https://assets.jhtbrand.co/files/product/b7851d721fff5d030a6d82fdf0629a284ae5a9a5/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s13-converging-chest-press",
  },
  "G3-S20": {
    name: "Aura Shoulder Press",
    image: "https://assets.jhtbrand.co/files/product/d87fdcc182e3fb569c969b36a956c3f8f912b1b3/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s20-shoulder-press",
  },
  "G3-S21": {
    name: "Aura Lateral Raise",
    image: "https://assets.jhtbrand.co/files/product/29b2d3ade462fee544cd0055198d87cd6b31b7eb/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s21-lateral-raise",
  },
  "G3-S22": {
    name: "Aura Rear Delt / Pec Fly",
    image: "https://assets.jhtbrand.co/files/product/c715f14fe69051a6ef11a319376962306c6c81ac/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s22-rear-delt-fly",
  },
  "G3-S30": {
    name: "Aura Lat Pulldown",
    image: "https://assets.jhtbrand.co/files/product/a31b774d6107720f926047f05edec04edb470d09/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s30-lat-pulldown",
  },
  "G3-S33": {
    name: "Aura Diverging Lat Pulldown",
    image: "https://assets.jhtbrand.co/files/product/ddfe59929558515ae0374510f4b7b9c88d7a8d84/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s33-diverging-lat-pulldown",
  },
  "G3-S34": {
    name: "Aura Diverging Seated Row",
    image: "https://assets.jhtbrand.co/files/product/65973eb862b31a4fa74814ce11c6c2abc267e58f/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s34-diverging-seated-row",
  },
  "G3-S40": {
    name: "Aura Arm Curl",
    image: "https://assets.jhtbrand.co/files/product/e742bda51e9e5c6784888ae1068783bdb36c4444/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s40-arm-curl",
  },
  "G3-S42": {
    name: "Aura Triceps Press",
    image: "https://assets.jhtbrand.co/files/product/f16b7a5a86c5294945f32dcc9b9dd4d75b98837d/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s42-triceps-press",
  },
  "G3-S51": {
    name: "Aura Abdominal Crunch",
    image: "https://assets.jhtbrand.co/files/product/19c42d64862c6f54430c8b77f57d9cad087a50bf/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s51-abdominal-crunch",
  },
  "G3-S52": {
    name: "Aura Back Extension",
    image: "https://assets.jhtbrand.co/files/product/0f950e18101ad94229c87b3c3d2e03a33f3d828c/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s52-back-extension",
  },
  "G3-S55": {
    name: "Aura Rotary Torso",
    image: "https://assets.jhtbrand.co/files/product/14229e69c12363cba1934806eab2d1d80845a55b/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s55-rotary-torso",
  },
  "G3-S70": {
    name: "Aura Leg Press",
    image: "https://assets.jhtbrand.co/files/product/9051c73da092604e62d75966c281c425455fcc41/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s70-leg-press",
  },
  "G3-S71": {
    name: "Aura Leg Extension",
    image: "https://assets.jhtbrand.co/files/product/f66adfd5b04f7a821581096d8943532404244565/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s71-leg-extension",
  },
  "G3-S73": {
    name: "Aura Prone Leg Curl",
    image: "https://assets.jhtbrand.co/files/product/006a074d29fa75e1d06c5a01f369e6b1bf1cfc43/",
    url: "https://us.matrixfitness.com/eng/strength/single-station/g3-s73-prone-leg-curl",
  },
};

export default MACHINES;

export function getMachine(modelNumber) {
  return MACHINES[modelNumber] || null;
}
