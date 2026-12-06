# 🔥❄️ Băng và Lửa – Bubu & Dudu

Game phiêu lưu đi cảnh 2 người chơi online trên trình duyệt. **Dudu 🔥** và **Bubu ❄️** cùng vượt hang pha lê: giúp nhau bấm nút, gạt cần, nhặt ngọc rồi cùng về cửa của mình.

- **Frontend:** React + Vite + TypeScript, vẽ bằng Canvas, host miễn phí trên **GitHub Pages**
- **Server realtime:** Cloudflare Workers + Durable Objects (WebSocket), dùng **gói Free**
- **Chi phí: 0đ**

## Luật chơi

- **Dudu 🔥** lội được **dung nham** (cam), **Bubu ❄️** lội được **nước băng** (xanh dương). Rơi nhầm hồ của người kia, hoặc rơi vào **hồ độc** (xanh lá), là cả hai phải chơi lại màn. Chỉ tính khi **giữa người** rơi vào hồ: chạm mép, đáp hụt nửa bàn chân vẫn không sao.
- **Nút bấm:** đứng lên thì cửa trượt mở / thang máy chạy, bước ra thì trở lại. Nút có màu giống cửa hay thang máy nó điều khiển.
- **Cần gạt:** chạy qua sang phải để bật, chạy qua sang trái để tắt.
- **Ngọc:** mỗi người chỉ nhặt được ngọc cùng màu với mình.
- Cả hai cùng đứng ở **cửa của mình** (cửa có biểu tượng 🔥 / ❄️) là qua màn.
- ⭐ qua màn · ⭐ nhặt hết ngọc · ⭐ về đích trong thời gian quy định. Tất cả các màn đều mở sẵn, chủ phòng chọn màn nào cũng được trong phòng chờ.
- **99 màn** chia 4 mức: 🌱 **Dễ** (10 màn, làm quen hồ, nút, cần gạt, thang máy) · 🌿 **Trung bình** (10 màn, giữ nút / chở nhau) · 🔥 **Khó** (55 màn) · 💀 **Siêu khó** (24 màn). Màn khó là khó ở **cách nghĩ** — thứ tự gạt cần, ai đứng nút, ai đi trước, cửa / thang máy "ngược" (bật thì đóng, tắt thì mở) — chứ không phải nhảy khó.
- Kẹt rồi? Bấm **🔄** để cả hai chơi lại màn từ đầu.
- Có thể "nói" bằng emoji: bong bóng hiện trên đầu nhân vật.

| | Bàn phím | Điện thoại |
|---|---|---|
| Chạy | `←` `→` hoặc `A` `D` | ◀ ▶ (trượt ngón qua lại được) |
| Nhảy | `↑` `W` hoặc `Space` (giữ lâu nhảy cao hơn) | nút ⤒ |

## Chơi trên điện thoại

- Bấm **🔄 Xoay ngang** (nên chơi nằm ngang):
  - **Android (Chrome):** game bật toàn màn hình và khoá màn hình nằm ngang.
  - **iPhone (Safari không cho khoá hướng):** game tự xoay giao diện 90°, bạn chỉ cần cầm ngang điện thoại.
- Nằm ngang: **◀ ▶ ở bên trái**, **nút nhảy ⤒ ở bên phải**, bản đồ ở giữa không bị nút che. Nút 🚪 🔊 🏠 😀 🔍 nằm phía trên 2 cột nút.
- Cầm dọc: nút điều khiển nằm dưới bản đồ.
- **🔍 Phóng to:** camera bám theo nhân vật của mình cho dễ nhìn (điện thoại bật sẵn). Người kia ra khỏi khung hình thì có chấm 🔥 / ❄️ ở mép chỉ hướng. Bấm 🗺️ để xem cả bản đồ.
- Chạm nút nhảy dù rất nhanh vẫn nhảy gần hết độ cao; bấm nhảy hơi trễ ở mép hồ vẫn tính.
- Lúc đang chơi, trang không cuộn và màn hình không tự tắt. Xoay máy giữa chừng không bị mất vị trí.
- iPhone: bấm Chia sẻ → **Thêm vào MH chính** để chơi toàn màn hình, không có thanh địa chỉ.

## Ảnh Bubu / Dudu

Bỏ ảnh vào 2 thư mục (png / jpg / webp / gif / avif):

