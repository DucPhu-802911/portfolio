# Portfolio của Nguyễn Hoàng Đức Phú

Trang giới thiệu ba sản phẩm fintech của tôi: [NeoViet 360](https://neoviet360.vercel.app), [VN Market Risk](https://vn-market-risk-workspace.onrender.com) và [RoundTrip AML](https://aml-cycle-web.onrender.com).

**Xem trang:** https://nguyenhoangducphu.onrender.com (tiếng Việt), https://nguyenhoangducphu.onrender.com/en/ (English)

![Trang mở đầu](public/og/home-vi.jpg)

## Hình trên trang là dữ liệu

| Hình | Dữ liệu |
| --- | --- |
| Ruộng bậc thang | VN-Index từ 02/01/2020 đến 24/12/2026, mỗi luống một năm, mỗi bậc 38 điểm. Bề mặt được làm mượt 5 phiên mỗi bên, còn con số hiện ra là giá đóng cửa thật. Sườn đồi và thung lũng xung quanh chỉ là cảnh. |
| Chuyến bay chim lạc sau màn mở đầu | Đường bay là giá đóng cửa của từng phiên. Trời mưa khi chỉ số thấp hơn 40 phiên trước, lúa chín khi cao hơn (làm mượt khoảng 5 tuần). Mỗi tia sét là một phiên mất từ 4,5% trở lên. |
| Bụi tre | Chi tiêu theo tháng trong bộ dữ liệu mẫu của NeoViet 360 |
| Mặt trống đồng | 100 cổ phiếu ngày 24/12/2026, xếp theo hạng rủi ro từ A đến E |
| 63 con chim lạc | 63 vòng tiền ba chặng mà RoundTrip AML tìm được |

## Trang được dựng thế nào

- `src/content/`: toàn bộ chữ của hai thứ tiếng. Sửa nội dung ở đây.
- `scripts/pages.mjs`: biến nội dung thành 9 trang HTML hoàn chỉnh, nên trang đọc được cả khi tắt JavaScript.
- `src/terrain.js`, `motifs.js`, `engrave.js`, `lac.js`, `tree.js`, `models.js`, `flight.js` (chuyến bay qua bảy năm VN-Index), `passage.js` (bay xuyên mây từ màn mở đầu sang chuyến bay), `leaves.js` (lá, cỏ, vỏ cây), `home.js` (xóm làng cuối trang), `soil.js`, `village.js`, `land.js`: các cảnh 3D, vẽ bằng three.js. Laptop và điện thoại cũng được dựng bằng code.
- Mỗi cảnh chỉ tải khi sắp cuộn tới. Máy không có WebGL sẽ thấy ảnh thay thế.

```
npm install
npm run dev      # xem khi đang sửa
npm test         # hai thứ tiếng khớp nhau, liên kết và ảnh đều tồn tại
npm run build    # tạo thư mục dist
```

`SITE_URL` là địa chỉ dùng trong ảnh xem trước và sitemap.

## Nguồn

Phông chữ [Phudu](https://github.com/duongtrtype/Phudu) và [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro), giấy phép SIL OFL 1.1. Hoa văn vẽ lại theo trống đồng Ngọc Lũ. Ý tưởng laptop đổi màn hình theo nhịp cuộn lấy cảm hứng từ [portfolio của Hamish Williams](https://github.com/HamishMW/portfolio).
