from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parent / "campus-ride/tools"))
from plan import build

# OpenStreetMap bbox 113.5159,22.2751,113.5295,22.2878
build(
    dict(
        origin=(113.522694, 22.281383, 103069, 110739),
        offset=(1, 1),
        angle=-11.45,
        boundary=255616043,
        extent=(-745, -1000, 860, 645),
        skip=set(),
        floors={
            171504787: 3,
            258360614: 2,
            255616034: 4,
            255616033: 5,
            255616035: 5,
            255616038: 6,
            258360610: 3,
            258360611: 3,
            1232433432: 4,
            1232433428: 1,
        },
        sports={180858748: "running"},
    ),
    root,
)
