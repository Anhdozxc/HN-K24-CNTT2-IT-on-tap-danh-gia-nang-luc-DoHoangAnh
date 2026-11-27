# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** Đỗ Hoàng Anh
- **Lớp:** HN-K24-CNTT2
- **Link repository:** https://github.com/Anhdozxc/HN-K24-CNTT2-IT-on-tap-danh-gia-nang-luc-DoHoangAnh
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 5d64307
- **Phiên bản Node.js (gõ `node -v`):** v22.17.1

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm bằng lệnh `npm run api:cham` và mở trang `/products`.
2. Gõ từ khoá "ban" vào ô tìm kiếm (request chứa q=ban bị server làm trễ 2,5 giây).
3. Chờ hơn 400ms để request q=ban được gửi đi, sau đó xoá ngay ô tìm kiếm và gõ "chuot" (request q=chuot chỉ trễ 0,1 giây).
4. Quan sát danh sách sản phẩm hiển thị trong khoảng 3 giây tiếp theo.
```

Kết quả hiển thị:

```text
Sau khoảng 0,1 giây kể từ lúc gửi q=chuot, trang hiển thị đúng các sản phẩm "Chuột". Tuy nhiên khoảng 2 giây sau, khi request q=ban cũ trả về chậm hơn, kết quả "Bàn phím / Bàn làm việc" ghi đè lên danh sách hiện tại dù ô tìm kiếm đang chứa "chuot".
```

Kết quả đúng:

```text
Danh sách phải giữ nguyên các sản phẩm khớp với từ khoá mới nhất ("chuot"), bỏ qua/huỷ kết quả từ request cũ ("ban").
```

#### b) Vì sao hook hiển thị sai

Hook `src/ai/useProductSearch_ai.js` không sử dụng `AbortController` để huỷ request cũ khi `params` thay đổi, nên xảy ra lỗi tranh chấp bất đồng bộ (race condition). Khi request gửi trước (`q=ban`) trả về muộn hơn request gửi sau (`q=chuot`), nó vẫn gọi `setData(res.data.data)` và `setTotal(res.data.total)`, làm dữ liệu cũ ghi đè lên state của từ khoá mới nhất.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useProductSearch` dùng `AbortController` để huỷ request cũ khi tham số tìm kiếm thay đổi | Gợi ý `controller.abort()` trong cleanup nhưng thiếu kiểm tra `axios.isCancel(err)` và `!controller.signal.aborted` (`src/hooks/useProductSearch.js`) | Sửa | Nếu không kiểm tra `axios.isCancel(err)` thì request bị huỷ sẽ bị xem là lỗi và hiện `error-message`, còn `finally` không kiểm tra `aborted` sẽ tắt `loading` khi request mới vẫn đang chạy | Kiểm tra xử lý huỷ request trong `useProductSearch.js`: khi `controller.abort()` chạy, `catch` return bỏ qua lỗi cancel và `loading` chỉ tắt khi `!controller.signal.aborted` |
| 2 | Đồng bộ từ khoá tìm kiếm, bộ lọc và trang hiện tại lên URL bằng `useSearchParams` | Gợi ý truyền `{ replace: true }` khi cập nhật URL lúc đổi tìm kiếm, bộ lọc hoặc chuyển trang (`src/pages/ProductListPage.jsx`) | Sửa | Dùng `{ replace: true }` sẽ ghi đè lịch sử trình duyệt, làm nút Back/Forward không quay lại được các trạng thái tìm kiếm/lọc/trang trước đó | Bỏ `{ replace: true }` ở `changeFilter`, `changePage` và debounce tìm kiếm; chỉ dùng `replace: true` khi tự điều chỉnh `page` vượt quá `totalPages` |
| 3 | Cài đặt debounce 400ms cho ô tìm kiếm theo tên hoặc SKU | Dùng `useEffect` với `setTimeout(..., 400)` và `clearTimeout(timer)` trong cleanup (`src/pages/ProductListPage.jsx`) | Giữ | Cách viết đơn giản, chỉ dùng `useState`/`useEffect` đúng quy định, đảm bảo gõ liên tiếp chỉ gửi 1 request sau khi ngừng gõ 400ms | Kiểm tra luồng `useEffect` phụ thuộc `[keyword, qUrl]`: mọi lần gõ liên tiếp dưới 400ms đều huỷ timer cũ trước khi tạo timer mới |

## Ghi chú (không tính điểm)

- Từ khoá `q` chỉ có khoảng trắng (ví dụ `"   "`): dùng `.trim()` ở cả `ProductListPage.jsx` và `useProductSearch.js` để coi như chuỗi rỗng, xoá tham số `q` khỏi URL và không gửi request dư thừa.
- Số trang `page` không hợp lệ trên URL (ví dụ `page=-3`, `page=0`, `page=abc`): kiểm tra `Number.isInteger(rawPage) && rawPage > 0` để chuẩn hoá về trang `1`.
- Số trang `page` vượt quá tổng số trang (ví dụ `page=999` khi `total > 0`): dùng `useEffect` kiểm tra `page > totalPages` và tự chuyển về trang cuối `totalPages` bằng `setSearchParams(..., { replace: true })`.
