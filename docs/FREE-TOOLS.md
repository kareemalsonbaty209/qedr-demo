# أدوات مجانية — إيه اللي اتضاف، وليه، وحدوده

آخر تحديث: 9 ديسمبر 2026. كل حاجة هنا مجانية بالكامل: مفيش حساب، مفيش كارت، مفيش تجربة مجانية بتنتهي بفاتورة.

## أوامر سريعة

```bash
npm install              # أول مرة بس (بينزّل الأدوات محليًا، مش بيغيّر الموقع)
npm run check            # فحص HTML + CSS + وزن الصور
npm run check:links      # فحص اللينكات (شغّل npm run serve في تيرمنال تاني الأول)
npm run images:optimize  # نسخ WebP و AVIF من صور assets/img في assets/img/opt
npm run lighthouse       # قياس الأداء على السيرفر المحلي (محتاج Chrome)
npm run serve            # سيرفر محلي على http://127.0.0.1:8080
```

`npm run check` هي اللي بتشتغل أوتوماتيك على GitHub مع كل رفع (`.github/workflows/checks.yml`).

## الأدوات اللي اتضافت

| الأداة | بتعمل إيه | الرخصة | الحدود اللي تهمنا |
| --- | --- | --- | --- |
| html-validate | بتمسك أخطاء HTML وإتاحة (aria) قبل ما الصفحة تطلع | MIT | مفيش حدود، بتشتغل محليًا |
| stylelint | بتفحص CSS: خصائص غلط، تكرار، قيم مش موجودة | MIT | مفيش حدود |
| linkinator | بتجرب كل لينك داخلي في الصفحة وبتقول المكسور | MIT | محتاج السيرفر شغال |
| sharp | بتحوّل الصور لـ WebP/AVIF على الجهاز | Apache-2.0 | مفيش حدود، مفيش خدمة خارجية |
| @lhci/cli (Lighthouse CI) | قياس سرعة الصفحة ودرجات الأداء | Apache-2.0 | محتاج Chrome مثبّت |
| GitHub Actions | تشغيل الفحوصات على كل رفع | — | مجاني على الريبوهات العامة (تحت) |

### نتيجة حقيقية من `images:optimize` على صورنا

إجمالي `assets/img`: 1739 KB أصلًا → **1226 KB WebP (وفر 30%)** → **706 KB AVIF (وفر 59%)**.
أكبر مكسب: `hero-mobile.jpg` 302 KB → 212 KB WebP → 122 KB AVIF، و`hero-desktop.jpg` 289 KB → 199 KB → 111 KB.

السكربت بيكتب النسخ الجديدة في `assets/img/opt/` وبيسيب الأصل زي ما هو، فمفيش أي خطر على الموقع الحالي. تحويل الصفحة نفسها لـ WebP خطوة تانية تحتاج قرار (لازم `<picture>` أو `srcset` ونتأكد إن الشكل زي ما هو).

## حدود مجانية متأكدين منها من المصدر

- **GitHub Actions** — استخدام الـ standard runners مجاني في الريبوهات العامة. كاش 10 GB لكل ريبو، وتخزين الـ artifacts 500 MB على خطة Free.
  <https://docs.github.com/en/billing/concepts/product-billing/github-actions>
- **GitHub Pages** (اللي الموقع شغال عليه) — الموقع نفسه لحد 1 GB، باندويدث 100 GB في الشهر (حد مرن)، 10 builds في الساعة (الحد ده مش بيتطبق لو بنينا بـ Actions workflow)، ونشر بيتقطع بعد 10 دقايق. **ومهم:** شروط الاستخدام بتقول إن Pages مش مخصص لتشغيل بيزنس أو متجر إلكتروني.
  <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>
- **Cloudflare Pages** (بديل لو احتاجنا استضافة تجارية بعدين) — 500 build في الشهر، build واحد في نفس الوقت، 20,000 ملف، timeout 20 دقيقة. محتاج حساب Cloudflare.
  <https://developers.cloudflare.com/pages/platform/limits/>
- **GitHub Copilot Free** — 2,000 اقتراح كود في الشهر + رصيد AI credits، واختيار الموديل أوتوماتيك بس. محتاج حساب GitHub بتاعك وتفعيل منك.
  <https://docs.github.com/en/copilot/concepts/billing/individual-plans>

## اللي رفضناه وليه

- **GitHub Models**: اتقفل خلاص في 30 يوليو 2026 — الصفحة الرسمية بتقول retired، فمفيش حاجة نعتمد عليها.
  <https://docs.github.com/en/github-models/use-github-models/prototyping-with-ai-models>
- **Remotion** (مكتبة فيديو بـ React): الترخيص بقى مربوط بشركة وlicense key وتليمتري، ومش واضح إننا مؤهلين للنسخة المجانية. مش هنبني عليه.
  <https://www.remotion.dev/docs/licensing>
- **Vercel Hobby / Netlify Free**: نسخة Vercel المجانية للاستخدام غير التجاري، وصفحة مطعم عيّنة عمل أقرب لتجاري — خطر مخالفة الشروط.
- **Google Flow 1080p / Dreamina / ElevenLabs**: مدفوعة أو فيها علامة مائية، وكريم رافض الاتنين.

## محتاج موافقتك (مش عملناه)

1. **Cloudflare Pages** — استضافة بديلة أسرع وصلاحيتها للاستخدام التجاري أوضح من Pages، بس محتاجة حسابك.
2. **GitHub Copilot Free** — 2,000 اقتراح في الشهر ببلاش، بس محتاج تفعّله من حسابك.
3. **تحويل صور الموقع لـ WebP** — الوفر 30% جاهز في `assets/img/opt`، محتاج موافقة على تغيير طريقة عرض الصور في الصفحة.

## حاجات بره الريبو ده

أدوات المونتاج (فحص الفيديوهات، النص العربي في Pillow، مكس الصوت) في مجلد منفصل اسمه `leeh-toolkit`، مش جزء من الموقع.
