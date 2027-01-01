"""Edit only the supplied local GLB. Axes are plan east, plan north and height (m).
Changes are made before the walking surface is sampled, so doors, steps and furniture
have the same geometry in the guide, the renderer and the movement solver.
"""

from pathlib import Path
from math import sin, cos, atan2, hypot, pi, sqrt
from collections import defaultdict
from copy import deepcopy
import hashlib, json, struct
import numpy as np


def frame(x=0, y=0, a=0, z=0):
    return Frame(x, y, a, z)


def at_core(c, z=0):
    return Frame(c["x"], c["y"], c["a"], z)


class Frame:
    def __init__(self, x, y, a=0, z=0):
        self.x, self.y, self.a, self.z = float(x), float(y), float(a), float(z)
        self.i = cos(a)
        self.j = sin(a)

    def turn(self, x=0, y=0, a=0, z=0):
        return Frame(
            self.x + x * self.i - y * self.j, self.y + x * self.j + y * self.i, self.a + a, self.z + z
        )

    def xy(self, x, y, z=0):
        return (self.x + self.i * x - self.j * y, self.y + self.j * x + self.i * y, self.z + z)

    def local(self, x, y, z=0):
        u = x - self.x
        v = y - self.y
        return (u * self.i + v * self.j, v * self.i - u * self.j, z - self.z)

    def to_gltf(self):
        return {
            "translation": [self.x, self.z, -self.y],
            "rotation": [0.0, sin(self.a / 2), 0.0, cos(self.a / 2)],
        }

    def to_map(self, p):
        x = p[:, 0] - self.x
        y = p[:, 1] - self.y
        return np.c_[x * self.i + y * self.j, y * self.i - x * self.j, p[:, 2] - self.z]


def node_to_map(n, p):
    x, y, z, w = n.get("rotation", [0, 0, 0, 1])
    R = np.array(
        [
            [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)],
            [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)],
            [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)],
        ]
    )
    a = p * n.get("scale", [1, 1, 1]) @ R + n.get("translation", [0, 0, 0])
    return np.c_[a[:, 0], -a[:, 2], a[:, 1]]


