"""Checks everything the browser sends before it is stored."""
import base64, binascii, io, re, warnings
from datetime import date
from urllib.parse import urlparse
from PIL import Image, ImageOps

# design: (fewest messages, most messages, longest message). Keep in step with static/copy.js.
DESIGNS = {"garden": (3, 8, 260), "sky": (4, 12, 260), "letters": (2, 10, 1500), "coupons": (3, 12, 260), "diyas": (3, 9, 260), "cards": (6, 6, 260),
           "lanterns": (3, 9, 260), "cake": (3, 9, 260), "balloons": (3, 10, 260), "gifts": (3, 9, 260), "scratch": (3, 10, 260), "kites": (3, 9, 260), "rangoli": (4, 8, 260),
           "cassette": (3, 10, 260), "postcards": (3, 10, 260), "journey": (3, 9, 260), "chocolates": (4, 12, 260), "bottles": (3, 9, 260), "newspaper": (3, 8, 260), "chat": (4, 20, 260)}
HEADED = {"letters", "coupons", "cards", "gifts", "scratch", "rangoli", "cassette", "postcards", "journey", "chocolates", "newspaper"}
RELS = {"wife", "husband", "girlfriend", "boyfriend", "mother", "father", "sister", "brother", "daughter", "son", "friend", "other"}
OCCS = {"just", "birthday", "anniversary", "valentine", "miss", "mday", "fday", "rakhi", "newyear", "christmas", "uttarayan", "diwali", "thanks", "sorry", "proud"}
DATES = {"", "married", "together", "known", "born", "until"}
SONGS = ("youtube.com", "youtu.be", "spotify.com", "jiosaavn.com", "gaana.com", "music.apple.com")


class Bad(ValueError):
    pass


def text(v, limit, label=None):
    v = re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", "", v if isinstance(v, str) else "").strip()
    if len(v) > limit:
        raise Bad(f"{label or 'One of your messages'} is too long.")
    if label and not v:
        raise Bad(f"{label} is missing.")
    return v


def pick(v, allowed, label):
    if not isinstance(v, str) or v not in allowed:
        raise Bad(f"Please choose the {label} again.")
    return v


def clean(d):
    if not isinstance(d, dict):
        raise Bad("Nothing to save.")
    design = pick(d.get("design"), DESIGNS, "design")
    lo, hi, size = DESIGNS[design]
    items = d.get("items")
    if not isinstance(items, list) or not lo <= len(items) <= hi:
        raise Bad(f"This design needs between {lo} and {hi} messages.")
    out = []
    for x in items:
        x = x if isinstance(x, dict) else {}
        h, t = text(x.get("h"), 50), text(x.get("t"), size)
        if not t or (design in HEADED and not h):
            raise Bad("One of your messages is empty.")
        out.append({"h": h, "t": t})
    song = text(d.get("song"), 300)
    if song:
        try:
            u = urlparse(song)
            host = u.hostname or ""
        except ValueError:
            raise Bad("That song link does not look right.")
        if u.scheme != "https" or not any(host == s or host.endswith("." + s) for s in SONGS):
            raise Bad("That song link does not look right.")
    kind, day = pick(d.get("dateKind", ""), DATES, "date"), text(d.get("date"), 10)
    if kind:
        try:
            date.fromisoformat(day)
        except ValueError:
            raise Bad("Please pick the date again.")
    return {
        "design": design, "rel": pick(d.get("rel"), RELS, "relationship"), "occ": pick(d.get("occ"), OCCS, "occasion"),
        "to": text(d.get("to"), 24, "Their name"), "from": text(d.get("from"), 30, "Your name"), "pet": text(d.get("pet"), 24),
        "title": text(d.get("title"), 60, "The title"), "intro": text(d.get("intro"), 240), "end": text(d.get("end"), 400),
        "items": out, "song": song, "dateKind": kind, "date": day if kind else "",
    }


def clean_photo(v):
    """Re-encodes the photo, which also drops location and camera details."""
    m = re.fullmatch(r"data:image/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)", v)
    if not m:
        raise Bad("That photo could not be read.")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            im = Image.open(io.BytesIO(base64.b64decode(m[1], validate=True)), formats=["JPEG", "PNG", "WEBP"])
            im = ImageOps.exif_transpose(im).convert("RGB")
            im.thumbnail((1000, 1000))
    except (binascii.Error, OSError, ValueError, SyntaxError, Image.DecompressionBombError, Image.DecompressionBombWarning):
        raise Bad("That photo could not be read.")
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=82)
    return buf.getvalue()
