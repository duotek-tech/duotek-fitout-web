"""grade.py <in.png> <out.png> [width height blur]   The same light finish for the films and the still pictures"""
import sys, cv2, numpy as np
_t = np.linspace(0, 1, 4096, dtype=np.float32); _l = _t ** .78; CURVE = _l + .12 * _l * (1 - _l) * (2 * _l - 1)


def grade(im):
    """Lifts the brightness and keeps the colours, so that the rooms are as light as the entrance."""
    c = im[..., :3].astype(np.float32) / 255; light = c @ np.array([.0722, .7152, .2126], np.float32)
    gain = CURVE[np.rint(light * 4095).astype(np.int32)] / np.maximum(light, 1e-3); return np.clip(c * gain[..., None], 0, 1)


if __name__ == "__main__":
    out = grade(cv2.imread(sys.argv[1]))
    if len(sys.argv) > 3: out = cv2.resize(cv2.GaussianBlur(out, (0, 0), float(sys.argv[5])), (int(sys.argv[3]), int(sys.argv[4])), interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[2], np.rint(out * 255).astype(np.uint8))
