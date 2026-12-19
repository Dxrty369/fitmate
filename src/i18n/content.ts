import type { Exercise, FoodItem, MealPlan, WorkoutPlan } from '../types';
import type { Language } from './translations';

interface ExerciseText {
  name: string;
  steps: string[];
  tip: string;
}

const EXERCISE_PT: Record<string, ExerciseText> = {
  squat: {
    name: 'Agachamento com barra',
    steps: [
      'Apoie a barra no trapézio, pés na largura dos ombros, pontas dos pés levemente para fora.',
      'Inspire, contraia o abdômen e desça levando o quadril para trás até as coxas ficarem paralelas ao chão.',
      'Os joelhos apontam na direção dos pés, os calcanhares não saem do chão; expire ao subir.',
    ],
    tip: 'Mantenha a coluna neutra e o peso no meio do pé.',
  },
  rdl: {
    name: 'Levantamento terra romeno',
    steps: [
      'Segure a barra, pés na largura do quadril, joelhos levemente flexionados.',
      'Levando o quadril para trás, desça a barra junto às pernas até a metade da canela.',
      'Sinta o alongamento na parte posterior da coxa e suba contraindo os glúteos.',
    ],
    tip: 'Coluna reta o tempo todo: o movimento vem do quadril, não da lombar.',
  },
  legpress: {
    name: 'Leg press',
    steps: [
      'Sente no aparelho com as costas e o quadril apoiados.',
      'Coloque os pés na plataforma na largura dos ombros e desça até ~90° nos joelhos.',
      'Empurre a plataforma sem estender totalmente os joelhos.',
    ],
    tip: 'Não tire o quadril do assento e não trave os joelhos no ponto mais alto.',
  },
  lunges: {
    name: 'Afundos',
    steps: [
      'Fique em pé e dê um passo à frente com uma perna.',
      'Desça até ambos os joelhos dobrarem ~90°, o joelho de trás quase tocando o chão.',
      'Empurre com o calcanhar da frente, volte e repita com a outra perna.',
    ],
    tip: 'Tronco ereto, joelho da frente alinhado ao pé.',
  },
  glutebridge: {
    name: 'Ponte de glúteos',
    steps: [
      'Deite de costas, joelhos flexionados, pés no chão na largura do quadril.',
      'Contraia os glúteos e eleve o quadril até o corpo formar uma linha reta dos ombros aos joelhos.',
      'Segure um segundo no topo e desça devagar.',
    ],
    tip: 'Não arqueie a lombar: quem trabalha são os glúteos e o abdômen.',
  },
  calfraises: {
    name: 'Elevação de panturrilha',
    steps: [
      'Fique com a ponta dos pés em um degrau, calcanhares para fora.',
      'Desça os calcanhares abaixo da linha dos pés, sentindo o alongamento.',
      'Suba o máximo na ponta dos pés e segure um segundo.',
    ],
    tip: 'Amplitude lenta rende mais do que saltinhos rápidos.',
  },
  hack_squat: {
    name: 'Agachamento hack',
    steps: [
      'Encaixe os ombros nos apoios do aparelho, pés na plataforma na largura dos ombros.',
      'Desça até ~90° nos joelhos com as costas apoiadas.',
      'Empurre com os calcanhares para cima sem travar os joelhos.',
    ],
    tip: 'Mantenha os joelhos alinhados aos pés durante todo o movimento.',
  },
  bench: {
    name: 'Supino reto',
    steps: [
      'Deite no banco, barra sobre o peito, pegada um pouco mais larga que os ombros, escápulas retraídas.',
      'Desça a barra até o meio do peito, cotovelos a ~45°.',
      'Empurre a barra para cima e um pouco para trás, pés firmes no chão.',
    ],
    tip: 'Não tire o quadril do banco e não abra os cotovelos a 90°.',
  },
  incline: {
    name: 'Supino inclinado',
    steps: [
      'Ajuste o banco em 30–45° e deite com barra ou halteres.',
      'Desça até a parte superior do peito, controlando o movimento.',
      'Empurre para cima sem levar os ombros à frente.',
    ],
    tip: 'Menos inclinação foca mais o peitoral; mais inclinação, os ombros.',
  },
  pushup: {
    name: 'Flexão de braço',
    steps: [
      'Mãos um pouco mais largas que os ombros, corpo em linha reta.',
      'Desça dobrando os cotovelos até o peito quase tocar o chão.',
      'Empurre para cima mantendo o abdômen contraído.',
    ],
    tip: 'Se estiver difícil, faça com os joelhos no chão ou com as mãos elevadas.',
  },
  dip: {
    name: 'Paralelas (mergulho)',
    steps: [
      'Segure nas paralelas e sustente-se com os braços estendidos.',
      'Desça até os ombros ficarem na altura dos cotovelos, inclinando levemente o tronco à frente.',
      'Empurre para cima sem estender os cotovelos bruscamente.',
    ],
    tip: 'Leve inclinação à frente recruta o peito; tronco vertical, o tríceps.',
  },
  cable_fly: {
    name: 'Crucifixo na polia',
    steps: [
      'Fique entre as polias, puxadores na altura dos ombros, leve inclinação à frente.',
      'Junte as mãos à frente do peito em arco, cotovelos levemente flexionados.',
      'Abra devagar, sentindo o alongamento do peitoral.',
    ],
    tip: 'É um abraço, não um empurrão: use carga controlável.',
  },
  deadlift: {
    name: 'Levantamento terra',
    steps: [
      'Barra sobre o meio dos pés, pegada um pouco mais larga que os ombros.',
      'Leve o quadril para trás, segure a barra: coluna reta, peito para fora.',
      'Empurre o chão com as pernas e estenda quadril e joelhos juntos.',
    ],
    tip: 'A barra sobe rente às pernas; não arredonde as costas.',
  },
  pullup: {
    name: 'Barra fixa',
    steps: [
      'Pendure-se na barra com pegada um pouco mais larga que os ombros.',
      'Puxe retraindo as escápulas e levando o peito à barra.',
      'Desça de forma controlada até estender totalmente os braços.',
    ],
    tip: 'Sem balançar; se estiver difícil, use elástico ou repetições negativas.',
  },
  row: {
    name: 'Remo com barra curvado',
    steps: [
      'Incline-se com a barra a ~45°, coluna reta, joelhos levemente flexionados.',
      'Puxe a barra até a cintura, cotovelos junto ao tronco.',
      'Segure no topo retraindo as escápulas e desça devagar.',
    ],
    tip: 'Não estenda o tronco durante a puxada: o trabalho é das costas.',
  },
  latpull: {
    name: 'Puxada alta',
    steps: [
      'Sente, fixe as coxas sob os apoios, pegada mais larga que os ombros.',
      'Puxe a barra até o peito retraindo as escápulas, tronco levemente para trás.',
      'Retorne a barra para cima com controle.',
    ],
    tip: 'Puxe com os cotovelos para baixo, não com as mãos.',
  },
  cable_row: {
    name: 'Remo baixo na polia',
    steps: [
      'Sente com a coluna ereta, pés apoiados, puxador à frente.',
      'Puxe até a cintura, cotovelos junto ao tronco.',
      'Estenda os braços devagar sem arredondar as costas.',
    ],
    tip: 'O tronco fica quase imóvel: quem puxa são os músculos das costas.',
  },
  superman: {
    name: 'Superman',
    steps: [
      'Deite de barriga para baixo, braços estendidos à frente.',
      'Eleve ao mesmo tempo braços, peito e pernas do chão.',
      'Segure 1–2 segundos e relaxe.',
    ],
    tip: 'Olhe para o chão e não jogue a cabeça para trás.',
  },
  ohp: {
    name: 'Desenvolvimento militar',
    steps: [
      'Barra na altura do peito, pegada na largura dos ombros, abdômen contraído.',
      'Empurre a barra para cima passando a cabeça para trás da barra.',
      'Desça até as clavículas com controle.',
    ],
    tip: 'Não arqueie a lombar: mantenha as costelas para baixo.',
  },
  lateral: {
    name: 'Elevação lateral',
    steps: [
      'Fique em pé, halteres ao lado do corpo, cotovelos levemente flexionados.',
      'Eleve os braços para os lados até a altura dos ombros, guiando pelos cotovelos.',
      'Desça devagar.',
    ],
    tip: 'Sem balançar: carga leve com técnica perfeita funciona melhor.',
  },
  facepull: {
    name: 'Face pull',
    steps: [
      'Prenda a corda na altura do rosto, pegada por cima.',
      'Puxe em direção ao rosto abrindo as pontas da corda e retraindo as escápulas.',
      'Retorne devagar.',
    ],
    tip: 'Cotovelos altos: trabalham o deltoide posterior e a parte superior das costas.',
  },
  pike_pushup: {
    name: 'Flexão pike',
    steps: [
      'Fique em V: quadril para cima, mãos e pés no chão.',
      'Dobrando os cotovelos, leve a cabeça em direção ao chão entre as mãos.',
      'Empurre de volta para cima.',
    ],
    tip: 'Quanto mais vertical o tronco, maior a carga nos ombros.',
  },
  biceps: {
    name: 'Rosca direta',
    steps: [
      'Fique em pé, barra nas mãos, cotovelos junto ao tronco.',
      'Flexione os braços sem levar os cotovelos à frente.',
      'Desça devagar até a extensão completa.',
    ],
    tip: 'Sem balançar o tronco: quem faz o trabalho são os braços.',
  },
  triceps: {
    name: 'Tríceps francês',
    steps: [
      'Barra acima da cabeça, cotovelos apontando para cima (em pé ou sentado).',
      'Flexione os cotovelos levando a barra atrás da cabeça.',
      'Estenda os braços para cima mantendo os cotovelos parados.',
    ],
    tip: 'Não abra os cotovelos para os lados.',
  },
  hammer: {
    name: 'Rosca martelo',
    steps: [
      'Segure os halteres com pegada neutra (palmas voltadas uma para a outra).',
      'Flexione os braços mantendo a pegada neutra.',
      'Desça devagar.',
    ],
    tip: 'Trabalha bíceps e braquial — ótimo para volume dos braços.',
  },
  plank: {
    name: 'Prancha',
    steps: [
      'Cotovelos abaixo dos ombros, antebraços no chão.',
      'Contraia abdômen e glúteos: o corpo forma uma linha reta.',
      'Segure o tempo determinado respirando de forma constante.',
    ],
    tip: 'Melhor 20 segundos perfeitos do que um minuto com a lombar caída.',
  },
  crunch: {
    name: 'Abdominal crunch',
    steps: [
      'Deite de costas, joelhos flexionados, mãos junto às têmporas.',
      'Eleve as escápulas torcendo o tronco; a lombar permanece no chão.',
      'Desça devagar.',
    ],
    tip: 'Não puxe a cabeça com as mãos.',
  },
  legraise: {
    name: 'Elevação de pernas',
    steps: [
      'Deite de costas, mãos sob o quadril ou ao lado do corpo.',
      'Eleve as pernas estendidas até ~90°.',
      'Desça devagar sem tocar o chão e repita.',
    ],
    tip: 'Abdômen pressionado no chão; se estiver difícil, dobre os joelhos.',
  },
  russian_twist: {
    name: 'Torção russa',
    steps: [
      'Sente, joelhos flexionados, tronco um pouco inclinado para trás.',
      'Gire o tronco para a esquerda e a direita, tocando o chão ao lado do corpo.',
      'Mantenha o abdômen contraído e respire de forma constante.',
    ],
    tip: 'Quando ficar fácil sem peso, segure um disco ou halter com as mãos.',
  },
  burpee: {
    name: 'Burpee',
    steps: [
      'Em pé, agache e coloque as mãos no chão.',
      'Salte para a prancha e, se quiser, faça uma flexão.',
      'Salte de volta, levante-se e dê um salto para cima.',
    ],
    tip: 'O ritmo importa, mas cuide da técnica da prancha.',
  },
  mountain_climbers: {
    name: 'Mountain climbers',
    steps: [
      'Entre na posição de prancha com braços estendidos.',
      'Traga os joelhos alternadamente em direção ao peito em ritmo rápido.',
      'Mantenha o quadril baixo e o abdômen contraído.',
    ],
    tip: 'Não são saltos: o controle do tronco é mais importante que a velocidade.',
  },
  jump_rope: {
    name: 'Pular corda',
    steps: [
      'Segure a corda pelos cabos, cotovelos junto ao corpo.',
      'Pule a corda girando-a com os punhos, não com os braços.',
      'Aterrisse suavemente na ponta dos pés.',
    ],
    tip: 'Saltos baixos economizam energia e protegem os joelhos.',
  },
};

