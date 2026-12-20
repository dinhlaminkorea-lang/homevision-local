export const HOUSE_STYLES = [
  'Tất cả',
  'Nhật Bản / Zen',
  'Japandi',
  'Hiện đại',
  'Tối giản / Minimalism',
  'Tropical / Nhiệt đới',
  'Indochine',
  'Tân cổ điển',
];

export const ORIENTATIONS = [
  'Tất cả',
  'Đông',
  'Tây',
  'Nam',
  'Bắc',
  'Đông Nam',
  'Đông Bắc',
  'Tây Nam',
  'Tây Bắc',
];

export const REGIONS = [
  {
    id: 'hcm',
    name: 'TP.HCM & Miền Nam',
    factor: 1.0,
    roughDefault: 3.8, // triệu/m²
    finishDefault: 2.9, // triệu/m²
    note: 'Nhân công và vận chuyển ở mức cao nhất cả nước.',
  },
  {
    id: 'hanoi',
    name: 'Hà Nội & Miền Bắc',
    factor: 0.98,
    roughDefault: 3.7,
    finishDefault: 2.8,
    note: 'Cần ưu tiên chống nồm ẩm, cách nhiệt mùa hè.',
  },
  {
    id: 'danang',
    name: 'Đà Nẵng & Miền Trung',
    factor: 0.92,
    roughDefault: 3.45,
    finishDefault: 2.55,
    note: 'Chú trọng giải pháp chống bão và hơi muối ven biển.',
  },
  {
    id: 'tinh',
    name: 'Tỉnh thành / Ngoại ô',
    factor: 0.85,
    roughDefault: 3.2,
    finishDefault: 2.35,
    note: 'Chi phí nhân công tiết kiệm hơn 12–15%.',
  },
];

export const MATERIAL_TIERS = [
  {
    category: 'Sơn & Hoàn thiện mặt tiền',
    budget: {
      name: 'Sơn nước ngoại thất tiêu chuẩn',
      spec: 'Dulux Weathershield / Jotun Jotashield 2 lớp + bả chống thấm',
      price: '120 – 160k/m²',
    },
    standard: {
      name: 'Sơn hiệu ứng đá / bê tông + lam nhôm',
      spec: 'Sơn hiệu ứng Stucco/Concreto bền 10 năm kết hợp lam giả gỗ',
      price: '320 – 480k/m²',
    },
    luxury: {
      name: 'Đá tự nhiên, gỗ nhựa cao cấp & sơn Mineral',
      spec: 'Ốp đá Travertine/Granite khò, gỗ Teak ngoài trời biến tính nhiệt',
      price: '950k – 1,8 triệu/m²',
    },
  },
  {
    category: 'Cửa & Kính',
    budget: {
      name: 'Nhôm hệ phổ thông + kính cường lực 8mm',
      spec: 'Nhôm hệ 55 trong nước, phụ kiện Kinlong tiêu chuẩn',
      price: '1,6 – 2,1 triệu/m²',
    },
    standard: {
      name: 'Nhôm Xingfa nhập khẩu + kính an toàn 10mm',
      spec: 'Nhôm Xingfa tem đỏ 2.0mm, gioăng EPDM kín khít cách âm tốt',
      price: '2,3 – 3,1 triệu/m²',
    },
    luxury: {
      name: 'Nhôm cầu cách nhiệt Slim + kính Low-E',
      spec: 'Nhôm Maxpro / Schüco hệ Slim, kính hộp Low-E cản nhiệt 65%',
      price: '4,8 – 8,5 triệu/m²',
    },
  },
  {
    category: 'Gạch & Vật liệu sàn',
    budget: {
      name: 'Gạch Ceramic / Granite phổ thông 60×60',
      spec: 'Prime / Viglacera men mờ chống trơn, mạch nhỏ',
      price: '190 – 280k/m²',
    },
    standard: {
      name: 'Porcelain khổ lớn 80×80 & sàn gỗ công nghiệp',
      spec: 'Gạch mờ đồng chất vân đá nhẹ; gỗ lõi xanh CDF dày 12mm',
      price: '380 – 620k/m²',
    },
    luxury: {
      name: 'Đá Marble / Terrazzo đúc & gỗ Sồi kỹ thuật',
      spec: 'Gạch Ý/Tây Ban Nha 60×120 hoặc sàn gỗ Engineered Sồi/Óc chó',
      price: '950k – 2,2 triệu/m²',
    },
  },
  {
    category: 'Mái & Giải pháp chống nóng',
    budget: {
      name: 'Tôn lạnh cách nhiệt PU + trần thạch cao',
      spec: 'Tôn 3 lớp Hoa Sen/Đông Á dày 0.45mm, khung thép mạ kẽm',
      price: '420 – 560k/m²',
    },
    standard: {
      name: 'Mái bê tông cốt thép + gạch chống nóng',
      spec: 'Chống thấm Kova/Sika 3 lớp, lợp gạch bọng chữ U hoặc mái ngói đất nung',
      price: '850k – 1,2 triệu/m²',
    },
    luxury: {
      name: 'Mái ngói Nhật / sân vườn cách nhiệt đa tầng',
      spec: 'Hệ kèo thép nhẹ, ngói màu phẳng Nhật + xốp XPS + màng chống thấm HDPE',
      price: '1,4 – 2,1 triệu/m²',
    },
  },
  {
    category: 'Thiết bị vệ sinh',
    budget: {
      name: 'Bộ combo cơ bản chính hãng',
      spec: 'Caesar / Viglacera: bồn cầu 1 khối, lavabo nổi, sen cây đồng mạ',
      price: '9 – 14 triệu/phòng',
    },
    standard: {
      name: 'Bộ thiết bị trung cấp tối giản',
      spec: 'Inax / Toto dòng tiêu chuẩn, vách kính tắm cường lực 10mm',
      price: '18 – 28 triệu/phòng',
    },
    luxury: {
      name: 'Bộ thiết bị thông minh & phụ kiện âm tường',
      spec: 'Toto Neorest / Grohe / Kohler, sen tắm âm tường, bồn cầu rửa điện tử',
      price: '45 – 90 triệu/phòng',
    },
  },
];
