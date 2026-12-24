"""Estimates depth for the four stage images and enlarges them. Run this before bake.py.

Usage: python prepare.py <folder with the original stage images> <output folder>
       <Depth Anything V2 Small folder> <RealESRGAN_x4plus.pth>
"""
import sys
from pathlib import Path

import cv2
import numpy as np
import torch
from spandrel import ModelLoader
from transformers import AutoModelForDepthEstimation

SOURCE, OUT, DEPTH_MODEL, UPSCALER = map(Path, sys.argv[1:5])
STAGES = ["01-shell", "02-services", "03-partitions", "04-finished"]
DEVICE = "mps" if torch.backends.mps.is_available() else "cpu"
OUT.mkdir(parents=True, exist_ok=True)
images = [cv2.imread(str(SOURCE / f"{name}.png"))[..., ::-1].astype(np.float32) / 255 for name in STAGES]


def tensor(image):
    return torch.tensor(image.transpose(2, 0, 1)[None].copy(), dtype=torch.float32, device=DEVICE)


depth = AutoModelForDepthEstimation.from_pretrained(DEPTH_MODEL).to(DEVICE).eval()
mean, std = np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])
for name, image in zip(STAGES, images):
    small = cv2.resize(image, (1246, 700), interpolation=cv2.INTER_AREA)
    with torch.no_grad():
        result = depth(pixel_values=tensor((small - mean) / std)).predicted_depth[0]
    np.save(OUT / f"{name}-disp.npy", result.float().cpu().numpy())

upscaler = ModelLoader().load_from_file(str(UPSCALER)).to(DEVICE).eval()
TILE, PAD, scale = 256, 16, upscaler.scale
for name, image in zip(STAGES, images):
    height, width = image.shape[:2]
    large = np.zeros((height * scale, width * scale, 3), np.float32)
    padded = np.pad(image, ((PAD, PAD), (PAD, PAD), (0, 0)), "reflect")
    for y in range(0, height, TILE):
        for x in range(0, width, TILE):
            h, w = min(TILE, height - y), min(TILE, width - x)
            with torch.no_grad():
                part = upscaler.model(tensor(padded[y : y + h + 2 * PAD, x : x + w + 2 * PAD]))[0]
            part = part.cpu().numpy().transpose(1, 2, 0)
            part = part[PAD * scale : (PAD + h) * scale, PAD * scale : (PAD + w) * scale]
            large[y * scale : (y + h) * scale, x * scale : (x + w) * scale] = part
    large = cv2.resize(large.clip(0, 1), (2752, 1536), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(OUT / f"{name}-x.png"), (large[..., ::-1] * 255).round().astype(np.uint8))
