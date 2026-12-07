<div align="center">

# V-Bridge-Worker

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=16&duration=3000&pause=1200&color=79C0FF&background=00000000&center=true&vCenter=true&width=440&height=34&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers;Auto+HTTPS+%E2%86%92+HTTP+Fallback+%26+Zero-Latency+Relay;Origin+IP+Masking+%E2%80%A2+Raw+IP+Support+%E2%80%A2+Clean+Code" />
  <source media="(prefers-color-scheme: light)" srcset="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=16&duration=3000&pause=1200&color=0969DA&background=00000000&center=true&vCenter=true&width=440&height=34&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers;Auto+HTTPS+%E2%86%92+HTTP+Fallback+%26+Zero-Latency+Relay;Origin+IP+Masking+%E2%80%A2+Raw+IP+Support+%E2%80%A2+Clean+Code" />
  <img alt="Universal WebSocket Relay on Cloudflare Workers" src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=16&duration=3000&pause=1200&color=0969DA&background=00000000&center=true&vCenter=true&width=440&height=34&lines=Universal+WebSocket+Relay+on+Cloudflare+Workers" />
</picture>

**A lightweight, high-performance reverse proxy for WebSocket-based protocols on Cloudflare Workers.**  
Built to bypass network restrictions, stabilize edge routing, and mask origin server identities.

