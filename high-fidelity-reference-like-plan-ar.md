# خطة تنفيذ Portfolio عالي التشابه مع الموقع المرجعي

## الهدف

إعادة تنظيم Portfolio Karim Rabie ليقدم تجربة بصرية وتفاعلية قريبة جدًا من الموقع المرجعي `adityacprtm.dev` من حيث الإحساس العام، توزيع الصفحة، التدرج البصري، الحركة، التفاعل، وطريقة تقديم المعلومات. سيتم الحفاظ على شخصية Karim ومحتواه ورسوماته ومشاريعه وملفه التعريفي، مع إنشاء تنفيذ أصلي لا ينسخ كود الموقع الآخر أو شعاره أو نصوصه أو أصوله الخاصة.

النتيجة المطلوبة: عندما يفتح Recruiter الموقع يشعر بنفس فئة المنتج والـquality والـinteraction model للموقع المرجعي، لكنه يقرأ قصة Karim ويرى مشاريعه وأدلته التقنية.

## قرار التصميم الأساسي

سيكون ملف `karim-cloud-devops-portfolio-v3.zip` هو الأساس البصري والتنفيذي، وليس التصميم القديم السابق. يحتوي v3 بالفعل على profile rail، hero سحابي، حركة cloud، typed capability line، theme toggle، quick search، mobile bottom navigation، صفحات متعددة، diagrams تفاعلية، image lightbox، وworkflow animation.

سيتم تنفيذ العمل داخل هذه البنية بدل إضافة طبقات جديدة فوق التصميم السابق؛ لأن الإضافة التدريجية فوق التصميم القديم تضعف التشابه وتنتج نظامين بصريين متعارضين.

## ما يجب الحفاظ عليه دون حذف

- جميع صفحات v3: About/Home، Portfolio، Resume، Journey، Contact، Terminal، Infrastructure، Design System، و404.
- صورة Karim المرفقة باسم `666.jpg`.
- جميع Architecture Diagrams للمشاريع الأربعة.
- Animated AWS hero diagram.
- Diagram tabs وimage lightbox وzoom وفتح الصور الأصلية.
- Workflow / deployment walkthrough والـmotion controls.
- Engineering Signals بصياغة evidence-led.
- CV ATS PDF وروابط التحميل المهنية.
- Light/Dark theme.
- Quick search واختصار `Ctrl/Cmd + K`.
- Mobile bottom navigation.
- Keyboard accessibility وfocus states و`prefers-reduced-motion`.
- SEO metadata وJSON-LD وcanonical وOpen Graph وTwitter Card وsitemap وrobots وmanifest.

## مطابقة الـInformation Architecture

### 1. Header وNavigation

- Logo أصلي صغير وواضح لـKarim.
- Navigation مختصرة بنفس الكثافة البصرية للموقع المرجعي.
- روابط About، Portfolio، Resume، Journey، Contact، Terminal، Infrastructure، وDesign System.
- Download CV كـprimary action.
- Search button مع `Ctrl/Cmd + K`.
- Theme toggle.
- Mobile menu يحافظ على نفس hierarchy بدون ازدحام.

### 2. Profile Rail

إظهار لوحة شخصية ثابتة أو شبه ثابتة على desktop تحتوي على:

- صورة Karim الأصلية.
- الاسم الكامل.
- `Junior DevOps Engineer`.
- `Available for work`.
- `Available for projects`.
- `Replies within 24h`.
- Mansoura, Egypt.
- نوع الفرص المطلوبة.
- Email، GitHub، LinkedIn، Credly.
- زر Download CV.

على الشاشات الصغيرة تتحول اللوحة إلى بطاقة profile أعلى الصفحة أو داخل hero بدون تقليل قابلية القراءة.

### 3. Hero

يجب أن يكون قريبًا جدًا من التجربة المرجعية في الإيقاع، وليس نسخة نصية منها:

- Availability pill واضحة.
- H1 باسم Karim.
- Role line باللون المميز.
- فقرة positioning قصيرة ومحددة.
- Typed line تتناوب بين Terraform، AWS، GitHub Actions، IAM/OIDC، Linux، وNetworking.
- CTA للمشاريع.
- CTA لتحميل ATS Resume.
- روابط GitHub وLinkedIn وEmail.
- AWS architecture animation على الجانب الآخر.
- Cloud drift وblueprint grid وmotion منخفضة الشدة.
- زر Pause/Play للحركة.
- احترام `prefers-reduced-motion` وعدم إجبار المستخدم على الحركة.