const FOOD_PT: Record<string, string> = {
  banana: 'Banana',
  apple: 'Maçã',
  orange: 'Laranja',
  oats: 'Aveia em flocos (seca)',
  buckwheat: 'Trigo-sarraceno (cozido)',
  rice: 'Arroz branco (cozido)',
  pasta: 'Macarrão (cozido)',
  potato: 'Batata (cozida)',
  chicken: 'Peito de frango (pronto)',
  beef: 'Carne bovina (pronta)',
  salmon: 'Salmão',
  egg: 'Ovo de galinha (1 un ≈ 60 g)',
  cottage: 'Queijo cottage 5%',
  greek_yogurt: 'Iogurte grego',
  milk: 'Leite 2,5%',
  bread: 'Pão integral',
  cheese: 'Queijo curado',
  avocado: 'Abacate',
  almonds: 'Amêndoas',
  olive_oil: 'Azeite de oliva',
  honey: 'Mel',
  whey: 'Whey protein (mistura)',
  protein_bar: 'Barra de proteína',
  cucumber: 'Pepino',
  tomato: 'Tomate',
  coffee_milk: 'Café com leite',
};

const WORKOUT_PLAN_PT: Record<string, { title: string; level: string; focus: string }> = {
  'fullbody-start': { title: 'Full Body Início', level: 'Iniciante', focus: 'Corpo inteiro' },
  'push-day': { title: 'Push · Peito, ombros, tríceps', level: 'Intermediário', focus: 'Parte superior' },
  'pull-day': { title: 'Pull · Costas e bíceps', level: 'Intermediário', focus: 'Parte superior' },
  'leg-day': { title: 'Leg Day · Pernas e abdômen', level: 'Intermediário', focus: 'Parte inferior' },
  'home-body': { title: 'Corpo em casa', level: 'Iniciante', focus: 'Sem equipamento' },
};

