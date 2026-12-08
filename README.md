# Ứng Dụng Thời Tiết Trực Tuyến

Ứng dụng web hiển thị thời tiết gần thời gian thực, dự báo theo giờ (24 giờ tới) và dự báo 7 ngày tới, được xây dựng bằng **Next.js (App Router)**, **TypeScript**, **React**, **Tailwind CSS** và sử dụng nguồn dữ liệu miễn phí **Open-Meteo** (không cần API key).

## Tính năng nổi bật

- **Thời tiết hiện tại**: Nhiệt độ, nhiệt độ cảm giác như, trạng thái thời tiết kèm biểu tượng SVG, độ ẩm, tốc độ gió, chỉ số UV kèm mức cảnh báo, thời gian bình minh/hoàng hôn.
- **Hiệu ứng animation thời tiết**: Mưa, mưa giông, nhiều mây, tuyết, sương mù và trời quang ban đêm phủ toàn màn hình; hiệu ứng rõ đậm, dễ nhận ra, chạy mượt trên điện thoại; tôn trọng cài đặt `prefers-reduced-motion` của trình duyệt.
- **Địa điểm yêu thích**: Nhấn ☆ bên cạnh tên thành phố để lưu/bỏ lưu; danh sách yêu thích lưu vào `localStorage`, còn lại sau khi tải lại trang; không cho lưu trùng lặp; chọn nhanh thành phố yêu thích trên bản đồ.
- **Dự báo theo giờ & 7 ngày**: Thẻ dự báo 24 giờ tới có thể bấm chọn, hiển thị chi tiết giờ đã chọn (nhiệt độ, trạng thái, cảm giác như, xác suất mưa, tốc độ gió, chỉ số UV); danh sách dự báo 7 ngày kèm thanh dải nhiệt độ trực quan và xác suất mưa.
- **Tìm kiếm thành phố thông minh**: Gợi ý kết quả theo từ khóa (hỗ trợ bàn phím `↑`, `↓`, `Enter`, `Escape`), địa điểm yêu thích dạng chip và xử lý rõ ràng khi không tìm thấy địa điểm.
- **Định vị theo yêu cầu**: Nút **Vị trí hiện tại** chỉ xin quyền định vị trình duyệt khi người dùng bấm nút; xử lý đầy đủ trường hợp bị từ chối quyền hoặc không hỗ trợ.
- **Cập nhật & kiểm soát tần suất gọi API**: Hiển thị thời điểm cập nhật gần nhất, nút **Làm mới** thủ công và tự động làm mới mỗi 10 phút khi tab đang hiển thị.
- **Đổi đơn vị °C / °F**: Chuyển đổi tức thì không cần gọi lại API và lưu lựa chọn vào `localStorage`.
- **Giao diện thích ứng theo thời tiết**: Màu nền chuyển nhẹ theo điều kiện ngày/đêm, nắng, mây, mưa, dông, tuyết; đảm bảo độ tương phản cao và nhãn truy cập (`aria-*`).
- **Bản đồ thời tiết**: Xem vị trí thành phố trên bản đồ OpenStreetMap, phóng to/thu nhỏ, kéo bản đồ, chọn nhanh thành phố yêu thích. Bản đồ hiển thị các điểm có dữ liệu thời tiết thực tế từ Open-Meteo; không có lớp mưa/mây/nhiệt độ raster vì Open-Meteo chỉ cung cấp dữ liệu theo điểm.

## Công nghệ sử dụng

