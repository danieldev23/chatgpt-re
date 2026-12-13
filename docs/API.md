# Đặc Tả Kỹ Thuật REST API & Giao Thức (chatgpt-re)

Tài liệu tham chiếu chi tiết toàn bộ REST Endpoint, quy tắc xác thực, bảng ánh xạ model theo tài khoản, định dạng khung dữ liệu SSE và lược đồ lưu trữ JSON của **chatgpt-re**.

![API Lab Wire Output](https://cdn.jsdelivr.net/gh/danieldev23/chatgpt-re@ecbb78d/assets/docs/api-lab.png)

---

## 1. Cơ chế Xác thực (Authentication)

Khi trường `auth_key` trong `data/config.json` khác rỗng, mọi request tới nhóm `/v1/*` và `/api/*` đều phải đính kèm khoá qua một trong hai header chuẩn:

```http
Authorization: Bearer <MASTER_API_KEY>
```
hoặc:
```http
x-api-key: <MASTER_API_KEY>
```

- Nếu đặt `"auth_key": ""` trong `data/config.json` (hoặc để trống ô **Master API Key** trên trang `/tokens` rồi bấm **Lưu khoá**), máy chủ chuyển sang chế độ mở nội bộ (không yêu cầu header xác thực).
- Các route giao diện tĩnh (`/`, `/tokens`, `/api-lab`, `/styles.css`, `/app.js`, `/favicon.svg`) và `/health`, `/version` luôn truy cập công khai để trình duyệt tải giao diện quản trị.

---

## 2. Nhóm Endpoint Chuẩn OpenAI (`/v1/*`)

### 2.1 Tổng hợp các Route OpenAI hỗ trợ

| Method | Đường dẫn | Mô tả kỹ thuật |
| :--- | :--- | :--- |
| `GET` | `/v1/models` | Khám phá danh mục model trực tiếp từ tài khoản đang hoạt động, xếp model mở khoá cao nhất lên đầu |
| `POST` | `/v1/chat/completions` | Hội thoại đa lượt chuẩn OpenAI (`stream: false` JSON hoặc `stream: true` SSE `chat.completion.chunk`) |
| `POST` | `/v1/responses` | Chuẩn OpenAI Responses API (`object: "response"`, mảng `output` chứa `output_text`) |
| `POST` | `/v1/completions` | Chuẩn Legacy Text Completions (`prompt` chuỗi hoặc mảng chuỗi) |
| `POST` | `/v1/search` | Truy vấn tìm kiếm thông tin thông qua cầu nối hội thoại ChatGPT |
| `POST` | `/v1/images/generations` | Tạo ảnh qua mô hình tạo ảnh trên ChatGPT (`gpt-image-2` / `dall-e-3`) |
| `POST` | `/v1/images/edits` | Chỉnh sửa ảnh theo `prompt` (`multipart/form-data` hoặc JSON) |
| `POST` | `/v1/embeddings` | Sinh vector embedding tương thích định dạng OpenAI Embeddings |
| `POST` | `/v1/moderations` | Kiểm tra phân loại an toàn nội dung chuẩn OpenAI Moderations |
| `POST` | `/v1/audio/speech` | Chuyển văn bản thành âm thanh (`audio/mpeg`) |
| `POST` | `/v1/audio/transcriptions` | Nhận diện giọng nói từ tệp tải lên (`multipart/form-data`) |
| `POST` | `/v1/audio/translations` | Dịch âm thanh tải lên sang văn bản |
| `GET` / `POST` | `/v1/files` | Liệt kê và tải tệp lên kho lưu trữ cục bộ (`data/uploads`) |
| `GET` / `DELETE` | `/v1/files/:file_id` | Xem thông tin hoặc xoá tệp theo `file_id` |
| `GET` | `/v1/files/:file_id/content` | Tải nội dung nhị phân nguyên bản của tệp |
| `GET` / `POST` / `DELETE` | `/v1/assistants*` | Quản lý đối tượng Assistants tương thích SDK OpenAI |
| `GET` / `POST` | `/v1/vector_stores` | Quản lý Vector Stores tương thích SDK OpenAI |
| `GET` / `POST` | `/v1/batches` | Quản lý Batch Jobs tương thích SDK OpenAI |
| `GET` / `POST` | `/v1/fine_tuning/jobs` | Quản lý Fine-Tuning Jobs tương thích SDK OpenAI |

---

### 2.2 Chi tiết `GET /v1/models`

Truy vấn trực tiếp `/backend-api/models?history_and_training_disabled=false` bằng tài khoản khả dụng trong pool, lọc bỏ toàn bộ ID thuộc `internal_groups` (`chatgpt_alpha_*`), chấm điểm năng lực và trả về danh sách chuẩn OpenAI:

```json
{
  "object": "list",
  "data": [
    {
      "id": "gpt-6",
      "object": "model",
      "created": 1797151079,
      "owned_by": "openai"
    },
    {
      "id": "gpt-6-t-mini",
      "object": "model",
      "created": 1797151079,
      "owned_by": "openai"
    },
    {
      "id": "gpt-5.6-terra-wm",
      "object": "model",
      "created": 1797151079,
      "owned_by": "chatgpt"
    }
  ]
}
```

---

### 2.3 Chi tiết `POST /v1/chat/completions`

#### Request Body

```json
{
  "model": "auto",
  "stream": true,
  "messages": [
    { "role": "system", "content": "Trả lời ngắn gọn, chính xác." },
    { "role": "user", "content": "Alo" },
    { "role": "assistant", "content": "Chào bạn, tôi có thể giúp gì?" },
    { "role": "user", "content": "Giải thích RS256 trong 2 câu." }
  ]
}
```

- **`model`** *(tuỳ chọn)*: Nếu bỏ trống hoặc truyền `"auto"` / `"default"` / `"best"`, máy chủ kiểm tra `default_model` trong `data/config.json`. Khi `default_model === "auto"`, hệ thống lấy `default_model_slug` cao nhất của chính tài khoản được chọn xử lý lượt gọi đó.
- **`messages`**: Hỗ trợ cả `content` dạng `string` và mảng đa phương thức `Array<{ type: "text", text: string }>`. Toàn bộ phần tử lịch sử được gán UUID riêng để bộ giải mã luồng `streamConversationDeltas` lọc bỏ tuyệt đối các frame echo lịch sử từ upstream.

#### Phản hồi khi `stream: false`

```json
{
  "id": "chatcmpl-46966047aadf4a5c8f373a61db8ad08c",
  "object": "chat.completion",
  "created": 1797150496,
  "model": "gpt-6",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "RS256 là thuật toán ký JWT bất đối xứng dùng RSA kết hợp băm SHA-256..."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 38,
    "completion_tokens": 42,
    "total_tokens": 80
  }
}
```

#### Phản hồi khi `stream: true` (`Content-Type: text/event-stream; charset=utf-8`)

```text
data: {"id":"chatcmpl-64633d82","object":"chat.completion.chunk","created":1797150590,"model":"gpt-6","choices":[{"index":0,"delta":{"role":"assistant","content":"RS256"},"finish_reason":null}]}

data: {"id":"chatcmpl-64633d82","object":"chat.completion.chunk","created":1797150590,"model":"gpt-6","choices":[{"index":0,"delta":{"content":" là thuật toán..."},"finish_reason":null}]}

data: {"id":"chatcmpl-64633d82","object":"chat.completion.chunk","created":1797150591,"model":"gpt-6","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
```

---

## 3. Nhóm Endpoint Quản Trị Pool & Cấu Hình (`/api/*`)

### 3.1 Quản lý cấu hình bền vững (`data/config.json`)

#### `GET /api/settings`
Đọc toàn bộ cấu hình hiện hành từ `data/config.json`:

```json
{
  "config": {
    "port": 3040,
    "storage_backend": "json",
    "config_file": "data/config.json",
    "accounts_file": "data/accounts.json",
    "has_auth_key": true,
    "auth_key": "chatgpt2api_secret_key_change_me",
    "has_proxy": false,
    "proxy_url": "",
    "default_model": "auto",
    "system_prompt": "",
    "stream": true,
    "theme": "light",
    "sidebar_collapsed": false,
    "version": "1.0.0"
  }
}
```

#### `PATCH /api/settings`
Cập nhật một hoặc nhiều trường cấu hình và lưu xuống `data/config.json` ngay lập tức:

```bash
curl -X PATCH "http://localhost:3040/api/settings" \
  -H "Authorization: Bearer chatgpt2api_secret_key_change_me" \
  -H "Content-Type: application/json" \
  -d '{
    "proxy_url": "socks5://127.0.0.1:40000",
    "default_model": "auto",
    "theme": "dark"
  }'
```

---

### 3.2 Quản lý tài khoản trong Pool (`data/accounts.json`)

| Method | Đường dẫn | Chức năng |
| :--- | :--- | :--- |
| `GET` | `/api/accounts` | Trả về `total`, `best_default_model` của cả pool và danh sách tài khoản (token đã che giữa) |
| `POST` | `/api/accounts` | Thêm hoặc cập nhật tài khoản (nhận `tokens[]`, `refresh_tokens[]`, `accounts[]`, hoặc `session`), tự khử trùng lặp theo `email`/`user_id` và tự đồng bộ `available_models` |
| `PATCH` | `/api/accounts/:id` | Bật/tắt xoay vòng (`status: "normal" \| "disabled"`), sửa `proxy`, `refresh_token`, `email` |
| `DELETE` | `/api/accounts` | Xoá tài khoản khỏi pool theo mảng `ids[]` (SHA-256 16 ký tự) hoặc `tokens[]` |
| `POST` | `/api/accounts/test` | Gọi live `/backend-api/me`, `/backend-api/conversation/init` và `/backend-api/models` để xác thực token và cập nhật model cao nhất |
| `POST` | `/api/accounts/refresh` | Làm mới Access Token qua OAuth PKCE cho một số `ids[]` hoặc toàn bộ pool |
| `GET` | `/api/accounts/status` | Thống kê nhanh số lượng `total`, `normal`, `limited`, `error`, `disabled` |
| `POST` | `/api/accounts/oauth/start` | Khởi tạo phiên đăng nhập OAuth PKCE, trả về `session_id` và `authorize_url` |
| `POST` | `/api/accounts/oauth/finish` | Đổi `callback` URL hoặc mã `code` sang cặp `access_token` + `refresh_token` và lưu vào pool |

#### Ví dụ `POST /api/accounts` hỗ trợ đa định dạng

```json
{
  "accounts": [
    {
      "access_token": "eyJhbGciOiJSUzI1NiIs...",
      "refresh_token": "rt_optional_refresh_token",
      "proxy": "http://127.0.0.1:7890"
    }
  ]
}
```

Hoặc truyền trực tiếp đối tượng `session` lấy từ `https://chatgpt.com/api/auth/session`:

```json
{
  "session": {
    "accessToken": "eyJhbGciOiJSUzI1NiIs...",
    "sessionToken": "eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIn0..",
    "user": { "email": "dev@example.com", "id": "user-xxx" },
    "account": { "planType": "plus" }
  }
}
```

---

## 4. Thuật toán Chấm điểm & Xếp hạng Model (`scoreUpstreamModel`)

Hàm `scoreUpstreamModel(slug, meta)` trong `src/services/openai-backend.service.ts` tính điểm cho từng model được mở khoá của tài khoản dựa trên hai thành phần:

1. **Điểm thế hệ (`genScore`)**:
   - Họ `gpt-<major>.<minor>`: `major * 100 + minor * 10` (ví dụ `gpt-6` -> `600`, `gpt-5.6` -> `560`, `gpt-5` -> `500`).
   - Nhánh chuyên biệt: `research` -> `520`, `o4` -> `480`, `o3` -> `450`, `o1` -> `380`.
2. **Điểm phân khúc (`tierBonus`)**:
   - Bản `-pro` full (`gpt-6-pro`, `o3-pro`): **`+45`**
   - Bản suy luận full không phải mini (`reasoning_type === "reasoning"` hoặc `-thinking` / `-t`, ví dụ `gpt-6-thinking`): **`+35`**
   - Bản flagship đa năng không phải mini (`gpt-6`): **`+25`**
   - Bản suy luận mini (`gpt-6-t-mini` — 262K context): **`+15`**
   - Bản mini tiêu chuẩn (`gpt-6-mini`): **`+5`** (`mini-mini`: `+2`)

Nhờ cơ chế này, khi thế hệ model mới xuất hiện trên tài khoản của bạn, hệ thống tự động nhận diện và ưu tiên model cao nhất mà không cần sửa mã nguồn cứng.
