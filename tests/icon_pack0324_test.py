"""Check shipped pre-encoded icon data against the canonical atlas, not filenames alone."""
import base64, hashlib, json, struct, zlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base=root/'Companion Files'
def payload(name):
    s=(base/name).read_text()
    return json.loads(s[s.index('={')+1:s.rindex('}')+1])
def png_rgba(blob, w, h):
    """Decode the pack's lossless 8-bit, non-interlaced RGBA PNGs with stdlib only."""
    assert blob[:8] == b"\x89PNG\r\n\x1a\n"
    pos, data, header, ended = 8, [], False, False
    while pos < len(blob):
        assert pos + 12 <= len(blob), 'truncated PNG chunk'
        size, kind = struct.unpack_from('>I4s', blob, pos)
        end = pos + 8 + size
        assert end + 4 <= len(blob), 'truncated PNG chunk payload'
        chunk = blob[pos+8:end]
        assert zlib.crc32(kind + chunk) == struct.unpack_from('>I', blob, end)[0], 'PNG CRC mismatch'
        if not header:
            assert kind == b'IHDR' and size == 13
            assert struct.unpack('>IIBBBBB', chunk) == (w, h, 8, 6, 0, 0, 0), 'PNG dimensions/format mismatch'
            header = True
        elif kind == b'IDAT':
            data.append(chunk)
        elif kind == b'IEND':
            assert size == 0 and end + 4 == len(blob)
            ended = True
            break
        else:
            assert kind[0] & 32, 'unexpected critical PNG chunk'
        pos = end + 4
    assert header and data and ended
    stride = w * 4
    raw = zlib.decompress(b''.join(data))
    assert len(raw) == h * (stride + 1), 'invalid PNG scanline size'
    image = bytearray()
    previous = bytearray(stride)
    for row in range(h):
        offset = row * (stride + 1)
        filt = raw[offset]
        assert filt in range(5), 'unsupported PNG row filter'
        scan = bytearray(raw[offset+1:offset+1+stride])
        for i in range(stride):
            left = scan[i-4] if i >= 4 else 0
            up = previous[i]
            corner = previous[i-4] if i >= 4 else 0
            if filt == 1: predictor = left
            elif filt == 2: predictor = up
            elif filt == 3: predictor = (left + up) // 2
            elif filt == 4:
                p = left + up - corner
                pa, pb, pc = abs(p-left), abs(p-up), abs(p-corner)
                predictor = left if pa <= pb and pa <= pc else up if pb <= pc else corner
            else: predictor = 0
            scan[i] = (scan[i] + predictor) & 255
        image.extend(scan)
        previous = scan
    return image

a=payload('icon-atlas-data.js'); p=payload('icon-packed-data.js')
assert set(a['entries'])==set(p) and len(p)==1086
for key,(w,h,data) in p.items():
    assert [w,h]==a['entries'][key][-2:],key
    rgba = png_rgba(base64.b64decode(data,validate=True), w, h)
    assert hashlib.sha256(rgba).hexdigest()==a['rgbaSHA256'][key],key
assert a['entries']['assets/icons/skills/moving-performance-user.png']==[4,504,4,42,42]
assert a['rgbaSHA256']['assets/icons/skills/moving-performance-user.png']=='69f61872596f2b23d895f6410fae2b6cf5bbae13f31265bdeab04923db1bb5f4'
for f in ['Midir Companion.html','service-worker.js']:
    s=(root/f).read_text()
    assert 'icon-packed-data.js' in s and 'icon-packed.js' in s
    assert 'icon-atlas-data.js' not in s and 'icon-atlas-zlib.js' not in s and 'icon-atlas.js' not in s
print('PASS 1086 shipped PNGs: native dimensions, canonical RGBA SHA256, identical logical key set, runtime and cache wiring')