```
bang-lua/dudu/   ← ảnh Dudu (lửa)
bang-lua/bubu/   ← ảnh Bubu (băng)
```

- **PNG nền trong suốt** là đẹp nhất. Ảnh **JPG nền trắng / nền một màu** cũng được, game tự xoá nền. Ảnh có nền cảnh vật không tách được thì bị bỏ qua.
- Chủ phòng mặc định là **Dudu**, người vào sau là **Bubu**. Chủ phòng bấm **⇄** để đổi nhân vật cho nhau. Nếu có nhiều ảnh, mỗi người chọn ảnh của mình trong phòng chờ.
- Thư mục còn trống thì game vẽ gấu bằng code.
- Chạy local: thêm / xoá ảnh xong thì **tắt và chạy lại** `start.bat` để Vite nhận ảnh mới.

## Chạy trên máy

Cần **Node.js 20+**. Bấm đúp `start.bat`, hoặc:

```bash
npm install
npm run dev
```

Mở http://localhost:5178 (server socket chạy ở cổng 8791). Muốn thử 2 người trên một máy thì mở 2 tab.

```bash
npm test                 # unit test (vật lý, phòng chơi, kiểm tra các màn đi được)
npm run typecheck        # kiểm tra kiểu TypeScript
```

## Cấu trúc

```
bang-lua/
├── bubu/, dudu/          ảnh nhân vật
├── client/src/
│   ├── components/       Home, Lobby (chọn nhân vật + màn), Field (canvas), TouchPad, Hud, Overlays, GameOver
│   └── lib/              world.ts (mô phỏng nhân vật mình + nội suy người kia), draw.ts (vẽ màn),
│                         input.ts (bàn phím), useGame.ts (state + kết nối), sprites.ts (ảnh + xoá nền), sfx.ts
├── server/src/
│   ├── index.ts          Worker + Durable Object "Room"
│   └── game.ts           phòng chơi: ngọc, nút, cần gạt, cửa trượt, thua / qua màn, sao
├── shared/
│   ├── protocol.ts       giao thức + thông số game
│   ├── levelKit.ts       Builder vẽ màn (40 × 24 ô) + khung toà nhà nhiều tầng
│   ├── levels.ts         danh sách 99 màn
│   ├── levels/           easy.ts · medium.ts · hard.ts · expert.ts
│   └── physics.ts        vật lý nhân vật, va chạm, cửa trượt / thang máy (client và server dùng chung)
└── tests/                solver.ts tìm lời giải cho cả 2 người; levels.test.ts kiểm tra mỗi màn đi được, đủ khó, nhặt được hết ngọc
```

Mỗi máy tự mô phỏng nhân vật của mình (bước 1/120 giây) và gửi vị trí ~20 lần/giây; máy kia vẽ trễ 0,1 giây để nội suy mượt. Server giữ trạng thái chung (ngọc, nút, cần gạt, thua / qua màn). Cửa trượt và thang máy chỉ gửi mốc thời gian lúc bật / tắt, mỗi máy tự tính vị trí theo giờ server nên 2 người thấy giống nhau.

## Thêm màn mới

Viết thêm 1 hàm trong `shared/levels/<mức>.ts` bằng `Builder` (`solid`, `pool`, `gem`, `plate`, `lever`, `gate`, `lift`, `door`, `spawn`; cửa / thang máy có `invert: true` là chạy ngược) rồi thêm vào mảng của mức đó. Màn kiểu toà nhà dùng `building`, `corridorGate`, `shaftLift`, `dropHole`.

Chạy `npm test`: bộ giải tự tìm cách cho cả hai về cửa và báo nếu màn không đi được, quá ít bước so với độ khó, hoặc có ngọc không với tới. Xem bản đồ và lời giải khi thiết kế:

```bash
DESIGN=1 ONLY=26,27 MAP=1 PATH_OUT=1 npx vitest run tests/design.test.ts
```

## Đưa lên mạng (miễn phí)

- Server socket: `wss://bang-lua-server.hieugartic.workers.dev` (đã ghi sẵn trong `client/src/lib/config.ts`)

1. **Server:** `cd server && npx wrangler deploy` (chạy lại mỗi khi sửa `server/` hoặc `shared/`).
2. **GitHub Pages:** Settings → Pages → Source = **GitHub Actions**. Mỗi lần push lên `main`, workflow *"Deploy client lên GitHub Pages"* tự build và deploy.
