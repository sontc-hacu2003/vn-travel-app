# VN Travel App — Plan

## Mục tiêu

Web app mobile-first chạy trên browser iPhone, phục vụ người dùng Việt Nam tra cứu và lên kế hoạch du lịch trong nước.

---

## Tech Stack

| Thành phần | Lựa chọn | Lý do |
|---|---|---|
| Framework | Angular 20 (Standalone) | Yêu cầu của dự án |
| UI Library | PrimeNG | Mobile-friendly, component phong phú |
| Map | Leaflet.js + OpenStreetMap | Miễn phí, không cần API key |
| State | Angular Signals + Services | Built-in Angular 20 |
| Style | SCSS | Linh hoạt, hỗ trợ theming |
| Storage | LocalStorage | Lưu trip plan không cần login |
| Deploy | Vercel / Firebase Hosting | Free tier, CI/CD dễ |

---

## APIs (100% miễn phí)

| API | Dùng cho | Giới hạn | Cần key |
|---|---|---|---|
| Amadeus Flight Offers | Vé máy bay realtime | 2000 calls/tháng (sandbox) | Có — free account, không cần thẻ (developers.amadeus.com) |
| Overpass API (OSM) | Địa điểm, nhà hàng, POI | Không giới hạn | Không |
| OpenTripMap | Địa điểm du lịch + rating | 5000 calls/ngày | Có — free account, không cần thẻ (opentripmap.io) |
| Wikipedia/Wikivoyage API | Mô tả địa điểm, tỉnh thành | Không giới hạn | Không |
| Nominatim (OSM) | Geocoding, tìm địa chỉ | Không giới hạn | Không |
| Leaflet + OSM | Render bản đồ | Miễn phí | Không |
| Google Maps (deep link) | Mở app điều hướng | Miễn phí | Không — chỉ open link |

> **Lưu ý review**: Không có API review nào hoàn toàn miễn phí. Dùng rating từ OpenTripMap + mô tả từ Wikipedia API thay thế.

> **Xe khách**: Vexere/12go không có public API miễn phí → dùng mock JSON data phase 1.

> API keys để trong Angular environment files. Amadeus + OpenTripMap đều free account, không cần thẻ tín dụng.

---

## 5 Tính năng chính

### 1. Tìm vé máy bay
- Nhập: điểm đi, điểm đến, ngày đi, số hành khách
- Gọi Amadeus `/shopping/flight-offers` (cần OAuth2 client_credentials trước)
- Hiện: danh sách chuyến, giá, hãng, giờ bay, số điểm dừng
- Lọc theo: giá / giờ bay / hãng
- Click → mở Traveloka/VietJet để đặt vé

### 2. Tra giá xe khách
- Nhập: tỉnh đi, tỉnh đến, ngày
- Phase 1: mock data JSON các tuyến phổ biến (HN–SG, HN–ĐN, SG–ĐL, SG–MT...)
- Phase 2: tích hợp Vexere hoặc 12go.asia khi có API
- Hiện: nhà xe, giờ chạy, giá vé, loại xe, link đặt vé

### 3. Khám phá địa điểm & ăn uống
- Tìm theo tỉnh thành hoặc GPS hiện tại
- Gọi **Overpass API** (OSM) → nhà hàng, café, địa điểm du lịch, không giới hạn, không key
- Gọi **OpenTripMap** → bổ sung rating, ảnh, category cho địa điểm du lịch
- Gọi **Wikipedia API** → mô tả chi tiết địa điểm nổi tiếng
- Render Leaflet map với pin marker các địa điểm
- Click marker → card detail: tên, địa chỉ, rating, mô tả
- Nút "Chỉ đường" → mở Google Maps app với deep link (`maps.google.com/?q=lat,lng`)

### 4. Lên kế hoạch chuyến đi (Trip Planner)
- Tạo trip: tên chuyến, ngày đi – ngày về, điểm đến
- Thêm địa điểm / nhà hàng vào từng ngày (kéo từ Explore hoặc tìm thủ công)
- Xem timeline theo ngày
- Lưu LocalStorage, không cần đăng nhập
- Phase 2: xuất PDF / share link

### 5. Gợi ý nổi bật
- Danh sách 63 tỉnh thành VN có thumbnail
- Mỗi tỉnh: top địa điểm, đặc sản nổi bật, thời điểm đẹp nhất, tip du lịch
- Phase 1: data tĩnh JSON file
- Phase 2: tích hợp Gemini AI để gợi ý personalized

