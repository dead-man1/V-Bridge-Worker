<div align="center">

# V-Bridge-Worker

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=16&duration=3000&pause=1200&color=79C0FF&background=00000000&center=true&vCenter=true&width=440&height=34&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers;Auto+HTTPS+%E2%86%92+HTTP+Fallback+%26+Zero-Latency+Relay;Origin+IP+Masking+%E2%80%A2+Raw+IP+Support+%E2%80%A2+Clean+Code" />
  <source media="(prefers-color-scheme: light)" srcset="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=16&duration=3000&pause=1200&color=0969DA&background=00000000&center=true&vCenter=true&width=440&height=34&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers;Auto+HTTPS+%E2%86%92+HTTP+Fallback+%26+Zero-Latency+Relay;Origin+IP+Masking+%E2%80%A2+Raw+IP+Support+%E2%80%A2+Clean+Code" />
  <img alt="Universal WebSocket Relay on Cloudflare Workers" src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=16&duration=3000&pause=1200&color=0969DA&background=00000000&center=true&vCenter=true&width=440&height=34&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers" />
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

## ⚡ این پروژه چطور کار می‌کند؟

فرض کنید یک سرور مجازی دارید که روی آن کانفیگ مبتنی بر وب‌سوکت (<code dir="ltr">VLESS · VMess · Trojan</code>) راه‌اندازی کرده‌اید، اما آی‌پی یا دامنه سرور شما محدود شده، سرعتش افت کرده یا حتی گواهی SSL روی پورت دلخواهتان ندارید. پروژه **V-Bridge-Worker** مثل یک پل واسط روی شبکه جهانی کلودفلر قرار می‌گیرد:

</div>

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/arch-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/arch-light.svg" />
  <img alt="V-Bridge-Worker Architecture" src="./assets/arch-light.svg" width="100%" />
</picture>
</div>

<div dir="rtl">

- 🔒 **ورود رمزنگاری‌شده:** کلاینت شما با امنیت کلودفلر (<code dir="ltr">TLS :443</code>) به یک آی‌پی تمیز یا دامنه ورکر متصل می‌شود.
- 🔀 **انتقال هوشمند ترافیک:** ورکر به‌صورت خودکار نام سرور، پورت و مسیر را از آدرس می‌خواند و جریان دیتا را به سرور اصلی می‌رساند.
- 🛡️ **مخفی ماندن سرور اصلی:** آی‌پی واقعی سرور شما از دید شبکه محلی و اپراتور پنهان می‌ماند و در حالت Fallback حتی به Nginx یا گواهی SSL روی سرور مقصد نیازی ندارید.

---

## 📋 پیش‌نیازها (قبل از شروع بخوانید)

برای استفاده از این پروژه به موارد زیر نیاز دارید:

1. **یک سرور فعال با اینباند وب‌سوکت:** روی سرور شما باید از قبل سرویس‌هایی مثل Xray، Sing-box، پنل 3x-ui یا مرزبان با ترنسپورت <code dir="ltr">ws</code> آماده باشد. *(این ورکر فقط نقش پل ارتباطی دارد و خودش به تنهایی سرور VPN نیست.)*
2. **یک حساب رایگان کلودفلر:** در پلن رایگان روزانه <code dir="ltr">100,000</code> درخواست دارید؛ هر اتصال وب‌سوکت (صرف‌نظر از ساعت اتصال و حجم مصرف) فقط **۱ درخواست** محسوب می‌شود.
3. **تنظیم DNS سرور اصلی:** برای پورت‌های کاستوم (مثل <code dir="ltr">10002</code> یا <code dir="ltr">10004</code>) و بهترین پایداری، پیشنهاد می‌شود دامنه مقصد روی حالت **ابر خاکستری (<code dir="ltr">DNS Only</code>)** باشد. اگر دامنه مقصد روی یک Zone مجزا پشت ابر نارنجی باشد، فقط در صورت داشتن SSL معتبر و استفاده از پورت‌های استاندارد کلودفلر (مثل <code dir="ltr">443</code>) متصل می‌شود؛ اما هرگز نباید به Zone خودِ ورکر یا آی‌پی مستقیم کلودفلر اشاره کند.

