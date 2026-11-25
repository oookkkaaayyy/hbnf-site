"""Normalize owner guide text ("Main 12 to 17 (par 4)") into stable position_ids and hole_ids.

position_id grammar (stable, human readable, never reused):
  pad:<variant>-<n>        tee pad of numbered hole n; variant main|short|short-mod
  pad:parking-lot          Goldenwest course parking lot (star marker ignored)
  pad:parking-near-practice-2 | pad:parking-near-pad-10 | pad:path-by-16 | pad:path-by-stairs
  pad:sidewalk-by-memorial-basket | pad:sidewalk-by-16-basket | pad:near-pad-N | pad:near-basket-N
  bsk:<n>                  numbered basket n (target variant A/B/C not identified in guides)
  bsk:14-tall              14 tall basket
  bsk:practice-<k>         1 shop/short, 2 tall, 3 long/CTP, 4 memorial
hole_id = "H:" + pad_id_without_prefix + ">" + basket_id_without_prefix
Star markers are occurrence attributes, never identity.
"""
import re

PRACTICE_LABEL = {1: "Practice 1 (shop)", 2: "Practice 2 (tall)", 3: "Practice 3 (long, CTP)", 4: "Practice 4 (memorial)"}


def _clean(s):
    star = "★" in s
    s = s.replace("★", " ")
    s = re.sub(r"\s+", " ", s).strip(" .")
    return s, star


def parse_par(text):
    m = re.search(r"\(([^)]*)par\s*(\d)[^)]*\)", text, re.I)
    if m:
        return int(m.group(2)), re.sub(r"\s*\([^)]*par\s*\d[^)]*\)", "", text, flags=re.I).strip()
    return 3, text.strip()


def parse_pad(raw):
    s, star = _clean(raw)
    low = s.lower()
    flags = []
    m = re.fullmatch(r"(main|short|long)\s+(\d+)", low)
    if m:
        v, n = m.group(1), int(m.group(2))
        return dict(id=f"pad:{v}-{n}", kind="tee", number=n, variant=v, label=f"{v.title()} {n}", star=star, flags=flags)
    m = re.fullmatch(r"(\d+)\s*(main|short|long)?\s*(\(modified\))?(\(ish\))?", low)
    if m:
        n = int(m.group(1)); v = m.group(2) or "main"
        if m.group(4):
            flags.append("short_ish")
        if not m.group(2):
            flags.append("variant_inferred_main")
        if m.group(3):
            v = v + "-mod"
        return dict(id=f"pad:{v}-{n}", kind="tee", number=n, variant=v, label=f"{v.replace('-mod',' (modified)').title()} {n}", star=star, flags=flags)
    if low.startswith("parking near tall practice"):
        return dict(id="pad:parking-near-practice-2", kind="special", number=None, variant="parking", label="Parking near tall practice basket", star=star, flags=["location_unverified"])
    m = re.fullmatch(r"parking near pad (\d+)", low)
    if m:
        return dict(id=f"pad:parking-near-pad-{m.group(1)}", kind="special", number=None, variant="parking", label=f"Parking near pad {m.group(1)}", star=star, flags=["location_unverified"])
    if low == "parking lot":
        return dict(id="pad:parking-lot", kind="special", number=None, variant="parking", label="Parking lot", star=star, flags=[])
    if re.fullmatch(r"path (by|near) 16( long)?", low):
        return dict(id="pad:path-by-16", kind="special", number=None, variant="path", label="Path by 16", star=star, flags=[])
    m = re.fullmatch(r"path by (\d+)'s (basket|pad)", low)
    if m and m.group(1) == "16":
        return dict(id="pad:path-by-16", kind="special", number=None, variant="path", label="Path by 16", star=star, flags=[])
    if m:
        return dict(id=f"pad:path-by-{m.group(1)}-{m.group(2)}", kind="special", number=None, variant="path", label=f"Path by {m.group(1)} ({m.group(2)})", star=star, flags=["location_unverified"])
    m = re.fullmatch(r"path by (\d+)", low)
    if m:
        return dict(id=f"pad:path-by-{m.group(1)}-basket", kind="special", number=None, variant="path", label=f"Path by {m.group(1)}", star=star, flags=["location_unverified"])
    if low == "path by stairs":
        return dict(id="pad:path-by-stairs", kind="special", number=None, variant="path", label="Path by stairs", star=star, flags=["location_unverified"])
    m = re.fullmatch(r"sidewalk by (memorial basket|16 basket)", low)
    if m:
        slug = m.group(1).replace(" ", "-")
        return dict(id=f"pad:sidewalk-by-{slug}", kind="special", number=None, variant="sidewalk", label="Sidewalk by " + m.group(1), star=star, flags=["location_unverified"])
    m = re.fullmatch(r"near (pad|basket) (\d+)", low)
    if m:
        return dict(id=f"pad:near-{m.group(1)}-{m.group(2)}", kind="special", number=None, variant="near", label=f"Near {m.group(1)} {m.group(2)}", star=star, flags=["location_unverified"])
    slug = re.sub(r"[^a-z0-9]+", "-", low).strip("-")
    return dict(id=f"pad:unresolved-{slug}", kind="special", number=None, variant="unresolved", label=s, star=star, flags=["needs_review"])