- [Next.js](https://nextjs.org/) (App Router)
- [React](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Open-Meteo Weather & Geocoding API](https://open-meteo.com/) (miễn phí, không cần API key)
- [OpenStreetMap Nominatim](https://nominatim.openstreetmap.org/) (reverse geocoding khi dùng vị trí hiện tại, chạy phía server)
- [Leaflet](https://leafletjs.com/) + [react-leaflet](https://react-leaflet.js.org/) (bản đồ OpenStreetMap, BSD-2-Clause)
- [OpenStreetMap](https://openstreetmap.org/) (ô Mosaic bản đồ, ODbL)

## Cấu trúc dự án

```text
weather-app/
├── .env.example                    # Mẫu biến môi trường tùy chọn (không chứa secret)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── geocode/route.ts         # API tìm kiếm thành phố qua Open-Meteo
│   │   │   ├── reverse-geocode/route.ts # API đổi tọa độ sang tên địa điểm
│   │   │   └── weather/route.ts         # API tổng hợp thời tiết hiện tại, theo giờ & 7 ngày
│   │   ├── globals.css                  # Cấu hình Tailwind CSS & font
│   │   ├── layout.tsx                   # Root layout, metadata & font tiếng Việt
│   │   └── page.tsx                     # Trang chính
│   ├── components/
│   │   ├── CurrentWeatherCard.tsx       # Thẻ thời tiết hiện tại & chỉ số chi tiết + nút yêu thích
│   │   ├── DailyForecast.tsx            # Thẻ dự báo 7 ngày
│   │   ├── HourlyForecast.tsx           # Thẻ dự báo 24 giờ tới (có thể bấm chọn giờ)
│   │   ├── SearchBar.tsx                # Ô tìm kiếm thành phố có gợi ý & phím tắt + danh sách yêu thích
│   │   ├── UnitToggle.tsx               # Nút chuyển đổi °C / °F
│   │   ├── WeatherBackground.tsx        # Hiệu ứng animation thời tiết toàn màn hình
│   │   ├── WeatherDashboard.tsx         # Điều phối trạng thái, định vị & tự động làm mới
│   │   ├── WeatherIcon.tsx              # Bộ biểu tượng thời tiết SVG
│   │   ├── WeatherMap.tsx               # Bản đồ thời tiết OpenStreetMap
│   │   └── WeatherStates.tsx            # Trạng thái đang tải, lỗi, dữ liệu trống & cảnh báo
│   ├── hooks/
│   │   ├── useFavorites.ts              # Quản lý địa điểm yêu thích với localStorage
│   │   └── useTemperatureUnit.ts        # Hook lưu đơn vị nhiệt độ với localStorage
│   ├── lib/
│   │   ├── constants.ts                 # Thành phố mặc định, chu kỳ tự làm mới, key lưu trữ
│   │   ├── formatters.ts                # Chuyển đổi °C/°F, định dạng giờ/ngày & mức UV
│   │   ├── open-meteo.ts                # Module gọi & chuẩn hóa dữ liệu Open-Meteo (server)
│   │   ├── route-helpers.ts             # Kiểm tra tọa độ & chuẩn hóa lỗi HTTP
│   │   ├── weather-api.ts               # Client fetch gọi các Route Handler nội bộ
│   │   └── weather-codes.ts             # Ánh xạ mã WMO sang tiếng Việt & chủ đề màu
│   └── types/
│       └── weather.ts                   # Kiểu dữ liệu TypeScript dùng chung
└── README.md
```

## Hướng dẫn chạy ở máy local

1. **Di chuyển vào thư mục dự án và cài đặt thư viện** (nếu chưa cài):

   ```bash
   cd weather-app
   npm install
   ```

2. **(Tùy chọn) Tạo tệp biến môi trường**:

   Ứng dụng dùng Open-Meteo nên **không bắt buộc** cấu hình `.env.local`. Nếu muốn tùy chỉnh endpoint API, sao chép tệp mẫu:

   ```bash
   cp .env.example .env.local
   ```

3. **Chạy môi trường phát triển**:

   ```bash
   npm run dev
   ```

   Mở trình duyệt tại [http://localhost:3000](http://localhost:3000).

4. **Kiểm tra lint và build production**:

   ```bash
   npm run lint
   npm run build
   npm run start
   ```

## Hướng dẫn deploy lên Vercel

### Cách 1: Deploy qua GitHub & Vercel Dashboard (khuyên dùng)

1. Đưa mã nguồn lên một repository trên GitHub / GitLab / Bitbucket.
2. Truy cập [vercel.com](https://vercel.com), chọn **Add New... → Project**.
3. Chọn repository vừa tạo. Vercel sẽ tự nhận diện framework **Next.js**.
4. Nếu bạn đặt mã nguồn trong thư mục con (ví dụ `weather-app`), hãy thiết lập **Root Directory** trỏ vào thư mục đó.
5. Không cần thêm biến môi trường bí mật vì Open-Meteo không yêu cầu API key. (Nếu về sau bạn đổi sang dịch vụ cần key, chỉ thêm biến môi trường trong **Project Settings → Environment Variables** của Vercel và đọc ở server-side Route Handler, không dùng tiền tố `NEXT_PUBLIC_`).
6. Nhấn **Deploy** và chờ Vercel build hoàn tất.

### Cách 2: Deploy trực tiếp bằng Vercel CLI

```bash
npm i -g vercel
cd weather-app
vercel
```

Để deploy bản production:

```bash
vercel --prod
```
