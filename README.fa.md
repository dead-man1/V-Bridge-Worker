<div align="center">

# V-Bridge-Worker

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=15&duration=3000&pause=1200&color=58A6FF&background=00000000&center=true&vCenter=true&width=520&height=30&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers;Auto+HTTPS+%E2%86%92+HTTP+Fallback+%26+Zero-Latency+Passthrough;Origin+IP+Masking+%E2%80%A2+Raw+IP+Support+%E2%80%A2+Sanitized+Code" />
  <source media="(prefers-color-scheme: light)" srcset="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=15&duration=3000&pause=1200&color=0969DA&background=00000000&center=true&vCenter=true&width=520&height=30&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers;Auto+HTTPS+%E2%86%92+HTTP+Fallback+%26+Zero-Latency+Passthrough;Origin+IP+Masking+%E2%80%A2+Raw+IP+Support+%E2%80%A2+Sanitized+Code" />
  <img alt="Universal WebSocket Relay on Cloudflare Workers" src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=15&duration=3000&pause=1200&color=0969DA&background=00000000&center=true&vCenter=true&width=520&height=30&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers" />
</picture>

**یک پروکسی معکوس سبک و سریع برای پروتکل‌های مبتنی بر WebSocket روی Cloudflare Workers**  
ساخته‌شده برای دور زدن محدودیت‌های شبکه، پایدارسازی اتصال و مخفی‌سازی آی‌پی واقعی سرور

