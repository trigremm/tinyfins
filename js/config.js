// Все настройки аквариума в одном месте — подкручивать здесь.
export const CONFIG = {
  initialFish: 8,
  maxFish: 18,
  maxBubbles: 120,
  maxFood: 15,
  maxRipples: 10,

  waterTop: 26,       // верхняя граница плавания, px
  sandRatio: 0.11,    // доля высоты экрана под песок
  sandMin: 36,

  fish: {
    senseRadius: 400, // радиус, в котором рыба видит корм
    eatRadius: 12,
    maxMeals: 2,      // столько корма рыба съедает и наедается навсегда
    fleeRadius: 170,  // акула ближе этого — рыба удирает
    fleeBoost: 1.8,
    dartRadius: 90,   // тап ближе этого — рыба шарахается
    dartBoost: 3.5,
    dartDecay: 2.8,   // скорость затухания рывка, 1/с
    turnRate: 2.0,    // рад/с в спокойном плавании
    seekTurnRate: 4.5,
    wallMargin: 60,
    pitchLimit: 0.61, // ~35°: рыбы не плавают вертикально
    retarget: [2, 5], // сек между сменами направления
    bobAmp: 3.2,
    bobFreq: [0.9, 1.6],
  },

  shoal: {
    count: 26,         // мальков в косяке
    colors: ['#ffd98a', '#c9f0ff'], // цвет задаёт и число косяков
    len: [11, 16],
    speed: 55,         // px/с в покое
    max: 230,          // px/с в испуге
    see: 90,           // на каком расстоянии малёк видит соседей
    near: 20,          // ближе этого — отплывает
    scare: 150,        // тап или акула ближе этого — врассыпную
  },

  shark: {
    max: 2,             // одновременно в аквариуме
    size: [0.16, 100, 180], // длина: доля ширины экрана, мин и макс в px
    cruise: 110,        // px/с, когда впереди нет добычи
    hunt: 150,          // px/с в погоне (быстрее убегающей рыбы)
    appetite: 5,        // столько рыб съедает и дальше никого не трогает
    lazy: 75,           // px/с сытой акулы
    turnRate: 2.6,
    pitchLimit: 0.6,    // насколько акула отклоняется от прямого курса, рад
    biteReach: 0.12,    // радиус укуса как доля длины
    restockBelow: 5,    // рыб меньше этого и акул нет — приплывают новые
    restockDelay: 1.5,  // сек между новыми рыбами
  },

  whale: {
    size: [0.36, 200, 460], // длина: доля ширины экрана, мин и макс в px
    speed: 50,          // px/с
    bob: 10,            // амплитуда покачивания, px
    firstDelay: [12, 30],   // сек до первого кита
    delay: [45, 100],       // сек между китами
    spoutDelay: [2.5, 5],   // сек между фонтанами пузырей
  },

  submarine: {
    size: [0.2, 130, 260],
    speed: 65,
    bob: 5,
    firstDelay: [25, 50],
    delay: [60, 120],
    bubbleDelay: [0.12, 0.3], // сек между пузырями от винта
    foodDelay: [1.1, 2],      // сек между кусочками корма за кормой
  },

  octopus: {
    size: [0.085, 60, 110],   // ширина головы
    speed: 70,          // px/с на пике толчка усреднённо выходит ~45
    pulse: 0.9,         // толчков в секунду
    firstDelay: [18, 40],
    delay: [50, 110],
    inkRadius: 130,     // тап ближе этого — чернила
    inkBoost: 2.5,
  },

  turtle: {
    size: [0.36, 230, 480], // длина от носа до хвоста — крупнее всех, кроме кита
    speed: 32,          // px/с — самая медленная из гостей
    bob: 8,
    flapRate: 2.2,      // рад/с, темп взмахов ласт
    firstDelay: [5, 12],    // приплывает первой: дети её ждут
    delay: [40, 90],
    bubbleDelay: [1.6, 3.2],
    tapRadius: 0.42,    // тап ближе этой доли длины — черепаха радуется
    tapBoost: 1.6,
  },

  seahorse: {
    count: 2,           // постоянные жители
    size: [0.075, 48, 84],  // рост: доля ширины экрана, мин и макс в px
    speed: 16,          // px/с — коньки плавают медленно
    retarget: [5, 12],  // сек между сменами места
    tapRadius: 80,      // тап ближе этого — кувырок
    flipTime: 0.9,      // сек на кувырок
  },

  maxInk: 28,

  bubbles: {
    ambientDelay: [1, 3], // сек между пузырьками фоновых эмиттеров
  },

  food: {
    sink: 26,         // скорость погружения, px/с
    life: 12,         // сек на дне до исчезновения
  },

  reducedMotionScale: 0.35,
};

// Виды рыб: size — длина в px, height — доля длины, speed — px/с,
// tail — длина хвоста как доля тела.
export const SPECIES = [
  { name: 'goldfish', size: [40, 56], height: 0.62, speed: [26, 42], tail: 0.85,
    top: '#ff8c2e', belly: '#ffd9a0', fin: '#ffb25e', pattern: 'none' },
  { name: 'neon', size: [22, 30], height: 0.42, speed: [46, 66], tail: 0.55,
    top: '#3ec6f0', belly: '#e8fbff', fin: '#9fe8ff', pattern: 'neon-stripe', stripe: '#ff4d6d' },
  { name: 'angelfish', size: [42, 58], height: 1.1, speed: [22, 34], tail: 0.5,
    top: '#cfd8dc', belly: '#f5f7f8', fin: '#b0bec5', pattern: 'bands', band: '#37474f' },
  { name: 'clownfish', size: [30, 44], height: 0.6, speed: [32, 50], tail: 0.6,
    top: '#ff7a1a', belly: '#ffb066', fin: '#ff8c33', pattern: 'clown-bands', band: '#fff8f0' },
  { name: 'guppy', size: [20, 28], height: 0.5, speed: [36, 56], tail: 1.15, tailColor: '#ffd54f',
    top: '#7c4dff', belly: '#d1c4ff', fin: '#b388ff', pattern: 'none' },
  { name: 'tang', size: [34, 48], height: 0.72, speed: [30, 48], tail: 0.6, tailColor: '#ffd600',
    top: '#2962ff', belly: '#82b1ff', fin: '#448aff', pattern: 'spot', spot: '#0d2a66' },
];