[![Platform](https://img.shields.io/badge/Platform-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Transport](https://img.shields.io/badge/Transport-WebSocket-2ea44f?style=flat-square)](./worker.js)
[![License](https://img.shields.io/badge/License-MIT-0969da?style=flat-square)](./LICENSE)

**English** · [فارسی](./README.fa.md)

</div>

---

## ⚡ How It Works

If your server runs a WebSocket-based transport (`VLESS`, `VMess`, or `Trojan` over `WebSocket`) and its IP, domain, or port is blocked, throttled, or lacks an SSL certificate, **V-Bridge-Worker** sits on Cloudflare's global edge between your client and your origin server:

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/arch-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/arch-light.svg" />
  <img alt="V-Bridge-Worker Architecture" src="./assets/arch-light.svg" width="100%" />
</picture>
</div>

- 🔒 **Encrypted Entry:** Your client connects over Cloudflare TLS (`443`) to a clean Cloudflare IP or your Worker domain.
- 🔀 **Dynamic Edge Relay:** The Worker extracts the target host, port, and path from the URL and forwards the stream seamlessly.
- 🛡️ **Origin Protection:** Your real server IP stays hidden from your local network/ISP, and no origin TLS or Nginx is required when using HTTP fallback.

---

## 📋 Prerequisites

Before deploying, make sure you have:

1. **A working origin server** already running a **WebSocket (`ws`)** inbound (e.g., Xray, Sing-box, 3x-ui, Marzban). *This Worker is a relay bridge, not a standalone server.*
2. **A free Cloudflare account** (the Free Plan includes `100,000` requests/day; each active WebSocket session counts as just `1` request regardless of duration or data volume).
3. **Direct DNS or valid external SSL:** Pointing `TARGET_HOST` directly to your origin (**DNS Only / Grey Cloud**) is recommended—especially for custom ports. Using a proxied (**Orange Cloud**) domain on a *different* Cloudflare zone with valid SSL on standard Cloudflare ports also works, as long as it does not loop back to the Worker's own zone/route.

> [!NOTE]
> **Supported transports:** This Worker relays **WebSocket (`ws`)** and HTTP-based transports (such as XHTTP/HTTP paths). It cannot relay raw TCP, XTLS-Reality, or raw UDP/mKCP/QUIC transports directly (though UDP traffic *inside* a WebSocket tunnel—such as voice calls, DNS, and gaming—works normally).

---

## ✨ Key Features

- 🌐 **Universal Compatibility:** Works with `VLESS`, `VMess`, and `Trojan` over WebSocket, including `Early Data (?ed=2048)`.
- 🔁 **Smart Auto-Fallback & Caching:** Tries HTTPS first and falls back to plain HTTP automatically on non-SSL ports—caching confirmed HTTP targets in isolate memory (5-minute TTL) to avoid repeat TLS handshake delays.
- 🎯 **Explicit Protocol Override:** Force `/http/...` or `/https/...` directly in the path when you already know the origin's protocol.
- 🔢 **Raw IPv4 & IPv6 Support:** Automatically routes raw public IPs without triggering Cloudflare Worker `Error 1003`, while blocking private/loopback IP ranges to prevent SSRF abuse.
- ⚡ **Zero-Latency Edge Passthrough:** Hands off `101` switching-protocol connections directly at the edge with zero JS frame buffering (optimal for latency-sensitive apps and encapsulated UDP traffic).
- 📉 **Quota & Bot Protection:** Rejects scanner paths, dotfiles, and unsupported HTTP methods early before making any outbound fetch.
- 🔐 **Optional Host Lock (`ALLOWED_HOSTS`):** Leave empty for universal use, or lock the Worker to your own server(s) to prevent unauthorized third-party relaying.
- 🎭 **Decoy Mode & Clean Codebase:** Returns an Nginx-style `404 Not Found` page on direct root visits, strips identifying proxy headers, and contains zero protocol-specific keywords.

---

## 🚀 Step-by-Step Deployment

1. Log in to your **Cloudflare Dashboard** and navigate to **Workers & Pages**.
2. Click **Create** → **Start with Hello World!**, choose a neutral Worker name (for example `cdn-edge` or `static-relay`), and click **Deploy**.
3. Click **Edit Code**, delete all default code inside `worker.js`, paste the contents of [`worker.js`](./worker.js) from this repository, and click **Deploy**.
4. **Verify deployment:** Open `https://your-worker.your-subdomain.workers.dev/` in a browser. Seeing a **`404 Not Found / nginx`** page means the Worker is active and decoy mode is working properly.

> [!TIP]
> **Securing your Worker for personal use (Recommended):**  
> By default, `ALLOWED_HOSTS` is empty so anyone can route to any valid host in the path. If this Worker is only for your own servers, add your origin hostname(s) or IP(s) at the top of `worker.js` to protect your daily quota and prevent open-relay abuse *(enter bare lowercase hostnames/IPs only—no `http://`, ports, or paths)*:

```javascript
const ALLOWED_HOSTS = new Set([
  'node1.yourdomain.com',
  '203.0.113.10',
]);
```

---

## ⚙️ Client Configuration Guide

### Quick Example (Before → After)

Suppose your origin server has a plain WebSocket inbound on:
- **Server:** `node1.example.com` (or IP `203.0.113.10`)
- **Port:** `10002` (no SSL)
- **Transport:** `ws`
- **Path:** `/myws`

Keep your existing **UUID / Password** unchanged, and update the connection fields in your client (`v2rayNG`, `PattNG`, `Hiddify`, `Throne`, `Sing-box`, `Shadowrocket`, etc.):

| Setting | Value |
| :--- | :--- |
| **Address** | Clean Cloudflare IP or Worker domain |
| **Port** | `443` (Recommended) or CF edge port |
| **Transport** | `ws` (WebSocket) |
| **Request Host** | `worker.sub.workers.dev` or custom domain |
| **Path** | `/node1.example.com:10002/myws` |
| **TLS** | `tls` (Recommended) or `none` |
| **SNI** | Same as `Request Host` |
| **ALPN** | `http/1.1` or empty |
| **Fingerprint** | `chrome`, `firefox`, or `randomized` |

**How to build the new Path from your original config:**
- **Original path was empty or `/`:** use `/node1.example.com:10002/`
- **Original config already had a path (e.g. `/myws` or `/vpnjantit`):** prepend `/{TARGET_HOST}:{PORT}` directly in front of it without creating double slashes (`//`), resulting in `/node1.example.com:10002/myws`
- *(Tip: Clients like `v2rayNG` and `PattNG` also accept omitting the leading `/`, such as `node1.example.com:10002/myws`, while keeping `/` at the front guarantees compatibility across all apps including `Sing-box`, `Throne`, `Hiddify`, and `Shadowrocket`.)*

### Dynamic Path Formats

Base structure: `/{TARGET_HOST}:{PORT}/{ORIGINAL_PATH}`

| Use Case | Path Format |
| :--- | :--- |
| **Standard HTTPS (`443`)** | `/host.com/ws` |
| **Custom Port (Auto Fallback)** | `/host.com:10002/ws` |
| **Force Plain HTTP** | `/http/host.com:10002/ws` |
| **Force Strict HTTPS** | `/https/host.com:8443/ws` |
| **Origin Root Path (`/`)** | `/host.com:10002/` |
| **With Early Data** | `/host.com:10002/ws?ed=2048` |
| **Raw IPv4 Origin** | `/203.0.113.10:10002/ws` |
| **Raw IPv6 Origin** | `/[2001:db8::1]:10002/ws` |

### Supported Cloudflare Edge Ports

| Mode | Supported Edge Ports |
| :--- | :--- |
| **HTTPS (`TLS ON`)** | `443` · `2053` · `2083` · `2087` · `2096` · `8443` |
| **HTTP (`TLS OFF`)** | `80` · `8080` · `8880` · `2052` · `2082` · `2086` · `2095` |

---

## 🛡️ Best Practices & Security

> [!WARNING]
> **Avoid same-zone loops and raw Cloudflare IPs in `TARGET_HOST`:**  
> Never put a raw Cloudflare Anycast IP (`Error 1024`) or the Worker's own route/zone (`Error 1042`) as `TARGET_HOST`. For custom origin ports (e.g. `:10002`), keep the target hostname **DNS Only (Grey Cloud)**—since Cloudflare's Orange Cloud only proxies standard Cloudflare ports.

- **Use a Custom Domain when possible:** Attaching your own domain (via **Workers Custom Domains**) is generally more resilient to filtering than shared `*.workers.dev` subdomains and gives you full control over zone SSL/TLS settings.
- **Prefer `TLS ON` on port `443`:** Unencrypted `TLS OFF` traffic (`80`, `8080`, etc.) exposes HTTP headers and WebSocket upgrades in plaintext, making it trivial for network DPI to detect and drop.
- **Use a DNS-Only subdomain instead of raw IPs if possible:** Raw IPs are internally mapped via `sslip.io` to bypass Worker direct-IP restrictions. If your origin Nginx/Caddy enforces strict virtual-host (`Host`) matching, point a Grey-Cloud subdomain (e.g., `origin.yourdomain.com`) to your server IP instead.
- **Optimize UDP / Calls / Gaming:** Because UDP is carried inside the WebSocket stream, stability depends on low-jitter Clean IPs and origin settings (enable FullCone NAT where applicable and test disabling heavy `Mux` if calls drop).

---

## 🔧 Troubleshooting

Open **Cloudflare Dashboard → Workers & Pages → Your Worker → Logs → Begin log stream** while testing to pinpoint issues immediately:

- **Opening the Worker URL shows `404 Not Found / nginx`:**  
  This is expected behavior! It confirms Decoy Mode is active and working.
- **No requests appear in Cloudflare Logs at all:**  
  Traffic never reached your Worker. Your Clean IP (`Address`), selected port, or `*.workers.dev` domain is blocked on your network, or `Always Use HTTPS` on a **Custom Domain** redirected an HTTP request before reaching the Worker.
- **Only port `443` works; `8443`, `2053`, `80`, `8080`, etc. fail:**  
  Many public Clean IPs and CDN endpoints only open port `443`. Test or scan for a Clean IP that explicitly supports your target port.
- **`TLS OFF` (`80`, `8080`, etc.) fails to connect:**  
  If using a **Custom Domain**, check that **Always Use HTTPS** is disabled under `SSL/TLS → Edge Certificates` (note: `*.workers.dev` has no `Always Use HTTPS` option). On `*.workers.dev`, failure on HTTP ports is usually caused by the selected Clean IP or network/DPI dropping unencrypted WebSocket upgrades—using `443` with `TLS ON` is strongly recommended.
- **HTTP `521` (Connection Refused / Down):**  
  Your origin server's port is closed in its firewall (`ufw`/`iptables`/cloud security group) or the service is not running.
- **HTTP `525` / `526` when using `/https/...`:**  
  The origin server has no valid SSL certificate on that port. Remove `/https/` (let auto-fallback handle it) or use `/http/...`.
- **HTTP `400` / `404` from origin:**  
  Ensure the trailing slash and path in your client match your server's WebSocket path exactly (`/ws` vs `/ws/`), and avoid accidental double slashes (`//`). If using Nginx with a raw IP target, ensure the server block accepts arbitrary `Host` headers (`default_server`).

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
