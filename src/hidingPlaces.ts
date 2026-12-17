import type { Point } from './model'

export interface HidingPlace {
  eyes: Point
  size: number
  tilt: number
  hint: string
}

// Positions refer to the eyes so that even a partly hidden elf can be selected.
export const places: readonly HidingPlace[] = [
  { eyes: [1.79, 0.88, 2.99], size: 0.81, tilt: -0.23, hint: 'Fancy a pony ride?' },
  { eyes: [-1.65, 0.34, 3.32], size: 0.77, tilt: 0.24, hint: 'Once upon a time…' },
  { eyes: [-1.63, 0.73, 1.72], size: 0.92, tilt: 0.14, hint: 'All aboard!' },
  { eyes: [3.12, 1.47, 1.53], size: 0.91, tilt: -0.16, hint: 'I can smell hot chocolate.' },
  { eyes: [-2.45, 1.23, 0.76], size: 0.9, tilt: -0.28, hint: 'I love unwrapping presents.' },
  { eyes: [1.08, 3.39, 0.29], size: 0.86, tilt: 0.24, hint: 'It’s warm above the fire.' },
  { eyes: [4.29, 2.23, -0.24], size: 0.9, tilt: -0.12, hint: 'What a comfy chair!' },
  { eyes: [-3.06, 2.65, 0.86], size: 0.75, tilt: -0.36, hint: 'I’m hiding among the baubles.' },
  { eyes: [3.95, 1.93, -1.66], size: 0.82, tilt: -0.22, hint: 'I can smell gingerbread.' },
  { eyes: [-0.09, 4.05, -0.57], size: 0.8, tilt: -0.19, hint: 'I’m near a big red bow.' },
  { eyes: [1.65, 1.23, 0.41], size: 0.78, tilt: 0.41, hint: 'I’m on guard with a soldier.' },
  { eyes: [-3.89, 1.15, 1.49], size: 0.73, tilt: 0.28, hint: 'Look for a golden ribbon.' },
  { eyes: [3.91, 3.14, -1.63], size: 0.77, tilt: 2.96, hint: 'Can you see me through the glass?' },
  { eyes: [-1.55, 2.41, 0.4], size: 0.74, tilt: 0.46, hint: 'Has Santa filled the stockings?' },
]

export function hidingPlaces(random = Math.random) {
  let remaining: HidingPlace[] = []
  let previous: HidingPlace | undefined
  return () => {
    if (!remaining.length) remaining = [...places]
    // Start with a larger elf. Use every hiding place before repeating one.
    const choices = previous
      ? remaining.filter((p) => p !== previous)
      : remaining.filter((p) => p.size >= 0.9)
    previous = choices[Math.floor(random() * choices.length)]
    remaining.splice(remaining.indexOf(previous), 1)
    return previous
  }
}
