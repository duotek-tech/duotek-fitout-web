"""Cleans up leftovers from the first edit of the stage images with LaMa inpainting.

Stage 01: traces of the removed glass partition. Stage 03: blotches behind the glass and
loose marks on the floor. Positions are pixels in the 1376 x 768 images.

Usage: python retouch.py <folder with the v1 stage images> <output folder> <big-lama.pt>
"""
import sys
from pathlib import Path

import cv2
import numpy as np
import torch
from torch.jit._serialization import load  # torch.jit.load is gone from recent releases

SOURCE, OUT, MODEL = map(Path, sys.argv[1:4])
OUT.mkdir(parents=True, exist_ok=True)
lama = load(str(MODEL), map_location="cpu").eval()


def fill(image, lines=(), areas=()):
    mask = np.zeros(image.shape[:2], np.uint8)
    for points, width in lines:
        cv2.polylines(mask, [np.array(points)], False, 255, width)
    for points in areas:
        cv2.fillPoly(mask, [np.array(points)], 255)
    x = torch.tensor(image[..., ::-1].astype(np.float32).transpose(2, 0, 1)[None].copy() / 255)
    m = torch.tensor((mask > 0).astype(np.float32)[None, None])
    with torch.no_grad():
        result = lama(x, m)[0].numpy().transpose(1, 2, 0)[..., ::-1] * 255
    soft = cv2.GaussianBlur(cv2.dilate(mask, np.ones((3, 3), np.uint8)), (0, 0), 1.0)[..., None] / 255.0
    return np.clip(result * soft + image * (1 - soft), 0, 255).astype(np.uint8)


shell = cv2.imread(str(SOURCE / "01-shell.png"))
shell = fill(
    shell,
    lines=[
        ([(726, 218), (726, 506)], 17),  # frame, left to right
        ([(801, 218), (801, 512)], 19),
        ([(895, 206), (895, 518)], 21),
        ([(991, 198), (991, 516)], 21),
        ([(1031, 192), (1031, 530)], 17),
        ([(720, 226), (1038, 196)], 21),  # top
        ([(720, 500), (800, 506), (900, 512), (1044, 532)], 27),  # bottom
        ([(976, 418), (976, 436)], 16),  # door handle
    ],
)
cv2.imwrite(str(OUT / "01-shell.png"), shell)

partitions = cv2.imread(str(SOURCE / "03-partitions.png"))
partitions = fill(
    partitions,
    areas=[
        [(729, 300), (797, 300), (797, 462), (729, 474)],
        [(804, 300), (822, 300), (822, 462), (804, 462)],
        [(877, 300), (890, 300), (890, 462), (877, 462)],
        [(1026, 516), (1076, 516), (1076, 540), (1026, 540)],
        [(696, 497), (724, 497), (724, 516), (696, 516)],
        [(946, 545), (1056, 545), (1056, 582), (946, 582)],
        [(780, 604), (924, 604), (924, 666), (780, 666)],
    ],
)
cv2.imwrite(str(OUT / "03-partitions.png"), partitions)
for name in ("02-services", "04-finished"):
    cv2.imwrite(str(OUT / f"{name}.png"), cv2.imread(str(SOURCE / f"{name}.png")))
