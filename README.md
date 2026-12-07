<div align="center">

# V-Bridge-Worker

**A lightweight, high-performance reverse proxy for WebSocket-based protocols on Cloudflare Workers.**  
Built to bypass network restrictions, stabilize edge routing, and mask origin server identities.

[![Version](https://img.shields.io/badge/Version-v2.1-2ea44f?style=flat-square)](./worker.js)
[![Platform](https://img.shields.io/badge/Platform-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![License](https://img.shields.io/badge/License-MIT-007ec6?style=flat-square)](./LICENSE)

</div>

---

## Architecture

```text
[Client] ──TLS :443──▶ [Cloudflare Edge]
                              │
                       (V-Bridge v2.1)
                              │
                  ┌───────────┴───────────┐
                  ▼                       ▼
           [HTTPS Origin]          [HTTP Fallback]
           domain.com/ws           host-or-ip:10002
```

## Purpose

**V-Bridge-Worker** acts as a resilient relay between your client and your origin server:

- **Bypassing Censorship:** Routes blocked or throttled endpoints cleanly through Cloudflare's edge network.
- **Origin IP Masking:** Keeps your real server IP hidden from the client side and external network observers.
- **Edge SSL Offloading:** Provides a valid Cloudflare TLS termination layer in front of non-SSL origin ports or raw IP endpoints.

## Key Features

- **Universal Protocol Support:** Works seamlessly with WebSocket-based configurations (`VLESS`, `VMess`, `Trojan`) including `Early Data (?ed=2048)`.
- **Smart Auto-Fallback & Caching:** Attempts HTTPS first and automatically falls back to plain HTTP on non-SSL ports—caching confirmed HTTP targets in memory to eliminate repeat handshake delays.
- **Explicit Protocol Override:** Force `/http/...` or `/https/...` directly in the path when needed.
- **Raw IPv4 & IPv6 Support:** Automatically resolves raw public IPs safely without hitting Cloudflare Worker `Error 1003`, while blocking private/loopback ranges against SSRF.
- **Zero-Latency Passthrough:** Hands off `101` switching-protocol streams directly at the edge with zero JS frame buffering (full compatibility with encapsulated UDP traffic for voice/video calls and gaming).
- **Quota & Noise Filtering:** Drops common bot/scanner probes and unsupported methods early to preserve your daily `100,000` free-tier requests.
- **Clean & Sanitized Codebase:** Contains zero protocol-specific keywords, strips tracking headers, and serves an Nginx-style `404` decoy page on direct root visits.

## Deployment

1. Log in to your **Cloudflare Dashboard** and open **Workers & Pages**.
2. Click **Create** and deploy a new Worker using the default template.
3. Click **Edit Code**, replace all existing code with [`worker.js`](./worker.js), and click **Deploy**.

> [!TIP]
> **Lock down personal Workers with `ALLOWED_HOSTS`:**  
> By default, `ALLOWED_HOSTS` is empty so the Worker accepts any valid target from the path. For private use, list your own origin domain(s) or IP(s) at the top of `worker.js` to block unauthorized third-party relaying and protect your daily quota:
> ```javascript
> const ALLOWED_HOSTS = new Set([
>   'node1.yourdomain.com',
> ]);
> ```

## Configuration Guide

### 1. Client Settings

Configure your client (`v2rayNG`, `Hiddify`, `Nekobox`, `Sing-box`, etc.) with the following values:

| Setting | Value |
| :--- | :--- |
| **Address** | A clean Cloudflare IP tested for your chosen port, or your Worker domain |
| **Port** | `443` (Recommended) or any supported Cloudflare port |
| **Transport** | `ws` (WebSocket) |
| **Request Host** | `your-worker.your-subdomain.workers.dev` (or your custom domain) |
| **SNI** | Same as `Request Host` (when TLS is enabled) |
| **TLS** | `tls` (Recommended) or `none` (HTTP ports only) |
| **ALPN** | `http/1.1` or leave empty |
| **Fingerprint** | `chrome` or `randomized` (when TLS is enabled) |

### 2. Dynamic Path Formats

Base structure: `/{TARGET_HOST}:{PORT}/{ORIGINAL_PATH}`

- **Standard HTTPS (`443`):** `/my-server.com/ws`
- **Custom Port (Auto HTTPS → HTTP Fallback):** `/my-server.com:10002/ws`
- **Force Plain HTTP (Zero Initial TLS Delay):** `/http/my-server.com:10002/ws`
- **Force HTTPS:** `/https/my-server.com:8443/ws`
- **Root Target Path:** `/my-server.com:10002/`
- **Raw IPv4 / IPv6 Target:** `/203.0.113.10:10002/ws` or `/[2001:db8::1]:10002/ws`

### 3. Supported Cloudflare Ports

| Mode | Supported Edge Ports |
| :--- | :--- |
| **HTTPS (`TLS ON`)** | `443`, `2053`, `2083`, `2087`, `2096`, `8443` |
| **HTTP (`TLS OFF`)** | `80`, `8080`, `8880`, `2052`, `2082`, `2086`, `2095` |

## Security & Best Practices

> [!WARNING]
> **Keep your origin domain DNS-Only:**  
> Your `TARGET_HOST` must point directly to your server (**Grey Cloud / DNS Only** in Cloudflare DNS). Proxying the target domain behind Cloudflare's Orange Cloud will cause Worker subrequest loop errors.

> [!NOTE]
> **Troubleshooting tips:**
> - **Only port `443` connects:** Verify that the Clean IP in `Address` actually has the other Cloudflare ports (`8443`, `2083`, `80`, etc.) open—many public Clean IPs only listen on `443`.
> - **`TLS OFF` (`80`, `8080`, etc.) fails:** On `*.workers.dev` or custom domains with `Always Use HTTPS` enabled, plain HTTP requests may be redirected to HTTPS before reaching the Worker, and unencrypted upgrades are easily dropped by DPI. **`443` with `TLS ON` is strongly recommended.**
> - **Raw IP origins vs. subdomains:** Raw IP targets are internally mapped via `sslip.io` to bypass Worker direct-IP restrictions. If your backend checks strict `Host` headers (Nginx/Caddy), point a DNS-Only subdomain to your server IP instead.

## License

This project is licensed under the [MIT License](./LICENSE).
