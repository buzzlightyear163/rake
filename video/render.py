# Render video/video.html frame by frame. python3 video/render.py preview "3.5,7,12,15.5,19.5"  |  python3 video/render.py full
import sys, subprocess, functools, threading, http.server, socketserver, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30; END = 20.5
SCENES = [(0, 4.6), (4.6, 9.2), (9.2, 14.0), (14.0, 17.0), (17.0, END)]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
mode = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS); pg = b.new_page(viewport=dict(width=1920, height=1080), device_scale_factor=1)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/video/video.html'); pg.evaluate('window.ready'); pg.evaluate('document.fonts.ready.then(()=>1)'); pg.wait_for_timeout(400)
    total = int(round(END * FPS))
    if mode == 'preview':
        want = sorted(int(round(float(x) * FPS)) for x in sys.argv[2].split(','))
        for i in range(total + 1):
            pg.evaluate(f'frame({i / FPS})')
            if i in want: pg.screenshot(path=f'{ROOT}/qa/vid_{i / FPS:.1f}.jpg', type='jpeg', quality=88)
            if i >= want[-1]: break
    else:
        os.makedirs(f'{ROOT}/video/out', exist_ok=True); i = 0
        for k, (a, z) in enumerate(SCENES):
            n0, n1 = int(round(a * FPS)), int(round(z * FPS)); tmp = f'{ROOT}/video/out/s{k}.tmp.mp4'
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                   '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
            for i in range(n0, n1):
                pg.evaluate(f'frame({i / FPS})'); ff.stdin.write(pg.screenshot(type='jpeg', quality=92))
            ff.stdin.close()
            if ff.wait() == 0: os.replace(tmp, f'{ROOT}/video/out/s{k}.mp4'); print('scene', k, 'ok', flush=True)
        with open(f'{ROOT}/video/out/list.txt', 'w') as fh: fh.write(''.join(f"file 's{k}.mp4'\n" for k in range(len(SCENES))))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{ROOT}/video/out/list.txt', '-c', 'copy', '-movflags', '+faststart', f'{ROOT}/video/out/rake-launch.mp4'], check=True)
        print('done')
    print('errors:', errs[:5]); b.close()
srv.shutdown()