</div>

> [!NOTE]
> **پروتکل‌های پشتیبانی‌شده**
>
> این ورکر برای انتقال ترافیک **WebSocket** و درخواست‌های مبتنی بر **HTTP** طراحی شده است و از پروتکل‌های **TCP خام**، **Reality** و **QUIC** پشتیبانی مستقیم نمی‌کند. با این حال، ترافیک **UDP** که درون تونل WebSocket قرار می‌گیرد (مثل تماس صوتی و تصویری، بازی آنلاین و DNS) به‌طور کامل و پایدار عبور می‌کند.

<div dir="rtl">

---

## ✨ امکانات کلیدی

- 🌐 **پشتیبانی همگانی:** سازگار با پروتکل‌های <code dir="ltr">VLESS · VMess · Trojan</code> روی بستر <code dir="ltr">WebSocket</code> همراه با <code dir="ltr">Early Data (?ed=2048)</code>
- 🔁 **تشخیص خودکار پروتکل و کش هوشمند:** ابتدا HTTPS را امتحان می‌کند و روی پورت‌های بدون SSL به‌صورت خودکار به HTTP برمی‌گردد؛ همچنین مقصدهای بدون SSL را به مدت ۵ دقیقه در حافظه موقت نگه می‌دارد تا در اتصال‌های بعدی هیچ تاخیر اضافه‌ای رخ ندهد.
- 🎯 **تعیین دستی پروتکل:** امکان اجبار پروتکل با <code dir="ltr">/http/...</code> یا <code dir="ltr">/https/...</code> در ابتدای مسیر برای حذف تاخیر تست اولیه.
- 🔢 **پشتیبانی از آی‌پی خام (IPv4 و IPv6):** نگاشت هوشمند آی‌پی‌های عمومی خام برای عبور از محدودیت <code dir="ltr">Error 1003</code> کلودفلر، همراه با مسدودسازی آی‌پی‌های لوکال و خصوصی برای جلوگیری از سوءاستفاده امنیتی.
- ⚡ **عبور مستقیم با کمترین تاخیر:** پس از برقراری اتصال (<code dir="ltr">101</code>)، جریان دیتا مستقیماً در لایه هسته کلودفلر عبور می‌کند و هیچ بافرینگ اضافه‌ای در جاوااسکریپت انجام نمی‌شود.
- 📉 **صرفه‌جویی در سهمیه روزانه:** درخواست‌های اسکنرها، فایل‌های سیستمی (مثل <code dir="ltr">.env</code> و <code dir="ltr">.git</code>) و متدهای غیرمتعارف پیش از هر ارتباطی مسدود می‌شوند.
- 🔐 **قفل دسترسی اختصاصی (<code dir="ltr">ALLOWED_HOSTS</code>):** به‌صورت پیش‌فرض باز است تا مطابق راهنما کار کند، اما می‌توانید در استفاده شخصی ورکر را فقط به سرورهای خودتان محدود کنید.
- 🎭 **حالت استتار (Decoy) و کد تمیز:** باز کردن مستقیم آدرس ورکر صفحه <code dir="ltr">404 Not Found</code> با ظاهر Nginx نشان می‌دهد، هدرهای ردیابی حذف می‌شوند و در کل سورس‌کد هیچ کلمه کلیدی حساسی وجود ندارد.

---

## 🚀 آموزش قدم‌به‌قدم راه‌اندازی

