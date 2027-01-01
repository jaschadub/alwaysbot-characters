# Sending in a character

Thank you for making one. A character goes into the store through a pull
request that adds one folder under `packs/`.

## Rules

1. **Original work.** Draw it yourself, or use art whose license lets you
   share it (and say where it came from in `source`). No characters, mascots,
   logos or names that belong to someone else, and no lookalikes of them,
   even renamed.

   The one exception is an open-source project's mascot whose creator lets
   anyone use and change it, such as Tux, the Go gopher or Ferris. Draw it
   afresh rather than copying the original file, use the license the
   creator gives (or CC0 for your drawing where the creator's own terms are
   not a standard license), put `source` at the creator's own page, and
   credit them in `author` and the pack's `README.md` exactly as their terms
   ask. A maintainer checks those terms before merging.
2. **An open license.** The store takes `CC0-1.0`, `CC-BY-4.0`,
   `CC-BY-SA-4.0`, `Apache-2.0` and `MIT`. Put the license's name in
   `character.toml` and in the pack's `README.md`.
3. **Friendly for everyone.** Nothing hateful, sexual, violent or meant to
   scare. It sits on people's desks.
   Signature moves too: a kick or a punch into the air is fine, a move
   aimed at someone is not. The same goes for scenes with props.
4. **Data only.** Only `character.toml`, the pictures it uses,
   `moves.toml` (its own moves, optional), `lines.toml` (what it says as
   it starts one of its moves, optional), `states.toml` (its looks while
   listening, speaking and working, and floating; required), `sheet.toml`
   (the style of its Info Sheet, optional), `props.toml` (props and the
   short scenes it plays with them, optional) and `habits.toml` (eyes that
   stay open, a helmet for big stunts; optional) with the pictures they name,
   `README.md`,
   `LICENSE` and
   `preview.png` may be in the folder.
5. **Clear states.** Someone glancing at the pet must see whether the bot
   is listening, speaking or working. `states.toml` needs a look for all
   three, each different from the others in at least two ways (motion plus
   shape or color); see "Show what the bot is doing" in the guide. The
   store's check refuses a pack without all three.
6. **A new name.** The folder name is the character's name in AlwaysBot: 1
   to 32 lowercase letters, digits or dashes, not one of the characters that
   ship with AlwaysBot (`robot`, `ferris`, `cat`) and not one already here.

## Steps

1. Make the pack with the guide in AlwaysBot's
   [`characters/SKILL.md`](https://github.com/jaschadub/AlwaysBot/blob/main/characters/SKILL.md).
   It works for people and for coding agents.
2. Check it and look at it in both looks (dark and light) and every act:

   ```sh
   alwaysbot character check packs/<name>
   alwaysbot character preview packs/<name>
   ```

3. Add a `README.md` in the folder: what it is, who drew it, the license.
   A `preview.png` (the preview page's stage, standing still) is welcome; it
   shows in the app's store list.
4. Open a pull request that adds only `packs/<name>/`. Do not edit
   `index.json` or `extras.json`; the workflow builds them after the merge.

The workflow runs the same checks AlwaysBot runs when it adds a character,
plus the store's own: license, stray files, name. A maintainer then looks at
the art itself and merges.

To change a character that is already here, open a pull request from its
author, or with their agreement. Every change makes AlwaysBot offer the
character as an update; nobody's copy changes until they accept it.

## Votes and the "popular" order

The gallery and AlwaysBot's store list can sort by **popular**. The order
comes only from what GitHub already shows, counted by this repository's
workflow; AlwaysBot never counts or reports what anyone adds.

- **Votes.** After a character is merged, a maintainer opens one issue for
  it (for example "Vote for Tux") and adds its number to `ranking.json`
  under `votes`. A thumbs-up reaction on that issue is a vote; other
  reactions and comments do not count. The gallery card links to the issue.
  A character without a vote issue has 0 votes.
- **Featured.** Maintainers can feature a character by giving it a rank
  under `featured` in `ranking.json` (1 comes first). Featured characters
  lead the popular order; the rest follow by votes, then by name.
- **Counting.** The workflow runs `scripts/popularity.py` on every push to
  main and once a day. It reads each vote issue's thumbs-up count through
  GitHub's REST API with the workflow's read-only token, writes
  `popularity`, `featured` and `vote_issue` into each pack's entry in
  `extras.json` (never `index.json`, which older AlwaysBots must still
  read), and signs both files as usual. If GitHub cannot be reached, a
  character keeps its last count.

```json
{
  "votes": { "tux": 12 },
  "featured": { "tux": 1 }
}
```

Only maintainers change `ranking.json`; a pull request that adds a
character leaves it alone. Every name in it must be a character in
`packs/`, and two characters cannot share an issue or a rank, so remove a
character's lines when the character leaves the store.

## Reporting a problem

If a character in the store breaks these rules, or you think one is
harmful, open an issue. For a security problem (for example a character that
gets past the checks), use private reporting as described in
[SECURITY.md](SECURITY.md) instead.
