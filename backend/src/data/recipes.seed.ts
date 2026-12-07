import { RecipeDocument } from '../modules/recipes/recipe.model';

export const recipesSeed: RecipeDocument[] = [
  {
    title: 'V60 — Ligero, Frutal y Fácil de Hacer',
    method: 'V60',
    difficulty: 'Iniciación',
    timeDisplay: '3:00 min',
    ratio: '1:16 (15g café / 240g agua)',
    grindSize: 'Media-Fina',
    temperature: '93°C',
    description:
      'Viertes el agua en tres partes para sacar lo mejor del grano: una taza clara, con notas de fruta y flores, sin amargor.',
    recommendedCoffee: 'Geisha Finca El Paraíso',
    imageUrl:
      'https://yourcoffeedude.com/cdn/shop/articles/vulcano_gif.gif?v=1665824212',
    stepsCount: 4,
    steps: [
      'Calienta el agua a 93°C y coloca el filtro en el V60, enjuágalo con agua caliente.',
      'Agrega 15g de café molido medio-fino y nivela la cama de café.',
      'Vierte 30g de agua en espiral del centro hacia los bordes y espera 45 segundos para que el café libere sus gases.',
      'Realiza 2 vertidos más de 105g cada uno en espiral, manteniendo el nivel constante hasta completar 240g.',
    ],
  },
  {
    title: 'Chemex — Suave, Limpio y Muy Aromático',
    method: 'Chemex',
    difficulty: 'Intermedio',
    timeDisplay: '4:30 min',
    ratio: '1:15 (30g café / 450g agua)',
    grindSize: 'Media-Gruesa',
    temperature: '94°C',
    description:
      'El filtro grueso del Chemex retiene los aceites del café y el resultado es una taza muy limpia, suave y llena de aroma.',
    recommendedCoffee: 'Yirgacheffe Heirloom Natural',
    imageUrl:
      'https://i.pinimg.com/originals/2b/4b/e9/2b4be96bc38970073bbdf0f5b5ce5d5d.gif',
    stepsCount: 5,
    steps: [
      'Calienta el agua a 94°C y dobla el filtro Chemex colocando tres capas hacia el pico vertedor.',
      'Enjuaga el filtro con agua caliente y desecha el agua de precalentamiento.',
      'Agrega 30g de café molido medio-grueso y asiéntalo uniformemente.',
      'Vierte 60g de agua en espiral y espera 45 segundos para que el café repose antes del siguiente vertido.',
      'Continúa vertiendo en pulsos de 80-100g hasta alcanzar 450g en un tiempo total de 4:30 min.',
    ],
  },
  {
    title: 'Aeropress Invertido — Intenso, Cremoso y Rápido',
    method: 'Aeropress',
    difficulty: 'Iniciación',
    timeDisplay: '2:15 min',
    ratio: '1:14 (17g café / 240g agua)',
    grindSize: 'Media',
    temperature: '89°C',
    description:
      'El café se remoja completamente antes de presionarlo, lo que da una taza espesa, con sabor a chocolate y una textura cremosa.',
    recommendedCoffee: 'Bourbon Rosado Anaeróbico',
    imageUrl: 'https://giffiles.alphacoders.com/157/15747.gif',
    stepsCount: 4,
    steps: [
      'Invierte el Aeropress (posición invertida) y precalienta con agua a 89°C.',
      'Agrega 17g de café molido medio y vierte 240g de agua a 89°C.',
      'Revuelve suavemente durante 10 segundos y coloca el filtro humedecido en la tapa.',
      'A los 2:00 min, invierte sobre tu taza y presiona con presión constante durante 15 segundos.',
    ],
  },
];
