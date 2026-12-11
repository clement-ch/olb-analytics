"""Lecture minimale des métadonnées d'un fichier MP4 / MOV (ISO BMFF), en Python pur.

Objectif du spike : connaître la cadence (images par seconde), le nombre
d'images, le codec et la résolution de la piste vidéo sans embarquer
ffprobe / FFmpeg dans le binaire distribué (FFmpeg pose des questions de
licence LGPL/GPL selon sa compilation, à trancher plus tard).

Seules les boîtes utiles sont lues : moov > trak > (tkhd, edts/elst,
mdia > (mdhd, hdlr, minf > stbl > (stsd, stts))).
"""

from __future__ import annotations

import struct
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import BinaryIO, Iterator

CONTAINERS = {b"moov", b"trak", b"mdia", b"minf", b"stbl", b"edts"}


@dataclass
class VideoTrackInfo:
    codec: str  # fourcc : avc1, hvc1, hev1, av01, vp09...
    width: int
    height: int
    timescale: int
    duration_s: float
    frame_count: int
    fps: float
    constant_frame_rate: bool
    fps_num: int | None = None  # fps exacte = fps_num / fps_den si cadence constante
    fps_den: int | None = None
    edit_list: list[dict] = field(default_factory=list)

    def to_dict(self) -> dict:
        return asdict(self)


class ProbeError(Exception):
    pass


def _iter_boxes(f: BinaryIO, start: int, end: int) -> Iterator[tuple[bytes, int, int]]:
    """Itère sur les boîtes entre start et end : (type, début du contenu, fin)."""
    pos = start
    while pos + 8 <= end:
        f.seek(pos)
        header = f.read(8)
        if len(header) < 8:
            return
        size, btype = struct.unpack(">I4s", header)
        hdr_len = 8
        if size == 1:
            size = struct.unpack(">Q", f.read(8))[0]
            hdr_len = 16
        elif size == 0:
            size = end - pos
        if size < hdr_len:
            raise ProbeError(f"boîte {btype!r} invalide (taille {size})")
        yield btype, pos + hdr_len, min(pos + size, end)
        pos += size


def _find(f: BinaryIO, start: int, end: int, path: list[bytes]) -> tuple[int, int] | None:
    for btype, cstart, cend in _iter_boxes(f, start, end):
        if btype == path[0]:
            if len(path) == 1:
                return cstart, cend
            found = _find(f, cstart, cend, path[1:])
            if found:
                return found
    return None


def _read(f: BinaryIO, start: int, end: int) -> bytes:
    f.seek(start)
    return f.read(end - start)


def _parse_trak(f: BinaryIO, start: int, end: int) -> VideoTrackInfo | None:
    hdlr = _find(f, start, end, [b"mdia", b"hdlr"])
    if not hdlr:
        return None
    data = _read(f, *hdlr)
    if data[8:12] != b"vide":
        return None

    mdhd = _find(f, start, end, [b"mdia", b"mdhd"])
    if not mdhd:
        raise ProbeError("mdhd absent")
    d = _read(f, *mdhd)
    version = d[0]
    if version == 1:
        timescale, duration = struct.unpack(">IQ", d[20:32])
    else:
        timescale, duration = struct.unpack(">II", d[12:20])

    stts = _find(f, start, end, [b"mdia", b"minf", b"stbl", b"stts"])
    if not stts:
        raise ProbeError("stts absent")
    d = _read(f, *stts)
    (count,) = struct.unpack(">I", d[4:8])
    entries = [struct.unpack(">II", d[8 + 8 * i : 16 + 8 * i]) for i in range(count)]
    frame_count = sum(c for c, _ in entries)
    total_ticks = sum(c * delta for c, delta in entries)

    stsd = _find(f, start, end, [b"mdia", b"minf", b"stbl", b"stsd"])
    codec, width, height = "unknown", 0, 0
    if stsd:
        d = _read(f, *stsd)
        # entrée : taille(4) type(4) réservé(6) index(2) ... largeur à +32, hauteur à +34
        codec = d[12:16].decode("latin-1", errors="replace")
        if len(d) >= 44:
            width, height = struct.unpack(">HH", d[8 + 32 : 8 + 36])

    edit_list: list[dict] = []
    elst = _find(f, start, end, [b"edts", b"elst"])
    if elst:
        d = _read(f, *elst)
        version = d[0]
        (n,) = struct.unpack(">I", d[4:8])
        off = 8
        for _ in range(n):
            if version == 1:
                seg_dur, media_time = struct.unpack(">Qq", d[off : off + 16])
                off += 16
            else:
                seg_dur, media_time = struct.unpack(">Ii", d[off : off + 8])
                off += 8
            off += 4  # media_rate
            edit_list.append({"segment_duration": seg_dur, "media_time": media_time})

    constant = len({delta for _, delta in entries if delta}) == 1
    if constant:
        delta = next(delta for _, delta in entries if delta)
        fps = timescale / delta
        fps_num, fps_den = timescale, delta
    else:
        fps = frame_count * timescale / total_ticks if total_ticks else 0.0
        fps_num = fps_den = None

    return VideoTrackInfo(
        codec=codec,
        width=width,
        height=height,
        timescale=timescale,
        duration_s=(total_ticks or duration) / timescale if timescale else 0.0,
        frame_count=frame_count,
        fps=round(fps, 6),
        constant_frame_rate=constant,
        fps_num=fps_num,
        fps_den=fps_den,
        edit_list=edit_list,
    )


def probe_mp4(path: str | Path) -> VideoTrackInfo:
    path = Path(path)
    size = path.stat().st_size
    with path.open("rb") as f:
        moov = _find(f, 0, size, [b"moov"])
        if not moov:
            raise ProbeError("boîte moov introuvable : fichier non MP4/MOV ou incomplet")
        for btype, cstart, cend in _iter_boxes(f, *moov):
            if btype == b"trak":
                info = _parse_trak(f, cstart, cend)
                if info:
                    return info
    raise ProbeError("aucune piste vidéo trouvée")
