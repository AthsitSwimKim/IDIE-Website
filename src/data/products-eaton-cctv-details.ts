import type { LocalizedText, ProductDetails } from '@/types/content'

const labels = {
  housing: { th: 'วัสดุตัวเรือน', en: 'Housing material' },
  protection: { th: 'ระดับการป้องกัน', en: 'Ingress protection' },
  certification: { th: 'มาตรฐานพื้นที่อันตราย', en: 'Hazardous-area certification' },
  resolution: { th: 'ความละเอียด', en: 'Resolution' },
  transmission: { th: 'การส่งสัญญาณ', en: 'Transmission' },
  movement: { th: 'การหมุนและก้มเงย', en: 'Pan and tilt' },
  publication: { th: 'รหัสเอกสารผู้ผลิต', en: 'Publication number' },
} satisfies Record<string, LocalizedText>

const text = (th: string, en: string): LocalizedText => ({ th, en })

function spec(label: keyof typeof labels, value: string | LocalizedText) {
  return { label: labels[label], value: typeof value === 'string' ? text(value, value) : value }
}

const steel = spec('housing', text('สเตนเลส 316L', '316L stainless steel'))
const ip66_67 = spec('protection', 'IP66/IP67')
const ip68Option = spec('protection', text('IP66/IP67 และ IP68 ตามรุ่นย่อย', 'IP66/IP67, with IP68 depending on configuration'))
const atex = spec('certification', 'ATEX / IECEx')
const ul = spec('certification', 'UL Class I, Division 1 / Zone 1')
const zone1 = spec('certification', 'Zone 1 (IIB + H₂)')
const fullHd = spec('resolution', 'Full HD 1080p')

function details(overview: LocalizedText, ...specifications: ProductDetails['specifications']): ProductDetails {
  return { overview, specifications }
}

