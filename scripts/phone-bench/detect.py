"""Finds the frames where a whole block of the screen vanishes for one frame (a "dropout") in a screen recording of the phone.
   python detect.py <ffmpeg> <video.mp4> <events.json>
A block of 6 x 6 pixels (of the frame shrunk to 305 x 678) is a dropout when it differs by more than 14 grey levels from both the frame
before and the frame after, while those two are alike (differ by less than 5): it was there, vanished for one frame, and came back.
Two or more such blocks make an event; events less than 6 frames apart are merged. The area of the screen (y of the centre, in the phone's
own pixels) tells what dropped out: the name boxes and clock above the board, the board, the results, the dice, the buttons."""
import subprocess, sys, json, numpy as np
FF, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 305, 678; B = 6
p = subprocess.Popen([FF, '-v', 'error', '-i', src, '-map', '0:v', '-fps_mode', 'passthrough', '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
fs = W * H; top = 30
def blk(a): h, w = a.shape; a = a[:h // B * B, :w // B * B]; return a.reshape(h // B, B, w // B, B).mean(axis=(1, 3))
hist = []; ev = []; idx = 0
while True:
    buf = p.stdout.read(fs)
    if len(buf) < fs: break
    cur = blk(np.frombuffer(buf, dtype=np.uint8).reshape(H, W).astype(np.float32)[top:, :])
    if len(hist) == 2:
        a, b = hist
        bad = (np.minimum(np.abs(b - a), np.abs(b - cur)) > 14) & (np.abs(a - cur) < 5)
        if bad.sum() >= 2:
            ys, xs = np.where(bad)
            ev.append((idx - 1, int(bad.sum()), int(xs.mean() * B * 4), int((ys.mean() * B + top) * 4), float(np.minimum(np.abs(b - a), np.abs(b - cur))[bad].max())))
    hist = (hist + [cur])[-2:]; idx += 1
merged = []
for f, n, x, y, m in ev:
    if merged and f - merged[-1][1] <= 6: merged[-1][1] = f; merged[-1][2] += n; merged[-1][5] = max(merged[-1][5], m)
    else: merged.append([f, f, n, x, y, m])
json.dump({'frames': idx, 'events': merged}, open(out, 'w'))
print(json.dumps({'frames': idx, 'events': len(merged), 'by area (y of the centre)': {'upper (name boxes, clock) y<700': sum(1 for e in merged if e[4] < 700), 'board 700-1750': sum(1 for e in merged if 700 <= e[4] < 1750), 'results/calls 1750-2050': sum(1 for e in merged if 1750 <= e[4] < 2050), 'dice 2050-2450': sum(1 for e in merged if 2050 <= e[4] < 2450), 'buttons below 2450': sum(1 for e in merged if e[4] >= 2450)}}))
