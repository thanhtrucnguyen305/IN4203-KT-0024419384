# **IN4203 - Kiểm tra thực hành - Đề số 01**

**Họ và tên**: Nguyễn Thị Thanh Trúc 

**MSSV**: 0024419384 

**Lớp:** DHCNTT24E-IT

## Phần 1. Chức năng đã làm


| TT  | Chức năng    | Kết quả | Tệp / hàm xử lý                                                                                                       |
| --- | ------------ | ------- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | Mở ứng dụng  | xong    | `App.tsx` – hằng `MSSV`, `options` (title) của màn hình `Home`                                                        |
| 2   | Thẻ homestay | xong    | `components/HomestayCard.tsx` – props `homestay`, `flexDirection: 'row'`; `utils/format.ts` – `formatPrice()`         |
| 3   | Danh sách    | xong    | `screens/HomeScreen.tsx` – `loadData()` gọi `fetchHomestays()` trong `useEffect`, `ActivityIndicator`, `FlatList`     |
| 4   | Tìm kiếm     | xong    | `screens/HomeScreen.tsx` – state `query`, `TextInput`, `homestays.filter(...)`, `ListEmptyComponent` "Không tìm thấy" |
| 5   | Chi tiết     | xong    | `screens/DetailScreen.tsx` – `route.params.homestay`, `distanceKm(SCHOOL, homestay).toFixed(1)`                       |
| 6   | Đặt phòng    | xong    | `screens/BookingScreen.tsx` – `validate()`, `PHONE_REGEX = /^0\d{9}$/`, `Switch`                                      |
| 7   | Xác nhận     | xong    | `screens/BookingScreen.tsx` – `Modal`, `handleCancel()`, `handleAgree()`                                              |
| 8   | Cử chỉ       | xong    | `screens/HomeScreen.tsx` – state `favorites`, `toggleFavorite()`; `HomestayCard` – `onLongPress`, trái tim ♥          |


## Phần 2. Ý tưởng mở rộng 

**Tên chức năng:** Sắp xếp homestay thông minh theo giá và khoảng cách.

**Giúp ai, trong việc gì:** Giúp sinh viên / phụ huynh / khách đến Trường chọn nhanh homestay hợp **ngân sách** (giá thấp → cao, cao → thấp) hoặc **gần Trường nhất** để tiện đi học, đi thi.

**Dùng kiến thức của bài nào:**

- `useState` lưu lựa chọn sắp xếp (`sortKey`) – Bài 5.
- `Pressable` + `StyleSheet` làm nút chọn dạng chip, đổi màu nút đang chọn – Bài 2, 3.
- Mảng JavaScript: `[...list]` tạo bản sao rồi `sort()`; kết hợp `filter()` của chức năng tìm kiếm – Bài 6, 8.
- `distanceKm()` để so sánh khoảng cách – Bài 7.
- `FlatList` hiển thị lại danh sách theo thứ tự mới – Bài 6.

**Cách dùng thử (mở màn hình nào, chạm vào đâu):**

1. Mở màn hình danh sách "Homestay - MSSV", chờ vòng quay tải xong.
2. Dưới ô tìm kiếm có 4 nút: **Mặc định**, **Giá thấp → cao**, **Giá cao → thấp**, **Gần trường nhất**. Nút đang chọn có nền hồng đậm và dấu ✓; dòng "Sắp xếp: …" cho biết chế độ hiện tại.
3. Chạm **Giá thấp → cao**: Cánh Đồng (250.000 đ) lên đầu, Phố Hoa (420.000 đ) cuối.
4. Chạm **Gần trường nhất**: Nhà Sen (4,0 km) lên đầu, Cánh Đồng (24,5 km) cuối.
5. Gõ "nhà" vào ô tìm kiếm khi đang chọn **Gần trường nhất**: còn Nhà Sen rồi Nhà Gạch.
6. Chạm **Mặc định**: trở lại thứ tự ban đầu h1 → h6.

**Đoạn mã chính:** `screens/HomeScreen.tsx` – `SORT_OPTIONS`, hàm `sortHomestays(list, sortKey)`, state `sortKey`, dòng `const visible = sortHomestays(filtered, sortKey);` và khối `{/* PHẦN 2: bộ điều khiển sắp xếp */}`.

**Cách hoạt động:** Mỗi lần render, danh sách gốc `homestays` được `filter()` theo ô tìm kiếm → được `sortHomestays()` sắp xếp trên **bản sao** → đưa vào `FlatList`. Đổi `sortKey` bằng `setSortKey` làm màn hình render lại nên danh sách cập nhật ngay. Chế độ "Mặc định" trả về nguyên mảng đã lọc, vì `filter()` giữ thứ tự gốc nên thứ tự ban đầu được khôi phục.

## Tính năng nâng cao bổ sung

**Tên chức năng:** So sánh nhanh 2 homestay (kèm ước tính thời gian đi xe máy & gợi ý tự động).

**Giúp ai, trong việc gì:** Giúp sinh viên/khách đang phân vân giữa 2 nơi có thể đặt cạnh nhau để thấy ngay bên nào rẻ hơn bao nhiêu tiền, gần Trường hơn bao nhiêu km, dự tính mất mấy phút đi xe máy, rồi chọn xem chi tiết ngay trong 1 chạm.

**Dùng kiến thức của bài nào:** `useState` (quản lý chế độ so sánh và 2 id đã chọn), `Modal` (bảng so sánh 2 cột), `Pressable` (nút chọn và mở chi tiết), `distanceKm()` (so sánh khoảng cách), `props` (`compareIndex` trên `HomestayCard`).

**sCách dùng thử:**

1. Ở màn hình danh sách, bấm nút **So sánh** bên phải dòng tóm tắt.
2. Chạm chọn 2 thẻ homestay bất kỳ (thẻ hiện số **1**, **2** và viền hồng đậm).
3. Bấm **Xem so sánh** để mở bảng so sánh trực quan kèm câu gợi ý tự động.
4. Có thể bấm **Xem [tên homestay]** để mở thẳng màn hình chi tiết, hoặc **Đóng** / **✕ Huỷ** để quay lại bình thường.

- **Đoạn mã chính:** `components/CompareModal.tsx`, prop `compareIndex` trong `components/HomestayCard.tsx`, và `compareMode` / `selectedIds` / `toggleSelectCompare()` trong `screens/HomeScreen.tsx`.