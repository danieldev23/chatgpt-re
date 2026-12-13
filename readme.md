# chatgpt-re — High-Performance OpenAI Reverse Proxy & Fintech Console

<p align="left">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20%20%7C%2022%20LTS-2563eb?style=flat-square" alt="Node.js 22 LTS" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-2563eb?style=flat-square" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Fastify-5.x-0f172a?style=flat-square" alt="Fastify 5" />
  <img src="https://img.shields.io/badge/Protocol-100%25%20OpenAI%20REST%20API-059669?style=flat-square" alt="100% OpenAI REST API" />
  <img src="https://img.shields.io/badge/Models-GPT--6%20%7C%20Thinking%20%7C%20Pro-1d4ed8?style=flat-square" alt="GPT-6 Flagship Routing" />
</p>

**chatgpt-re** là máy chủ Reverse Proxy hiệu năng cao chuyển đổi trực tiếp tài khoản **ChatGPT Web** sang chuẩn **OpenAI REST API 100%** (`/v1/chat/completions`, `/v1/responses`, `/v1/models`, `/v1/images/generations`...), đi kèm **Web Console giao diện Fintech** tích hợp sẵn để quản trị Token Pool, lưu cấu hình bền vững vào `data/config.json` và kiểm thử luồng SSE trực tiếp.

![chatgpt-re Fintech Token Pool Console](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/token-pool-light.png)

---

## Mục lục