const MEAL_PLAN_PT: Record<string, { title: string; tag: string; meals: string[] }> = {
  'balanced-day': {
    title: 'Dia equilibrado',
    tag: 'Manutenção',
    meals: [
      'Aveia com banana e amêndoas',
      'Frango com trigo-sarraceno e legumes',
      'Iogurte grego com frutas vermelhas',
      'Salmão com legumes e arroz',
    ],
  },
  'mass-day': {
    title: 'Ganho de massa',
    tag: 'Bulking',
    meals: [
      'Omelete de 3 ovos, pão e abacate',
      'Carne bovina com macarrão',
      'Shake de proteína com banana',
      'Frango com arroz e azeite',
      'Queijo com mel e castanhas',
    ],
  },
  'cut-day': {
    title: 'Emagrecimento',
    tag: 'Déficit',
    meals: [
      'Queijo cottage com maçã',
      'Frango com salada grande',
      'Barra de proteína',
      'Salmão com legumes',
    ],
  },
};

export function localizedExercise(ex: Exercise, lang: Language): Exercise {
  if (lang === 'uk') return ex;
  const tr = EXERCISE_PT[ex.id];
  return tr ? { ...ex, name: tr.name, steps: tr.steps, tip: tr.tip } : ex;
}

export function localizedFood(food: FoodItem, lang: Language): FoodItem {
  if (lang === 'uk') return food;
  const name = FOOD_PT[food.id];
  return name ? { ...food, name } : food;
}

export function localizedPlan(plan: WorkoutPlan, lang: Language): WorkoutPlan {
  if (lang === 'uk') return plan;
  const tr = WORKOUT_PLAN_PT[plan.id];
  return tr ? { ...plan, ...tr } : plan;
}

export function localizedMealPlan(plan: MealPlan, lang: Language): MealPlan {
  if (lang === 'uk') return plan;
  const tr = MEAL_PLAN_PT[plan.id];
  if (!tr) return plan;
  return {
    ...plan,
    title: tr.title,
    tag: tr.tag,
    meals: plan.meals.map((m, i) => ({ ...m, name: tr.meals[i] ?? m.name })),
  };
}
