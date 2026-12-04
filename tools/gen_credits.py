#!/usr/bin/env python3
"""يبني CREDITS.md من audio/tracks.json (مصدر الحقيقة الوحيد). كل مقطوعة: الاسم، المؤلف/العازف، رابط المصدر، الترخيص، نص الـ attribution."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
ALLOWED = {'CC0-1.0', 'CC-BY-4.0', 'CC-BY-3.0', 'PD-recording'}
LIC_URL = {'CC0-1.0': 'https://creativecommons.org/publicdomain/zero/1.0/', 'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC-BY-3.0': 'https://creativecommons.org/licenses/by/3.0/', 'PD-recording': 'Public Domain (التسجيل نفسه، مش التأليف بس)'}
def main():
    T = json.loads((ROOT / 'audio' / 'tracks.json').read_text(encoding='utf8'))['tracks']
    L = ['# Credits', '', '## موسيقى الخلفية (بيانو هادي)', '',
         'كل ملف في `audio/` مذكور هنا بالاسم والمصدر والترخيص. القايمة دي بتتولّد من `audio/tracks.json` بالأمر `python3 tools/gen_credits.py`، ومعمول عليها اختبار (`tools/music_check.py`) بيفشل لو فيه ملف من غير سطر هنا أو ترخيص مش من القايمة المسموحة (CC0 / CC-BY / تسجيل Public Domain).', '',
         'التسجيلات من تحميل يوتيوب أو من تسجيلات تجارية **ممنوعة**. تأليف Public Domain (Satie، Chopin…) لوحده مايكفيش: لازم **التسجيل نفسه** يكون مرخّص صراحةً.', '']
    for t in T:
        assert t['license'] in ALLOWED, t
        L += ['### ' + t['title'], '- الملف: `' + t['file'] + '`', '- المؤلف/العازف: ' + t['artist'], '- النوع: ' + ('توليف أصلي بالكود (مفيش عينات ولا تسجيلات)' if t.get('kind') == 'synthesized' else 'تسجيل'),
              '- المصدر: ' + t['source'], '- الترخيص: **' + t['license'] + '** — ' + LIC_URL[t['license']], '- Attribution: ' + (t.get('attribution') or 'غير مطلوب'), '- المدة: %.0f ثانية' % t['duration'], '']
    L += ['## إعادة التوليد', '`python3 tools/make_music.py` (numpy, scipy, ffmpeg) للمقطوعات المولّدة، و`python3 tools/ingest_music.py` لإضافة تسجيلات حقيقية مرخّصة من `tools/music_src/manifest.json`.', '']
    (ROOT / 'CREDITS.md').write_text('\n'.join(L), encoding='utf8')
if __name__ == '__main__': main()