1. [Điểm nổi bật về kỹ thuật](#1-điểm-nổi-bật-về-kỹ-thuật)
2. [Giao diện Fintech Web Console](#2-giao-diện-fintech-web-console)
3. [Kiến trúc hệ thống & Luồng xử lý](#3-kiến-trúc-hệ-thống--luồng-xử-lý)
4. [Cơ chế tự động chọn Model cao nhất theo tài khoản](#4-cơ-chế-tự-động-chọn-model-cao-nhất-theo-tài-khoản)
5. [Khởi động nhanh & Nạp Token 1 chạm](#5-khởi-động-nhanh--nạp-token-1-chạm)
6. [Tích hợp OpenAI SDK (Node.js, Python, cURL)](#6-tích-hợp-openai-sdk-nodejs-python-curl)
7. [Lưu trữ cấu hình bền vững (`data/config.json`)](#7-lưu-trữ-cấu-hình-bền-vững-dataconfigjson)
8. [Tài liệu chuyên sâu](#8-tài-liệu-chuyên-sâu)
9. [Ủng hộ tác giả (Donate)](#9-ủng-hộ-tác-giả-donate)

---

## 1. Điểm nổi bật về kỹ thuật

- **Thuần 100% hệ sinh thái OpenAI REST API**:
  - `POST /v1/chat/completions`: Hỗ trợ đầy đủ cả JSON đồng bộ và `text/event-stream` (SSE) theo thời gian thực.
  - `POST /v1/responses`: Chuẩn OpenAI Responses API thế hệ mới.
  - `GET /v1/models`: Trả về danh mục model thực tế từ upstream được sắp xếp theo thứ bậc năng lực, loại bỏ các cổng alpha nội bộ.
  - Đầy đủ nhóm endpoint mở rộng: `/v1/images/generations`, `/v1/search`, `/v1/embeddings`, `/v1/moderations`, `/v1/audio/*`, `/v1/files*`, `/v1/assistants*`, `/v1/vector_stores`, `/v1/batches`, `/v1/fine_tuning/jobs`.
- **Tự động khám phá & chọn Model Flagship cao nhất theo từng tài khoản**:
  - Khi nạp hoặc kiểm tra tài khoản, hệ thống truy vấn trực tiếp `/backend-api/models` của chính tài khoản đó để xác định danh sách model được mở khoá và đặt model mạnh nhất làm mặc định (`gpt-6-pro` cho gói Pro, `gpt-6-thinking` cho gói Plus/Team, `gpt-6` và `gpt-6-t-mini` cho gói Free).
- **Động cơ Sentinel Handshake & Native SHA3-512 PoW**:
  - Đàm phán tự động 2 pha `/backend-api/sentinel/chat-requirements/prepare` và `/finalize`.
  - Giải bài toán Proof-of-Work `sha3-512` bằng C++ OpenSSL qua `node:crypto` trong khoảng `~2ms`, kết hợp VM giải bytecode Turnstile và giả lập đầy đủ browser headers (`OAI-Device-Id`, `OAI-Client-Version`, `Sec-Ch-Ua`).
- **Bộ lọc Delta đa lượt chống lặp lịch sử (UUID History Tagging)**:
  - Định danh toàn bộ UUID của mảng `messages` đầu vào để loại bỏ triệt để các frame echo lịch sử của upstream và các frame gọi công cụ nội bộ (`recipient !== "all"`), đảm bảo hội thoại nhiều lượt liên tiếp chính xác tuyệt đối.
- **Xoay vòng Account Pool & Tự phục hồi OAuth PKCE**:
  - Cân bằng tải Round-robin giữa các tài khoản `normal`, tự động thử làm mới Access Token qua `auth.openai.com/oauth/token` khi gặp mã `401` hoặc chuyển tiếp ngay sang tài khoản khoẻ tiếp theo trong pool.
- **Lưu trữ JSON cố định không cần cấu hình lại**:
  - Toàn bộ thiết lập máy chủ và giao diện tự động lưu vào `data/config.json`, danh sách tài khoản lưu vào `data/accounts.json` và được giữ nguyên qua mọi lần restart hoặc `npm run build`.

---

## 2. Giao diện Fintech Web Console

Web Console được phục vụ trực tiếp trên cùng cổng của máy chủ (mặc định `http://localhost:3040`), không cần chạy tiến trình frontend riêng.

### Chế độ Sáng & Tối (Light / Dark Fintech Theme)

| Giao diện Sáng (`#2563eb`) | Giao diện Tối (`#60a5fa`) |
| :---: | :---: |
| ![Token Pool Light](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/token-pool-light.png) | ![Token Pool Dark](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/token-pool-dark.png) |

### Chat Playground (`/`) — Hội thoại đa lượt & Kiểm tra SSE Trace

Hỗ trợ hội thoại trực tiếp trên endpoint `POST /v1/chat/completions`, tự động chọn model cao nhất của pool, render đầy đủ Markdown (in đậm, danh sách, code block kèm nút sao chép) và cho phép mở xem trực tiếp dữ liệu raw SSE wire ngay dưới mỗi lượt chat.

![OpenAI Chat Playground](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/chat-playground.png)

### API Lab (`/api-lab`) — Kiểm thử Raw Wire nguyên bản

Hai khung làm việc tách biệt: bên trái cấu hình Method, Endpoint mẫu, bật/tắt luồng SSE và soạn JSON Payload; bên phải hiển thị nguyên bản (100% verbatim) dữ liệu trả về từ máy chủ kèm mã HTTP, độ trễ (`ms`) và dung lượng (`B`).

![API Lab Raw Wire Inspector](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/api-lab.png)

### Nạp Token thông minh & Tối ưu Responsive (`375px` -> `1920px`)

| Hộp thoại nạp Session JSON / JWT / OAuth PKCE | Giao diện Mobile (`390px`) |
| :---: | :---: |
| ![Add Token Modal](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/add-token-modal.png) | ![Mobile Responsive](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/mobile-responsive.png) |

---

## 3. Kiến trúc hệ thống & Luồng xử lý

### Sơ đồ kiến trúc tổng thể

![Kiến trúc tổng thể chatgpt-re](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/arch-overview.png)

<details>
<summary>Xem mã nguồn sơ đồ Mermaid</summary>

```mermaid
flowchart LR
    subgraph Clients["OpenAI Clients & Web Console"]
        SDK["OpenAI SDK (Node / Python / Cursor)"]
        UI["Fintech Web Console (/, /tokens, /api-lab)"]
    end

    subgraph Proxy["chatgpt-re (Fastify 5 / TypeScript)"]
        Auth["Auth Middleware & Config (data/config.json)"]
        Pool["Account Pool & Model Ranker (data/accounts.json)"]
        Proto["Chat Completion & UUID Delta Engine"]
        Sentinel["Sentinel Handshake + SHA3-512 PoW + Turnstile VM"]
    end

    subgraph Upstream["OpenAI / ChatGPT Upstream"]
        Models["GET /backend-api/models"]
        Req["POST /sentinel/chat-requirements/*"]
        Conv["POST /backend-api/conversation"]
        OAuth["POST auth.openai.com/oauth/token"]
    end

    SDK --> Auth
    UI --> Auth
    Auth --> Pool
    Pool <-->|"Khám phá model mở khoá"| Models
    Pool <-->|"Tự làm mới khi 401"| OAuth
    Pool --> Proto
    Proto --> Sentinel
    Sentinel -->|"1. Prepare & Finalize"| Req
    Sentinel -->|"2. Stream SSE"| Conv
```

</details>

### Chu trình xử lý Request, Sentinel PoW và Auto-Failover

![Chu trình xử lý Request và Sentinel PoW](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/arch-sequence.png)

<details>
<summary>Xem mã nguồn Sequence Diagram Mermaid</summary>

```mermaid
sequenceDiagram
    participant C as OpenAI SDK / Web UI
    participant P as Fastify Router & AccountService
    participant S as OpenAIBackendAPI (Sentinel + PoW)
    participant U as chatgpt.com / auth.openai.com

    C->>P: POST /v1/chat/completions (model: "auto" hoặc "gpt-6", stream: true)
    P->>P: Chọn tài khoản Round-Robin & ánh xạ model cao nhất của acc
    P->>S: streamConversation(taggedMessages, resolvedModel)
    S->>U: POST /backend-api/sentinel/chat-requirements/prepare
    U-->>S: seed + difficulty + turnstile.dx
    S->>S: Giải SHA3-512 PoW (~2ms) + Turnstile VM
    S->>U: POST /backend-api/sentinel/chat-requirements/finalize
    U-->>S: sentinel_token
    S->>U: POST /backend-api/conversation (SSE)

    alt Token gặp HTTP 401 ngay lúc kết nối
        U-->>S: HTTP 401 Token Invalidated
        S-->>P: Báo lỗi 401 chưa gửi header SSE
        P->>U: Thử OAuth PKCE Refresh hoặc xoay sang tài khoản kế tiếp
        P->>S: Thực thi lại với tài khoản & model hợp lệ mới
    end

    loop Từng khung SSE từ Upstream
        U-->>S: data: {"message": ...} / delta patch
        S-->>P: Bỏ qua UUID lịch sử, trích xuất delta text mới
        P-->>C: data: {"object":"chat.completion.chunk","choices":[{"delta":{"content":"..."}}]}
    end
    P-->>C: data: [DONE]
```

</details>

---

## 4. Cơ chế tự động chọn Model cao nhất theo tài khoản

Khi thêm tài khoản mới hoặc bấm kiểm tra kết nối, hệ thống đọc trực tiếp trường `versions`, `categories` và `models` từ `/backend-api/models` của tài khoản đó, chấm điểm theo thế hệ và phân khúc năng lực để chọn model mặc định tốt nhất:

| Gói tài khoản ChatGPT | Model mặc định tự chọn (`auto`) | Model mở khoá tiêu biểu trong Pool | Ghi chú định tuyến |
| :--- | :--- | :--- | :--- |
| **Pro / Enterprise** | `gpt-6-pro` | `gpt-6-pro`, `gpt-6-thinking`, `gpt-6`, `o3-pro` | Ưu tiên nhánh `-pro` cao nhất tài khoản mở khoá |
| **Plus / Team** | `gpt-6-thinking` | `gpt-6-thinking`, `gpt-6`, `gpt-6-t-mini`, `gpt-5.6-terra-wm` | Ưu tiên model full reasoning không phải bản mini |
| **Free / Go** | `gpt-6` | `gpt-6`, `gpt-6-t-mini` | `gpt-6` cho tác vụ chung, `gpt-6-t-mini` (262K context) cho suy luận |

Ngoài ra, khi client truyền các tên model cũ của OpenAI SDK, proxy tự động nâng cấp thông minh theo năng lực của tài khoản đang xử lý request:
- `"auto"`, bỏ trống `model`, hoặc `"gpt-4o"`, `"gpt-4-turbo"`, `"gpt-4"` -> ánh xạ lên **model flagship số 1** của tài khoản đó (`gpt-6-pro` / `gpt-6-thinking` / `gpt-6`).
- `"o3"`, `"o1"`, `"o1-preview"` -> ánh xạ lên model **Pro / Thinking full** cao nhất của tài khoản (hoặc model số 1 nếu tài khoản Free).
- `"o3-mini"`, `"o1-mini"` -> ánh xạ lên model **Thinking Mini** (`gpt-6-t-mini`).
- `"gpt-4o-mini"`, `"gpt-3.5-turbo"` -> ánh xạ lên model **Mini** thế hệ mới nhất tài khoản mở khoá (`gpt-6-t-mini` / `gpt-6-mini`).

---

## 5. Khởi động nhanh & Nạp Token 1 chạm

### Bước 1: Clone & Khởi chạy máy chủ

```bash
# 1. Tải mã nguồn & cài đặt dependencies
git clone https://github.com/danieldev23/chatgpt-re.git
cd chatgpt-re
npm install

# 2. Tạo file .env khởi tạo lần đầu (sau đó hệ thống tự lưu vào data/config.json)
cp .env.example .env

# 3. Build TypeScript + Production bundle và chạy máy chủ
npm run build
npm start

# Hoặc chạy chế độ phát triển (tự reload khi sửa mã nguồn):
npm run dev
```

Hoặc khởi chạy bằng **Docker Compose**:

```bash
docker compose up -d --build
```

### Bước 2: Mở Web Console & Nạp tài khoản ChatGPT

1. Mở trình duyệt truy cập `http://localhost:3040/tokens` (hoặc cổng bạn đặt qua biến `PORT`).
2. Dán `CHATGPT2API_AUTH_KEY` vào ô **Master API Key** (hệ thống tự mở khoá ngay khi dán; có thể xoá trống rồi bấm **Lưu khoá** nếu muốn tắt khoá bảo vệ khi chạy máy cá nhân).
3. Trên trình duyệt đã đăng nhập ChatGPT, mở trang [`https://chatgpt.com/api/auth/session`](https://chatgpt.com/api/auth/session) và bấm `Cmd+A` -> `Cmd+C` (hoặc lưu thành tệp `session.json`).
4. Quay lại trang **Token Pool**, bấm nút **Dán nhanh** (hoặc kéo thả tệp `session.json` vào khung). Hệ thống tự bóc tách JWT, xác thực live với máy chủ OpenAI và đồng bộ model cao nhất của tài khoản!

> Hỗ trợ nạp đa định dạng trong cùng 1 ô: toàn bộ nội dung trang `/api/auth/session`, tệp `session.json`, mảng `accounts.json`, chuỗi JWT `eyJ...`, lệnh `cURL` chứa header `Authorization: Bearer eyJ...`, chuỗi `access_token|refresh_token`, hoặc đăng nhập qua luồng **OAuth PKCE**.

---

## 6. Tích hợp OpenAI SDK (Node.js, Python, cURL)

Chỉ cần trỏ `baseURL` / `base_url` của thư viện OpenAI chính thức về `http://localhost:3040/v1` và dùng `Master API Key` (hoặc chuỗi bất kỳ nếu bạn đã tắt khoá bảo vệ trong `data/config.json`).

### Node.js / TypeScript (`openai` SDK chính thức)

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "http://localhost:3040/v1",
  apiKey: "chatgpt2api_secret_key_change_me",
});

// Tự động dùng model cao nhất của tài khoản trong pool (hoặc truyền rõ "gpt-6", "gpt-6-t-mini")
const stream = await client.chat.completions.create({
  model: "gpt-6",
  stream: true,
  messages: [
    { role: "system", content: "Trả lời ngắn gọn, chính xác về mặt kỹ thuật." },
    { role: "user", content: "Giải thích cơ chế SHA3-512 Proof-of-Work." },
  ],
});

for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content || "");
}
```

### Python (`openai` SDK chính thức)

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:3040/v1",
    api_key="chatgpt2api_secret_key_change_me",
)

response = client.chat.completions.create(
    model="auto",  # Tự chọn gpt-6-pro / gpt-6-thinking / gpt-6 tuỳ tài khoản
    messages=[
        {"role": "user", "content": "Phân biệt RS256 và ES256 trong JWT."}
    ],
)

print(response.model, "->", response.choices[0].message.content)
```

### cURL (Streaming SSE & Non-streaming)

```bash
# Gọi Streaming SSE theo thời gian thực
curl -N -X POST "http://localhost:3040/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer chatgpt2api_secret_key_change_me" \
  -d '{
    "model": "gpt-6",
    "stream": true,
    "messages": [
      { "role": "user", "content": "Viết hàm kiểm tra hạn exp của JWT bằng TypeScript." }
    ]
  }'
```

### Tích hợp Cursor, Continue.dev, OpenWebUI, LobeChat

- **OpenAI API Base URL**: `http://localhost:3040/v1` (hoặc `https://api.yourdomain.com/v1` khi triển khai VPS)
- **API Key**: Giá trị `auth_key` đang lưu trong `data/config.json`
- **Model ID**: `gpt-6`, `gpt-6-t-mini`, `gpt-6-thinking`, `gpt-6-pro`, hoặc `auto`

---

## 7. Lưu trữ cấu hình bền vững (`data/config.json`)

Ngay ở lần chạy đầu tiên, máy chủ khởi tạo tệp `data/config.json` từ `.env`. Từ đó về sau, mọi thao tác chỉnh sửa trên giao diện Web Console (**Master API Key**, **Model mặc định**, **Upstream Proxy**, **System Prompt**, **Streaming SSE**, **Giao diện Sáng/Tối**) đều được ghi thẳng xuống `data/config.json`:

```json
{
  "auth_key": "chatgpt2api_secret_key_change_me",
  "proxy_url": "",
  "default_model": "auto",
  "system_prompt": "",
  "stream": true,
  "theme": "light",
  "sidebar_collapsed": false,
  "updated_at": "2026-12-13T08:30:00.000Z"
}
```

| Trường trong `data/config.json` | Biến `.env` khởi tạo | Mặc định | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `auth_key` | `CHATGPT2API_AUTH_KEY` | `chatgpt2api_secret_key_change_me` | Khoá bảo vệ `/v1/*` và `/api/*`. Đặt `""` để tắt yêu cầu khoá khi chạy nội bộ |
| `proxy_url` | `PROXY_URL` | `""` | Proxy outbound (`http://`, `https://`, `socks5://`) khi IP VPS bị Cloudflare chặn |
| `default_model` | *(Web UI / API)* | `"auto"` | `"auto"` tự chọn model cao nhất của từng tài khoản, hoặc ghim cố định một slug OpenAI |
| `system_prompt` | *(Web UI / API)* | `""` | Chỉ dẫn hệ thống mặc định cho Chat Playground |
| `stream` | *(Web UI / API)* | `true` | Bật/tắt chế độ đọc luồng SSE mặc định trên Playground |
| `theme` | *(Web UI / API)* | `"system"` | Giao diện mặc định (`"light"`, `"dark"`, `"system"`) |

> Cả hai tệp `data/config.json` và `data/accounts.json` đều nằm trong `.gitignore` (không bao giờ bị đẩy nhầm lên Git) và được script `npm run build` bảo toàn nguyên vẹn khi biên dịch bản `production/`.

---

## 8. Tài liệu chuyên sâu

- **[DEPLOYMENT.md](DEPLOYMENT.md)**: Hướng dẫn triển khai chi tiết trên Local, Docker Compose, VPS Bare-Metal PM2 Cluster, cấu hình Nginx tắt buffering cho SSE (`proxy_buffering off`) và thiết lập Cloudflare WARP / SOCKS5 vượt lỗi `403`.
- **[docs/API.md](docs/API.md)**: Đặc tả kỹ thuật toàn bộ REST API chuẩn OpenAI (`/v1/*`), API quản trị Account Pool (`/api/accounts*`), API cấu hình (`/api/settings`) và cấu trúc JSON lưu trữ.

---

## 9. Ủng hộ tác giả (Donate)

Nếu dự án này hữu ích cho hệ thống hoặc công việc nghiên cứu của bạn, hãy mời tác giả một ly cà phê để tiếp tục duy trì và cập nhật các thuật toán reverse mới nhất:

<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/donate.jpg" alt="Donate QR Code - Đặng Quốc Huy" width="300" />
  <p>
    <b>Chủ tài khoản:</b> ĐẶNG QUỐC HUY<br/>
    <b>Hỗ trợ thanh toán:</b> MoMo · VietQR · Napas 247
  </p>
</div>

---

## License

Phát hành theo giấy phép MIT. Phát triển bởi [Danieldev](https://github.com/danieldev23).