const published: Record<string, ProductDetails> = {
  'oxalis-xf26-fixed-optical-hd-ip': details(
    text(
      'กล้องประจำจุดแบบออปติคัล HD IP สำหรับเฝ้าดูพื้นที่อันตรายทั้งบนบก นอกชายฝั่ง และในโรงงาน ตัวเรือนสเตนเลส 316L รองรับการติดตั้งกับเสาหรือผนังด้วยชุดยึดที่เหมาะสม',
      'A fixed optical HD IP camera for hazardous onshore, offshore and industrial locations. Its 316L stainless steel housing supports pole or wall mounting with the appropriate bracket.',
    ),
    steel, ip68Option, atex,
  ),
  'oxalis-xf40-fixed-optical-hd-ip-ul': details(
    text(
      'กล้องประจำจุด HD IP แบบกลางวันและกลางคืน รุ่น UL ใช้กระจกนิรภัยที่หน้ากล้องและช่องเข้าสายแบบ NPT สำหรับติดตั้งในพื้นที่อันตราย',
      'A UL-range fixed day/night HD IP camera with a toughened-glass window and NPT cable entries for hazardous locations.',
    ),
    steel, ip66_67, ul,
  ),
  'oxalis-xf60-fixed-optical-hd-ip': details(
    text(
      'กล้องประจำจุดแบบออปติคัล HD IP ตัวเรือนขนาดใหญ่สำหรับงานอุตสาหกรรมและงานนอกชายฝั่ง รองรับตัวเลือกโมดูลกล้องตามการตั้งค่าที่ได้รับการรับรอง',
      'A fixed optical HD IP camera in a large-format housing for industrial and offshore use. The housing accommodates different camera modules within the approved configurations.',
    ),
    steel, ip68Option, atex,
  ),
  'oxalis-xf40-fixed-thermal-ip': details(
    text(
      'กล้องถ่ายภาพความร้อนแบบติดตั้งประจำจุด ส่งภาพผ่านเครือข่าย IP สำหรับเฝ้าดูพื้นที่อันตราย มีตัวเลือกการแจ้งเตือนอุณหภูมิตามการกำหนดรุ่น',
      'A fixed thermal camera that transmits video over IP for hazardous-area monitoring. Temperature alarms are available on selected configurations.',
    ),
    steel, ip68Option, atex,
  ),
  'oxalis-xf60-fixed-thermal-ip': details(
    text(
      'กล้องถ่ายภาพความร้อนแบบติดตั้งประจำจุดในตัวเรือน XF60 สำหรับงานเฝ้าดูพื้นที่อันตราย ส่งวิดีโอความร้อนผ่านเครือข่าย IP และมีตัวเลือกเลนส์ตามรุ่นย่อย',
      'A fixed thermal-IP camera in the XF60 housing for hazardous-area monitoring. Lens options vary by thermal camera configuration.',
    ),
    steel, ip68Option, atex,
  ),
  'oxalis-xfg1-grp-fixed-hd-ip': details(
    text(
      'กล้อง HD IP แบบติดตั้งประจำจุดสำหรับพื้นที่อันตราย ใช้ตัวเรือนโพลีเอสเตอร์เสริมใยแก้ว (GRP) และขายึดสเตนเลส 316L',
      'A fixed HD IP camera for hazardous areas, with a glass-reinforced polyester (GRP) housing and a 316L stainless steel mounting bracket.',
    ),
    spec('housing', 'GRP'), ip66_67, atex,
  ),
  'oxalis-xp40-ptz-dual-imager-ul': details(
    text(
      'กล้อง PTZ รุ่น UL ที่รวมโมดูลภาพปกติและโมดูลภาพความร้อนสำหรับเฝ้าดูพื้นที่อันตราย ดาต้าชีตนี้เป็นรุ่นส่งสัญญาณวิดีโอแอนะล็อก',
      'A UL-range PTZ camera with optical and thermal imagers for hazardous-area monitoring. This datasheet covers the analogue video variant.',
    ),
    steel, ip66_67, ul, spec('transmission', text('วิดีโอแอนะล็อก', 'Analogue video')),
  ),
  'oxalis-xp40-ptz-smart-ir': details(
    text(
      'กล้อง HD IP แบบหมุน ก้มเงย และซูม พร้อมไฟส่องอินฟราเรด SMART ในตัว สำหรับเฝ้าดูพื้นที่อันตรายในสภาพแสงน้อย',
      'An HD IP pan-tilt-zoom camera with built-in SMART infrared illumination for monitoring hazardous areas in low light.',
    ),
    steel, ip66_67, atex,
  ),
  'oxalis-sp40-ptz-optical-hd-ip': details(
    text(
      'กล้อง PTZ แบบออปติคัล HD IP สำหรับเฝ้าดูพื้นที่ทั่วไปในโรงงาน ตัวเรือนสเตนเลส 316L เหมาะกับสภาพแวดล้อมสมบุกสมบัน',
      'An optical HD IP PTZ camera for non-hazardous industrial locations. The 316L stainless steel housing is designed for harsh conditions.',
    ),
    steel, ip66_67,
  ),
  'oxalis-sp40-ptz-thermal-ip': details(
    text(
      'กล้อง PTZ ถ่ายภาพความร้อนสำหรับเฝ้าดูพื้นที่ทั่วไปในโรงงาน ส่งวิดีโอความร้อนผ่านเครือข่าย IP และเลือกเลนส์ได้ตามรุ่นย่อย',
      'A thermal IP PTZ camera for non-hazardous industrial locations. Thermal lens options vary by configuration.',
    ),
    steel, ip66_67,
  ),
  'oxalis-sp40-ptz-dual-imager-ul': details(
    text(
      'กล้อง PTZ สำหรับพื้นที่ทั่วไปที่รวมภาพปกติกับภาพความร้อนในชุดเดียว ดาต้าชีตนี้ครอบคลุมรุ่นวิดีโอแอนะล็อกในกลุ่ม UL',
      'A safe-area PTZ camera that combines optical and thermal imaging. This datasheet covers the UL-range analogue video variant.',
    ),
    steel, ip66_67, spec('transmission', text('วิดีโอแอนะล็อก', 'Analogue video')),
  ),
  'oxalis-sf-xf-fixed-camera-datasheets': details(
    text(
      'ชุดรวมดาต้าชีตกล้องติดตั้งประจำจุด Oxalis ตระกูล SF และ XF ครอบคลุมกล้องภาพปกติและกล้องภาพความร้อน แต่ละรุ่นมีหน้าข้อมูลจำเพาะและรหัสสั่งซื้อของตัวเอง ภาพประกอบเป็นตัวอย่างจากชุดเอกสาร',
      'A collection of Oxalis SF and XF fixed-camera datasheets covering optical and thermal variants. Each model has its own specifications and ordering information. The photo shows an example from the collection.',
    ),
  ),
  'oxalis-sf-xf-fixed-camera-datasheets-ul': details(
    text(
      'ชุดรวมดาต้าชีตกล้องติดตั้งประจำจุด Oxalis ตระกูล SF และ XF ฉบับ UL มีทั้งกล้องภาพปกติและกล้องภาพความร้อน ให้ดูขอบเขตการรับรองในหน้าของแต่ละรุ่น ภาพประกอบเป็นตัวอย่างจากชุดเอกสาร',
      'A collection of UL-range Oxalis SF and XF fixed-camera datasheets with optical and thermal variants. Certification is specified per model. The photo shows an example from the collection.',
    ),
  ),
  'oxalis-xp40b-ptz-dual-imager-ip': details(
    text(
      'กล้อง PTZ สำหรับพื้นที่อันตราย ใช้เซนเซอร์ภาพปกติและภาพความร้อนร่วมกันเพื่อช่วยเฝ้าดูในที่แสงน้อยหรือทัศนวิสัยจำกัด ส่งวิดีโอผ่านเครือข่าย IP',
      'A hazardous-area PTZ camera with optical and thermal imagers for monitoring in low light or reduced visibility. It transmits video over an IP network.',
    ),
    steel, ip66_67, atex,
  ),
  'oxalis-xp40b-ptz-thermal-ip-ul': details(
    text(
      'กล้อง PTZ ถ่ายภาพความร้อนรุ่น UL สำหรับติดตามกระบวนการในพื้นที่อันตราย ส่งวิดีโอผ่าน IP และมีตัวเลือกโมดูลความร้อนตามการกำหนดรุ่น',
      'A UL-range thermal PTZ camera for process monitoring in hazardous locations. It transmits video over IP and offers configuration-specific thermal modules.',
    ),
    steel, ip66_67, ul,
  ),
  'oxalis-xd70-ptz-dome-hd-ip': details(
    text(
      'กล้องโดม PTZ สำหรับพื้นที่อันตราย ให้ภาพ Full HD 1080p และหมุนต่อเนื่องสำหรับเฝ้าดูพื้นที่โดยรอบ',
      'A hazardous-area PTZ dome camera with Full HD 1080p video and continuous pan for monitoring the surrounding area.',
    ),
    zone1, fullHd,
  ),
  'oxalis-xd70-ptz-dome-eoc': details(
    text(
      'กล้องโดม PTZ Full HD สำหรับพื้นที่อันตราย รุ่น Ethernet over Coax ส่งวิดีโอ IP ผ่านสายโคแอกเชียล จึงใช้กับระบบที่เดินสายชนิดนี้ไว้แล้วได้เมื่ออุปกรณ์ปลายทางรองรับ',
      'A hazardous-area Full HD PTZ dome that carries IP video over coaxial cable. It can use existing coax cabling with compatible equipment.',
    ),
    zone1, fullHd, spec('transmission', 'Ethernet over Coax (EoC)'),
  ),
  'yuhua-yhh30b-fixed-hd-ip': details(
    text(
      'กล้องประจำจุด HD IP สำหรับพื้นที่อันตรายและสภาพแวดล้อมสมบุกสมบัน ตัวเรือนสเตนเลส 316L มีฮีตเตอร์อัตโนมัติและเลือกชุดใบปัดน้ำฝนหรือการเชื่อมต่อเพิ่มเติมได้ตามรุ่นย่อย',
      'A fixed HD IP camera for hazardous and harsh environments. The 316L stainless steel housing includes automatic heating, with wiper and connectivity options available by configuration.',
    ),
    steel, spec('protection', 'IP66 / IP68'), atex, fullHd,
  ),
  'yuhua-yhptz41b-ptz-hd-ip': details(
    text(
      'กล้อง PTZ HD IP ตัวเรือนสเตนเลส 316L สำหรับงานเฝ้าดูทั่วไปและพื้นที่อันตราย หมุนได้รอบทิศและก้มเงยได้ตั้งแต่ −90° ถึง +90°',
      'An HD IP PTZ camera in a 316L stainless steel housing for general and hazardous-area surveillance. It pans continuously through 360° and tilts from −90° to +90°.',
    ),
    steel, spec('protection', 'IP66 / IP68'), atex, fullHd,
    spec('movement', text('หมุนต่อเนื่อง 360° และก้มเงย −90° ถึง +90°', 'Continuous 360° pan and −90° to +90° tilt')),
  ),
  'yuhua-yhq80-ptz-dome-hd-ip': details(
    text(
      'กล้องโดม PTZ แบบออปติคัล HD IP สำหรับพื้นที่อันตรายและสภาพแวดล้อมสมบุกสมบัน ตัวเรือนสเตนเลส 316L หมุนต่อเนื่อง 360° ก้มเงยได้ตั้งแต่ 0° ถึง +85° และรองรับ ONVIF',
      'An optical HD IP PTZ dome for hazardous and harsh environments. The 316L stainless steel camera supports ONVIF, continuous 360° pan and 0° to +85° tilt.',
    ),
    steel, spec('protection', 'IP66 / IPX8'), atex,
    spec('movement', text('หมุนต่อเนื่อง 360° และก้มเงย 0° ถึง +85°', 'Continuous 360° pan and 0° to +85° tilt')),
  ),
  'yuhua-iyhh30b-fixed-hd-ip': details(
    text(
      'กล้องออปติคัล HD IP แบบติดตั้งประจำจุด ผลิตในอินเดีย ตัวเรือนสเตนเลส 316L สำหรับพื้นที่อันตรายและสภาพแวดล้อมสมบุกสมบัน รองรับ ONVIF และมีตัวเลือก PoE หรือไฟเบอร์ออปติกตามรุ่นย่อย',
      'A fixed optical HD IP camera made in India for hazardous and harsh environments. It has a 316L stainless steel housing, supports ONVIF and offers PoE or fibre connectivity by configuration.',
    ),
    steel, spec('protection', 'IP66 / IP68'),
    spec('transmission', text('Ethernet IP พร้อมตัวเลือกไฟเบอร์ออปติก', 'Ethernet IP with optional fibre')),
  ),
  'yuhua-eacf-101b-mining-fixed-hd-ip': details(
    text(
      'กล้องออปติคัล HD IP แบบติดตั้งประจำจุดสำหรับงานเหมืองและพื้นที่อันตราย ตัวเรือนสเตนเลส 316L ขนาดกะทัดรัดสำหรับจุดติดตั้งที่มีพื้นที่จำกัด และส่งวิดีโอผ่าน Ethernet IP',
      'A fixed optical HD IP camera for mining and hazardous locations. Its compact 316L stainless steel housing suits space-constrained installations and transmits video over Ethernet IP.',
    ),
    steel, spec('protection', 'IP66 / IP68'), spec('certification', 'IECEx'),
    spec('resolution', text('สูงสุด 5 MP ตามรุ่นย่อย', 'Up to 5 MP, depending on configuration')),
  ),
}

