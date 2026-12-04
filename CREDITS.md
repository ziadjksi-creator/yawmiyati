# Credits

## موسيقى الخلفية (بيانو هادي)

كل ملف في `audio/` مذكور هنا بالاسم والمصدر والترخيص. القايمة دي بتتولّد من `audio/tracks.json` بالأمر `python3 tools/gen_credits.py`، ومعمول عليها اختبار (`tools/music_check.py`) بيفشل لو فيه ملف من غير سطر هنا أو ترخيص مش من القايمة المسموحة (CC0 / CC-BY / تسجيل Public Domain).

التسجيلات من تحميل يوتيوب أو من تسجيلات تجارية **ممنوعة**. تأليف Public Domain (Satie، Chopin…) لوحده مايكفيش: لازم **التسجيل نفسه** يكون مرخّص صراحةً.

### هدوء الصباح (Do ماجور)
- الملف: `audio/piano1.mp3`
- المؤلف/العازف: يومياتي — توليف أصلي (برنامج tools/make_music.py)
- النوع: توليف أصلي بالكود (مفيش عينات ولا تسجيلات)
- المصدر: tools/make_music.py (في الريبو)
- الترخيص: **CC0-1.0** — https://creativecommons.org/publicdomain/zero/1.0/
- Attribution: غير مطلوب
- المدة: 240 ثانية

### مطر خفيف (La مينور)
- الملف: `audio/piano2.mp3`
- المؤلف/العازف: يومياتي — توليف أصلي (برنامج tools/make_music.py)
- النوع: توليف أصلي بالكود (مفيش عينات ولا تسجيلات)
- المصدر: tools/make_music.py (في الريبو)
- الترخيص: **CC0-1.0** — https://creativecommons.org/publicdomain/zero/1.0/
- Attribution: غير مطلوب
- المدة: 270 ثانية

### شاي بعد الشغل (Re ماجور)
- الملف: `audio/piano3.mp3`
- المؤلف/العازف: يومياتي — توليف أصلي (برنامج tools/make_music.py)
- النوع: توليف أصلي بالكود (مفيش عينات ولا تسجيلات)
- المصدر: tools/make_music.py (في الريبو)
- الترخيص: **CC0-1.0** — https://creativecommons.org/publicdomain/zero/1.0/
- Attribution: غير مطلوب
- المدة: 214 ثانية

### ضوء الغروب (Fa ماجور)
- الملف: `audio/piano4.mp3`
- المؤلف/العازف: يومياتي — توليف أصلي (برنامج tools/make_music.py)
- النوع: توليف أصلي بالكود (مفيش عينات ولا تسجيلات)
- المصدر: tools/make_music.py (في الريبو)
- الترخيص: **CC0-1.0** — https://creativecommons.org/publicdomain/zero/1.0/
- Attribution: غير مطلوب
- المدة: 302 ثانية

### ليل ساكت (Mi مينور)
- الملف: `audio/piano5.mp3`
- المؤلف/العازف: يومياتي — توليف أصلي (برنامج tools/make_music.py)
- النوع: توليف أصلي بالكود (مفيش عينات ولا تسجيلات)
- المصدر: tools/make_music.py (في الريبو)
- الترخيص: **CC0-1.0** — https://creativecommons.org/publicdomain/zero/1.0/
- Attribution: غير مطلوب
- المدة: 331 ثانية

### مشوار هادي (Sol ماجور)
- الملف: `audio/piano6.mp3`
- المؤلف/العازف: يومياتي — توليف أصلي (برنامج tools/make_music.py)
- النوع: توليف أصلي بالكود (مفيش عينات ولا تسجيلات)
- المصدر: tools/make_music.py (في الريبو)
- الترخيص: **CC0-1.0** — https://creativecommons.org/publicdomain/zero/1.0/
- Attribution: غير مطلوب
- المدة: 201 ثانية

### تركيز عميق (Sol مينور)
- الملف: `audio/piano7.mp3`
- المؤلف/العازف: يومياتي — توليف أصلي (برنامج tools/make_music.py)
- النوع: توليف أصلي بالكود (مفيش عينات ولا تسجيلات)
- المصدر: tools/make_music.py (في الريبو)
- الترخيص: **CC0-1.0** — https://creativecommons.org/publicdomain/zero/1.0/
- Attribution: غير مطلوب
- المدة: 282 ثانية

## إعادة التوليد
`python3 tools/make_music.py` (numpy, scipy, ffmpeg) للمقطوعات المولّدة، و`python3 tools/ingest_music.py` لإضافة تسجيلات حقيقية مرخّصة من `tools/music_src/manifest.json`.
