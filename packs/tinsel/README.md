# Tinsel

A merry workshop elf with a crooked bell cap, peppermint stockings, and one
more present to finish. Original SVG character by Jascha Wanger
(https://jascha.me), dedicated to the public domain under **CC0-1.0**.
No third-party art is used.

Tinsel is 104 × 136 pixels. AlwaysBot supplies the face and standard
movement. The pointed ears follow the head, the mittens swing at the
shoulders, and the curled boots stay attached to the striped stockings.
The character's suggested chat accent is pine green (`#287953`).

The simplified collar, broad stocking stripe, and larger mittens keep the
outfit readable at desktop size. A larger metal bell follows gestures with
a slight delay and settles after each signature move. It does not glow or
pulse while sleeping.

## Signature moves

- `jingle-hop`: two little celebratory hops with a swinging cap bell.
- `ta-da`: gather the mittens, then spread both arms to present a surprise.

Ask for `/move jingle-hop` or `/move ta-da`. These moves contain only
declarative poses in `moves.toml`, not executable animation code.

## Conversation states

- Listening: cup one ear, tilt the head, and perk up both ears.
- Speaking: alternate open mitten gestures in a brisk rhythm.
- Working: fold inward with the mittens, pause to press, then fold the other side.

The coat button also changes color, but the gestures distinguish the
states without relying on color. `states.toml` has matching loop endpoints.
Older versions ignore the optional moves and states and retain the usual
AlwaysBot face and movement.

```sh
alwaysbot character check packs/tinsel
alwaysbot character preview packs/tinsel --out tinsel-preview.html
```

Open the preview to inspect acts, moods, signature moves, and both desktop
backgrounds. Mood `listening` shows listening, `thinking` shows working,
and the Talking checkbox shows speaking.

To use Tinsel, copy this folder into the directory printed by
`alwaysbot character folder`, then run `alwaysbot character use tinsel`.

License: https://creativecommons.org/publicdomain/zero/1.0/
