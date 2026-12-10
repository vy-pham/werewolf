# Werewolf Online

Game Ma Sói online cho **Web** và **Mobile**: voice chat theo phase, game engine tự động (không cần quản trò), phụ đề và dịch đa ngôn ngữ bằng AI.

**Chơi thử:** https://werewolf.phamgiavy.com (cần ít nhất 6 người; bản demo tắt voice chat và phụ đề AI).

## Hình ảnh

Ảnh chụp từ một ván 8 người chơi thật trên trình duyệt (chạy local bằng `pnpm dev:local`).

### Vào game

Đăng nhập khách chỉ cần biệt danh (hoặc Google). Giao diện tiếng Việt / tiếng Anh, tự chọn theo trình duyệt.

![Trang chủ](docs/images/home.png)

### Phòng chờ và cài đặt của chủ phòng

- **Phòng chờ:** mã phòng 6 ký tự, link mời, danh sách người chơi (tối đa 16), trạng thái sẵn sàng, mời ra, chat sảnh và voice sảnh.
- **Chủ phòng chỉnh luật trước khi bắt đầu:**
  - phù thủy tự cứu, bảo vệ tự bảo vệ;
  - đêm đầu không cắn, công khai vai khi chết, bỏ phiếu lại khi hòa;
  - bật voice và phụ đề AI;
  - thời gian từng phase;
  - bộ vai tự chỉnh, gồm 10 vai.

![Phòng chờ](docs/images/room.png)

### Ban đêm

**Sói chọn con mồi**

- Bầy sói thấy nhau và thấy phiếu cắn của đồng đội (🐺 × 1).
- Bầy sói có kênh chat và voice riêng, chỉ mở ở bước đêm của sói.

**Tiên tri soi**

- Tiên tri xem lại những gì đã soi.
- Người khác không bao giờ thấy vai của ai: server chỉ gửi cho mỗi người đúng phần họ được biết.

| Sói chọn mồi (điện thoại)          | Tiên tri xem kết quả soi                |
| ---------------------------------- | --------------------------------------- |
| ![Sói](docs/images/night-wolf.png) | ![Tiên tri](docs/images/night-seer.png) |

### Ban ngày: thảo luận theo lượt và bỏ phiếu

**Thảo luận**

- Mỗi lúc chỉ có **một người nói**: đến lượt thì được bật mic và chat, nói xong bấm "Tôi nói xong".
- Server cấp và thu quyền voice/chat theo từng lượt.

**Bỏ phiếu**

- Bỏ phiếu kín.
- Phần diễn biến ghi lại ai đã chết.

![Thảo luận](docs/images/discussion.png)

| Bỏ phiếu (điện thoại)             | Đang nói trên điện thoại          |
| --------------------------------- | --------------------------------- |
| ![Bỏ phiếu](docs/images/vote.png) | ![Mobile](docs/images/mobile.png) |

### Kết thúc, báo cáo và thống kê

- **Kết quả:** công khai vai của mọi người.
- **Báo cáo:** báo cáo người chơi trong 24 giờ sau trận. Bằng chứng (chat, phụ đề) được sao lưu kèm báo cáo.
- **Thống kê:** trang chủ có thống kê cá nhân (số trận, tỉ lệ thắng theo vai) và danh sách trận gần đây.

| Kết quả                               | Báo cáo người chơi                 |
| ------------------------------------- | ---------------------------------- |
| ![Kết quả](docs/images/game-over.png) | ![Báo cáo](docs/images/report.png) |

![Thống kê và trận gần đây](docs/images/home-stats.png)

## Tài liệu

1. [BRD](docs/01-brd.md): mục tiêu, phạm vi, release
2. [Requirements](docs/02-requirements.md): yêu cầu functional và non-functional
3. [Technical Design](docs/03-technical-design.md): kiến trúc, stack, database, realtime, voice, AI
4. [Game Rules](docs/04-game-rules.md): luật chơi chuẩn cho engine

## Stack

| Phần      | Công nghệ                                                                 |
| --------- | ------------------------------------------------------------------------- |
| Monorepo  | pnpm workspaces, Turborepo, TypeScript, Biome, Vitest                     |
| Backend   | Node.js, Fastify, Socket.IO, Mongoose (MongoDB), Zod (không dùng Redis)   |
| Web       | Vite, React, TanStack Router/Query, Zustand, Tailwind                     |
| Mobile    | Expo, Expo Router                                                         |
| Voice     | LiveKit Cloud (WebRTC SFU)                                                |
| Deploy    | VPS: Docker (server + MongoDB), nginx (web), GitHub Actions; EAS (mobile) |
| AI phụ đề | Python worker: faster-whisper (STT) + NLLB-200 (dịch), LiveKit rtc, uv    |

