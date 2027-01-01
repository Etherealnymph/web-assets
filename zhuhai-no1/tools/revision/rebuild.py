"""Build a new campus GLB from the supplied 12/22 model, without running archive contents."""

from argparse import ArgumentParser
from pathlib import Path
from building import Model
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from shutil import copyfileobj
from houde import gym_wing, arch_returns
from joinery import colour
import halls, passages, residences, dux, dream, arts, dining, grounds, north, lettering, courts, offices


def source(path, scratch):
    if path.suffix.lower() == ".glb":
        return path

    # Read the specific nested zip entry rather than extracting arbitrary names.
    def take(z, select, name):
        (item,) = [i for i in z.infolist() if select(i.filename)]
        if not 0 < item.file_size < 256 * 1024**2:
            raise ValueError("Unexpected archive entry length")
        target = scratch / name
        with z.open(item) as src, target.open("xb") as out:
            copyfileobj(src, out, 2**20)
        return target

    with ZipFile(path) as outer:
        blender = take(outer, lambda p: "Blender" in p and p.endswith("V2.1.zip"), "blender.zip")
    with ZipFile(blender) as inner:
        return take(inner, lambda p: p.endswith("/campus.glb"), "source.glb")


def build(path, output):
    if path.resolve() == output.resolve() or output.suffix.lower() != ".glb":
        raise ValueError("Choose a new .glb output path separate from the original")
    with TemporaryDirectory(prefix="zh1z-source-") as folder:
        m = Model(source(path, Path(folder)))
    colour(m)
    gym_wing(m)
    arch_returns(m)
    halls.build(m)
    passages.build(m)
    residences.build(m)
    dux.build(m)
    dream.build(m)
    arts.build(m)
    dining.build(m)
    grounds.build(m)
    north.build(m)
    lettering.build(m)
    courts.build(m)
    offices.build(m)
    grounds.gezhi_portal(m)
    m.write(output)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="zh1z.zip or the V2.1 campus.glb inside it")
    parser.add_argument("output", type=Path, help="new GLB path")
    args = parser.parse_args()
    build(args.input, args.output)
