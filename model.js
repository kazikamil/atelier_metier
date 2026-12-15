function selectRegion(pixels, w, h, start, threshold) {
  // 1. Créer un masque vide
  const mask = new Uint8Array(w * h);

  // Vérifier que le pixel de départ est valide
  if (start < 0 || start >= w * h) {
    return mask;
  }

  // 2. Récupérer la couleur initiale (RGB)
  const j = start * 4;

  const r0 = pixels[j];
  const g0 = pixels[j + 1];
  const b0 = pixels[j + 2];

  // 3. Initialiser la file BFS
  const queue = [start];
  let head = 0;

  // Marquer immédiatement le pixel de départ
  mask[start] = 1;

  const thresholdSquared = threshold * threshold;

  // 4. Parcourir la file
  while (head < queue.length) {
    const current = queue[head++];

    const x = current % w;
    const y = Math.floor(current / w);

    // 5. Examiner les quatre voisins
    const neighbors = [];

    if (x > 0) neighbors.push(current - 1); // Gauche
    if (x < w - 1) neighbors.push(current + 1); // Droite
    if (y > 0) neighbors.push(current - w); // Haut
    if (y < h - 1) neighbors.push(current + w); // Bas

    // 6. Tester chaque voisin
    for (const neighbor of neighbors) {
      // Ignorer les pixels déjà visités
      if (mask[neighbor] === 1) continue;

      const k = neighbor * 4;

      const dr = pixels[k] - r0;
      const dg = pixels[k + 1] - g0;
      const db = pixels[k + 2] - b0;

      const distanceSquared = dr * dr + dg * dg + db * db;

      // 7. Accepter si la couleur est suffisamment proche
      if (distanceSquared <= thresholdSquared) {
        mask[neighbor] = 1;
        queue.push(neighbor);
      }
    }
  }

  // 8. Retourner le masque final
  return mask;
}

function composite(source, candidate, mask) {
  // Créer une copie de l'image source
  const result = new Uint8ClampedArray(source);

  // Parcourir tous les pixels
  for (let i = 0; i < mask.length; i++) {
    // Modifier uniquement les pixels sélectionnés
    if (mask[i] === 1) {
      const j = i * 4;

      // Copier les composantes RGB du candidat
      result[j] = candidate[j]; // Rouge
      result[j + 1] = candidate[j + 1]; // Vert
      result[j + 2] = candidate[j + 2]; // Bleu

      // Ne pas modifier l'alpha de la source
    }
  }

  return result;
}

function overlap(predicted, expected) {
  let intersection = 0;
  let union = 0;

  // Parcourir tous les pixels
  for (let i = 0; i < predicted.length; i++) {
    const p = predicted[i] === 1;
    const e = expected[i] === 1;

    // Pixel présent dans les deux masques
    if (p && e) {
      intersection++;
    }

    // Pixel présent dans au moins un masque
    if (p || e) {
      union++;
    }
  }

  // Convention : deux masques vides donnent IoU = 1
  if (union === 0) {
    return 1;
  }

  return intersection / union;
}
