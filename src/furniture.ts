import * as T from 'three'
import {
  ball,
  batch,
  box,
  brass,
  cylinder,
  group,
  line,
  mesh,
  pi,
  place,
  shadow,
  texture,
} from './model'
import { candle, candlelight } from './festive'

function armchair(root: T.Group) {
  const p = group(root, [4.68, 0, 0.88])
  p.rotation.y = -0.47
  const velvet = '#851728',
    piping = '#b32d35'
  shadow(p, [0, 0.024, 0], 3.89, 3.22, 0.99)
  for (const x of [-0.8, 0.8])
    for (const z of [-0.65, 0.65]) {
      cylinder(p, '#482119', 0.097, 0.055, 0.4, [x, 0.2, z])
      cylinder(p, brass, 0.064, 0.057, 0.063, [x, 0.043, z])
      shadow(p, [x, 0.021, z], 0.57, 0.49)
    }
  box(p, velvet, [2.05, 0.37, 1.66], [0, 0.45, 0], 0.13)
  box(p, piping, [1.69, 0.32, 1.46], [0, 0.736, 0.133], 0.16)
  box(p, velvet, [1.95, 1.63, 0.52], [0, 1.24, -0.64], 0.25).rotation.x = -0.12
  for (const s of [-1, 1]) {
    box(p, velvet, [0.39, 0.76, 1.62], [s * 0.927, 0.857, 0.042], 0.18)
    box(p, piping, [0.4, 0.37, 1.69], [s * 0.927, 1.129, 0.056], 0.171)
    box(p, velvet, [0.388, 0.89, 0.76], [s * 0.882, 1.52, -0.443], 0.19).rotation.x = -0.18
    for (let i = 0; i < 6; i++) ball(p, brass, 0.025, [s * 0.93, 0.476 + 0.136 * i, 0.899])
    for (let i = 0; i < 3; i++) ball(p, '#661624', 0.038, [s * (i + 0.5) * 0.233, 1.739, -0.424])
  }
  const cushion = group(p, [0.21, 1.26, -0.056])
  cushion.rotation.set(-0.27, -0.21, -0.24)
  const map = texture(512, 512, (c) => {
    c.fillStyle = '#eac38a'
    c.fillRect(0, 0, 512, 512)
    c.translate(256, 256)
    c.strokeStyle = '#a72223'
    c.lineWidth = 12
    for (let i = 0; i < 8; i++) {
      c.rotate(pi / 4)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, 172)
      for (const y of [63, 100]) {
        c.moveTo(-42, y + 43)
        c.lineTo(0, y)
        c.lineTo(42, y + 43)
      }
      c.stroke()
    }
    c.setLineDash([9, 13])
    c.lineWidth = 5
    c.strokeRect(-188, -188, 376, 376)
  })
  box(cushion, new T.MeshStandardMaterial({ map }), [0.932, 0.902, 0.368], [0, 0, 0], 0.181)
}
function table(root: T.Group) {
  const p = group(root, [2.982, 0, 1.78])
  const wood = '#753719'
  shadow(p, [0, 0.025, 0], 1.79, 1.52)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * pi) / 3
    const leg = group(p)
    leg.rotation.y = a
    cylinder(leg, wood, 0.066, 0.04, 0.84, [0, 0.413, 0.39]).rotation.x = -0.17
    cylinder(leg, brass, 0.047, 0.042, 0.098, [0, 0.061, 0.45]).rotation.x = -0.17
    shadow(leg, [0, 0.025, 0.45], 0.42, 0.4)
  }
  cylinder(p, wood, 0.65, 0.594, 0.125, [0, 0.85, 0], 48)
  cylinder(p, brass, 0.646, 0.646, 0.025, [0, 0.87, 0], 48)
  cylinder(p, '#9b4d22', 0.648, 0.672, 0.06, [0, 0.931, 0], 48)
  const cup = group(p, [0.19, 0.963, 0.124])
  cylinder(cup, '#186153', 0.163, 0.127, 0.297, [0, 0.148, 0])
  cylinder(cup, '#361611', 0.15, 0.15, 0.008, [0, 0.299, 0])
  mesh(cup, new T.TorusGeometry(0.157, 0.011, 8, 32), brass, [0, 0.298, 0]).rotation.x = pi / 2
  line(cup, '#186153', 0.026, [
    [0.136, 0.241, 0],
    [0.255, 0.251, 0],
    [0.262, 0.136, 0],
    [0.136, 0.06, 0],
  ])
  for (let i = 0; i < 3; i++)
    box(
      cup,
      '#ffeac7',
      [0.09, 0.085, 0.078],
      [Math.cos(i * 2.09) * 0.068, 0.319, Math.sin(i * 2.09) * 0.068],
      0.023,
    ).rotation.y = i
  const wick = candle(p, -0.237, 0.963, -0.069, 0.302, 0.117)
  const lamp = place(p, new T.PointLight(0xffad54, 0.95, 2.25), [-0.237, 1.52, -0.069])
  return { wicks: [wick], lamp }
}
export function furniture(root: T.Group) {
  armchair(root)
  const light = table(root)
  batch(root)
  return candlelight(light)
}
