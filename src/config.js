const createFallbackPolaroidSvg = (title, subtitle, palette) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${palette.top}"/>
        <stop offset="65%" stop-color="${palette.mid}"/>
        <stop offset="100%" stop-color="${palette.bottom}"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="42%" r="45%">
        <stop offset="0%" stop-color="#FBBF24" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#FFD1DC" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="url(#sky)"/>
    <circle cx="300" cy="250" r="210" fill="url(#glow)"/>
    <circle cx="120" cy="110" r="3" fill="#FFF" opacity="0.9"/>
    <circle cx="480" cy="95" r="2.5" fill="#FFF" opacity="0.8"/>
    <circle cx="210" cy="70" r="2" fill="#FFD1DC" opacity="0.9"/>
    <circle cx="390" cy="140" r="3" fill="#FBBF24" opacity="0.85"/>
    <circle cx="85" cy="220" r="2" fill="#FFF" opacity="0.7"/>
    <circle cx="520" cy="210" r="2.5" fill="#FFD1DC" opacity="0.75"/>
    <path d="M0 440 Q150 400 300 435 T600 420 L600 600 L0 600 Z" fill="#F8FAFC"/>
    <path d="M0 480 Q180 450 360 485 T600 470 L600 600 L0 600 Z" fill="#FFFFFF"/>
    <polygon points="300,150 220,305 265,305 200,390 400,390 335,305 380,305" fill="#1E5631"/>
    <rect x="285" y="390" width="30" height="45" rx="4" fill="#6B4423"/>
    <polygon points="300,122 308,142 330,142 312,155 319,176 300,163 281,176 288,155 270,142 292,142" fill="#FBBF24"/>
    <circle cx="275" cy="255" r="7" fill="#FFD1DC"/>
    <circle cx="325" cy="285" r="7" fill="#F43F5E"/>
    <circle cx="255" cy="340" r="8" fill="#FBBF24"/>
    <circle cx="345" cy="350" r="8" fill="#FFD1DC"/>
    <circle cx="235" cy="430" r="26" fill="#FFFFFF"/>
    <circle cx="365" cy="430" r="26" fill="#FFFFFF"/>
    <path d="M275 415 C275 398, 298 398, 300 412 C302 398, 325 398, 325 415 C325 432, 300 448, 300 448 C300 448, 275 432, 275 415 Z" fill="#FB7185"/>
    <text x="300" y="535" text-anchor="middle" fill="#334155" font-family="sans-serif" font-size="24" font-weight="700">${title}</text>
    <text x="300" y="568" text-anchor="middle" fill="#64748B" font-family="sans-serif" font-size="16">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const CONFIG = {
  senderName: 'Anh',
  recipientName: 'Em Yêu',

  introPrompt: 'Chạm để mở quà Giáng sinh từ Anh',
  titlePrefix: 'Merry Christmas,',
  hintText: 'Vuốt để xoay 360° • Chạm vào các bé và Hộp quà nhé!',

  musicUrl: '',
  musicTitle: 'Jingle Bells Music Box',

  models: {
    helloKittyGlbUrl: '',
    cinnamorollGlbUrl: '',
  },

  characterQuotes: {
    helloKitty: [
      'Giáng sinh vui vẻ nhé {recipient}!',
      'Chúc {recipient} luôn rạng rỡ và hạnh phúc!',
      'Đêm nay trời lạnh, nhớ giữ ấm tay nhé {recipient}!',
      '{sender} chuẩn bị nhiều yêu thương cho {recipient} lắm đó!',
    ],
    cinnamoroll: [
      'Bay cùng Cinnamoroll đón Giáng sinh nhé {recipient}!',
      'Ước nguyện mùa đông của {recipient} sẽ thành hiện thực!',
      'Tặng {recipient} một cái ôm thật ấm áp từ {sender}!',
      'Lấp lánh quá đi! Chúc {recipient} Noel thật ngọt ngào!',
    ],
  },

  gifts: [
    {
      id: 'gift-1',
      label: 'Hộp Kỷ Niệm 1',
      boxColor: '#FFD1DC',
      ribbonColor: '#BE123C',
      type: 'photo',
      dateLabel: 'Kỷ niệm mùa đông đầu tiên',
      title: 'Khoảnh Khắc Lung Linh',
      photoUrl: createFallbackPolaroidSvg(
        'Mùa Đông Bên Nhau',
        'Thay link ảnh thật trong src/config.js',
        { top: '#0F172A', mid: '#312E81', bottom: '#FDA4AF' }
      ),
      caption:
        'Giữa hàng ngàn bông tuyết rơi, nụ cười của em vẫn là điều ấm áp nhất trong mùa đông của anh.',
    },
    {
      id: 'gift-2',
      label: 'Hộp Kỷ Niệm 2',
      boxColor: '#BE123C',
      ribbonColor: '#FDE68A',
      type: 'photo',
      dateLabel: 'Đêm Noel ngọt ngào',
      title: 'Điều Ước Dưới Cây Thông',
      photoUrl: createFallbackPolaroidSvg(
        'Đêm Thánh Vô Cùng',
        'Thay link ảnh thật trong src/config.js',
        { top: '#1E1B4B', mid: '#581C87', bottom: '#FBCFE8' }
      ),
      caption:
        'Mong rằng mọi mùa Giáng sinh sau này, chúng mình vẫn luôn nắm tay nhau thật chặt như hôm nay.',
    },
    {
      id: 'gift-3',
      label: 'Bức Thư Tình',
      boxColor: '#FDE68A',
      ribbonColor: '#E11D48',
      type: 'letter',
      dateLabel: 'Gửi người đặc biệt nhất',
      title: 'Thư Giáng Sinh Gửi Em',
      letterParagraphs: [
        'Gửi {recipient} thương mến,',
        'Vậy là một mùa Giáng sinh nữa lại về. Ngoài kia trời có thể se lạnh, nhưng chỉ cần nghĩ đến em và những ngày tháng mình bên nhau, lòng anh lại thấy ấm áp lạ thường.',
        'Cảm ơn em vì đã luôn ở bên, lắng nghe, sẻ chia và mang lại thật nhiều tiếng cười dịu dàng cho cuộc sống của anh. Mỗi khoảnh khắc cùng em đều giống như một món quà nhỏ xinh đáng trân trọng.',
        'Chúc em một mùa Giáng sinh thật bình an, ngọt ngào và ngập tràn niềm vui. Dù là hôm nay hay thật nhiều mùa đông sau nữa, anh vẫn muốn là người cùng em đi qua tất cả.',
      ],
      signature: 'Yêu em thật nhiều,\n{sender} ❤️',
    },
  ],
};

export function formatPersonalText(template) {
  if (!template) return '';
  return template
    .replaceAll('{recipient}', CONFIG.recipientName)
    .replaceAll('{sender}', CONFIG.senderName);
}
