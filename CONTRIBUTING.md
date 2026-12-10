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
   aimed at someone is not.
4. **Data only.** Only `character.toml`, the pictures it uses,
   `moves.toml` (its own moves, optional), `states.toml` (its looks while
   listening, speaking and working, and floating; required), `README.md`,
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

## Reporting a problem

If a character in the store breaks these rules, or you think one is
harmful, open an issue. For a security problem (for example a character that
gets past the checks), use private reporting as described in
[SECURITY.md](SECURITY.md) instead.
