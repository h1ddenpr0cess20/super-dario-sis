# Super Dario Sis

The sequel to [Dario Kart](https://github.com/h1ddenpr0cess20/dario-kart): a 3D platformer on the [Madness Engine](https://github.com/h1ddenpr0cess20/madness-engine), starring Daniela.

> The Dario Kart Grand Prix is over, and Mr. Buttons, the teddy bear who has sat on Daniela's desk for twenty years, is gone. In his place, a note on a napkin: SBF has borrowed him as collateral for a new exchange, "backed one-to-one by vibes." A trail of stuffing leads out of the window. Daniela laces up her sneakers.

## Play

```sh
npm install
npm run dev      # http://127.0.0.1:5299
npm run build    # bakes the models, then builds to dist/
npm test
```

| | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Run | WASD or arrows | Left stick | Hold and drag toward where to go |
| Jump (again in the air to double jump; hold for height) | Space or J | A | JUMP |
| Ground pound (in the air) | Shift, K or L | B or X | POUND |
| Camera | Q / E, drag with the right mouse button, wheel to zoom, C to reset | Right stick | Two fingers |
| Pause, mute | Esc, M | Start | |

Stomp the Rug Pulls and the Memecoins from above, or flatten everything near you with a ground pound. Land on a beanbag to bounce (hold jump to go higher). Cold air from the fans in the server farm carries you up. The carpets in the Bahamas pull away a moment after you land on them. Every 25 tufts of stuffing gives a heart back, and each world hides three golden buttons.

## The worlds

1. **Mission Street.** The office park and its rooftops on a bright morning. Teaches every move.
2. **The Server Farm.** A datacenter at night: aisles of racks, Memecoins rolling down them, fans, lifts and shuttles.
3. **The Bahamas Penthouse.** Sunset over the sea: a dock, carpets that pull away, a marble tower, and SBF on the roof.

## SBF

The final boss throws coins in arcs (a red ring marks where each comes down), pops a focus pill, and charges, too fast, until he trips at the edge of the roof. Stomp him while he's dizzy. Three times, and Mr. Buttons falls out of his cargo shorts. He throws more and charges faster every time he gets up.

## The cast

Sculpted in Dario Kart's style, with the engine's people (`madness-engine/characters/person`): a big friendly head, the look in a few bold pieces. `cast.html` lines them all up.

- **Daniela** (`src/cast/daniela.js`): long honey-brown waves with lighter ends, warm brown eyes, a Claude-orange blazer over a cream top, dark jeans, white sneakers, a fine gold chain.
- **SBF** (`src/cast/sbf.js`): an enormous mop of dark curls, sleepless eyes with dark rings, a stimulant patch on one arm, a rumpled grey tee with his new exchange's logo, khaki cargo shorts, white tube socks.
- **Mr. Buttons** (`src/cast/things.js`): one bead eye, one big blue button, a red bow and a patch on his tummy.
- **Rug Pulls**: little runner rugs that hump along like inchworms and yank themselves out from under you.
- **Memecoins**: the engine's own Bitcoin coin (`madness-engine/props/bitcoin-coin`), rolling on its edge. SBF throws the small ones.

Their moves for platforming (the jump with the game doing the flying, a tuck for the flip and the pound, a hug, a dizzy sway, SBF's fidgeting) are in `src/cast/moves.js`.

## How it's built

- `src/levels/`: each world as data: blocks (given by their tops), movers, carpets, beanbags, fans, checkpoints, the stuffing, buttons, minions and tips.
- `src/game/world.js` stands a world up; `play.js` plays it (Daniela's controller, the minions, pick-ups); `collide.js` is the box collision; `boss.js` is SBF.
- The models are baked by `npm run bake` into `public/bakes/`, as Dario Kart's drivers are, and sculpted in a worker for any that are missing.
- The music is the engine's band playing tunes written for this game (`src/sound.js`).

A work of parody. All the characters are caricatures.