## Cấu trúc

```
apps/server         Fastify + Socket.IO + Mongoose
apps/web            Vite + React
apps/mobile         Expo + Expo Router
apps/captions       Worker Python: phụ đề + dịch (uv, không thuộc pnpm workspace)
packages/shared     Zod schemas, types, hằng số, socket contract
packages/game-engine Luật chơi (pure TS)
packages/client-core Logic client dùng chung cho web + mobile
packages/i18n       Bản dịch en / vi
infra/              docker-compose cho dev (Mongo replica set + LiveKit)
```

## Chạy local

Yêu cầu: **Node ≥ 22.13** (khuyên dùng 24, xem `.nvmrc`), pnpm 10, Docker Desktop.

```bash
pnpm install
pnpm dev:local         # KHÔNG cần Docker: server + MongoDB trong bộ nhớ + web (:5173)
pnpm infra:up          # Docker: Mongo (rs0) + LiveKit dev — cần cho voice chat
# tạo apps/server/.env theo bảng bên dưới
pnpm dev               # server :4000 + web :5173
pnpm dev:mobile        # Expo (Metro)
```

Kiểm tra: `pnpm lint`, `pnpm typecheck`, `pnpm test`. Test của server dùng MongoDB chạy trong bộ nhớ (`mongodb-memory-server`), không cần Docker; lần chạy đầu sẽ tải binary MongoDB.

> **Windows:** mở repo bằng đường dẫn có ký tự ổ đĩa **viết hoa** (`D:\...`). Nếu dùng `d:\...`, Metro (Expo) sẽ không resolve được các package `@werewolf/*`.

### Biến môi trường của server (`apps/server/.env`)

| Biến                                                     | Ví dụ dev                                                                          |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `PORT`                                                   | `4000`                                                                             |
| `MONGO_URI`                                              | `mongodb://localhost:27017/werewolf?replicaSet=rs0&directConnection=true`          |
| `CORS_ORIGINS`                                           | `http://localhost:5173` (cách nhau bằng dấu phẩy)                                  |
| `JWT_SECRET`                                             | chuỗi ngẫu nhiên ≥ 32 ký tự                                                        |
| `LIVEKIT_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | `ws://localhost:7880` / `devkey` / `secret` (không đặt = tắt voice chat và phụ đề) |
| `GOOGLE_CLIENT_IDS`                                      | client ID OAuth của web, iOS, Android (cách nhau bằng dấu phẩy)                    |
| `LOG_LEVEL`                                              | `info`                                                                             |
| `TRUST_PROXY`                                            | `1` khi chạy sau proxy (nginx), để giới hạn tần suất theo IP thật                  |
| `CAPTIONS_SECRET`                                        | chuỗi ≥ 16 ký tự, trùng với worker phụ đề (không đặt = tắt phụ đề)                 |

Web: `VITE_API_URL` (mặc định `http://localhost:4000`), `VITE_VOICE=0` để ẩn voice chat và phụ đề (bản deploy không có LiveKit). Mobile: `EXPO_PUBLIC_API_URL` (dev tự lấy IP máy đang chạy Metro).

### Phụ đề AI (`apps/captions`)

