// Prompts das quatro imagens originais. Estilo comum + cena de cada item.
// Os prompts ficam em inglês porque costumam ser seguidos com mais precisão pelos modelos de imagem.

export const STYLE =
  'Cohesive editorial illustration series for a contemporary Catholic publisher. ' +
  'Warm amber side light from the left, soft bluish shadows, tactile painterly texture (oil on linen or gouache on paper). ' +
  'Horizontal composition with the main subject in the central safe area so it can also be cropped vertically. ' +
  'Calm, respectful, serene mood. Generous negative space. ' +
  'Absolutely no text, no letters, no readable writing, no logos, no watermarks, no frames, no signatures.';

export const IMAGES = [
  {
    id: 'portada',
    scene:
      'A quiet reading room in a convent. Soft light enters through a Romanesque round arch window, falling on a wooden table with an open book and a small wooden crucifix standing beside it. Book pages show only abstract soft strokes, no legible text.',
  },
  {
    id: 'temperamentos',
    scene:
      'Four small oil portrait studies painted side by side on a single wooden board, showing four different adults (varied ages and backgrounds) with natural, subtle expressions, lit by window light. Not caricatures, not exaggerated emotions, no recognizable real person.',
  },
  {
    id: 'demonologia',
    scene:
      'Serene interior of a small stone chapel. A wooden crucifix is the clear focal point in a Romanesque apse; a closed theology book rests on a lectern in the foreground and a single lit candle glows in the background. Peaceful and reverent. No monsters, no demons, no possession scenes, nothing frightening.',
  },
  {
    id: 'templarios',
    scene:
      'Historical illustration of a Knight of the Order of the Temple standing calmly in a 13th-century stone courtyard with Romanesque arcades. He wears chain mail (hauberk and coif) and a white mantle with a discreet red cross on the chest. Historically accurate: no late plate armor, no fantasy elements, no dramatic battle.',
  },
];
