# قالب فيديو Mortaqa

قالب Remotion لدروس وريلز Mortaqa، بمقاسين من نفس المحتوى:

| Composition | المقاس |
|---|---|
| `MortaqaVertical` | 1080x1920 |
| `MortaqaHorizontal` | 1920x1080 |

## تشغيل

```bash
cd reels/mortaqa-template/reelproj
npm install
npm run studio
npx remotion render MortaqaVertical ../preview/vertical.mp4
npx remotion still MortaqaHorizontal ../preview/still.png --frame=90
```

## فيديو جديد

كل فيديو عبارة عن قائمة مشاهد في `src/lesson.ts`. غيّر `SAMPLE`، أو ابعت ملف JSON بنفس الشكل:
`npx remotion render MortaqaVertical out.mp4 --props=lesson.json`

| المشهد | بيعمل إيه |
|---|---|
| `question` | سؤال البداية |
| `speaker` | المدرس بملء الشاشة مع اسمه. `src` اسم الفيديو في `public/` |
| `points` | نقاط مرقمة، النقطة الحالية بس هي المنوّرة |
| `image` | صورة عليها إطارات وليبلز. أماكن الإطارات بالنسبة المئوية من الصورة |
| `equation` | خطوات معادلة ونتيجة |
| `takeaway` | الخلاصة |
| `outro` | اللوجو والدعوة |

- `*كلمة*` بين نجمتين في أي عنوان بتاخد الهايلايتر.
- `at` بالثواني من بداية المشهد لو عايز نقطة أو ليبل يظهر مع كلمة معينة في الفويس.
- `audio` اسم ملف الفويس في `public/`. صوت فيديو المدرس نفسه مقفول.

## الهوية

الألوان والخطوط واللوجو في `src/theme.ts` بس.

- الأصفر `#FCFF0A` والكريمي `#F9E9CD` والأخضر `#0B4030` من مونتاج سابق، **ولسه محتاجين تأكيد**.
- مفيش لوجو لسه. كلمة Mortaqa مكتوبة مكانه لحد ما `LOGO` يتحط.
- KOMission مفيهوش حروف إنجليزي ولا علامة ×، فالقالب بيحوّل الإنجليزي والمعادلات لـ Qatar 2022 لوحده.
- `public/sample-board.svg` رسم توضيحي للعينة، مش لوحة حقيقية.

الريبو Public: متحطش هنا فيديوهات طلبة أو مدرسين. `public/footage/` متجاهَل في git عشان الملفات دي.