class Model:
    def __init__(self, filename):
        buf = Path(filename).read_bytes()
        h = hashlib.sha256(buf).hexdigest()
        if h != "29745ccb16c05480a07e2985bb88fe756deecebe39d89c965afe9136008c5ef2":
            raise ValueError("This measured renovation applies only to the 12/22 GLB from zh1z.zip.")
        nl = struct.unpack_from("<I", buf, 12)[0]
        self.g = g = json.loads(buf[20 : 20 + nl])
        self.data = memoryview(buf)[28 + nl :]
        self.new = bytearray()
        self.primitives = g["meshes"]
        self.nodes = defaultdict(list)
        for i in g["scenes"][g["scene"]]["nodes"]:
            n = g["nodes"][i]
            self.nodes[n["mesh"]].append(n)
        self.mat = {m["name"]: i for i, m in enumerate(g["materials"])}

    def view(self, i):
        r = self.g["bufferViews"][i]
        a = r.get("byteOffset", 0)
        b = a + r["byteLength"]
        if a < len(self.data):
            return self.data[a:b]
        return self.new[a - len(self.data) : b - len(self.data)]

    def arr(self, i):
        a = self.g["accessors"][i]
        return np.frombuffer(
            self.view(a["bufferView"]),
            dtype={5123: "<u2", 5125: "<u4", 5126: "<f4", 5121: "u1"}[a["componentType"]],
            offset=a.get("byteOffset", 0),
        ).reshape((a["count"], -1))

    def buffer(self, b):
        vs = self.g["bufferViews"]
        vs.append(dict(buffer=0, byteOffset=len(self.data) + len(self.new), byteLength=len(b)))
        self.new.extend(b)
        self.new.extend(b"\0" * (-len(self.new) % 4))
        return len(vs) - 1

    def store(self, p, k=""):
        a = p.reshape(-1) if k == "indices" else p
        n = 1 if a.ndim == 1 else a.shape[1]
        kind = 5123 if k == "indices" and a.max() < 65536 else 5125 if k == "indices" else 5126
        b = a.astype({5123: "<u2", 5125: "<u4", 5126: "<f4"}[kind], copy=False)
        ac = self.g["accessors"]
        info = dict(
            bufferView=self.buffer(b.tobytes()),
            componentType=kind,
            count=len(b),
            type=["", "SCALAR", "VEC2", "VEC3", "VEC4"][n],
        )
        if k == "POSITION":
            info.update(min=b.min(0).tolist(), max=b.max(0).tolist())
        ac.append(info)
        return len(ac) - 1

    def material(self, name, col, metal=0, rough=0.65, light=None, tex=None):
        if name in self.mat:
            return self.mat[name]
        idx = self.mat[name] = len(self.g["materials"])
        rgba = [round((int(col[i : i + 2], 16) / 255) ** 2.2, 5) for i in (0, 2, 4)] + [1.0]
        p = {"baseColorFactor": rgba, "metallicFactor": metal, "roughnessFactor": rough}
        m = dict(name=name, pbrMetallicRoughness=p, doubleSided=True)
        if light:
            m["emissiveFactor"] = light
        if tex is not None:
            tid = len(self.g["textures"])
            im = len(self.g["images"])
            self.g["images"].append(dict(name=name, bufferView=self.buffer(tex), mimeType="image/png"))
            self.g["textures"].append(dict(source=im))
            p["baseColorTexture"] = dict(index=tid)
        self.g["materials"].append(m)
        return idx

    def remove(self, *ids):
        for i in ids:
            self.nodes[i] = []

    def remove_near(self, meshids, origin, inside):
        for mid in meshids:
            nodes = self.nodes[mid]
            self.nodes[mid] = [
                n
                for n in nodes
                if not inside(
                    *origin.local(n["translation"][0], -n["translation"][2], n["translation"][1])
                )
            ]

    def reuse(self, mid, name, base, scale=None):
        obj = deepcopy(self.nodes[mid][0]) if self.nodes[mid] else {"mesh": mid}
        obj.update(name=name, **base.to_gltf())
        if scale:
            obj["scale"] = list(scale)
        elif "scale" in obj:
            del obj["scale"]
        self.nodes[mid].append(obj)

    def trim(self, mid, base, should_cut):
        """Select faces in plan coordinates. Rules see face extents as well as centres."""
        assert len(self.nodes[mid]) == 1, mid
        n = self.nodes[mid][0]
        mesh = self.primitives[mid]
        out = []
        for p in mesh["primitives"]:
            a = p["attributes"]
            v = base.to_map(node_to_map(n, self.arr(a["POSITION"])))
            ix = self.arr(p["indices"]).reshape(-1, 3)
            loc = v[ix]
            lo = loc.min(1)
            hi = loc.max(1)
            remove = should_cut(p["material"], *((lo + hi) * 0.5).T, lo.T, hi.T)
            if remove is False or not np.any(remove):
                out.append(p)
                continue
            if np.all(remove):
                continue
            ids, sub = np.unique(ix[~remove], return_inverse=True)
            p["indices"] = self.store(sub.ravel(), "indices")
            p["attributes"] = {k: self.store(self.arr(j)[ids], k) for k, j in a.items()}
            out.append(p)
        mesh["primitives"] = out
        if not out:
            self.remove(mid)

    def opening(self, mid, base, low, high, keep=None):
        """Subtract a local rectangular opening, interpolating attributes at the cut.
        Used for rooftop setbacks and through passages in monolithic meshes.
        """
        assert len(self.nodes[mid]) == 1
        n = self.nodes[mid][0]
        mesh = self.primitives[mid]
        out = []
        planes = [(i, s, (low if s > 0 else high)[i]) for i in range(3) for s in (1, -1)]
        for p in mesh["primitives"]:
            if keep and keep(p["material"]):
                out.append(p)
                continue
            arrays = {k: self.arr(j) for k, j in p["attributes"].items()}
            loc = base.to_map(node_to_map(n, arrays["POSITION"]))
            ix = self.arr(p["indices"]).reshape(-1, 3)
            tri = loc[ix]
            l = tri.min(1)
            h = tri.max(1)
            contact = np.all((h >= low) & (l <= high), axis=1)
            if not np.any(contact):
                out.append(p)
                continue
            crossed = contact & ~np.all((l >= low) & (h <= high), axis=1)
            vertices = [loc, *arrays.values()]
            data = np.hstack(vertices)
            tail = []
            indices = []
            for face in ix[crossed]:
                poly = list(data[face])
                for i, s, at in planes:
                    if len(poly) < 3:
                        break
                    inside = []
                    outside = []
                    a = poly[-1]
                    av = s * (a[i] - at)
                    for b in poly:
                        bv = s * (b[i] - at)
                        if (av < 0) != (bv < 0):
                            c = a + (b - a) * (av / (av - bv))
                            inside.append(c)
                            outside.append(c)
                        (inside if bv >= 0 else outside).append(b)
                        a = b
                        av = bv
                    if len(outside) >= 3:
                        j = len(tail) + len(data)
                        tail.extend(outside)
                        for k in range(2, len(outside)):
                            indices.append([j, j + k - 1, j + k])
                    poly = inside
            if not len(indices) and np.all(contact):
                continue
            if indices:
                ix = np.vstack([ix[~contact], indices])
                data = np.vstack([data, tail])
            else:
                ix = ix[~contact]
            ids, sub = np.unique(ix, return_inverse=True)
            p["indices"] = self.store(sub.ravel(), "indices")
            j = 3
            for k, val in arrays.items():
                p["attributes"][k] = self.store(data[ids, j : j + val.shape[1]], k)
                j += val.shape[1]
            out.append(p)
        mesh["primitives"] = out

    def build(self, name, origin=None, osm=None, layer="校园建筑"):
        return Shape(self, name, origin or frame(), osm, layer)

    def write(self, filename):
        g = self.g
        meshes = []
        nodes = []
        for i, mesh in enumerate(self.primitives):
            if not self.nodes[i]:
                continue
            for n in self.nodes[i]:
                nodes.append(dict(n, mesh=len(meshes)))
            meshes.append(mesh)
        g["nodes"] = nodes
        g["meshes"] = meshes
        g["scenes"][g["scene"]]["nodes"] = list(range(len(nodes)))
        out = bytearray()
        views = []
        acs = []
        seen = {}
        access = {}

        def save(v):
            if v not in seen:
                seen[v] = len(views)
                t = self.view(v)
                views.append(dict(buffer=0, byteOffset=len(out), byteLength=len(t)))
                out.extend(t)
                out.extend(b"\0" * (-len(out) % 4))
            return seen[v]

        def acc(i):
            if i not in access:
                a = g["accessors"][i]
                access[i] = len(acs)
                acs.append(dict(a, bufferView=save(a["bufferView"])))
            return access[i]

        for m in meshes:
            for p in m["primitives"]:
                p["indices"] = acc(p["indices"])
                p["attributes"] = {k: acc(j) for k, j in p["attributes"].items()}
        for i in g["images"]:
            i["bufferView"] = save(i["bufferView"])
        g.update(accessors=acs, bufferViews=views, buffers=[dict(byteLength=len(out))])
        j = json.dumps(g, separators=(",", ":"), ensure_ascii=False, allow_nan=False).encode("utf-8")
        j += b" " * (-len(j) % 4)
        header = struct.pack("<4sIIII", b"glTF", 2, 28 + len(j) + len(out), len(j), 0x4E4F534A)
        sha = hashlib.sha256()
        with Path(filename).open("wb") as f:
            for b in (header, j, struct.pack("<II", len(out), 0x004E4942), out):
                f.write(b)
                sha.update(b)
        print(len(meshes), "meshes", len(nodes), "nodes", len(out), "bytes", sha.hexdigest())


