# Christmas Eve

A 3D Christmas room built with Three.js, TypeScript and Vite. The scene generates its models and textures locally.

[Play Christmas Eve](https://elliexcoding.github.io/christmas-eve/)

![A candlelit fireplace, a Christmas tree and a snowy cottage](preview.png)

## Run locally

Use Node.js 24, pnpm and a browser with WebGL 2. Run these commands in the project directory.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Open the address that Vite prints. Move the pointer to change the viewpoint slightly.
The system setting for reduced motion stops the animation and camera movement.

Run `pnpm run build` to check the types and build the site in `dist/`.
Run `pnpm run preview` to serve that build locally.

## Switch the room theme

Select the framed planet above the snowboard to visit **Christmas in space**.
The room lifts off and lands on the Moon in about six seconds.
Select **Skip flight** or press Escape to land immediately.
Reduced motion skips the flight. Select the framed tree to return to the snowy cottage immediately.
The picture shows the other theme. The menu supports Tab and Enter.
The browser remembers your choice in this tab if session storage is available.

## Extend the scene

Register a new function in `builders` in [src/main.ts](src/main.ts).
Each function receives its own named Three.js group.
Add models to that group and optionally return an update function that receives time in seconds.

- [room.ts](src/room.ts) builds the walls, floor, ceiling and window frame.
- [theme.ts](src/theme.ts) switches the window view, wallpaper and tree decorations.
- [landscape.ts](src/landscape.ts) builds the winter view and animates the snow.
- [flight.ts](src/flight.ts) animates the camera, window light and stars using the timings in [flightPose.ts](src/flightPose.ts).
- [moon.ts](src/moon.ts) draws the lunar landscape and builds the rocket.
- [hearth.ts](src/hearth.ts) builds the fireplace and animates the flames, sparks and lighting.
- [tree.ts](src/tree.ts) builds the tree and presents.
- [decorations.ts](src/decorations.ts) adds the toys, open storybook and snowboard.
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

## Play Santa’s Planet Grab

Select the planet in the wreath or the ribbon below it. You can also press Tab and then Enter.
Select **EN** for English or **JP** for Japanese in the top right.
You can switch during a question. The timer continues and each answer keeps its letter.
The browser remembers the language if it permits local storage.

Choose one difficulty for all teams before starting the game.

- **Beginner** is the default for children.
- **Medium** is for secondary school students.
- **Hard** is for adults and university graduates.

Higher star values give harder questions within each level. All questions have a 20-second timer.
**Play again** keeps the level. Select **Change settings** to change it.

Select **Main menu** in the top left to return to the room.
During a game, select **Return to menu** to confirm or **Go back** to resume play.
The [standalone game](public/planet-grab.html) runs offline. Its **Game setup** button returns to team selection.

[planetLauncher.ts](src/planetLauncher.ts) places a native link over the 3D wreath.
It projects the wreath’s centre and size onto the screen as the camera moves.
The link stays available when WebGL 2 is unavailable.
The rest of the scene accepts pointer movement through the menu overlay.

Run `node --test tests/planet-grab.test.cjs` to check the game rules and questions.

## Play The Naughty Elf

Select the elf or the green label below the fireplace. Choose a level.

- **Easy — Little Helpers** gives you a full-sized elf in more visible positions. Hints are available immediately.
- **Hard — Expert Elf Hunters** hides more of the elf. His size varies from 65% to 90%, and his hat can turn green.
  Hints become available 15 seconds after the wrapping paper clears.

On small screens, the game increases the elf’s size to keep his face visible.
Look for the elf together and select him when you find him.
Use **Hint** for a clue. Select **Show me** to mark his location.
When you find him, he hides again after a two-second countdown. Select **End game** or press Escape to return to the room.
Use Tab and Enter to play with a keyboard. There is no time limit or score.

[Hiding places](src/hidingPlaces.ts) specify the eye positions for each level, the tilt and the clue.
When changing the scenery or camera, check that the face is visible in all fourteen places on both levels in portrait and landscape.
Run `node --test tests/*.test.*` with Node.js 24 to check both games.