### 4. Track Record

عرض أرقام قليلة يمكن فحصها:

- 2 Verified Certifications.
- 4 Projects with Diagrams.
- 6 Live Client Websites.
- 60+ Automated Tests and Checks.

كل رقم يجب أن يقود إلى القسم أو الصفحة التي تثبته. لا يتم عرض أرقام غير موثقة أو مبالغ فيها.

### 5. Areas of Work

أربع بطاقات بنفس الأسلوب التحريري الهادئ:

1. Infrastructure as Code.
2. CI/CD and Delivery.
3. Cloud Security.
4. Networking and Linux.

كل بطاقة تحتوي على label صغير، عنوان، شرح واقعي، وإشارة بصرية بسيطة. لا تستخدم صورًا stock أو أيقونات زخرفية بلا وظيفة.

### 6. Engineering Signals

إظهار القسم كطبقة proof وليس كقائمة مهارات:

- Repeatability: Terraform modules, remote state, locking.
- Identity: IAM OIDC بدل long-lived keys.
- Boundaries: private compute, security groups, IMDSv2, Session Manager.
- Feedback: tests, health checks, CloudWatch, CloudTrail.
- Failure thinking: DLQ, failover notes, recovery boundaries.
- Cost awareness: scope, feature flags, documented DR boundary.

يجب أن يكون القسم بصريًا منسجمًا مع الموقع المرجعي، لكن محتواه خاص بـKarim.

### 7. Portfolio

الحفاظ على نظام المشاريع الحالي مع عرضه بطريقة reference-like:

- Project index واضح.
- Filter أو tabs حسب AWS، Serverless، Networking، Application.
- Diagram visible قبل التفاصيل الطويلة.
- Summary قصيرة.
- Stack tags.
- Repository CTA.
- Expandable engineering notes.
- Lightbox للرسومات الكبيرة.
- توضيح الفرق بين deployed، validated، وdocumented design.

### 8. Resume وCredentials

- CV professional filename:
  `Karim-Rabie-Eladl-Cloud-DevOps-Engineer-Resume.pdf`
- نسخة alias قديمة عند الحاجة للتوافق.
- عرض الشهادات بروابط Credly.
- الفصل الواضح بين certifications وtraining.
- عدم خلط الخبرة العملية بالمشاريع التعليمية.

### 9. Contact

- CTA مباشر للتوظيف والمشاريع.
- Email button.
- GitHub وLinkedIn.
- Copy email interaction مع toast accessible.
- Availability status متكرر بصريًا دون إزعاج.
- صياغة صريحة: Junior DevOps، Cloud، Infrastructure، Cloud Operations، Egypt، Saudi Arabia، Hybrid، Remote، Open to relocation.

## نظام الهوية البصرية

### الألوان

- Background داكن قريب من `#0b0d12`.
- Surface رمادي أزرق هادئ.
- Signature blue للروابط والـprimary actions.
- Amber للتنبيهات والأدلة والأرقام المهمة.
- Green للتوفر والحالة الصحية.
- ألوان light theme مقابلة، لا تكون مجرد عكس عشوائي.

### الشعار

إنشاء شعار أصلي مكون من:

- Cloud silhouette بسيطة.
- Control-plane أو signal bolt.
- قابلية القراءة في 24px و32px.
- SVG inline أو local asset.
- Favicon وApple Touch Icon وSocial Card متناسقة.
- لا يتم نسخ mark الموقع المرجعي أو إعادة رسمه حرفيًا.

### Typography

- Inter Display للعناوين.
- Source Sans 3 للنصوص.
- Monospace فقط للـmetadata، labels، statuses، وأرقام الأنظمة.
- الحفاظ على line length مناسب للقراءة.
- H1 واحد فقط في الصفحة الرئيسية.

## نظام الحركة

- Clouds تتحرك ببطء في الخلفية.
- Typed line بمعدل هادئ دون إزعاج.
- Diagram packets تعمل فقط عند دخول العنصر في viewport.
- Workflow يعيد التشغيل عند الحاجة ولا يستمر خارج الشاشة.
- Reveal transitions قصيرة ومحدودة.
- Hover transforms بسيطة.
- Pause/Play واضح.
- Motion disabled تلقائيًا مع `prefers-reduced-motion`.
- لا يتم استخدام حركة تخفي النص أو تؤخر الوصول إلى المحتوى.

