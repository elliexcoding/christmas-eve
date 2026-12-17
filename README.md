# Christmas Eve

A 3D Christmas room built with Three.js, TypeScript and Vite. The scene generates its models and textures locally.

![A candlelit fireplace, a Christmas tree and a snowy cottage](preview.png)

## Run locally

Use Node.js 24 and a browser with WebGL 2. Run these commands in the project directory.

```sh
npm ci
npm run dev
```

Open the address that Vite prints. Move the pointer to change the viewpoint slightly.
The system setting for reduced motion stops the animation and camera movement.

Run `npm run build` to check the types and build the site in `dist/`.
Run `npm run preview` to serve that build locally.

## Extend the scene

Register a new function in `builders` in [src/main.ts](src/main.ts).
Each function receives its own named Three.js group.
Add models to that group and optionally return an update function that receives time in seconds.

- [room.ts](src/room.ts) builds the walls, floor, ceiling and window frame.
- [landscape.ts](src/landscape.ts) builds the outdoor view and animates the snow.
- [hearth.ts](src/hearth.ts) builds the fireplace and animates the flames, sparks and lighting.
- [tree.ts](src/tree.ts) builds the tree and presents.
- [furniture.ts](src/furniture.ts) builds the armchair and table.
- [festive.ts](src/festive.ts) and [model.ts](src/model.ts) provide reusable decorations, shapes and materials.

The floor is at `y = 0`. Positive Z points towards the camera.
Keep objects that need their own movement or input outside groups passed to `batch()`.
This function combines fixed meshes that share a material, so they lose their individual identities.
The renderer calculates shadows once. Set `renderer.shadowMap.needsUpdate` when a shadow caster moves.

## Visual checks

Check the scene in landscape and portrait orientations.
Confirm that the fire stays inside the arch and snow stays outside the window.
Enable reduced motion and check that the scene stays still after a resize.

## Add the main menu

Put the menu inside `#menu-overlay` in [index.html](index.html).
Use a single container with native buttons or links.
The grid centres the container above the scene and lets pointer events reach the uncovered canvas.
Keep the container close to the size of the menu.
Use the `hidden` attribute on the container when the menu is closed.

The scene listens for pointer movement on `#scene`.
Moving onto the menu returns the camera to its central position.
[src/style.css](src/style.css) defines keyboard focus outlines and the festive cursors.
The cursor coordinates specify the click point in pixels from the top left of each image.
