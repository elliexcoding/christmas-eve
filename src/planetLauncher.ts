import * as T from 'three'
import { wreath } from './festive'
import { ball, batch, glow, gold, group, line, lit, mesh, pi, relief, texture } from './model'

function planet(parent: T.Group) {
  const body = group(parent, [0, -0.053, 0.91])
  const mint = new T.MeshStandardMaterial({ color: '#42ffe1', emissive: '#0b807d', roughness: 0.28 })
  mesh(body, new T.SphereGeometry(0.338, 40, 32), mint, [0, 0, 0])
  const orbit = mesh(body, new T.TorusGeometry(0.485, 0.038, 12, 64), gold, [0, 0, 0])
  orbit.rotation.set(-1.18, 0, 0.32, 'ZXY')
  for (const side of [-1, 1]) {
    ball(body, '#211332', 0.035, [side * 0.112, 0.043, 0.316], [1, 1.38, 0.54])
    ball(body, lit('#ffffff'), 0.011, [side * 0.112 - 0.006, 0.06, 0.334])
    ball(body, lit('#ff8290'), 0.038, [side * 0.18, -0.012, 0.286], [1.1, 0.58, 0.32])
  }
  line(body, '#2d1639', 0.012, [
    [-0.04, 0, 0.338],
    [0, -0.03, 0.338],
    [0.04, 0, 0.338],
  ])

  const hat = group(body, [0.065, 0.28, 0.09])
  hat.rotation.z = -0.26
  const cap = new T.Shape()
  cap.moveTo(-0.21, 0)
  cap.bezierCurveTo(-0.1, 0.36, 0.16, 0.43, 0.314, 0.12)
  cap.quadraticCurveTo(0.174, 0.21, 0.19, 0)
  cap.closePath()
  relief(
    hat,
    new T.MeshStandardMaterial({ color: '#f92740', emissive: '#830511' }),
    cap,
    0.1,
    [0, 0, 0],
    0.022,
  )
  const fur = new T.MeshStandardMaterial({ color: '#fff8df', emissive: '#a99477' })
  ball(hat, fur, 0.078, [0.316, 0.119, 0.07])
  ball(hat, fur, 0.065, [0, 0, 0.096], [3.95, 1, 1.7])
  batch(body)
  return body
}

export function planetLauncher(scene: T.Scene, link: HTMLAnchorElement) {
  const frame = wreath(scene)
  frame.name = 'planet-grab'
  batch(frame)
  const display = group(frame)
  const sky = texture(512, 512, (c) => {
    const night = c.createLinearGradient(0, 0, 0, 512)
    night.addColorStop(0, '#101344')
    night.addColorStop(1, '#6640af')
    c.fillStyle = night
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#fff0ab'
    for (const [x, y, r] of [
      [110, 116, 16],
      [174, 86, 7],
      [60, 226, 11],
      [147, 393, 10],
      [384, 340, 16],
      [436, 287, 6],
      [416, 170, 12],
      [288, 429, 9],
    ]) {
      c.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 4,
          d = i % 2 ? r * 0.3 : r
        c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
      }
      c.fill()
    }
  })
  mesh(display, new T.CircleGeometry(0.67, 64), new T.MeshBasicMaterial({ map: sky }), [0, 0, 0.329])
  mesh(display, new T.TorusGeometry(0.67, 0.043, 12, 64), gold, [0, 0, 0.342])
  mesh(display, new T.TorusGeometry(0.617, 0.009, 8, 64), lit('#ffdd85'), [0, 0, 0.35])
  const halo = glow(display, [0, 0, 0.38], 2.2, '#ffb647', 0.26)
  const globe = planet(display)

  // Project the wreath into the full-screen overlay so the native link follows the camera.
  const centre = new T.Vector3(),
    edge = new T.Vector3()
  link.classList.add('mounted')
  return (camera: T.Camera, seconds: number) => {
    display.visible = !link.hidden
    if (link.hidden) return
    frame.localToWorld(centre.set(0, 0, 0.32)).project(camera)
    frame.localToWorld(edge.set(1, 0, 0.32)).project(camera)
    const unit = ((edge.x - centre.x) * innerWidth) / 2
    const x = (centre.x * innerWidth) / 2
    const y = (-centre.y * innerHeight) / 2
    const active = link.matches(':hover, :focus-visible')
    link.style.setProperty('--unit', unit.toFixed(1) + 'px')
    link.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`

    globe.rotation.z = 0.068 * Math.sin(seconds * 1.6)
    globe.scale.setScalar(active ? 1.06 : 1)
    halo.material.opacity = active ? 0.84 : 0.28
  }
}