## الأداء

- عدم إضافة frameworks أو packages جديدة بلا ضرورة.
- استخدام local fonts الموجودة.
- lazy-loading للصور غير الموجودة في hero.
- `width` و`height` لكل صورة لمنع layout shift.
- SVG وCSS للحركة بدل فيديوهات كبيرة.
- تأجيل JavaScript غير الحرج.
- إبقاء first load صغيرًا.
- اختبار build size وHTTP caching قبل النشر.

## SEO وAccessibility

- Title وdescription مخصصان لـKarim.
- Canonical صحيح.
- JSON-LD لـPerson وWebSite وCredentials.
- OG/Twitter image أصلية.
- Sitemap وrobots محدثان.
- `alt` وصفي للصورة والـdiagrams.
- Semantic landmarks وheading hierarchy.
- Keyboard operation للـmenu والـdialogs والـtabs والـlightbox.
- Focus واضح.
- Escape لإغلاق dialogs وmenus.
- `aria-expanded` و`aria-selected` و`aria-controls` صحيحة.
- Contrast مناسب في dark وlight themes.

## مراحل التنفيذ

### المرحلة 1: Baseline

تشغيل v3 كما هو، ثم تسجيل الصفحات، الأصول، الـinteractions، والـroutes. عدم تعديل التصميم قبل تحديد ما سيتم الحفاظ عليه.

### المرحلة 2: Brand

استبدال avatar placeholder بصورة `666.jpg`، إضافة logo الأصلي، تحديث favicon، وتوحيد الألوان والـmetadata.

### المرحلة 3: Homepage parity

ضبط profile rail، hero، availability، track record، areas، spacing، typography، clouds، typed line، theme toggle، search، mobile bottom navigation، وCTA hierarchy.

### المرحلة 4: Technical evidence

إدخال Engineering Signals داخل البنية reference-like، ثم مراجعة Portfolio وdiagrams وworkflow لضمان أنها جزء من النظام نفسه لا صفحات منفصلة بصريًا.

### المرحلة 5: Content review

مراجعة كل claim بعقلية Senior Cloud/DevOps recruiter: لا seniority غير حقيقية، لا production guarantees، لا metrics بلا evidence، ولا خلط بين deployed وdesigned.

### المرحلة 6: Quality pass

اختبار 320px، 375px، 768px، 1024px، 1440px. اختبار keyboard، reduced motion، theme switching، search، dialogs، tabs، CV download، external links، و404.

### المرحلة 7: Release

تشغيل:

```bash
npm ci
npm run verify
```

ثم اختبار HTTP للصفحات وملف PDF والصورة واللوجو. بعد ذلك فقط يتم إنشاء ZIP النهائي أو push إلى المستودع.

## Acceptance Criteria

- الصفحة الرئيسية تستخدم v3 كقاعدة layout فعلية.
- المستخدم يرى profile rail وhero السحابي والحركة والـtyped line والـtheme/search/mobile navigation.
- `Available for work` و`Available for projects` و`Replies within 24h` ظاهرة بوضوح.
- صورة Karim الأصلية تظهر دون placeholder.
- كل diagrams والـworkflow والـEngineering Signals موجودة.
- الـCV ينزل باسم احترافي وبـcontent type `application/pdf`.
- `npm run verify` ينجح.
- لا توجد روابط قديمة من نوع `resume.html`.
- لا توجد أصول أو نصوص أو كود منسوخ حرفيًا من الموقع المرجعي.
- التصميم يبدو من نفس فئة الموقع المرجعي، لكنه يظل Portfolio أصليًا لـKarim.

## Screenshot-driven fidelity pass

تمت إضافة بطاقة Profile علوية sticky بثلاث مناطق واضحة: هوية وصورة Karim، availability، ثم CV والبريد والروابط. وتم تثبيت الصورة داخل إطار أزرق مع crop ثابت، وإضافة Sidebar dashboard مستقل، وAbout card فاتحة، وخلفية هندسية هندسية زرقاء/برتقالية، مع شعار Karim أصلي بنفس الإحساس اللوني العام دون نسخ الشعار المرجعي.