# One material buffer per draw surface. Flat normals and planar UVs follow the
# orientation of the wall. A single floor can be instanced on matching levels.
class Shape:
    def __init__(self, m, name, origin, osm, layer):
        self.model = m
        self.name = name
        self.origin = origin
        self.extra = {"layer": layer}
        if osm:
            self.extra["osm"] = str(osm)
        self.p = defaultdict(lambda: [[], [], [], []])
        self.at = frame()

    def section(self, origin):
        v = Shape(self.model, self.name, self.origin, None, "")
        v.at = self.at.turn(origin.x, origin.y, origin.a, origin.z)
        v.p = self.p
        return v

    def face(self, mat, verts, tex=None, repeat=1.2):
        a, b, c = verts[:3]
        u = b[0] - a[0]
        v = b[1] - a[1]
        w = b[2] - a[2]
        L = sqrt(u * u + v * v + w * w)
        r = c[0] - a[0]
        s = c[1] - a[1]
        t = c[2] - a[2]
        X = v * t - w * s
        Y = w * r - u * t
        Z = u * s - v * r
        h = sqrt(X * X + Y * Y + Z * Z)
        if h < 1.0e-8:
            return
        X /= h
        Y /= h
        Z /= h
        i = self.at.i
        j = self.at.j
        norm = (i * X - j * Y, Z, -j * X - i * Y)
        dx = Y * w - Z * v
        dy = Z * u - X * w
        dz = X * v - Y * u
        pos, n, uv, ix = self.p[self.model.mat[mat] if type(mat) == str else mat]
        f = len(pos)
        den = repeat * L
        for k, (x, y, z) in enumerate(verts):
            pos.append((self.at.x + i * x - j * y, self.at.z + z, -self.at.y - j * x - i * y))
            n.append(norm)
            uv.append(
                tex[k] if tex else ((x * u + y * v + z * w) / den, -(x * dx + y * dy + z * dz) / den)
            )
            if k >= 2:
                ix.extend([f, f + k - 1, f + k])

    def box(self, m, x, y, z, X, Y, Z, r=1.2):
        """Rectangular prism by opposite corners."""
        if x > X:
            x, X = X, x
        if y > Y:
            y, Y = Y, y
        if z > Z:
            z, Z = Z, z
        if min(X - x, Y - y, Z - z) < 0.00001:
            return
        a = (x, y, z)
        b = (X, y, z)
        c = (X, Y, z)
        d = (x, Y, z)
        e = (x, y, Z)
        f = (X, y, Z)
        g = (X, Y, Z)
        h = (x, Y, Z)
        for v in [(a, d, c, b), (e, f, g, h), (a, b, f, e), (b, c, g, f), (c, d, h, g), (d, a, e, h)]:
            self.face(m, v, repeat=r)

    def block(self, m, x, y, z, w, d, h, r=1.2):
        self.box(m, x - w * 0.5, y - d * 0.5, z, x + w * 0.5, y + d * 0.5, z + h, r)

    def wall(self, m, x, y, X, Y, z, Z, d=0.16):
        f = self.section(frame(x, y, atan2(Y - y, X - x)))
        f.box(m, 0, -d * 0.5, z, hypot(X - x, Y - y), d * 0.5, Z)

    def pole(self, m, x, y, z, X, Y, Z, r=0.024, n=8, cap=True, r2=None):
        u = X - x
        v = Y - y
        w = Z - z
        L = hypot(u, v)
        M = hypot(L, w)
        if M < 1e-7:
            return
        i = -v / L if L else 1
        j = u / L if L else 0
        a = -j * w / M
        b = i * w / M
        c = (u * j - v * i) / M
        l = []
        t = []
        if r2 is None:
            r2 = r
        for k in range(n):
            p = cos(2 * pi * k / n)
            q = sin(2 * pi * k / n)
            U = i * p + a * q
            V = j * p + b * q
            W = c * q
            l.append((x + r * U, y + r * V, z + r * W))
            t.append((X + r2 * U, Y + r2 * V, Z + r2 * W))
        for k in range(n):
            self.face(m, [l[k - 1], l[k], t[k], t[k - 1]])
        if cap:
            self.face(m, t)
            self.face(m, l[::-1])

    def post(self, m, x, y, z, h, r=0.024, n=8, r2=None):
        self.pole(m, x, y, z, x, y, z + h, r, n, True, r2)

    def reuse(self, mid, x, y, a, z=0, scale=None, levels=(0,)):
        t = self.origin.turn(self.at.x, self.at.y, self.at.a, self.at.z).turn(x, y, a, z)
        for l in levels:
            self.model.reuse(
                mid, self.name + " · " + self.model.primitives[mid]["name"], t.turn(z=l), scale
            )

    def end(self, offsets=(0,), extra=None):
        surfaces = []
        for k, (p, n, u, ix) in sorted(self.p.items()):
            if not p:
                continue
            pbr = self.model.g["materials"][k]["pbrMetallicRoughness"]
            attr = {
                "POSITION": self.model.store(np.array(p), "POSITION"),
                "NORMAL": self.model.store(np.array(n)),
            }
            if "baseColorTexture" in pbr:
                attr["TEXCOORD_0"] = self.model.store(np.array(u))
            surfaces.append(
                dict(attributes=attr, indices=self.model.store(np.array(ix), "indices"), material=k)
            )
        if not surfaces:
            return
        mid = len(self.model.primitives)
        self.model.primitives.append(dict(name=self.name, primitives=surfaces))
        for i, h in enumerate(offsets):
            t = self.origin.turn(z=h) if type(h) != Frame else h
            self.model.nodes[mid].append(
                dict(
                    mesh=mid,
                    name=self.name + (" " + str(i + 1) if i else ""),
                    extras=self.extra if extra is None else extra,
                    **t.to_gltf()
                )
            )
        self.p.clear()
        return mid
