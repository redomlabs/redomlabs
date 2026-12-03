# خطة التواصل مع العملاء — أمريكا وبريطانيا

الهدف: 3 إلى 5 مشاريع (لاندنج بيدج أو موقع) من أول 50 إلى 150 شركة نتواصل معاها.
الحساب التقريبي: لو 150 رسالة شخصية نسبة الرد فيها 8% يبقى عندنا 12 رد. لو 40% منهم عملوا مكالمة يبقى 5 مكالمات، ونقفل منهم 3. يعني الـ50 الأولى للاختبار، والـ150 هي اللي توصلنا للهدف.

## 1. مين نكلم (ICP)
شركات صغيرة (2–50 موظف) في US وUK. عندهم موقع **بيخسرهم فلوس بشكل واضح**، وبيصرفوا على إعلانات أو بيعتمدوا على الحجز أونلاين.

| القطاع | ليه | الإشارة اللي نبحث عنها |
|---|---|---|
| عيادات أسنان وتجميل وعلاج طبيعي | قيمة العميل الواحد عالية | مفيش زرار حجز واضح، والموقع بطيء على الموبايل |
| مقاولين (سقف، سباكة، تكييف، تشطيب) | بيدفعوا على Google Ads | الإعلان بيودي على الصفحة الرئيسية بدل لاندنج |
| مطاعم وكافيهات ومحامص قهوة | طلب أونلاين وحجز | المنيو PDF، ومفيش طلب مباشر |
| ستوديوهات جيم ويوجا | اشتراكات شهرية | الأسعار مستخبية، والتسجيل معقد |
| محامين ومحاسبين صغيرين | قيمة العميل عالية | موقع قديم (©2016)، ومفيش فورم استشارة |

**نستبعد:** أي حد موقعه حديث ومعمول كويس، والشركات الكبيرة، وأي حد كاتب "no solicitation".

## 2. منين نجيب الأسماء (بدون شراء قوايم)
- Google Maps: "dentist Austin TX" وما شابه. ناخد اللي تقييمه 4.5+ وموقعه ضعيف (بيزنس شغال بس موقعه مش بيخدمه).
- Google Ads Transparency Center: شركات بتدفع إعلانات حاليًا، ونشوف صفحة الهبوط بتاعتها.
- Yelp وCheckatrade (UK) وHouzz للمقاولين.
- الإيميل: **من موقع الشركة نفسه** (صفحة Contact أو About)، أو إيميل باسم صاحب الشركة لو منشور علنًا. ولازم نسجل `source_url` لكل إيميل.

كل شركة تتسجل في لوحة التحكم ← Automation Hub (`automation_leads`). الحقول: company، website، country (US/GB)، sector، decision_maker، email، source_url، notes (المشكلة اللي لقيناها)، fit/need/reach.
**التقييم:** fit من 40، need من 40 (حجم التسريب في الموقع)، reach من 20 (وجود إيميل مباشر). نبدأ بأعلى score.

## 3. العرض
**"Free 3-minute website leak audit"**: فيديو Loom قصير أو صورتين (screenshots) عليهم ملاحظات، ونوضح فيهم 3 حاجات بتخسره عملاء، ومن غير أي مقابل.
بعد كده العرض المدفوع:
- **Landing page** للإعلانات: من $900 ($900–1,500)، في 7 أيام.
- **موقع كامل** (5–8 صفحات): من $2,500.
- **باقة صيانة/تحسين شهري:** اختيارية.

(الأسعار مقترحة. تقدر تغيرها.)

## 4. الرسائل (بالإنجليزي، من hello@redomlabs.com، وكل رسالة شخصية)

**الرسالة 1 — اليوم 0**
> Subject: quick thing on {{company}}'s booking page
>
> Hi {{first_name}},
>
> I was on {{website}} from my phone and noticed {{specific_issue — e.g. "the 'Book now' button only appears after scrolling past three sections"}}. For a {{sector}} business that usually means paid visitors leave before they book.
>
> I run Redom Labs, a small studio that designs and builds conversion-focused websites. If useful, I can send a free 3-minute audit with the 3 fixes I'd make first.
>
> Want me to send it?
>
> {{your_name}}
> Redom Labs · redomlabs.com
> {{POSTAL ADDRESS}}
> Not relevant? Reply "no" and I won't email again.

