# Plantas de temporada que no estaban en el inventario original.
# P28/P29: nochebuenas rojas en maceta negra ovalada y chaparrita (diciembre 2026).
import math, random
from PIL import Image, ImageDraw
from plantitas import *          # new, P, pot_round, finish, blob_leaf, ovate, outline, spal, spots, KEEP, BIAS, W, H
from engine import hexc, mix

BLACK = P("#2B2B30", "#45454C", "#1A1A1E", "#0A0A0C", "#6E6E78")

def nochebuena_maceta(state, seed=28, flip=False):
    rng = random.Random(seed); b = BIAS[state]
    plant = new(); d = ImageDraw.Draw(plant)
    for a in (-125, -90, -55):
        d.line([(40, 66), (40 + math.cos(math.radians(a)) * 20, 66 + math.sin(math.radians(a)) * 22 + b * 6)], fill=hexc("#8A3A2E"), width=2)
    plant = outline(plant, hexc("#3A1A14"))
    G = spal(P("#468A44", "#6FB25E", "#2E6B34", "#173A1D", "#B6E08F"), state)
    R = P("#D62839", "#F2546A", "#A3192B", "#5A0B14", "#FFB3BE")
    if state == "sedienta": R = {k: mix(v, hexc("#9A5A3A"), 0.35) if k != "out" else v for k, v in R.items()}
    gl = new()
    for a, (bx, by) in [(-160, (30, 54)), (-20, (50, 54)), (-150, (28, 60)), (-30, (52, 60))]:
        a2 = a + b * ((-195 if a < -90 else 15) - a) * 0.6
        if rng.random() <= KEEP[state]: blob_leaf(gl, ovate(bx, by + b * 4, a2, 15, 8), G)
    if state == "enferma": spots(gl, rng, 2)
    plant.alpha_composite(gl)
    rl = new(); cy = 44 + b * 6
    for a in range(-170, 10, 30):
        if state == "sedienta" and rng.random() < 0.3: continue
        blob_leaf(rl, ovate(40 + math.cos(math.radians(a)) * 3, cy + math.sin(math.radians(a)) * 2, a + b * 40, 16, 8), R)
    for a in (-135, -90, -45): blob_leaf(rl, ovate(40, cy, a, 12, 7), R)
    plant.alpha_composite(rl)
    for x, y in [(39, cy - 1), (41, cy - 1), (40, cy + 1), (38, cy + 1), (42, cy + 1)]: px(plant, x, int(y), hexc("#F2D13A"))
    img = new(); ground_shadow(img, 40, 46); img.alpha_composite(plant)
    pot_round(img, BLACK, rim=66, x0=16, x1=64, state=state)
    out = finish(img, state, (40, 77), (66, 4), (70, 70), leafpal=G, ring=hexc("#E6E6EE"))
    return out.transpose(Image.FLIP_LEFT_RIGHT) if flip else out

TEMPORADA = [("P28", "Nochebuena roja (maceta negra 1)", lambda s: nochebuena_maceta(s, 28)),
             ("P29", "Nochebuena roja (maceta negra 2)", lambda s: nochebuena_maceta(s, 29, flip=True))]

if __name__ == "__main__":
    import os, sys
    out = sys.argv[1] if len(sys.argv) > 1 else "final"
    os.makedirs(out, exist_ok=True)
    for pid, name, fn in TEMPORADA:
        for st in STATES: fn(st).save(f"{out}/{pid}_{st}.png")
    print("ok")