const analogue = text('ส่งวิดีโอแอนะล็อก', 'It transmits analogue video.')
const hybrid = text('ส่งวิดีโอในรูปแบบ IP Hybrid', 'It uses hybrid IP video transmission.')

const xpVariants: Record<string, LocalizedText> = {
  '0005': text('ใช้โมดูลภาพกลางวันและกลางคืนกับสัญญาณวิดีโอแอนะล็อก', 'It pairs a day/night optical camera with analogue video.'),
  '0006': text('ใช้โมดูลภาพกลางวันและกลางคืนกับระบบส่งวิดีโอ IP Hybrid', 'It pairs a day/night optical camera with hybrid IP transmission.'),
  '0007': text('ใช้โมดูลภาพออปติคัล HD และส่งวิดีโอผ่านเครือข่าย IP', 'It transmits optical HD video over an IP network.'),
  '0008': text('ใช้เซนเซอร์ภาพความร้อนและส่งวิดีโอแอนะล็อก', 'Its thermal imager transmits analogue video.'),
  '0009': text('ใช้เซนเซอร์ภาพความร้อนและส่งวิดีโอผ่านเครือข่าย IP', 'Its thermal imager transmits video over an IP network.'),
  '0010': text('ใช้กล้องภาพปกติร่วมกับกล้องความร้อนในชุดเดียวและส่งวิดีโอแอนะล็อก', 'It combines optical and thermal imagers with analogue video transmission.'),
  '0011': text('ใช้กล้องภาพปกติร่วมกับกล้องความร้อนในชุดเดียวและส่งวิดีโอแบบ IP Hybrid', 'It combines optical and thermal imagers with hybrid IP transmission.'),
  '0012': analogue,
  '0013': hybrid,
  '0014': text('ใช้โมดูลภาพออปติคัล HD และส่งวิดีโอผ่านเครือข่าย IP', 'Its optical camera transmits HD video over an IP network.'),
  '0015': text('ใช้เซนเซอร์ภาพความร้อนและส่งวิดีโอแอนะล็อก', 'Its thermal imager transmits analogue video.'),
  '0016': text('ใช้เซนเซอร์ภาพความร้อนและส่งวิดีโอแบบ IP Hybrid', 'Its thermal imager uses hybrid IP transmission.'),
  '0017': text('ใช้กล้องภาพปกติร่วมกับกล้องความร้อนและส่งวิดีโอแอนะล็อก', 'It combines optical and thermal imagers with analogue video transmission.'),
  '0018': analogue,
  '0019': text('ใช้เซนเซอร์ภาพความร้อนและส่งวิดีโอแอนะล็อก', 'Its thermal imager transmits analogue video.'),
}

export function getEatonCctvDetails(slug: string, model: string, publication: string): ProductDetails | undefined {
  const source = published[slug]
  const document = publication ? [spec('publication', publication)] : []
  if (source) {
    return details(source.overview, ...source.specifications, ...document)
  }

  const variant = /^oxalis-xp\d+-ds(?:ou|ox)(\d{4})$/.exec(slug)
  const imaging = variant && xpVariants[variant[1]]
  if (!imaging) return undefined

  return details(
    text(
      'กล้อง PTZ Oxalis ' + model + ' สำหรับเฝ้าดูพื้นที่อันตรายในงานอุตสาหกรรม ' + imaging.th,
      'An Oxalis ' + model + ' PTZ camera for monitoring hazardous industrial locations. ' + imaging.en,
    ),
    steel, ip66_67, publication.startsWith('DSOU') ? ul : atex, ...document,
  )
}

