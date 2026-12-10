#!/usr/bin/env python3
"""Adds each pack's votes and featured rank to the store's extras.json.

Votes are the thumbs-up reactions on the pack's vote issue in this
repository; ranking.json says which issue belongs to which pack and which
packs the maintainers feature. The counts come from GitHub's REST API with
the workflow's own read-only token. AlwaysBot never counts anything: it
only reads the numbers this writes.

The numbers go into extras.json, never index.json: released AlwaysBots
refuse fields they do not know in index.json, so it holds only the fields
every one of them reads.

    python3 -I scripts/popularity.py --index _site/index.json \
        --extras _site/extras.json --ranking ranking.json \
        --previous extras.json --repo owner/name

A pack with no vote issue gets 0. When GitHub cannot be asked (no
network, an error, --offline), a pack keeps the count it had in the
previous extras.json, so a hiccup never reshuffles the store.
"""

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request

API = "https://api.github.com"
REPO = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")


class Problem(Exception):
    pass


def positive_int(value):
    return isinstance(value, int) and not isinstance(value, bool) and value > 0


def read_ranking(text, ids):
    """Checks ranking.json against the packs in the index."""
    try:
        ranking = json.loads(text)
    except ValueError as error:
        raise Problem(f"ranking.json is not JSON: {error}")
    if not isinstance(ranking, dict) or set(ranking) - {"votes", "featured"}:
        raise Problem('ranking.json holds only "votes" and "featured"')
    votes = ranking.get("votes", {})
    featured = ranking.get("featured", {})
    problems = []
    for name, table in (("votes", votes), ("featured", featured)):
        if not isinstance(table, dict):
            raise Problem(f'"{name}" in ranking.json maps pack names to numbers')
        for pack, number in table.items():
            if pack not in ids:
                problems.append(f'{name}: no pack called "{pack}" is in the store')
            if not positive_int(number):
                problems.append(f"{name}: {pack} needs a whole number from 1 up")
        seen = [n for n in table.values() if positive_int(n)]
        if len(seen) != len(set(seen)):
            problems.append(f"{name}: two packs share a number")
    if problems:
        raise Problem("ranking.json: " + "; ".join(problems))
    return votes, featured


def fetch_issue(repo, number, token):
    """The issue as GitHub's REST API returns it."""
    request = urllib.request.Request(f"{API}/repos/{repo}/issues/{number}")
    request.add_header("Accept", "application/vnd.github+json")
    request.add_header("X-GitHub-Api-Version", "2022-11-28")
    request.add_header("User-Agent", "alwaysbot-characters-store")
    if token:
        request.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.load(response)


def thumbs_up(issue, repo, number):
    """The thumbs-up count of an issue that really is this repository's."""
    if not isinstance(issue, dict):
        raise Problem(f"issue {number}: an odd answer")
    if issue.get("number") != number or not str(issue.get("repository_url", "")).endswith(
        f"/repos/{repo}"
    ):
        raise Problem(f"issue {number} is not in {repo} (moved?)")
    if "pull_request" in issue:
        raise Problem(f"#{number} is a pull request, not an issue")
    count = (issue.get("reactions") or {}).get("+1")
    if not isinstance(count, int) or count < 0:
        raise Problem(f"issue {number}: no thumbs-up count")
    return count


def previous_counts(text):
    """Each pack's popularity in the last published extras.json, if any."""
    try:
        packs = json.loads(text).get("packs", {})
    except (ValueError, AttributeError):
        return {}
    counts = {}
    for pack, entry in packs.items() if isinstance(packs, dict) else []:
        if isinstance(entry, dict) and isinstance(entry.get("popularity"), int):
            if not isinstance(entry["popularity"], bool):
                counts[pack] = max(0, entry["popularity"])
    return counts


def rank(ids, extras, votes, featured, fetch, previous, log=print):
    """Writes popularity, featured and vote_issue for each pack into
    extras.json's packs (by id), keeping what else is there."""
    packs = extras.setdefault("packs", {})
    for pack in ids:
        entry = packs.setdefault(pack, {})
        for key in ("popularity", "featured", "vote_issue"):
            entry.pop(key, None)
        number = votes.get(pack)
        count = 0
        if number is not None:
            try:
                count = fetch(number)
            except Exception as error:  # network, API or a moved issue
                count = previous.get(pack, 0)
                log(f"::warning::{pack}: could not count issue {number} ({error}); keeping {count}")
        entry["popularity"] = count
        if pack in featured:
            entry["featured"] = featured[pack]
        if number is not None:
            entry["vote_issue"] = number
    return extras


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--index", required=True, help="the built index.json (read only)")
    parser.add_argument("--extras", required=True, help="the built extras.json to add to")
    parser.add_argument("--ranking", required=True, help="ranking.json")
    parser.add_argument("--previous", help="the last published extras.json")
    parser.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", ""))
    parser.add_argument("--offline", action="store_true", help="do not ask GitHub")
    args = parser.parse_args(argv)

    with open(args.index, encoding="utf-8") as file:
        index = json.load(file)
    order = [entry["id"] for entry in index["packs"]]
    ids = set(order)
    try:
        with open(args.extras, encoding="utf-8") as file:
            extras = json.load(file)
    except FileNotFoundError:
        extras = {"format": index.get("format", 1), "packs": {}}
    try:
        with open(args.ranking, encoding="utf-8") as file:
            votes, featured = read_ranking(file.read(), ids)
    except FileNotFoundError:
        votes, featured = {}, {}
    except Problem as problem:
        print(problem, file=sys.stderr)
        return 1
    previous = {}
    if args.previous and os.path.exists(args.previous):
        with open(args.previous, encoding="utf-8") as file:
            previous = previous_counts(file.read())

    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if args.offline:
        def fetch(number):
            raise Problem("offline")
    else:
        if not REPO.match(args.repo):
            print("give --repo owner/name", file=sys.stderr)
            return 1

        def fetch(number):
            return thumbs_up(fetch_issue(args.repo, number, token), args.repo, number)

    rank(order, extras, votes, featured, fetch, previous)
    with open(args.extras, "w", encoding="utf-8") as file:
        file.write(json.dumps(extras, indent=2, ensure_ascii=False) + "\n")
    voted = sum(1 for pack in order if "vote_issue" in extras["packs"][pack])
    print(f"Counted votes for {voted} of {len(order)} packs.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