def parse_basket(raw):
    s, star = _clean(raw)
    low = s.lower()
    m = re.fullmatch(r"(\d+)\s*\(tall basket\)", low)
    if m:
        return dict(id=f"bsk:{m.group(1)}-tall", kind="basket", number=int(m.group(1)), label=f"Basket {m.group(1)} (tall)", star=star, flags=[])
    m = re.fullmatch(r"(\d+)", low)
    if m:
        return dict(id=f"bsk:{m.group(1)}", kind="basket", number=int(m.group(1)), label=f"Basket {m.group(1)}", star=star, flags=["target_variant_unidentified"])
    m = re.fullmatch(r"practice(?: basket)? (\d)\b.*", low)
    if m:
        k = int(m.group(1))
        return dict(id=f"bsk:practice-{k}", kind="practice", number=k, label=PRACTICE_LABEL[k], star=star, flags=[])
    if low in ("tall practice",):
        return dict(id="bsk:practice-2", kind="practice", number=2, label=PRACTICE_LABEL[2], star=star, flags=[])
    if low in ("long practice",):
        return dict(id="bsk:practice-3", kind="practice", number=3, label=PRACTICE_LABEL[3], star=star, flags=[])
    if low == "hanging near pad 9":
        return dict(id="bsk:hanging-near-pad-9", kind="special", number=None, label="Hanging basket near pad 9", star=star, flags=["location_unverified"])
    if low == "tree above 9 tee pad":
        return dict(id="bsk:tree-above-9-pad", kind="special", number=None, label="Tree above 9 tee pad", star=star, flags=["location_unverified"])
    slug = re.sub(r"[^a-z0-9]+", "-", low).strip("-")
    return dict(id=f"bsk:unresolved-{slug}", kind="special", number=None, label=s, star=star, flags=["needs_review"])


def parse_hole(text):
    """'Main 12 to 17 (par 4)' -> dict. Splits on the first ' to ' or arrow."""
    par, body = parse_par(text)
    parts = re.split(r"\s+(?:to|→)\s+", body, maxsplit=1)
    if len(parts) != 2:
        raise ValueError(f"cannot split pairing: {text!r}")
    pad, bsk = parse_pad(re.sub(r"\breg\b", "main", parts[0].strip(), flags=re.I)), parse_basket(parts[1])
    # "(modified)" can trail the pad token: handled by regex above.
    hole_id = "H:" + pad["id"][4:] + ">" + bsk["id"][4:]
    return dict(hole_id=hole_id, pad=pad, basket=bsk, par=par, source_text=text)
