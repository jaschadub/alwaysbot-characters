# Orb

A floating sphere of light with a ring around it and a dark visor for a
face. It has no legs: it hovers over a soft shadow and glides.

Orb shows with its whole body what the bot is doing, so a glance tells you
which it is:

- **Listening:** it turns mint, and the ring levels out into a wide halo
  that slowly breathes.
- **Speaking:** it turns pink, and the ring pulses out with the voice.
- **Working** (thinking, or running a tool): it turns amber, the ring rises
  into a small wobbling crown and three small orbs circle it.

It has three signature moves of its own: `split` (it splits into three small
orbs that shoot out and snap back together), `flip` (it rises and flips its
ring over like a coin) and `scan` (its visor slides side to side). Ask for
one with `/move split` in the chat. It splits when it gets excited or
surprised, flips when it is happy and scans when it is confused, now and
then.

Drawn by Jascha Wanger (https://jascha.me). Released under CC0 1.0: no
rights reserved.

Its moves are in `moves.toml` and its looks while listening, speaking and
working in `states.toml`. An AlwaysBot from before those shows Orb without
them: standing on the ground, with the states on its face only.