---

## Cấu trúc thư mục

```
vn-travel-app/
├── src/
│   └── app/
│       ├── core/
│       │   ├── services/
│       │   │   ├── amadeus.service.ts        # flight search + OAuth2
│       │   │   ├── overpass.service.ts       # OSM places (restaurants, cafes, POI)
│       │   │   ├── opentripmap.service.ts    # tourist places + ratings
│       │   │   ├── wikipedia.service.ts      # place descriptions
│       │   │   ├── nominatim.service.ts      # geocoding
│       │   │   └── trip-storage.service.ts   # LocalStorage CRUD
│       │   └── models/
│       │       ├── flight.model.ts
│       │       ├── place.model.ts
│       │       ├── bus.model.ts
│       │       └── trip.model.ts
│       ├── features/
│       │   ├── flights/
│       │   │   ├── flight-search/
│       │   │   └── flight-results/
│       │   ├── buses/
│       │   │   ├── bus-search/
│       │   │   └── bus-results/
│       │   ├── explore/
│       │   │   ├── explore-map/              # Leaflet map
│       │   │   ├── place-list/
│       │   │   └── place-detail/
│       │   ├── planner/
│       │   │   ├── trip-list/
│       │   │   ├── trip-detail/
│       │   │   └── trip-day/
│       │   └── suggestions/
│       │       ├── province-list/
│       │       └── province-detail/
│       ├── shared/
│       │   ├── components/
│       │   │   ├── bottom-nav/               # mobile bottom navigation
│       │   │   ├── place-card/
│       │   │   ├── flight-card/
│       │   │   └── map-widget/
│       │   └── pipes/
│       │       └── vnd-currency.pipe.ts
│       ├── data/
│       │   ├── provinces.json                # 63 tỉnh thành
│       │   └── bus-routes.json               # mock xe khách
│       ├── environments/
│       │   ├── environment.ts                # dev keys
│       │   └── environment.prod.ts           # prod keys
│       └── app.routes.ts
└── plan.md
```

---

## Routing

| Path | Component | Mô tả |
|---|---|---|
| `/` | SuggestionsComponent | Trang chủ — gợi ý tỉnh thành |
| `/flights` | FlightSearchComponent | Tìm vé máy bay |
| `/buses` | BusSearchComponent | Tra giá xe khách |
| `/explore` | ExploreMapComponent | Bản đồ + địa điểm |
| `/explore/:placeId` | PlaceDetailComponent | Chi tiết địa điểm |
| `/planner` | TripListComponent | Danh sách trip |
| `/planner/:tripId` | TripDetailComponent | Chi tiết từng trip |
| `/suggestions/:provinceSlug` | ProvinceDetailComponent | Gợi ý theo tỉnh |

---

## UI/UX Notes

- **Bottom navigation bar** (5 tab): Khám phá / Máy bay / Xe khách / Lịch trình / Gợi ý
- **Mobile-first**: max-width 430px, font size ≥ 16px, tap target ≥ 44px
- **iPhone safe area**: CSS `env(safe-area-inset-*)` cho notch và home indicator
- **Dark mode**: hỗ trợ via PrimeNG theme toggle (phase 2)
- **Loading states**: skeleton screen thay vì spinner

---

## Design System

