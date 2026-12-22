"""Planificare locală, fără rețea, pentru dosarul unei firme.

python scripts/geo_dosar.py /cale/privata/cerere.json /cale/privata/raport.json
Salvați rezultatul în afara site-ului. Exemplu executabil în tests/test_geo_dosar.py.
Folosiți numai rapoarte cu proveniența și dreptul de utilizare verificate.
Amprenta verifică integritatea conținutului, nu identitatea expeditorului.
"""
import argparse
import hashlib
import json
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

from jsonschema import Draft7Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
REG = json.loads((ROOT / "servicii-geo.json").read_text(encoding="utf-8"))
SERVICES = {s["id"]: s for s in REG["servicii"]}
SCHEMAS = {s["artifact_id"]: s for s in REG["artefacte"]}
PATH = REG["parcurs_client"]
RULE = PATH["masurare"]
BASE = RULE["sursa"]
ENGINES = RULE["motoare"]
CHECK = FormatChecker()


def fingerprint(content):
    data = json.dumps(content, ensure_ascii=False, sort_keys=True,
                      separators=(",", ":"), allow_nan=False)
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


def scope(url):
    u = urlsplit(url)
    if u.scheme not in ("http", "https") or not u.hostname or u.username is not None or u.fragment:
        raise ValueError("URL invalid")
    return (u.scheme, u.hostname, u.port, u.path or "/", u.query)


def validate_report(req, doc):
    Draft7Validator(REG["plic_artefact"]["schema"], format_checker=CHECK).validate(doc)
    if doc["cui"] != req["cui"] or scope(doc["url_site"]) != scope(req["url_site"]):
        raise ValueError("Raport pentru altă firmă sau alt URL")
    if doc["artifact_id"] != BASE or doc["produs_de"] not in ("GEO-01", "client"):
        raise ValueError("Este necesar un raport inițial GEO-01 sau echivalent")
    content = doc["continut"]
    Draft7Validator(SCHEMAS[BASE]["continut_schema"], format_checker=CHECK).validate(content)
    if fingerprint(content) != doc["sha256"]:
        raise ValueError("Amprentă diferită de cea a raportului")
    return content


def plan(req, reports=()):
    """O singură listă de teste pentru același mandat, inclusiv comenzi combinate."""
    codes = list(dict.fromkeys(req["servicii"]))
    if not codes or any(i not in SERVICES for i in codes):
        raise ValueError("Servicii necunoscute")
    included = {i for k in codes for i in PATH["include"].get(k, [])}
    ordered = [i for i in codes if i not in included]
    active = set(ordered) | included
    needs = {i: [a["artifact_id"] for a in SERVICES[i]["input_artifacts"]
                 if a["required"] and SCHEMAS[a["artifact_id"]]["produced_by"] not in active]
             for i in sorted(active)}
    out = {"servicii": ordered, "incluse": sorted(included), "intrari_necesare": needs,
           "referinte": [], "de_testat": [], "de_remasurat": [], "reutilizate": [],
           "de_verificat": [], "cui": req["cui"], "url_site": req["url_site"]}
    scope(req["url_site"])
    if not isinstance(req["cui"], str) or not (2 <= len(req["cui"]) <= 10
            and req["cui"].isascii() and req["cui"].isdigit()):
        raise ValueError("CUI invalid")
    consumers = sorted(active.intersection(RULE["analize"]))
    monthly = RULE["monitorizare"] in active
    if not (monthly or consumers or "GEO-01" in active):
        return out
    questions = req["intrebari"]
    if not isinstance(questions, list) or not 1 <= len(questions) <= RULE["max_intrebari"] or any(
            not isinstance(q, str) or not q.strip() for q in questions):
        raise ValueError("Lista de întrebări este invalidă")
    if len(set(q.strip() for q in questions)) != len(questions):
        raise ValueError("Întrebări duplicate")
    start, end = map(date.fromisoformat, req["interval_referinta"])
    if start > end:
        raise ValueError("Interval inversat")
    if monthly:
        month_start, month_end = map(date.fromisoformat, req["interval_nou"])
        if not end < month_start <= month_end:
            raise ValueError("Remăsurarea trebuie să acopere o perioadă ulterioară")
    conditions = req["conditii"]
    for engine in ENGINES:
        config = conditions[engine]
        for field in ("model", "limba", "piata", "mod", "protocol"):
            if not isinstance(config.get(field), str) or not config[field].strip():
                raise ValueError("Condiții de test incomplete")
    out["conditii"] = conditions
    out["interval_referinta"] = req["interval_referinta"]
    if monthly:
        out["interval_nou"] = req["interval_nou"]
    seen = {}
    for doc in reports:
        content = validate_report(req, doc)
        digest = doc["sha256"]
        if digest in out["referinte"]:
            continue
        out["referinte"].append(digest)
        for pos, row in enumerate(content["observatii"]):
            q, engine, n = row["interogare"], row["motor"], row.get("rulare")
            if q not in questions or engine not in ENGINES:
                continue
            if q not in content["interogari_testate"] or type(n) is not int or not 1 <= n <= RULE["rulari"]:
                out["de_verificat"].append([digest, pos, "identificare incompletă"])
                continue
            when = date.fromisoformat(row["data"])
            if not start <= when <= end or when > date.fromisoformat(doc["data"]):
                continue
            if content.get("conditii", {}).get(engine) != conditions[engine]:
                continue
            if row.get("stare", "observat") != "observat":
                continue
            full = isinstance(row.get("raspuns"), str) and bool(row["raspuns"].strip())
            excerpt = isinstance(row.get("fragment"), str) and bool(row["fragment"].strip())
            if not full and not excerpt:
                continue
            if row["citat"] and not row.get("url_citat"):
                continue
            key = (q, engine, n)
            seen.setdefault(key, {})[fingerprint(row)] = (digest, pos, row, full)

    for q in questions:
        for engine in ENGINES:
            for n in range(1, RULE["rulari"] + 1):
                slot = {"interogare": q, "motor": engine, "rulare": n}
                matches = seen.get((q, engine, n), {})
                required = list(consumers)
                if "GEO-01" in active:
                    required.append("GEO-01")
                if monthly:
                    required.append("GEO-08")
                    out["de_remasurat"].append(dict(slot, pentru=["GEO-08"]))
                if len(matches) == 1:
                    digest, pos, row, full = next(iter(matches.values()))
                    usable = [i for i in required if i != "GEO-07" or full]
                    if usable:
                        out["reutilizate"].append(dict(slot, pentru=usable, sursa=digest,
                                                       index=pos, observatie=row))
                        required = [i for i in required if i not in usable]
                elif matches:
                    out["de_verificat"].append(dict(slot, motiv="rezultate incompatibile"))
                    continue
                if required:
                    out["de_testat"].append(dict(slot, pentru=required))
    out["referinta_completa"] = not out["de_testat"] and not out["de_verificat"]
    return out


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cerere", type=Path)
    parser.add_argument("rapoarte", nargs="*", type=Path)
    args = parser.parse_args()
    def read(path):
        return json.loads(path.read_text(encoding="utf-8"))
    result = plan(read(args.cerere), map(read, args.rapoarte))
    print(json.dumps(result, ensure_ascii=False, indent=2))