1. وارد **پنل Cloudflare** شوید و از منو بخش **Workers & Pages** را باز کنید.
2. روی **Create** و سپس **Start with Hello World!** بزنید، یک نام عادی و بی‌حاشیه (مثل <code dir="ltr">cdn-edge</code> یا <code dir="ltr">api-relay</code>) انتخاب کنید و **Deploy** را بزنید.
3. روی **Edit Code** کلیک کنید، تمام کد پیش‌فرض داخل <code dir="ltr">worker.js</code> را پاک کنید، کد فایل [`worker.js`](./worker.js) همین مخزن را جایگزین کنید و دوباره **Deploy** را بزنید.
4. **تست سلامت:** آدرس ورکر خود (<code dir="ltr">https://worker.sub.workers.dev/</code>) را در مرورگر باز کنید. اگر صفحه ساده <code dir="ltr">404 Not Found / nginx</code> نمایش داده شد، یعنی ورکر شما کاملاً درست نصب شده و فعال است.

</div>

> [!TIP]
> **امن‌سازی ورکر برای استفاده شخصی (بسیار پیشنهادی)**
>
> در حالت پیش‌فرض `ALLOWED_HOSTS` خالی است تا ورکر به هر مقصدی که در مسیر نوشته شود وصل شود. اگر این ورکر را فقط برای سرورهای خودتان ساخته‌اید، حتماً آدرس سرورهای خودتان را (فقط دامنه یا آی‌پی خالی با حروف کوچک، بدون `http://` و پورت) در خط ۵ فایل `worker.js` قرار دهید تا دیگران نتوانند از سهمیه شما استفاده کنند:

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

## ⚙️ راهنمای تنظیم کلاینت

### یک مثال واقعی (قبل ← بعد)

فرض کنید روی سرور اصلی خودتان یک کانفیگ وب‌سوکت با مشخصات زیر دارید:

- **آدرس سرور اصلی:** <code dir="ltr">node1.example.com</code> (یا آی‌پی <code dir="ltr">203.0.113.10</code>)
- **پورت سرور اصلی:** <code dir="ltr">10002</code> (حتی بدون گواهی SSL)
- **نوع شبکه (Transport):** <code dir="ltr">ws</code>
- **مسیر (Path):** <code dir="ltr">/myws</code>

برای اتصال از طریق ورکر، **UUID یا رمز عبور** کانفیگ را دست نزنید و فقط فیلدهای زیر را در کلاینت (<code dir="ltr">v2rayNG · PattNG · Hiddify · Throne · Sing-box</code>) تنظیم کنید:

<table dir="rtl">
  <thead>
    <tr>
      <th align="right">فیلد تنظیمات</th>
      <th align="right">مقدار پیشنهادی</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="right"><strong>آدرس (Address)</strong></td>
      <td align="right">آی‌پی تمیز کلودفلر یا دامنه ورکر</td>
    </tr>
    <tr>
      <td align="right"><strong>پورت (Port)</strong></td>
      <td align="right"><code dir="ltr">443</code> (پیشنهادی) یا پورت مجاز</td>
    </tr>
    <tr>
      <td align="right"><strong>شبکه (Transport)</strong></td>
      <td align="right"><code dir="ltr">ws</code></td>
    </tr>
    <tr>
      <td align="right"><strong>هاست (Request Host)</strong></td>
      <td align="right"><code dir="ltr">worker.sub.workers.dev</code></td>
    </tr>
    <tr>
      <td align="right"><strong>مسیر (Path)</strong></td>
      <td align="right"><code dir="ltr">/node1.example.com:10002/myws</code></td>
    </tr>
    <tr>
      <td align="right"><strong>امنیت (TLS)</strong></td>
      <td align="right"><code dir="ltr">tls</code> (پیشنهادی) یا <code dir="ltr">none</code></td>
    </tr>
    <tr>
      <td align="right"><strong>مقدار SNI</strong></td>
      <td align="right">برابر با <code dir="ltr">Request Host</code></td>
    </tr>
    <tr>
      <td align="right"><strong>مقدار ALPN</strong></td>
      <td align="right"><code dir="ltr">http/1.1</code> یا خالی</td>
    </tr>
    <tr>
      <td align="right"><strong>فینگرپرینت (Fingerprint)</strong></td>
      <td align="right"><code dir="ltr">chrome</code> یا <code dir="ltr">randomized</code></td>
    </tr>
  </tbody>
</table>

**نحوه ساختن Path جدید بر اساس Path قبلی کانفیگ:**

- **اگر کانفیگ اصلی از قبل Path نداشت (یا فقط <code dir="ltr">/</code> بود):** بنویسید <code dir="ltr">/node1.example.com:10002/</code>
- **اگر کانفیگ اصلی از قبل Path داشت (مثلاً <code dir="ltr">/myws</code> یا <code dir="ltr">/vpnjantit</code>):** آدرس <code dir="ltr">/{TARGET_HOST}:{PORT}</code> را دقیقاً قبل از آن قرار دهید و مراقب باشید دو اسلش پشت‌سرهم (<code dir="ltr">//</code>) نیفتد؛ مثلاً <code dir="ltr">/node1.example.com:10002/myws</code>
- **نکته سازگاری:** در برنامه‌هایی مثل <code dir="ltr">v2rayNG</code> و <code dir="ltr">PattNG</code> حتی بدون گذاشتن اسلش اول (مثل <code dir="ltr">node1.example.com:10002/myws</code>) هم کار می‌کند، اما گذاشتن <code dir="ltr">/</code> در ابتدا باعث می‌شود کانفیگ در همه کلاینت‌ها از جمله <code dir="ltr">Sing-box</code> و <code dir="ltr">Throne</code> و <code dir="ltr">Hiddify</code> و <code dir="ltr">Shadowrocket</code> بدون خطا کار کند.

### فرمت‌های مختلف Path پویا

ساختار کلی: <code dir="ltr">/{TARGET_HOST}:{PORT}/{ORIGINAL_PATH}</code>

<table dir="rtl">
  <thead>
    <tr>
      <th align="right">کاربرد</th>
      <th align="right">نمونه مسیر (Path)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="right">پورت استاندارد HTTPS (<code dir="ltr">443</code>)</td>
      <td align="right"><code dir="ltr">/host.com/ws</code></td>
    </tr>
    <tr>
      <td align="right">پورت دلخواه (Fallback خودکار)</td>
      <td align="right"><code dir="ltr">/host.com:10002/ws</code></td>
    </tr>
    <tr>
      <td align="right">اجبار به HTTP (حذف تست SSL)</td>
      <td align="right"><code dir="ltr">/http/host.com:10002/ws</code></td>
    </tr>
    <tr>
      <td align="right">اجبار به HTTPS مستقیم</td>
      <td align="right"><code dir="ltr">/https/host.com:8443/ws</code></td>
    </tr>
    <tr>
      <td align="right">مسیر ریشه سرور (<code dir="ltr">/</code>)</td>
      <td align="right"><code dir="ltr">/host.com:10002/</code></td>
    </tr>
    <tr>
      <td align="right">کاهش تاخیر (Early Data)</td>
      <td align="right"><code dir="ltr">/host.com:10002/ws?ed=2048</code></td>
    </tr>
    <tr>
      <td align="right">آی‌پی خام IPv4</td>
      <td align="right"><code dir="ltr">/203.0.113.10:10002/ws</code></td>
    </tr>
    <tr>
      <td align="right">آی‌پی خام IPv6</td>
      <td align="right"><code dir="ltr">/[2001:db8::1]:10002/ws</code></td>
    </tr>
  </tbody>
</table>

### پورت‌های پشتیبانی‌شده در لبه کلودفلر

<table dir="rtl">
  <thead>
    <tr>
      <th align="right">حالت اتصال</th>
      <th align="right">پورت‌های مجاز کلودفلر</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="right"><strong>HTTPS (با <code dir="ltr">TLS</code> روشن)</strong></td>
      <td align="right"><code dir="ltr">443</code> <code dir="ltr">2053</code> <code dir="ltr">2083</code> <code dir="ltr">2087</code> <code dir="ltr">2096</code> <code dir="ltr">8443</code></td>
    </tr>
    <tr>
      <td align="right"><strong>HTTP (با <code dir="ltr">TLS</code> خاموش)</strong></td>
      <td align="right"><code dir="ltr">80</code> <code dir="ltr">8080</code> <code dir="ltr">8880</code> <code dir="ltr">2052</code> <code dir="ltr">2082</code> <code dir="ltr">2086</code> <code dir="ltr">2095</code></td>
    </tr>
  </tbody>
</table>

---

## 🛡️ نکات مهم امنیتی و افزایش کیفیت

</div>

> [!WARNING]
> **جلوگیری از خطای لوپ و پورت‌های مسدود**
>
> هرگز آی‌پی مستقیم کلودفلر (`Error 1024`) یا آدرس خودِ ورکر و Zone همسان (`Error 1042`) را به عنوان `TARGET_HOST` قرار ندهید. همچنین اگر از پورت‌های کاستوم (مثل `10002`) استفاده می‌کنید، دامنه سرور اصلی باید حتماً روی **ابر خاکستری (`DNS Only`)** باشد، چون ابر نارنجی کلودفلر پورت‌های غیرمتعارف را مسدود می‌کند.

<div dir="rtl">

- 🌍 **استفاده از دامنه شخصی به‌جای <code dir="ltr">workers.dev</code>:** اگر امکانش را دارید یک دامنه شخصی ارزان را از بخش **Custom Domains** به ورکر متصل کنید؛ دامنه‌های عمومی <code dir="ltr">*.workers.dev</code> در بسیاری از شبکه‌ها حساسیت بیشتری دارند.
- 🔒 **همیشه <code dir="ltr">TLS ON</code> روی پورت <code dir="ltr">443</code> را انتخاب کنید:** در حالت <code dir="ltr">TLS OFF</code> (پورت <code dir="ltr">80</code> و مشابه آن) تمام هدرها و هندشیک وب‌سوکت به‌صورت متن باز ارسال می‌شوند و توسط سیستم‌های فیلترینگ به‌سرعت شناسایی و قطع می‌شوند.
- ☁️ **دامنه خاکستری بهتر از آی‌پی خام است:** کد ورکر برای عبور از محدودیت کلودفلر، آی‌پی‌های خام را از طریق <code dir="ltr">sslip.io</code> نگاشت می‌کند. اگر روی سرور خودتان وب‌سروری مثل Nginx یا Caddy دارید که مقدار <code dir="ltr">Host</code> را سخت‌گیرانه چک می‌کند، به‌جای آی‌پی خام یک ساب‌دامین با ابر خاکستری به سرور وصل کنید و نام همان ساب‌دامین را در Path بگذارید.
- 🎮 **بهینه‌سازی UDP برای تماس و بازی:** کیفیت تماس‌های صوتی و تصویری و بازی به ثبات پینگ آی‌پی تمیز شما و تنظیمات هسته سرور بستگی دارد؛ در صورت افت کیفیت در تماس‌ها، در کلاینت <code dir="ltr">Mux</code> سنگین را غیرفعال نگه دارید و روی سرور حالت FullCone را فعال کنید.

---

## 🔧 عیب‌یابی و رفع مشکلات رایج

برای پیدا کردن سریع علت هر خطا، وارد پنل کلودفلر ← **Workers & Pages** ← ورکر خودتان ← بخش **Logs** شوید و گزینه **Begin log stream** را بزنید، سپس کانفیگ را تست کنید:

- **با باز کردن آدرس ورکر صفحه <code dir="ltr">404 Not Found / nginx</code> می‌آید:**  
  این خطا نیست! این صفحه جعلی است که نشان می‌دهد ورکر شما سالم نصب شده و در حال استتار است.
- **هیچ درخواستی در لاگ کلودفلر ثبت نمی‌شود:**  
  یعنی ترافیک اصلاً به ورکر نرسیده است. یا آی‌پی تمیز (<code dir="ltr">Address</code>) روی شبکه شما مسدود است، یا پورت انتخابی بسته است، یا دامنه <code dir="ltr">workers.dev</code> در شبکه شما محدود شده است (و یا در **دامنه شخصی متصل‌شده**، گزینه <code dir="ltr">Always Use HTTPS</code> درخواست HTTP را قبل از رسیدن به ورکر ریدایرکت کرده است).
- **فقط پورت <code dir="ltr">443</code> وصل می‌شود و پورت‌های <code dir="ltr">8443</code> و <code dir="ltr">2053</code> و <code dir="ltr">80</code> کار نمی‌کنند:**  
  بسیاری از آی‌پی‌های تمیز عمومی یا CDNها فقط روی پورت <code dir="ltr">443</code> باز هستند. برای استفاده از پورت‌های دیگر، باید آی‌پی تمیزی پیدا کنید که دقیقاً روی همان پورت باز و تست شده باشد.
- **حالت <code dir="ltr">TLS OFF</code> (پورت <code dir="ltr">80</code> و <code dir="ltr">8080</code> و مشابه آن) متصل نمی‌شود:**  
  اگر از **دامنه شخصی (Custom Domain)** استفاده می‌کنید، مطمئن شوید گزینه <code dir="ltr">Always Use HTTPS</code> در بخش <code dir="ltr">SSL/TLS → Edge Certificates</code> خاموش باشد *(توجه: ساب‌دامین <code dir="ltr">*.workers.dev</code> اصلاً تنظیمات <code dir="ltr">Always Use HTTPS</code> ندارد)*. روی <code dir="ltr">*.workers.dev</code> قطع شدن پورت‌های HTTP معمولاً به خاطر بسته‌بودن پورت روی آی‌پی تمیز انتخابی یا مسدودسازی ترافیک بدون TLS توسط فیلترینگ شبکه است؛ بنابراین استفاده از <code dir="ltr">443</code> با <code dir="ltr">TLS ON</code> همیشه پیشنهاد می‌شود.
- **خطای <code dir="ltr">521</code> در لاگ:**  
  پورت روی فایروال سرور اصلی (<code dir="ltr">ufw</code> یا <code dir="ltr">iptables</code> یا فایروال دیتاسنتر) بسته است یا سرویس Xray یا Sing-box روی سرور متوقف شده است.
- **خطای <code dir="ltr">525</code> یا <code dir="ltr">526</code> هنگام استفاده از <code dir="ltr">/https/</code>:**  
  روی آن پورت سرور اصلی گواهی SSL معتبر ندارد؛ پیشوند <code dir="ltr">/https/</code> را بردارید یا از <code dir="ltr">/http/</code> استفاده کنید.
- **خطای <code dir="ltr">400</code> یا <code dir="ltr">404</code> از سمت سرور مقصد:**  
  دقت کنید مسیر داخل Path کلاینت دقیقاً با مسیر تنظیم‌شده روی سرور یکی باشد (حتی اسلش انتهایی مثل <code dir="ltr">/ws</code> با <code dir="ltr">/ws/</code> متفاوت است) و دو اسلش پشت‌سرهم (<code dir="ltr">//</code>) ایجاد نشده باشد. اگر از آی‌پی خام همراه با Nginx استفاده می‌کنید، مطمئن شوید بلاک Nginx شما روی <code dir="ltr">default_server</code> تنظیم شده و به هر <code dir="ltr">Host</code> پاسخ می‌دهد.

---

## 📄 لایسنس

این پروژه تحت مجوز [MIT License](./LICENSE) منتشر شده است.

</div>