[![Platform](https://img.shields.io/badge/Platform-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Transport](https://img.shields.io/badge/Transport-WebSocket-2ea44f?style=flat-square)](./worker.js)
[![License](https://img.shields.io/badge/License-MIT-0969da?style=flat-square)](./LICENSE)

[English](./README.md) · **فارسی**

</div>

---

<div dir="rtl">

## این پروژه چطور کار می‌کند؟

فرض کنید یک سرور مجازی (VPS) دارید که روی آن کانفیگ مبتنی بر <code dir="ltr">WebSocket</code> از نوع <code dir="ltr">VLESS</code>، <code dir="ltr">VMess</code> یا <code dir="ltr">Trojan</code> راه‌اندازی کرده‌اید، اما آی‌پی یا دامنه سرور شما فیلتر شده، سرعتش افت کرده یا حتی گواهی SSL روی پورت دلخواهتان ندارید. پروژه **V-Bridge-Worker** مثل یک پل واسط روی شبکه جهانی کلودفلر قرار می‌گیرد:

</div>

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/arch-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/arch-light.svg" />
  <img alt="V-Bridge-Worker Architecture" src="./assets/arch-light.svg" width="100%" />
</picture>
</div>

<div dir="rtl">

- کلاینت شما به‌صورت رمزنگاری‌شده (<code dir="ltr">TLS</code> روی پورت <code dir="ltr">443</code>) به یک **IP تمیز کلودفلر** یا دامنه ورکر متصل می‌شود.
- ورکر به‌صورت خودکار آدرس سرور، پورت و مسیر را از URL می‌خواند و ترافیک را به سرور اصلی شما منتقل می‌کند.
- **نتیجه:** آی‌پی واقعی سرور شما از دید اینترنت و اپراتور مخفی می‌ماند، روی ترافیک شما لایه رمزنگاری کلودفلر اضافه می‌شود و حتی اگر سرور اصلی گواهی SSL نداشته باشد باز هم بدون دردسر کار می‌کند.

---

## پیش‌نیازها (قبل از شروع بخوانید)

برای استفاده از این پروژه به موارد زیر نیاز دارید:

1. **یک سرور فعال با اینباند WebSocket:** روی سرور شما باید از قبل سرویس‌هایی مثل Xray، Sing-box، پنل 3x-ui یا مرزبان با ترنسپورت <code dir="ltr">ws</code> آماده باشد. *(این ورکر فقط نقش پل ارتباطی دارد و خودش به تنهایی سرور VPN نیست.)*
2. **یک حساب رایگان Cloudflare:** در پلن رایگان روزانه <code dir="ltr">100,000</code> درخواست دارید؛ هر اتصال WebSocket (صرف‌نظر از ساعت اتصال و حجم دانلود/آپلود) فقط **۱ درخواست** محسوب می‌شود.
3. **تنظیم DNS سرور اصلی:** برای پورت‌های کاستوم (مثل <code dir="ltr">10002</code> یا <code dir="ltr">10004</code>) و بهترین پایداری، پیشنهاد می‌شود دامنه مقصد روی حالت **ابر خاکستری (<code dir="ltr">DNS Only</code>)** باشد. اگر دامنه مقصد روی یک Zone **مجزا** پشت ابر نارنجی باشد، فقط در صورت داشتن SSL معتبر و استفاده از پورت‌های استاندارد کلودفلر (مثل <code dir="ltr">443</code>) متصل می‌شود؛ اما هرگز نباید به Zone خودِ ورکر یا آی‌پی مستقیم کلودفلر اشاره کند.

> [!NOTE]
> **پروتکل‌های پشتیبانی‌شده:** این ورکر برای <code dir="ltr">WebSocket (ws)</code> و ترافیک‌های مبتنی بر HTTP طراحی شده است و مستقیماً از TCP خام، XTLS-Reality یا UDP/mKCP/QUIC خام پشتیبانی نمی‌کند. با این حال، ترافیک UDP که *داخل* تونل WebSocket قرار می‌گیرد (مثل تماس صوتی/تصویری، DNS و بازی‌های آنلاین) به‌طور کامل و پایدار عبور می‌کند.

---

## امکانات کلیدی

- **پشتیبانی همگانی:** سازگار با <code dir="ltr">VLESS</code>، <code dir="ltr">VMess</code> و <code dir="ltr">Trojan</code> روی بستر <code dir="ltr">WebSocket</code> به همراه پشتیبانی کامل از <code dir="ltr">Early Data (?ed=2048)</code>.
- **تشخیص خودکار پروتکل و کش هوشمند:** ابتدا اتصال HTTPS را امتحان می‌کند و روی پورت‌های بدون SSL به‌صورت خودکار به HTTP برمی‌گردد؛ همچنین مقصدهای بدون SSL را به مدت ۵ دقیقه در حافظه موقت نگه می‌دارد تا در اتصال‌های بعدی هیچ تاخیر اضافه‌ای رخ ندهد.
- **تعیین دستی پروتکل:** امکان اجبار پروتکل با <code dir="ltr">/http/...</code> یا <code dir="ltr">/https/...</code> در ابتدای مسیر برای حذف تاخیر آزمایش اولیه.
- **پشتیبانی از IP خام (IPv4 و IPv6):** تبدیل هوشمند IPهای عمومی خام برای عبور از خطای <code dir="ltr">Error 1003</code> کلودفلر، همراه با مسدودسازی IPهای لوکال و خصوصی جهت جلوگیری از سوءاستفاده امنیتی (SSRF).
- **عبور مستقیم با کمترین تاخیر:** پس از برقراری اتصال (<code dir="ltr">101</code>)، جریان دیتا مستقیماً در لایه هسته کلودفلر عبور می‌کند و هیچ بافرینگ اضافه‌ای در جاوااسکریپت انجام نمی‌شود (مناسب برای کاهش پینگ و پایداری UDP داخل تونل).
- **صرفه‌جویی در سهمیه روزانه:** درخواست‌های اسکنرها، فایل‌های سیستمی (مثل <code dir="ltr">.env</code> و <code dir="ltr">.git</code>) و متدهای غیرمتعارف پیش از هر ارتباطی مسدود می‌شوند.
- **قفل دسترسی اختصاصی (<code dir="ltr">ALLOWED_HOSTS</code>):** به‌صورت پیش‌فرض باز است تا مطابق راهنما کار کند، اما می‌توانید در استفاده شخصی ورکر را فقط به سرورهای خودتان محدود کنید.
- **حالت استتار (Decoy) و کد تمیز:** باز کردن مستقیم آدرس ورکر صفحه <code dir="ltr">404 Not Found</code> با ظاهر Nginx نشان می‌دهد، هدرهای ردیابی حذف می‌شوند و در کل سورس‌کد هیچ کلمه کلیدی حساسی وجود ندارد.

---

## آموزش قدم‌به‌قدم راه‌اندازی

1. وارد **پنل Cloudflare** شوید و از منو بخش **Workers & Pages** را باز کنید.
2. روی **Create** و سپس **Start with Hello World!** بزنید، یک نام عادی و بی‌حاشیه (مثل <code dir="ltr">cdn-edge</code> یا <code dir="ltr">api-relay</code>) انتخاب کنید و **Deploy** را بزنید.
3. روی **Edit Code** کلیک کنید، تمام کد پیش‌فرض داخل <code dir="ltr">worker.js</code> را پاک کنید، کد فایل [`worker.js`](./worker.js) همین مخزن را جایگزین کنید و دوباره **Deploy** را بزنید.
4. **تست سلامت:** آدرس ورکر خود (<code dir="ltr">https://your-worker.your-subdomain.workers.dev/</code>) را در مرورگر باز کنید. اگر صفحه ساده **<code dir="ltr">404 Not Found / nginx</code>** نمایش داده شد، یعنی ورکر شما کاملاً درست نصب شده و فعال است.

> [!TIP]
> **امن‌سازی ورکر برای استفاده شخصی (بسیار پیشنهادی):**  
> در حالت پیش‌فرض <code dir="ltr">ALLOWED_HOSTS</code> خالی است تا ورکر به هر مقصدی که در مسیر نوشته شود وصل شود. اگر این ورکر را فقط برای سرورهای خودتان ساخته‌اید، حتماً آدرس سرورهای خودتان را (فقط دامنه یا IP خالی با حروف کوچک، بدون <code dir="ltr">http://</code> و بدون پورت) در خط ۵ فایل <code dir="ltr">worker.js</code> وارد کنید تا افراد غریبه نتوانند از سهمیه شما استفاده کنند:

</div>

<div dir="ltr">

```javascript
const ALLOWED_HOSTS = new Set([
  'node1.yourdomain.com',
  '203.0.113.10',
]);
```

</div>

<div dir="rtl">

---

## راهنمای تنظیم کلاینت

### یک مثال واقعی (قبل ← بعد)

فرض کنید روی سرور اصلی خودتان یک کانفیگ WebSocket با مشخصات زیر دارید:
- **آدرس سرور اصلی:** <code dir="ltr">node1.example.com</code> (یا IP مثل <code dir="ltr">203.0.113.10</code>)
- **پورت سرور اصلی:** <code dir="ltr">10002</code> (حتی بدون SSL)
- **نوع شبکه (Transport):** <code dir="ltr">ws</code>
- **مسیر (Path):** <code dir="ltr">/myws</code>

برای اتصال از طریق ورکر، **UUID یا رمز عبور** کانفیگ را دست نزنید و فقط بخش‌های زیر را در کلاینت (<code dir="ltr">v2rayNG</code>، <code dir="ltr">PattNG</code>، <code dir="ltr">Hiddify</code>، <code dir="ltr">Throne</code>، <code dir="ltr">Sing-box</code> و...) تغییر دهید:

- **آدرس (Address):** یک IP تمیز کلودفلر (تست‌شده برای پورت انتخابی) یا دامنه ورکر
- **پورت (Port):** <code dir="ltr">443</code> (پیشنهادی) یا یکی از پورت‌های مجاز کلودفلر
- **نوع شبکه (Transport):** <code dir="ltr">ws</code> (WebSocket)
- **هاست درخواست (Request Host):** <code dir="ltr">your-worker.your-subdomain.workers.dev</code> (یا دامنه شخصی متصل‌شده)
- **مسیر (Path):** <code dir="ltr">/node1.example.com:10002/myws</code> *(یا <code dir="ltr">/http/node1.example.com:10002/myws</code>)*
- **امنیت (TLS):** <code dir="ltr">tls</code> (پیشنهادی) یا <code dir="ltr">none</code> (فقط برای پورت‌های HTTP)
- **مقدار SNI:** دقیقاً برابر با <code dir="ltr">Request Host</code> (در حالت TLS روشن)
- **مقدار ALPN:** <code dir="ltr">http/1.1</code> یا خالی
- **اثر انگشت (Fingerprint):** <code dir="ltr">chrome</code>، <code dir="ltr">firefox</code> یا <code dir="ltr">randomized</code> (در حالت TLS روشن)

**نحوه ساختن Path جدید بر اساس Path قبلی کانفیگ:**
- **اگر کانفیگ اصلی از قبل Path نداشت (یا فقط <code dir="ltr">/</code> بود):** بنویسید <code dir="ltr">/node1.example.com:10002/</code>
- **اگر کانفیگ اصلی از قبل Path داشت (مثلاً <code dir="ltr">/myws</code> یا <code dir="ltr">/vpnjantit</code>):** آدرس <code dir="ltr">/{TARGET_HOST}:{PORT}</code> را دقیقاً قبل از آن قرار دهید و مراقب باشید دو اسلش پشت‌سرهم (<code dir="ltr">//</code>) نیفتد؛ مثلاً <code dir="ltr">/node1.example.com:10002/myws</code>
- **نکته سازگاری:** در اپلیکیشن‌هایی مثل <code dir="ltr">v2rayNG</code> و <code dir="ltr">PattNG</code> حتی اگر اسلش اول مسیر را نگذارید (مثل <code dir="ltr">node1.example.com:10002/myws</code>) کار می‌کند، اما گذاشتن <code dir="ltr">/</code> در ابتدا باعث می‌شود کانفیگ در همه کلاینت‌ها از جمله <code dir="ltr">Sing-box</code>، <code dir="ltr">Throne</code>، <code dir="ltr">Hiddify</code> و <code dir="ltr">Shadowrocket</code> بدون خطا کار کند.

### فرمت‌های مختلف Path پویا

ساختار کلی: <code dir="ltr">/{TARGET_HOST}:{PORT}/{ORIGINAL_PATH}</code>

- **پورت استاندارد HTTPS (<code dir="ltr">443</code>):** <code dir="ltr">/my-server.com/ws</code>
- **پورت دلخواه (تشخیص خودکار HTTPS به HTTP):** <code dir="ltr">/my-server.com:10002/ws</code>
- **اجبار به HTTP (حذف کامل تاخیر تست اولیه SSL):** <code dir="ltr">/http/my-server.com:10002/ws</code>
- **اجبار به HTTPS (اتصال امن مستقیم به سرور):** <code dir="ltr">/https/my-server.com:8443/ws</code>
- **مسیر ریشه سرور اصلی (<code dir="ltr">/</code>):** <code dir="ltr">/my-server.com:10002/</code>
- **با قابلیت Early Data (کاهش تاخیر اتصال اول):** <code dir="ltr">/my-server.com:10002/ws?ed=2048</code>
- **استفاده مستقیم از IPv4 یا IPv6:** <code dir="ltr">/203.0.113.10:10002/ws</code> یا <code dir="ltr">/[2001:db8::1]:10002/ws</code>

### پورت‌های پشتیبانی‌شده در لبه کلودفلر

- **حالت HTTPS (با <code dir="ltr">TLS</code> روشن):** <code dir="ltr">443</code>، <code dir="ltr">2053</code>، <code dir="ltr">2083</code>، <code dir="ltr">2087</code>، <code dir="ltr">2096</code>، <code dir="ltr">8443</code>
- **حالت HTTP (با <code dir="ltr">TLS</code> خاموش):** <code dir="ltr">80</code>، <code dir="ltr">8080</code>، <code dir="ltr">8880</code>، <code dir="ltr">2052</code>، <code dir="ltr">2082</code>، <code dir="ltr">2086</code>، <code dir="ltr">2095</code>

---

## نکات مهم امنیتی و افزایش کیفیت

> [!WARNING]
> **جلوگیری از خطای لوپ و پورت‌های مسدود:**  
> هرگز آی‌پی مستقیم کلودفلر (<code dir="ltr">Error 1024</code>) یا آدرس خودِ ورکر/Zone همسان (<code dir="ltr">Error 1042</code>) را به عنوان <code dir="ltr">TARGET_HOST</code> نگذارید. همچنین اگر از پورت‌های کاستوم (مثل <code dir="ltr">10002</code>) استفاده می‌کنید، دامنه سرور اصلی باید حتماً روی **ابر خاکستری (<code dir="ltr">DNS Only</code>)** باشد، چون ابر نارنجی کلودفلر پورت‌های غیرمتعارف را مسدود می‌کند.

- **استفاده از دامنه شخصی به‌جای <code dir="ltr">workers.dev</code>:** اگر امکانش را دارید یک دامنه شخصی ارزان را از بخش **Custom Domains** به ورکر متصل کنید؛ دامنه‌های عمومی <code dir="ltr">*.workers.dev</code> در بسیاری از شبکه‌ها حساسیت بیشتری دارند.
- **همیشه <code dir="ltr">TLS ON</code> روی پورت <code dir="ltr">443</code> را انتخاب کنید:** در حالت <code dir="ltr">TLS OFF</code> (پورت <code dir="ltr">80</code> و...) تمام هدرها و هندشیک WebSocket به‌صورت متن باز ارسال می‌شوند و توسط سیستم‌های فیلترینگ/DPI به‌سرعت شناسایی و قطع می‌شوند.
- **دامنه خاکستری بهتر از IP خام است:** کد ورکر برای عبور از محدودیت کلودفلر، IPهای خام را از طریق <code dir="ltr">sslip.io</code> نگاشت می‌کند. اگر روی سرور خودتان وب‌سروری مثل Nginx یا Caddy دارید که مقدار <code dir="ltr">Host</code> را سخت‌گیرانه چک می‌کند، به‌جای IP خام یک ساب‌دامین با ابر خاکستری به سرور وصل کنید و نام همان ساب‌دامین را در Path بگذارید.
- **بهینه‌سازی UDP برای تماس و بازی:** کیفیت تماس‌های صوتی/تصویری و بازی به ثبات پینگ IP تمیز شما و تنظیمات هسته سرور بستگی دارد (در صورت افت کیفیت در تماس‌ها، در کلاینت <code dir="ltr">Mux</code> سنگین را غیرفعال نگه دارید و روی سرور حالت FullCone را فعال کنید).

---

## عیب‌یابی و رفع مشکلات رایج (Troubleshooting)

برای پیدا کردن سریع علت هر خطا، وارد پنل کلودفلر ← **Workers & Pages** ← ورکر خودتان ← بخش **Logs** شوید و گزینه **Begin log stream** را بزنید، سپس کانفیگ را تست کنید:

- **با باز کردن آدرس ورکر صفحه <code dir="ltr">404 Not Found / nginx</code> می‌آید:**  
  این خطا نیست! این صفحه جعلی است که نشان می‌دهد ورکر شما سالم نصب شده و در حال استتار است.
- **هیچ درخواستی در لاگ کلودفلر ثبت نمی‌شود:**  
  یعنی ترافیک اصلاً به ورکر نرسیده است. یا IP تمیز (<code dir="ltr">Address</code>) روی شبکه شما مسدود است، یا پورت انتخابی بسته است، یا دامنه <code dir="ltr">workers.dev</code> در شبکه شما محدود شده است (و یا در **دامنه شخصی متصل‌شده**، گزینه <code dir="ltr">Always Use HTTPS</code> درخواست HTTP را قبل از رسیدن به ورکر ریدایرکت کرده است).
- **فقط پورت <code dir="ltr">443</code> وصل می‌شود و <code dir="ltr">8443</code>، <code dir="ltr">2053</code>، <code dir="ltr">80</code> و <code dir="ltr">8080</code> کار نمی‌کنند:**  
  بسیاری از IPهای تمیز عمومی یا CDNها فقط روی پورت <code dir="ltr">443</code> باز هستند. برای استفاده از پورت‌های دیگر، باید IP تمیزی پیدا کنید که دقیقاً روی همان پورت باز و تست شده باشد.
- **حالت <code dir="ltr">TLS OFF</code> (پورت <code dir="ltr">80</code>، <code dir="ltr">8080</code> و...) متصل نمی‌شود:**  
  اگر از **دامنه شخصی (Custom Domain)** استفاده می‌کنید، مطمئن شوید گزینه <code dir="ltr">Always Use HTTPS</code> در بخش <code dir="ltr">SSL/TLS → Edge Certificates</code> خاموش باشد *(توجه: ساب‌دامین <code dir="ltr">*.workers.dev</code> اصلاً تنظیمات <code dir="ltr">Always Use HTTPS</code> ندارد)*. روی <code dir="ltr">*.workers.dev</code> قطع شدن پورت‌های HTTP معمولاً به خاطر بسته‌بودن پورت روی IP تمیز انتخابی یا مسدودسازی ترافیک بدون TLS توسط فیلترینگ شبکه است؛ بنابراین استفاده از <code dir="ltr">443</code> با <code dir="ltr">TLS ON</code> همیشه پیشنهاد می‌شود.
- **خطای <code dir="ltr">521</code> در لاگ:**  
  پورت روی فایروال سرور اصلی (<code dir="ltr">ufw</code>، <code dir="ltr">iptables</code> یا فایروال دیتاسنتر) بسته است یا سرویس Xray/Sing-box روی سرور متوقف شده است.
- **خطای <code dir="ltr">525</code> یا <code dir="ltr">526</code> هنگام استفاده از <code dir="ltr">/https/</code>:**  
  روی آن پورت سرور اصلی گواهی SSL معتبر ندارد؛ پیشوند <code dir="ltr">/https/</code> را بردارید یا از <code dir="ltr">/http/</code> استفاده کنید.
- **خطای <code dir="ltr">400</code> یا <code dir="ltr">404</code> از سمت سرور مقصد:**  
  دقت کنید مسیر داخل Path کلاینت دقیقاً با مسیر تنظیم‌شده روی سرور یکی باشد (حتی اسلش انتهایی مثل <code dir="ltr">/ws</code> با <code dir="ltr">/ws/</code> متفاوت است) و دو اسلش پشت‌سرهم (<code dir="ltr">//</code>) ایجاد نشده باشد. اگر از IP خام همراه با Nginx استفاده می‌کنید، مطمئن شوید بلاک Nginx شما روی <code dir="ltr">default_server</code> تنظیم شده و به هر <code dir="ltr">Host</code> پاسخ می‌دهد.

---

## لایسنس

این پروژه تحت مجوز [MIT License](./LICENSE) منتشر شده است.

</div>