**الرسالة 2 — اليوم 3 (رد على نفس الثريد)**
> Hi {{first_name}}, I went ahead and noted the 3 fixes for {{website}} — happy to send the short audit over. Should I?

**الرسالة 3 — اليوم 8 (آخر رسالة)**
> Last note from me — if improving {{website}} isn't a priority right now, no problem at all. If it becomes one, redomlabs.com has our process and examples. All the best.

قواعد:
- ممنوع نبعت نفس النص لـ2 من غير السطر المخصص (`specific_issue`).
- مفيش صور ولا ملفات مرفقة في أول رسالة، ولينك واحد بس.
- ابعت 15–20 رسالة في اليوم كحد أقصى، في أيام الأسبوع، الساعة 9–11 صباحًا بتوقيت العميل.
- اللي يقول "no" أو "unsubscribe" يتعلم `suppressed = true` فورًا، وميتبعتلوش تاني.

## 5. الالتزام القانوني (مهم)
- **US (CAN-SPAM):** عنوان بريدي حقيقي في آخر كل رسالة + طريقة واضحة لإلغاء الاشتراك + Subject صادق.
- **UK (PECR/UK GDPR):** الإيميلات الشخصية لأفراد (sole traders) محتاجة موافقة مسبقة. الأمان إننا نبعت لإيميلات الشركات العامة (info@, hello@) أو لشركات limited، ونحتفظ بمصدر كل إيميل.
- **Hostinger Reach (الـ500 إيميل):** شروطه بتمنع القوايم الباردة، وده ممكن يقفل الحساب. **نستعمله بس** للناس اللي اشتركت أو ردّت علينا (نشرة شهرية، أو متابعة بعد الأوديت). الرسائل الباردة تتبعت واحدة واحدة من صندوق hello@redomlabs.com.
- **ناقص منك:** عنوان بريدي حقيقي للشركة (أو virtual office)، وإنشاء الصندوق hello@redomlabs.com على Hostinger Mail (سجلات MX وDKIM وSPF جاهزة). نصيحة: خلي DMARC يبقى `p=none` أول أسبوعين وراقب.

## 6. تسخين الإيميل
الصندوق جديد، فلازم نسخنه الأول:
- **الأسبوع 1:** 5–10 رسائل يوميًا لناس تعرفهم ويردوا عليك.
- **الأسبوع 2:** 15 رسالة يوميًا.
- **بعد كده:** 20 رسالة يوميًا كحد أقصى.

## 7. خطة الأسابيع
| الأسبوع | الشغل | الرقم المستهدف |
|---|---|---|
| 1 | إنشاء الصندوق والعنوان والتسخين، وتجميع 50 شركة مع ملاحظة لكل واحدة | 50 lead |
| 2 | الرسالة 1 لأول 50، وتجهيز الأوديتات للي يرد | 50 مرسلة |
| 3 | المتابعات، وتجميع 50 جديدة، وأول مكالمات | 4–5 ردود |
| 4–6 | تكرار الدورة لحد 150، ومكالمات وعروض أسعار من صفحة Proposals | 3–5 صفقات |

## 8. المتابعة في الداشبورد
الداشبورد فيها بالفعل قسم Automation Hub (`/admin/[locale]`). كل lead بيمشي في المراحل دي:
`new → researching → qualified → draft_ready → approved → contacted → replied → interested → meeting → proposal_sent → won/lost`
كل رسالة بتتسجل في `automation_messages` بحالتها: draft أو sent أو replied أو positive.
**المؤشرات اللي نراجعها كل أسبوع:** نسبة الرد، الردود الإيجابية، المكالمات، العروض، المبيعات.