> Tham khảo: [Travel App UI Design — Figma Community](https://www.figma.com/community/file/1527926471452748679/travel-app-ui-design)

### Màu sắc

```scss
// Primary
$primary:        #2563EB;   // Blue — CTA, active tab, button
$primary-light:  #EFF6FF;   // Background nhẹ

// Accent
$accent:         #F97316;   // Orange — giá vé, badge nổi bật

// Neutral
$gray-900:       #111827;   // Text chính
$gray-600:       #4B5563;   // Text phụ
$gray-200:       #E5E7EB;   // Border, divider
$gray-50:        #F9FAFB;   // Background card

// Status
$success:        #22C55E;
$warning:        #FACC15;
$error:          #EF4444;

// Background
$bg:             #FFFFFF;
$bg-screen:      #F3F4F6;
```

### Typography

```scss
// Font: 'Be Vietnam Pro' (Google Fonts — miễn phí, hỗ trợ tiếng Việt tốt)
font-family: 'Be Vietnam Pro', sans-serif;

$text-xs:    12px;   // caption, label nhỏ
$text-sm:    14px;   // text phụ, tag
$text-base:  16px;   // body text
$text-lg:    18px;   // subheading
$text-xl:    20px;   // heading card
$text-2xl:   24px;   // heading màn hình
$text-3xl:   30px;   // hero title
```

### Spacing & Border Radius

```scss
$spacing-base: 16px;   // padding màn hình trái/phải

$radius-sm:    8px;
$radius-md:    12px;
$radius-lg:    16px;
$radius-full:  9999px;  // pill button, tag, chip
```

### Components

| Component | Mô tả |
|---|---|
| Bottom Nav | 5 tab, icon + label, active = blue + underline |
| Search Bar | Rounded full, shadow nhẹ, icon tìm kiếm bên trái |
| Place Card | Ảnh tỉ lệ 16:9, overlay gradient dưới, rating badge góc phải |
| Flight Card | Logo hãng bay, mũi tên route, giá màu accent ($accent) |
| Map Sheet | Full-screen map + bottom sheet swipe lên xem danh sách |
| Province Card | Hero image full-width, tên tỉnh + mô tả ngắn overlay |
| Bus Card | Icon xe, tuyến đường, giờ chạy, giá, link đặt vé |
| Trip Day | Timeline dọc theo ngày, địa điểm dạng card nhỏ |

---

## Thứ tự phát triển

| Phase | Nội dung | Status |
|---|---|---|
| Phase 1 | Scaffold Angular + routing + Bottom Nav + Shell UI | TODO |
| Phase 2 | Explore: Leaflet map + Overpass search + Place detail | TODO |
| Phase 3 | Flight search: Amadeus OAuth2 + search + results | TODO |
| Phase 4 | Suggestions: data 63 tỉnh tĩnh + province detail | TODO |
| Phase 5 | Trip Planner: CRUD LocalStorage + timeline view | TODO |
| Phase 6 | Bus search: mock data → Vexere integration | TODO |
| Phase 7 | PWA (offline, install prompt), share trip, Gemini AI | TODO |

### Quy trình sau mỗi Phase

> **Bắt buộc** — không skip dù phase nhỏ.

1. **Viết unit test** cho toàn bộ logic vừa dev:
   - Service: test method chính, mock HTTP calls, xử lý error
   - Component: test render, input/output, user interaction
   - Pipe/Util: test từng case bao gồm edge case
2. **Chạy test** và ghi nhận kết quả:
   ```bash
   ng test --watch=false --browsers=ChromeHeadless
   ```
3. **Báo cáo kết quả** theo format:
   ```
   Phase X — Test Report
   ✅ Passed : XX
   ❌ Failed : XX
   ⏭ Skipped: XX
   Coverage : XX%
   ```
4. Nếu có test fail → fix trước khi chuyển phase tiếp theo.
5. **Verify lại sau khi tất cả test pass**:
   - Chạy app trên browser (`ng serve`)
   - Kiểm tra thực tế các tính năng vừa dev trên giao diện
   - Test trên mobile viewport (iPhone 14 Pro — 393px)
   - Xác nhận không có regression so với phase trước
   - Chỉ chuyển phase khi verify OK.

---

## Các bước setup ban đầu

```bash
# 1. Tạo project
ng new vn-travel-app --routing --style=scss --standalone --skip-git --skip-tests

# 2. Cài dependencies
cd vn-travel-app
npm install primeng @primeng/themes leaflet @types/leaflet

# 3. Đăng ký API keys (thực hiện thủ công)
#    - Amadeus: https://developers.amadeus.com (free Self-Service account)
#    - Foursquare: https://foursquare.com/developer

# 4. Điền keys vào environment files
# src/environments/environment.ts
```

---

## Rủi ro & Giải pháp

| Rủi ro | Giải pháp |
|---|---|
| Amadeus CORS block | Amadeus JS SDK hỗ trợ browser trực tiếp, dùng SDK thay raw fetch |
| Overpass API chậm với query lớn | Giới hạn radius tìm kiếm, cache vào SessionStorage |
| OpenTripMap 5000 calls/ngày | Cache kết quả, không gọi lại nếu đã có trong SessionStorage |
| Wikipedia không có ảnh POI | Dùng Wikimedia Commons API hoặc bỏ qua ảnh cho phase 1 |
| Vexere không có API | Dùng mock JSON data phase 1 |
| Leaflet init trên SSR | Dùng `isPlatformBrowser()` trước khi khởi tạo map |
| Amadeus sandbox chỉ có test data | Dữ liệu giá không phải realtime — cần ghi rõ "dữ liệu tham khảo" cho user |
