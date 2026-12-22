"""Teste locale cu date fictive. Rulare: python tests/test_geo_dosar.py"""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from geo_dosar import ENGINES, ROOT, SERVICES, fingerprint, plan


def example():
    questions = [f"Întrebarea {n}?" for n in range(20)]
    cfg = {engine: {"model": "exemplu", "limba": "ro", "piata": "RO",
                    "mod": "web", "protocol": "exemplu-1"} for engine in ENGINES}
    req = {"cui": "12345678", "url_site": "https://firma.invalid/",
           "servicii": ["GEO-02", "GEO-07"], "intrebari": questions,
           "conditii": cfg, "interval_referinta": ["2026-10-01", "2026-10-31"]}
    rows = [{"interogare": q, "motor": engine, "rulare": n, "data": "2026-10-15",
             "mentionat": False, "citat": False, "raspuns": "Alt furnizor"}
            for q in questions for engine in ENGINES for n in (1, 2, 3)]
    data = {"interogari_testate": list(questions), "observatii": rows,
            "conditii": {k: v.copy() for k, v in cfg.items()}}
    doc = {"artifact_id": "GEO-ART-001", "cui": req["cui"], "url_site": req["url_site"],
           "produs_de": "client", "data": "2026-10-16", "continut": data,
           "sha256": fingerprint(data)}
    return req, doc


class Dosar(unittest.TestCase):
    def setUp(self):
        self.req, self.doc = example()
        self.rows = self.doc["continut"]["observatii"]

    def revised(self):
        self.doc["sha256"] = fingerprint(self.doc["continut"])
        return plan(self.req, [self.doc])

    def test_existing(self):
        p = plan(self.req, [self.doc, self.doc])
        self.assertTrue(p["referinta_completa"])
        self.assertEqual(len(p["reutilizate"]), 240)
        self.assertEqual(p["de_testat"], [])
        self.assertTrue(all(i["pentru"] == ["GEO-02", "GEO-07"] for i in p["reutilizate"]))

    def test_missing(self):
        self.assertEqual(len(plan(self.req)["de_testat"]), 240)
        self.rows.pop()
        self.assertEqual(len(self.revised()["de_testat"]), 1)

    def test_partial(self):
        del self.rows[0]["raspuns"]
        self.rows[0]["fragment"] = "extras"
        self.assertEqual(self.revised()["de_testat"][0]["pentru"], ["GEO-07"])
        self.rows[0]["stare"] = "NV"
        self.assertEqual(self.revised()["de_testat"][0]["pentru"], ["GEO-02", "GEO-07"])

    def test_scope_and_integrity(self):
        for k, v in (("cui", "98765432"), ("url_site", "https://alta.invalid/"),
                     ("sha256", "0"*64)):
            with self.assertRaises(ValueError):
                plan(self.req, [dict(self.doc, **{k: v})])

    def test_different_model_or_period(self):
        self.req["conditii"]["Claude"]["model"] = "altul"
        self.assertEqual(len(self.revised()["de_testat"]), 60)
        self.req["interval_referinta"] = ["2026-11-01", "2026-11-30"]
        self.assertEqual(len(self.revised()["de_testat"]), 240)

    def test_conflict(self):
        self.rows.append(dict(self.rows[0], raspuns="alt rezultat"))
        p = self.revised()
        self.assertFalse(p["referinta_completa"])
        self.assertEqual(len(p["de_verificat"]), 1)
        self.assertEqual(len(p["reutilizate"]), 239)

    def test_monthly(self):
        self.req["servicii"] = ["GEO-08", "GEO-10", "GEO-11"]
        self.req["interval_nou"] = ["2026-11-01", "2026-11-30"]
        p = self.revised()
        self.assertEqual(p["servicii"], ["GEO-11"])
        self.assertEqual(p["de_testat"], [])
        self.assertEqual(len(p["de_remasurat"]), 240)
        self.req["interval_nou"] = self.req["interval_referinta"]
        with self.assertRaises(ValueError):
            self.revised()

    def test_all_services(self):
        self.req["servicii"] = list(SERVICES)
        self.req["interval_nou"] = ["2026-11-01", "2026-11-30"]
        p = self.revised()
        self.assertEqual(set(p["intrari_necesare"]), set(SERVICES))
        self.assertEqual(p["intrari_necesare"]["GEO-11"], ["GEO-IN-GSC"])
        self.assertEqual(p["intrari_necesare"]["GEO-02"], [])

    def test_guidance(self):
        html = (ROOT / "servicii-geo/index.html").read_text(encoding="utf-8")
        guide = html.split("<!--geo-steps-->")[1].split("<!--/geo-steps-->")[0]
        for s in SERVICES.values():
            self.assertEqual(guide.count('href="'+s["url"].replace("https://aiventure.ro", "")+'"'), 1)
        self.assertIn("geo-raport", html)


if __name__ == "__main__":
    unittest.main()
