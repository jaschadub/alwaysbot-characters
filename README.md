# AlwaysBot characters

The character store for [AlwaysBot](https://github.com/jaschadub/AlwaysBot):
characters for the pet that people made and shared. Each one is free and
under an open license.

**Browse them moving at <https://characters.alwaysbot.org/>.**

## Adding a character

In AlwaysBot's settings, open **Pet**, press **Get more characters…**, then
**Show** to see one moving and **Add** to add it. Or from a terminal:

```sh
alwaysbot character browse          # what the store has
alwaysbot character add <name>      # shows who made it and asks first
alwaysbot character use <name>      # make it the pet
alwaysbot character remove <name>   # take it away again
```

AlwaysBot only goes online for the store when you do one of these. It never
adds or updates anything on its own.

## How a character stays harmless

A character is data only: a `character.toml`, the pictures it names (SVG,
PNG or WebP), optionally a `moves.toml` with its own signature moves and a
`lines.toml` with the short lines it announces them with, a `sheet.toml`
naming the style of its Info Sheet, a `props.toml` with props it brings
into short scenes (such as a locker it climbs into to sleep) and their
pictures, and a
required `states.toml` with its looks while it listens, speaks and works, all plain
numbers and colors within fixed limits. AlwaysBot never runs anything
from it. Before a character is
written to your computer:

- the store's list comes from this repository over HTTPS, and redirects are
  not followed;
- every file must match the size and SHA-256 in that list;
- the character goes through the same checks as one you make yourself:
  fixed fields only, colors and sizes checked, SVG files with scripts,
  event attributes or outside links refused, 256 KB per file and 1 MB per
  character, no links or folders;
- the name, author and license must be the ones you were shown.

A character you made yourself with the same name is never replaced, and
`remove` only removes characters that came from the store.

The list, `index.json`, is built by this repository's workflow from the
`packs/` folder after review, and signed there with
[cosign](https://docs.sigstore.dev/) (`index.json.sigstore.json`). To check
a copy by hand (`extras.json`, with its own `.sigstore.json`, is checked the
same way):

```sh
cosign verify-blob index.json \
  --bundle index.json.sigstore.json \
  --certificate-identity https://github.com/jaschadub/alwaysbot-characters/.github/workflows/store.yml@refs/heads/main \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

## Popular characters

The gallery and AlwaysBot can show the most popular characters first.
Popularity is the number of thumbs-up reactions on each character's vote
issue here on GitHub (the gallery card links to it), plus a few
characters the maintainers feature. The store's workflow counts the votes
once a day with GitHub's REST API and writes them into `extras.json`;
AlwaysBot only reads the numbers and never counts or reports what you add.
See [CONTRIBUTING.md](CONTRIBUTING.md#votes-and-the-popular-order).

## Sending in a character

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: make a pack with the
guide in AlwaysBot's
[`characters/SKILL.md`](https://github.com/jaschadub/AlwaysBot/blob/main/characters/SKILL.md),
check it with `alwaysbot character check`, and open a pull request that adds
its folder under `packs/`. Characters must be your own original work under
an open license.

## Layout

| Path | What it is |
|---|---|
| `packs/<name>/` | One character: `character.toml`, its pictures, an optional `moves.toml` (its own moves), an optional `lines.toml` (what it says as it starts one), an optional `sheet.toml` (its Info Sheet's style), an optional `props.toml` (props and scenes with them), an optional `habits.toml` (eyes that stay open, a helmet for big stunts), a `states.toml` (its looks while listening, speaking and working, required in the store), a `README.md` and an optional `preview.png`. |
| `index.json` | The list AlwaysBot reads. Built by the workflow; do not edit it by hand. It only ever holds fields every released AlwaysBot knows, so older versions keep working. |
| `extras.json` | More about each character (the day it joined the store, its votes and featured rank), read by newer AlwaysBots and the gallery. Built by the workflow too. |
| `ranking.json` | Which issue holds each character's votes, and the featured picks. Maintainers edit it. |
| `scripts/popularity.py` | Counts the votes into `extras.json` (tests: `python3 -I -m unittest discover -s scripts`). |
| `site/` | The gallery page, built together with the list. |
| `.github/workflows/store.yml` | Checks every pack, builds the list and the gallery, counts the votes, signs the list. Runs on every push and once a day. |

## License

Each character has its own license and credit, named in its
`character.toml` and `README.md`. Everything else here is
Copyright 2026 Jascha Wanger (<https://jascha.me>) and AlwaysBot
contributors, under the Apache
License 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)).
