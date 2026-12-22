"""Packages the game.

  python tools/build.py                 -> dist/theatre-of-steel.html (one file, works offline on a computer)
  python tools/build.py --sdk <folder>  -> also dist/theatre-of-steel.apk

<folder> must hold an Android platform (platforms/android-NN/android.jar) and build tools
(build-tools/NN/...), as Android Studio installs them. Gradle is not needed. Needs JDK 17 or newer.
"""
import argparse, glob, os, re, shutil, subprocess, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DIST, AND = ROOT / 'src', ROOT / 'dist', ROOT / 'android'


def single_file():
    h = (SRC / 'index.html').read_text('utf-8')
    h = re.sub(r'<!--FONTS-->.*?<!--/FONTS-->', '', h, flags=re.S)
    css = (SRC / 'style.css').read_text('utf-8')
    h = h.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
    h = re.sub(r'<script src="([\w.]+)"></script>',
               lambda m: '<script>' + (SRC / m[1]).read_text('utf-8').replace('</script', '<\\/script') + '</script>', h)
    assert 'src="' not in h.split('<script>')[0] and 'href="' not in h.split('<script>')[0]
    DIST.mkdir(exist_ok=True)
    out = DIST / 'theatre-of-steel.html'
    out.write_text(h, 'utf-8', newline='\n')
    print(out.relative_to(ROOT), out.stat().st_size // 1024, 'KB')
    return out


def find_jdk():
    c = [os.environ.get('JAVA_HOME', '')] + sorted(glob.glob('C:/Program Files/Java/jdk-*'), reverse=True)
    for j in c:
        m = re.search(r'jdk-?(\d+)', j)
        if m and int(m[1]) >= 17 and Path(j, 'bin').is_dir():
            return Path(j)
    sys.exit('JDK 17 or newer not found; set JAVA_HOME')


def apk(sdk, page):
    ver = lambda p: [int(x) for x in re.findall(r'\d+', Path(p).name)]
    jars = sorted(glob.glob(f'{sdk}/platforms/*/android.jar'), key=lambda p: ver(Path(p).parent))
    tools = sorted(glob.glob(f'{sdk}/build-tools/*'), key=ver)
    if not jars or not tools:
        sys.exit('No Android platform or build tools in ' + str(sdk))
    jar, bt, jdk = jars[-1], Path(tools[-1]), find_jdk()
    x = '.exe' if os.name == 'nt' else ''
    java, B = jdk / 'bin' / ('java' + x), ROOT / 'build'
    shutil.rmtree(B, ignore_errors=True)
    for d in ('classes', 'dex', 'assets'):
        (B / d).mkdir(parents=True)
    run = lambda *a: subprocess.run([str(i) for i in a], check=True)
    shutil.copy(page, B / 'assets' / 'index.html')
    run(bt / ('aapt2' + x), 'compile', '--dir', AND / 'res', '-o', B / 'res.zip')
    run(bt / ('aapt2' + x), 'link', '-I', jar, '--manifest', AND / 'AndroidManifest.xml', '-A', B / 'assets', '-o', B / 'raw.apk', B / 'res.zip')
    run(jdk / 'bin' / ('javac' + x), '-Xlint:-options', '-source', '8', '-target', '8', '-bootclasspath', jar, '-classpath', f"{jar}{os.pathsep}{bt / 'core-lambda-stubs.jar'}", '-d', B / 'classes', *AND.glob('java/**/*.java'))
    run(java, '-cp', bt / 'lib' / 'd8.jar', 'com.android.tools.r8.D8', '--release', '--min-api', '26', '--lib', jar, '--output', B / 'dex', *(B / 'classes').glob('**/*.class'))
    with zipfile.ZipFile(B / 'raw.apk', 'a', zipfile.ZIP_DEFLATED) as z:
        z.write(B / 'dex' / 'classes.dex', 'classes.dex')
    run(bt / ('zipalign' + x), '-f', '-p', '4', B / 'raw.apk', B / 'aligned.apk')
    # A test key made on this computer. Keep the file: updates must be signed with the same key.
    ks = AND / 'test.keystore'
    if not ks.exists():
        run(jdk / 'bin' / ('keytool' + x), '-genkeypair', '-keystore', ks, '-storepass', 'android', '-keypass', 'android', '-alias', 'test', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Theatre of Steel test build')
    out = DIST / 'theatre-of-steel.apk'
    run(java, '-jar', bt / 'lib' / 'apksigner.jar', 'sign', '--ks', ks, '--ks-pass', 'pass:android', '--v4-signing-enabled', 'false', '--out', out, B / 'aligned.apk')
    run(java, '-jar', bt / 'lib' / 'apksigner.jar', 'verify', '--verbose', out)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, 'KB')


a = argparse.ArgumentParser()
a.add_argument('--sdk')
a = a.parse_args()
page = single_file()
if a.sdk:
    apk(a.sdk, page)
