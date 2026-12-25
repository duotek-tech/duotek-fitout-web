"""Puts a picture of the model on the colour of the page, with a softer shadow and clear glass in the outside windows.
mpage.py <picture> <out.png> <width>     for the still pictures"""
import cv2, os, sys, numpy as np
PAGE = np.array([241, 243, 244], np.float32)             # surface-container-low, as blue, green, red


def page(a):
    a = a.astype(np.float32); k = a[..., 3:] / 255; light = a[..., :3].max(2, keepdims=True)
    k = np.where((light < 4) & (k < .985), k * .45, k); return np.clip(a[..., :3] * k + PAGE * (1 - k), 0, 255)


def glazed(c, g):
    """Lays the glass of "model.py glass" over a picture: a light blue tint, paler light near the top and two slanted streaks."""
    g = g.astype(np.float32) / 65535; a = g[..., 3]; x, z = (g[..., i] / np.maximum(a, 1e-4) for i in (2, 1)); x = x - .34 * (z - .5)
    tint = a * (.28 + .12 * z); shine = a * (.36 + .64 * z) * np.maximum(.24 * np.clip(1.25 - np.abs(x - .40) / .10, 0, 1), .16 * np.clip(1.4 - np.abs(x - .63) / .035, 0, 1))
    c = c + (np.array([200, 185, 146], np.float32) - c) * tint[..., None]; return c + (255 - c) * shine[..., None]


def finished(file):
    """The picture on the page. Its glass is in a folder of the same name with "-glass"."""
    folder, name = os.path.split(file); return glazed(page(cv2.imread(file, -1)), cv2.imread(f"{folder}-glass/{name}", -1))


if __name__ == "__main__":
    c = finished(sys.argv[1]); w = int(sys.argv[3]); cv2.imwrite(sys.argv[2], np.rint(np.clip(cv2.resize(c, (w, round(c.shape[0] * w / c.shape[1])), interpolation=cv2.INTER_AREA), 0, 255)).astype(np.uint8))
