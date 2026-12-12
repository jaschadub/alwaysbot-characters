# Wicklet

A brave little candle who keeps its flame steady, even when its knees wobble.

Original SVG character by Jascha Wanger (https://jascha.me). Artwork and manifest
are dedicated to the public domain under CC0-1.0. No third-party art is used.

Wicklet is 96 × 128 pixels: an ivory wax body, little wax arms and feet, and an
amber flame. AlwaysBot draws the face. The flame uses a head-attached ear role
so it wobbles during dances and stays attached when the candle tilts. Its pale
inner light gently pulses while asleep.

A broader, uneven wax base, one long drip, shorter arms, and broad feet give
Wicklet a grounded silhouette. Its slower walk and restrained flame movement
keep it gentle and slightly cautious. The wax stays solid during `brave-face`;
the flame grows modestly and settles after the body. Its suggested chat accent
is warm amber (`#efa044`).

Listening holds a narrow flame steady with a raised hand; speaking uses small
alternating hand gestures and flame pulses; working combines a hand-to-head
gesture, foot taps, and a tighter flicker. All three state loops match at their
endpoints, and the dark face colors remain unchanged.

From the project root:

```sh
alwaysbot character check packs/wicklet
alwaysbot character preview packs/wicklet --out wicklet-preview.html
```

Open `wicklet-preview.html` to try the acts, moods, dance, and both backgrounds.
To use Wicklet, copy this folder into the directory printed by
`alwaysbot character folder`, then run `alwaysbot character use wicklet`.

License: https://creativecommons.org/publicdomain/zero/1.0/

Its own moves (in `moves.toml`): `brave-face` (stands tall as its flame grows big
and steady), `knee-wobble` (knees knock while the flame stays still) and
`flicker` (the flame dances, then settles). Try `/move` in the chat.
