# Hướng Dẫn Triển Khai & Vận Hành chatgpt-re (Local & VPS Production)

Tài liệu hướng dẫn triển khai, cấu hình bền vững và tối ưu vận hành cho máy chủ reverse proxy thuần OpenAI **chatgpt-re** kèm giao diện **Fintech Web Console** trên máy cá nhân (macOS / Linux / Windows WSL2) và máy chủ VPS (Docker Compose hoặc PM2 Cluster + Nginx SSL).

![Token Pool Console](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/token-pool-light.png)

---

## Mục lục

1. [Mô hình triển khai Production](#1-mô-hình-triển-khai-production)
2. [Yêu cầu hệ thống & Lưu ý IP VPS](#2-yêu-cầu-hệ-thống--lưu-ý-ip-vps)
3. [Cơ chế lưu cấu hình JSON (`data/config.json` & `data/accounts.json`)](#3-cơ-chế-lưu-cấu-hình-json-dataconfigjson--dataaccountsjson)
4. [Triển khai trên máy cục bộ (Local Machine)](#4-triển-khai-trên-máy-cục-bộ-local-machine)
5. [Triển khai VPS — Cách 1: Docker Compose (Khuyên dùng)](#5-triển-khai-vps--cách-1-docker-compose-khuyên-dùng)
6. [Triển khai VPS — Cách 2: Bare-Metal PM2 Cluster + Obfuscated Build](#6-triển-khai-vps--cách-2-bare-metal-pm2-cluster--obfuscated-build)
7. [Cấu hình Nginx Reverse Proxy & SSL chuẩn SSE Streaming](#7-cấu-hình-nginx-reverse-proxy--ssl-chuẩn-sse-streaming)
8. [Quản lý Token Pool qua Web Console & CLI](#8-quản-lý-token-pool-qua-web-console--cli)
9. [Xử lý sự cố thường gặp (403 Cloudflare, 401 Token, Buffering SSE)](#9-xử-lý-sự-cố-thường-gặp-403-cloudflare-401-token-buffering-sse)

---

## 1. Mô hình triển khai Production

![Mô hình triển khai VPS Production](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/arch-deployment.png)

<details>
<summary>Xem mã nguồn sơ đồ Mermaid</summary>

```mermaid
flowchart LR
    Client["OpenAI SDK / Cursor / Web Browser"]
    Nginx["Nginx TLS 1.3 (proxy_buffering off)"]
    App["chatgpt-re (Docker hoặc PM2 Cluster)"]
    Store[("data/config.json\ndata/accounts.json")]
    Proxy["Cloudflare WARP / Residential SOCKS5"]
    OpenAI["chatgpt.com & auth.openai.com"]

    Client -->|"HTTPS :443"| Nginx
    Nginx -->|"HTTP :3040"| App
    App <-->|"Đọc / Ghi tự động"| Store
    App -->|"Outbound qua Proxy (nếu IP Datacenter)"| Proxy
    Proxy -->|"Sentinel PoW + SSE"| OpenAI
```

</details>

---

## 2. Yêu cầu hệ thống & Lưu ý IP VPS

- **Hệ điều hành**: Ubuntu 22.04 / 24.04 LTS (khuyên dùng cho VPS), Debian 12, macOS hoặc Windows WSL2.
- **Node.js**: Phiên bản `>= 20.x` (khuyên dùng **Node.js 22 LTS**).
- **RAM & CPU**: Tối thiểu `512MB` RAM khi chạy đơn tiến trình (chiếm dụng thực tế chỉ `~65MB` RSS); khuyến nghị `2GB` RAM nếu chạy `npm run build` (có bước biên dịch TypeScript + JavaScript Obfuscator) trực tiếp trên VPS.
- **Lưu ý quan trọng về IP Datacenter trên VPS**:
  - Các dải IP Datacenter phổ biến (DigitalOcean, Hetzner, Vultr, AWS, Contabo...) thường bị Cloudflare WAF trước `chatgpt.com` chặn với mã `403 Forbidden`.
  - Khi chạy trên VPS, nên cấu hình **Upstream Proxy** ngay trên Web Console (`/tokens` -> `Upstream Proxy`) hoặc dùng **Cloudflare WARP ở chế độ SOCKS5 local** (`socks5://127.0.0.1:40000` — hướng dẫn chi tiết tại [Mục 9](#9-xử-lý-sự-cố-thường-gặp-403-cloudflare-401-token-buffering-sse)).

---

## 3. Cơ chế lưu cấu hình JSON (`data/config.json` & `data/accounts.json`)

Hệ thống tách bạch rõ thông số mạng khi khởi động (`.env`) và cấu hình vận hành lâu dài (`data/`):

1. **`.env`**: Quy định cổng lắng nghe `PORT` (mặc định `3040`), thư mục `DATA_DIR` (mặc định `./data`) và giá trị hạt giống ban đầu cho `CHATGPT2API_AUTH_KEY` / `PROXY_URL` nếu chưa tồn tại `data/config.json`.
2. **`data/config.json`**: Tự động tạo ở lần khởi chạy đầu tiên. Mọi chỉnh sửa trên giao diện Web Console hoặc qua `PATCH /api/settings` được ghi trực tiếp vào tệp này và có hiệu lực tức thì mà không cần khởi động lại máy chủ:
   ```json
   {
     "auth_key": "your_super_secret_master_key",
     "proxy_url": "socks5://127.0.0.1:40000",
     "default_model": "auto",
     "system_prompt": "",
     "stream": true,
     "theme": "light",
     "sidebar_collapsed": false,
     "updated_at": "2026-12-13T08:30:00.000Z"
   }
   ```
3. **`data/accounts.json`**: Lưu toàn bộ danh sách tài khoản ChatGPT, `refresh_token`, bộ đếm `success` / `fail`, danh sách `available_models` mở khoá thực tế và `default_model_slug` cao nhất của từng tài khoản.
4. **An toàn khi Build lại**: Pipeline `npm run build` (`scripts/build.js`) giữ nguyên thư mục `data/` ở cả thư mục gốc lẫn `production/data/`, đảm bảo cập nhật code mới không bao giờ làm mất token hay cấu hình đã lưu.

---

## 4. Triển khai trên máy cục bộ (Local Machine)

```bash
# 1. Tải mã nguồn & cài đặt dependencies
git clone https://github.com/danieldev23/chatgpt-re.git
cd chatgpt-re
npm install

# 2. Tạo file .env ban đầu
cp .env.example .env

# 3. Chạy chế độ phát triển (tự động reload với tsx)
npm run dev

# Hoặc biên dịch đầy đủ CSS/TypeScript/Obfuscation và chạy bản chính thức:
npm run build
npm start
```

Nếu cổng `3040` trên máy đang bận bởi dịch vụ khác, chỉ cần chỉ định cổng mới:

```bash
PORT=3041 npm start
```

Mở trình duyệt tại `http://localhost:3040` (hoặc `http://localhost:3041`) để vào thẳng giao diện Fintech Web Console.

---

## 5. Triển khai VPS — Cách 1: Docker Compose (Khuyên dùng)

Docker Compose đóng gói sẵn Node.js 22 Alpine và ánh xạ volume `./data:/app/data`, giúp cả `config.json` lẫn `accounts.json` tồn tại bền vững trên đĩa cứng VPS.

### Bước 1: Cài đặt Docker & Docker Compose

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
newgrp docker
```

### Bước 2: Tải mã nguồn & Khởi tạo `.env`

```bash
cd /opt
git clone https://github.com/danieldev23/chatgpt-re.git
cd chatgpt-re
cp .env.example .env
nano .env
```

Điền `CHATGPT2API_AUTH_KEY` mạnh để bảo vệ máy chủ khi mở ra Internet:

```ini
PORT=3040
CHATGPT2API_AUTH_KEY=sk-admin-thay-khoa-bao-mat-cua-ban
STORAGE_BACKEND=json
LOG_LEVEL=info
```

### Bước 3: Khởi chạy Container

```bash
# Build image và chạy nền
docker compose up -d --build

# Kiểm tra trạng thái & log
docker compose ps
docker compose logs -f
```

---

## 6. Triển khai VPS — Cách 2: Bare-Metal PM2 Cluster + Obfuscated Build

Pipeline `npm run build` biên dịch TypeScript và tự động mã hoá (obfuscate) toàn bộ tầng logic lõi (`services/`, `protocol/`, `utils/`, `middlewares/`) sang thư mục độc lập `./production` kèm cấu hình `ecosystem.config.cjs`.

### Bước 1: Cài đặt Node.js 22 LTS & PM2

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2
```

### Bước 2: Build gói Production

```bash
cd /opt/chatgpt-re
npm install
cp .env.example .env
nano .env
npm run build
```

### Bước 3: Chạy từ thư mục `production/` với PM2

> Lưu ý về đồng bộ file JSON khi chạy nhiều worker: Nếu dùng `STORAGE_BACKEND=json` và thường xuyên thêm/xoá token qua UI, nên chạy `instances: 1` (Node.js async I/O đã xử lý hàng nghìn kết nối SSE đồng thời trên 1 nhân) hoặc chia sẻ file chuẩn xác.

```bash
cd /opt/chatgpt-re/production
npm install --omit=dev
cp ../.env .env

pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Các lệnh quản trị PM2 thường dùng:

```bash
pm2 status
pm2 logs chatgpt-re
pm2 restart chatgpt-re
```

---

## 7. Cấu hình Nginx Reverse Proxy & SSL chuẩn SSE Streaming

Luồng trả lời `stream: true` của `/v1/chat/completions` truyền theo chuẩn `text/event-stream`. Nginx mặc định gom bộ đệm (`proxy_buffering on`) khiến chữ bị giữ lại rồi đổ ra một lượt ở cuối câu. Cấu hình dưới đây tắt hoàn toàn buffering để từng token chạy mượt tức thì.

### Bước 1: Tạo Virtual Host `/etc/nginx/sites-available/chatgpt-re.conf`

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    client_max_body_size 50M;

    location / {
        proxy_pass http://127.0.0.1:3040;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection "";

        # Bắt buộc tắt buffering/cache cho luồng SSE thời gian thực
        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding on;
        tcp_nodelay on;

        # Tăng timeout cho các model suy luận sâu (gpt-6-thinking / gpt-6-pro / research)
        proxy_read_timeout 600s;
        proxy_send_timeout 600s;
    }
}
```

### Bước 2: Kích hoạt cấu hình & Cấp chứng chỉ SSL Let's Encrypt

```bash
sudo apt-get update && sudo apt-get install -y nginx certbot python3-certbot-nginx
sudo ln -sf /etc/nginx/sites-available/chatgpt-re.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Cấp HTTPS tự động
sudo certbot --nginx -d api.yourdomain.com
```

---

## 8. Quản lý Token Pool qua Web Console & CLI

### Cách 1: Nạp trực tiếp trên giao diện Web Console (`/tokens`)

![Add Token Modal](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/add-token-modal.png)

1. Mở `https://api.yourdomain.com/tokens`, nhập **Master API Key** để mở khoá.
2. Trên trình duyệt đang đăng nhập ChatGPT, mở [`https://chatgpt.com/api/auth/session`](https://chatgpt.com/api/auth/session) rồi chép toàn bộ nội dung JSON (`Cmd+A`, `Cmd+C`).
3. Bấm **Dán nhanh** trên thanh tiêu đề (hoặc mở **Thêm token** để dán JSON / JWT / `rt_...` / tải tệp `session.json` / đăng nhập **OAuth PKCE**).
4. Hệ thống tự động kiểm tra kết nối tới OpenAI, nhận diện gói (`FREE`, `PLUS`, `PRO`) và gán model mặc định mạnh nhất của tài khoản đó.

### Cách 2: Nạp qua REST API hoặc Script CLI

```bash
# Dùng script đi kèm
./scripts/api_add_token.sh "eyJhbGciOiJSUzI1NiIs..." "rt_refresh_token_tuy_chon"

# Hoặc nạp nguyên đối tượng session.json qua REST API
curl -X POST "http://localhost:3040/api/accounts" \
  -H "Authorization: Bearer your_super_secret_master_key" \
  -H "Content-Type: application/json" \
  -d @session.json
```

---

## 9. Xử lý sự cố thường gặp (403 Cloudflare, 401 Token, Buffering SSE)

### 9.1 Lỗi `HTTP 403` từ `chatgpt.com` khi chạy trên VPS

- **Nguyên nhân**: IP Datacenter của VPS bị Cloudflare chặn hoặc pool đang trống (`0` tài khoản hợp lệ).
- **Khắc phục nhanh miễn phí bằng Cloudflare WARP (chế độ SOCKS5 local)**:
  ```bash
  curl -fsSL https://pkg.cloudflareclient.com/pubkey.gpg | sudo gpg --yes --dearmor --output /usr/share/keyrings/cloudflare-warp-archive-keyring.gpg
  echo "deb [signed-by=/usr/share/keyrings/cloudflare-warp-archive-keyring.gpg] https://pkg.cloudflareclient.com/ $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/cloudflare-client.list
  sudo apt-get update && sudo apt-get install -y cloudflare-warp

  warp-cli registration new
  warp-cli mode proxy
  warp-cli proxy port 40000
  warp-cli connect
  ```
  Sau đó mở trang `/tokens` -> mục **Upstream Proxy**, điền `socks5://127.0.0.1:40000` rồi bấm **Lưu proxy** (tự động ghi vào `data/config.json`, áp dụng ngay không cần restart!).
  > Nếu chạy trong Docker container và WARP chạy trên máy chủ host, dùng `socks5://172.17.0.1:40000` (hoặc bật `network_mode: "host"` trong `docker-compose.yml`).

### 9.2 Lỗi `HTTP 401 Encountered invalidated oauth token (token_revoked)`

- **Nguyên nhân**: Phiên đăng nhập ChatGPT trên trình duyệt gốc đã bấm đăng xuất (Log out) hoặc JWT hết hạn mà tài khoản không kèm `refresh_token`.
- **Khắc phục**: Mở lại [`https://chatgpt.com/api/auth/session`](https://chatgpt.com/api/auth/session) lấy JSON mới và bấm **Dán nhanh** trên `/tokens`. Hệ thống tự động nhận diện trùng `email` / `user_id` và thay thế sạch bản ghi cũ đã hết hạn. Với tài khoản đăng nhập qua **OAuth PKCE** (có `refresh_token`), máy chủ tự gia hạn nền mỗi 10 phút và tự sửa lỗi ngay khi gặp `401`.

### 9.3 Phản hồi Stream bị dồn cục thay vì chảy từng chữ

- Kiểm tra khối `location /` của Nginx đã có `proxy_buffering off;` và `proxy_cache off;`.
- Nếu tên miền đi qua đám mây cam của Cloudflare CDN, đảm bảo không bật Cache cho đường dẫn `/v1/*`.

---

## Ủng hộ tác giả (Donate)

<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/donate.jpg" alt="Donate QR Code - Đặng Quốc Huy" width="280" />
  <p>
    <b>Chủ tài khoản:</b> ĐẶNG QUỐC HUY<br/>
    <b>Hỗ trợ:</b> MoMo · VietQR · Napas 247
  </p>
</div>