Cần [uv](https://docs.astral.sh/uv/) (tự cài Python 3.12). Lần chạy đầu tải khoảng 1 GB model (whisper `small` + NLLB-600M) vào cache Hugging Face.

```bash
pnpm infra:up          # LiveKit
pnpm dev:local         # server (secret dev: dev-captions-secret)
pnpm captions:dev      # worker phụ đề
pnpm captions:test     # test Python (không cần model)
# thử 1 file audio, không cần server:
uv run --project apps/captions werewolf-captions try path/to/audio.wav
# e2e thật (LiveKit + worker + 2 trình duyệt, mic giả phát file tiếng Anh, người nghe đọc tiếng Việt):
CAPTIONS_E2E=1 pnpm --filter @werewolf/web e2e captions
```

Chủ phòng bật **Phụ đề & dịch bằng AI** trong cài đặt phòng; mỗi người chọn ngôn ngữ phụ đề ở thanh CC. Env của worker: `SERVER_URL`, `CAPTIONS_SECRET`, `WHISPER_MODEL`, `DEVICE` (`auto|cpu|cuda`), `TRANSLATOR` (`nllb|none`), `CAPTION_LANGS` (xem `docs/03-technical-design.md` §7). Production: Render Background Worker build từ `apps/captions/Dockerfile`, **chỉ chạy 1 instance**.

### Chạy app trên điện thoại Android (dev build)

App dùng module native (LiveKit) nên **không chạy trên Expo Go**, cần cài bản dev build một lần:

1. Đăng nhập Expo (chỉ lần đầu): `cd apps/mobile && npx eas-cli@latest login`
2. Build APK dev trên cloud của Expo: `npx eas-cli@latest build --profile development --platform android`. Lần đầu EAS sẽ hỏi tạo project và keystore, cứ chọn mặc định. Build xong, mở link EAS in ra trên điện thoại để tải và cài APK.
3. Điện thoại và máy tính **cùng Wi-Fi**. Tìm IP LAN của máy tính (`ipconfig`, ví dụ `192.168.1.10`), rồi chạy:

   ```bash
   LIVEKIT_NODE_IP=192.168.1.10 pnpm infra:up   # LiveKit quảng bá IP LAN cho điện thoại
   LIVEKIT_URL=ws://192.168.1.10:7880 pnpm dev:local
   pnpm dev:mobile                               # Metro; mở app dev build và chọn server này
   ```

   Trên PowerShell, đặt biến môi trường bằng `$env:LIVEKIT_NODE_IP='192.168.1.10'` trước lệnh.
4. Mở cổng trên Windows Firewall cho mạng Private: TCP 4000, 7880, 7881, 8081 và UDP 7882.

Chỉ cần build lại APK khi thêm hoặc đổi module native; đổi code JS thì Metro tự tải lại.

## Trạng thái

- ✅ M0: monorepo, tooling, CI, khung server / web / mobile / shared / game-engine / i18n
- ✅ M1: game engine đủ 6 vai, lọc thông tin theo người xem, quyền voice theo phase + nói theo lượt (94 test, coverage ~98%)
- ✅ M2: backend core: đăng nhập khách + Google, phòng, game qua Socket.IO, timer có khôi phục khi restart, chat theo lượt, reconnect (22 test tích hợp)
- ✅ M3: web MVP: đăng nhập, sảnh, phòng chờ, màn chơi, chat theo lượt, kết quả; test Playwright 8 trình duyệt chơi hết một trận
- ✅ M4: voice chat (LiveKit) cho web: quyền nói/nghe do server cấp theo phase; đã test với LiveKit thật (sói thì thầm ban đêm, ban ngày chỉ một người nói)
- ✅ M5: app mobile (Expo) ngang bằng web: đăng nhập khách, sảnh, phòng, màn chơi, chat, voice LiveKit native; logic client dùng chung qua `packages/client-core`; test Playwright cho host dùng app mobile chơi cùng 5 người web. Voice trên điện thoại thật cần bản dev build (xem phần trên)
- ✅ M6: phụ đề AI + dịch vi↔en: worker Python (faster-whisper + NLLB), server quyết định ai đọc được phụ đề theo đúng quyền nghe voice (sói chỉ sói đọc), transcript lưu 24 giờ, thanh CC trên web + mobile. Đã test e2e với LiveKit thật. Chưa có: dịch chat chữ
- ✅ M7 (phần code): 4 vai mới (Cupid + phe cặp đôi, Sói đầu đàn, Kẻ ngốc, Già làng), báo cáo người chơi trong 24 giờ kèm bằng chứng, thống kê cá nhân, trên web + mobile. Test Playwright: 6 trình duyệt chơi với bộ vai mới, báo cáo và xem thống kê
- ✅ Deploy demo trên VPS (Singapore): server và MongoDB chạy Docker, web tĩnh qua nginx + HTTPS (certbot); `.github/workflows/deploy.yml` build trên GitHub Actions rồi đẩy image qua SSH. Voice chat và phụ đề tắt (`VITE_VOICE=0`, không đặt biến LiveKit)
- ⏭️ Beta thật: đạt tiêu chí BRD §8 (20 trận beta, 12 người web + mobile, voice ổn định); bật voice với LiveKit Cloud
