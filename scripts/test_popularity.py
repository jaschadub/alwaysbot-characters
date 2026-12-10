"""Tests for popularity.py: python3 -I -m unittest discover -s scripts"""

import json
import os
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import popularity  # noqa: E402

REPO = "owner/store"


def index(*ids):
    return {"format": 1, "packs": [{"id": i, "name": i.title(), "revision": "x"} for i in ids]}


def issue(number, up, repo=REPO, **more):
    found = {
        "number": number,
        "repository_url": f"https://api.github.com/repos/{repo}",
        "reactions": {"+1": up, "-1": 99, "heart": 5},
    }
    found.update(more)
    return found


class Ranking(unittest.TestCase):
    def test_a_good_ranking_is_read(self):
        votes, featured = popularity.read_ranking(
            '{"votes": {"tux": 3, "orb": 4}, "featured": {"orb": 1}}', {"tux", "orb"}
        )
        self.assertEqual(votes, {"tux": 3, "orb": 4})
        self.assertEqual(featured, {"orb": 1})
        self.assertEqual(popularity.read_ranking("{}", {"tux"}), ({}, {}))

    def test_a_bad_ranking_is_refused(self):
        for text in [
            "not json",
            "[]",
            '{"votes": {"ghost": 3}}',
            '{"votes": {"tux": 0}}',
            '{"votes": {"tux": "3"}}',
            '{"votes": {"tux": true}}',
            '{"votes": {"tux": 3, "orb": 3}}',
            '{"featured": {"tux": 1, "orb": 1}}',
            '{"featured": {"tux": -2}}',
            '{"likes": {}}',
            '{"votes": [1]}',
        ]:
            with self.assertRaises(popularity.Problem, msg=text):
                popularity.read_ranking(text, {"tux", "orb"})


class Counting(unittest.TestCase):
    def test_only_thumbs_up_on_this_repositorys_issue_count(self):
        self.assertEqual(popularity.thumbs_up(issue(7, 12), REPO, 7), 12)
        bad = [
            issue(7, 12, repo="someone/else"),
            issue(8, 12),
            issue(7, 12, pull_request={"url": "x"}),
            {"number": 7, "repository_url": f"https://api.github.com/repos/{REPO}"},
            "odd",
        ]
        for answer in bad:
            with self.assertRaises(popularity.Problem, msg=answer):
                popularity.thumbs_up(answer, REPO, 7)

    def test_every_pack_gets_a_number_and_failures_keep_the_old_one(self):
        def fetch(number):
            if number == 9:
                raise OSError("network down")
            return {3: 12, 4: 0}[number]

        logged = []
        found = popularity.rank(
            ["bee", "orb", "tux", "zed"],
            {"format": 1, "packs": {"tux": {"added": "2026-12-01", "popularity": 99}}},
            {"tux": 3, "orb": 4, "zed": 9},
            {"bee": 2, "orb": 1},
            fetch,
            {"zed": 5, "tux": 1},
            log=logged.append,
        )
        by_id = found["packs"]
        self.assertEqual(by_id["tux"], {"added": "2026-12-01", "popularity": 12, "vote_issue": 3})
        self.assertEqual(by_id["bee"]["popularity"], 0)
        self.assertEqual(by_id["bee"]["featured"], 2)
        self.assertNotIn("vote_issue", by_id["bee"])
        self.assertEqual(by_id["orb"]["popularity"], 0)
        self.assertEqual(by_id["orb"]["featured"], 1)
        self.assertEqual(by_id["zed"]["popularity"], 5)
        self.assertEqual(len(logged), 1)
        self.assertIn("zed", logged[0])

    def test_previous_counts_are_read_carefully(self):
        text = json.dumps({"packs": {"a": {"popularity": 4}, "b": {}, "c": "odd", "d": {"popularity": True}}})
        self.assertEqual(popularity.previous_counts(text), {"a": 4})
        self.assertEqual(popularity.previous_counts("garbage"), {})
        self.assertEqual(popularity.previous_counts("[]"), {})


class CommandLine(unittest.TestCase):
    def run_script(self, folder, *args):
        script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "popularity.py")
        return subprocess.run(
            [sys.executable, "-I", script, *args], cwd=folder, capture_output=True, text=True
        )

    def test_offline_keeps_old_counts_and_writes_only_extras(self):
        with tempfile.TemporaryDirectory() as folder:
            built = index("orb", "tux")
            built["packs"][0]["description"] = "Glühend"
            with open(os.path.join(folder, "index.json"), "w") as file:
                json.dump(built, file)
            with open(os.path.join(folder, "extras.json"), "w") as file:
                json.dump({"format": 1, "packs": {"orb": {"added": "2026-12-02"}}}, file)
            with open(os.path.join(folder, "old.json"), "w") as file:
                json.dump({"packs": {"tux": {"popularity": 7}}}, file)
            with open(os.path.join(folder, "ranking.json"), "w") as file:
                json.dump({"votes": {"tux": 2}, "featured": {"orb": 1}}, file)
            done = self.run_script(
                folder, "--offline", "--index", "index.json", "--extras", "extras.json",
                "--ranking", "ranking.json", "--previous", "old.json",
            )
            self.assertEqual(done.returncode, 0, done.stderr)
            with open(os.path.join(folder, "index.json"), encoding="utf-8") as file:
                self.assertEqual(json.load(file), built, "index.json is never changed")
            with open(os.path.join(folder, "extras.json"), encoding="utf-8") as file:
                text = file.read()
            self.assertTrue(text.endswith("}\n"))
            packs = json.loads(text)["packs"]
            self.assertEqual(packs["orb"]["added"], "2026-12-02")
            self.assertEqual(packs["orb"]["featured"], 1)
            self.assertEqual(packs["orb"]["popularity"], 0)
            self.assertEqual(packs["tux"]["popularity"], 7)

            with open(os.path.join(folder, "ranking.json"), "w") as file:
                json.dump({"votes": {"gone": 2}}, file)
            done = self.run_script(
                folder, "--offline", "--index", "index.json", "--extras", "extras.json",
                "--ranking", "ranking.json",
            )
            self.assertEqual(done.returncode, 1)
            self.assertIn("gone", done.stderr)


if __name__ == "__main__":
    unittest.main()
