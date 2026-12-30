// Định dạng giá tiền kiểu Việt Nam: 350000 -> "350.000 đ"
// Dùng biểu thức chính quy để chèn dấu chấm sau mỗi 3 chữ số (tính từ bên phải).
// Không dùng toLocaleString vì một số máy (Hermes) hiển thị không đồng nhất.
export function formatPrice(price: number): string {
  const text = String(Math.round(price)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${text} đ`;
}
