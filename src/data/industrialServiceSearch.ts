import type { LocalizedText } from '../types/content.ts'

type ServiceSearchContent = {
  title: LocalizedText
  heading: LocalizedText
  description: LocalizedText
  details: LocalizedText[]
  links?: { href: string; label: LocalizedText }[]
}

export const industrialServiceSearch: Partial<Record<string, ServiceSearchContent>> = {
  'public-address-warning-alarm': {
    title: { th: 'ระบบประกาศและสัญญาณเตือนภัย PA/GA', en: 'Public Address & General Alarm (PAGA) Systems' },
    heading: { th: 'ระบบประกาศและสัญญาณเตือนภัย (PA/GA)', en: 'Public Address and General Alarm (PA/GA) Systems' },
    description: {
      th: 'ออกแบบและติดตั้งระบบประกาศและสัญญาณเตือนภัย PA/GA หรือ PAGA สำหรับโรงงาน ตั้งแต่การวางลำโพงและไฟเตือนจนถึงการทดสอบความครอบคลุม',
      en: 'IDIE designs and installs Public Address and General Alarm (PAGA) systems for industrial plants, including speaker and warning light layout and coverage testing.',
    },
    details: [
      {
        th: 'เลือกอุปกรณ์สัญญาณ (signalling devices) ตามลักษณะพื้นที่และวิธีแจ้งเตือน เช่น ลำโพง (speaker) อุปกรณ์ส่งเสียงเตือน (sounder) กระดิ่ง (bell) ไฟสัญญาณ (beacon) ไฟกระพริบ (strobe หรือ flash lamp) และไฟ LED รวมถึงจุดแจ้งเหตุด้วยมือ (manual call point หรือ MCP) สำหรับเริ่มแจ้งเหตุ',
        en: 'A speaker carries voice announcements. A sounder or alarm bell provides a distinct audible warning, and a beacon, strobe or flash lamp provides a visual warning. Select LED or other signalling devices to suit site conditions. A manual call point (MCP) lets personnel raise an alarm.',
      },
      {
        th: 'สำหรับโครงการที่ระบุลำโพง DNH หรืออุปกรณ์เตือนภัย E2S โปรดแจ้งรหัสรุ่นและพื้นที่ติดตั้ง เพื่อใช้ประเมินความเข้ากันได้และข้อกำหนด Ex ของหน้างาน',
        en: 'If your specification lists a DNH loudspeaker or an E2S warning device, share the model and installation location so we can assess compatibility and the site’s Ex requirements.',
      },
    ],
    links: [
      { href: '/brands/medc/datasheets', label: { th: 'ดาต้าชีตอุปกรณ์แจ้งเตือน MEDC', en: 'MEDC signalling device datasheets' } },
      { href: '/brands/fhf/datasheets', label: { th: 'ดาต้าชีตอุปกรณ์แจ้งเตือน FHF', en: 'FHF signalling device datasheets' } },
    ],
  },
  'telephone-system': {
    title: { th: 'ระบบโทรศัพท์อุตสาหกรรมและโทรศัพท์กันระเบิด', en: 'Industrial & Explosion-Proof Telephone Systems' },
    heading: { th: 'ระบบโทรศัพท์อุตสาหกรรมและโทรศัพท์กันระเบิด', en: 'Industrial and Explosion-Proof Telephone Systems' },
    description: {
      th: 'ออกแบบระบบโทรศัพท์สำหรับโรงงานและห้องควบคุม ตั้งแต่ตู้สาขา PABX ไปจนถึงโทรศัพท์กันระเบิดสำหรับพื้นที่อันตราย',
      en: 'Industrial telephone system design, installation and support for plants and control rooms, from PABX equipment to explosion-proof telephone handsets for classified areas.',
    },
    details: [
      {
        th: 'หากระบบเดิมใช้โทรศัพท์ FHF หรือ GAI-TRONICS ให้แจ้งรุ่น ประเภทสายหรือระบบ IP และการจำแนกพื้นที่ติดตั้ง เพื่อใช้ประเมินการเปลี่ยนเครื่องหรือเชื่อมต่อกับตู้สาขาเดิม',
        en: 'For an existing FHF or GAI-TRONICS telephone installation, share the handset model, analogue or IP connection type, and area classification when asking about a replacement or integration with your existing PABX.',
      },
    ],
    links: [{ href: '/brands/fhf/datasheets', label: { th: 'ดาต้าชีตโทรศัพท์ FHF', en: 'FHF industrial telephone datasheets' } }],
  },
  'cctv-system': {
    title: { th: 'ระบบกล้องวงจรปิดอุตสาหกรรมและกล้องกันระเบิด', en: 'Industrial CCTV & Explosion-Proof Cameras' },
    heading: { th: 'ระบบกล้องวงจรปิดอุตสาหกรรม (CCTV)', en: 'Industrial CCTV and Explosion-Proof Camera Systems' },
    description: {
      th: 'ออกแบบระบบ CCTV สำหรับโรงงาน พื้นที่กลางแจ้ง และพื้นที่อันตราย ครอบคลุมการเลือกกล้อง Ex มุมกล้อง และการจัดเก็บภาพ',
      en: 'Industrial CCTV design and installation for plants, outdoor locations and classified areas, including Ex camera selection, coverage and recording requirements.',
    },
    details: [
      {
        th: 'หากโครงการระบุกล้อง Oxalis, Yuhua หรือ PELCO ให้แจ้งรุ่นกล้อง ระบบบันทึกภาพ และข้อกำหนดพื้นที่ เพื่อประเมินการเชื่อมต่อและความเหมาะสมของอุปกรณ์',
        en: 'If your project specifies Oxalis, Yuhua or PELCO CCTV equipment, share the camera model, recorder or video management platform, and the site’s area classification so we can assess the integration requirements.',
      },
    ],
  },
  'access-control-system': {
    title: { th: 'ระบบควบคุมการเข้าออกสำหรับอาคารและโรงงาน', en: 'Industrial Access Control Systems' },
    heading: { th: 'ระบบควบคุมการเข้าออก (Access Control)', en: 'Access Control Systems for Industrial Sites' },
    description: {
      th: 'ออกแบบและติดตั้งระบบควบคุมการเข้าออกสำหรับอาคารและโรงงาน ครอบคลุมเครื่องอ่านบัตร ตู้ควบคุมประตู และการเชื่อมต่อกับระบบแจ้งเหตุเพลิงไหม้',
      en: 'Access control system design and installation for buildings and industrial sites, including card readers, door controllers and fire alarm integration.',
    },
    details: [
      {
        th: 'หากใช้เครื่องอ่านบัตร HID หรือตู้ควบคุม Entrypass อยู่แล้ว ให้แจ้งรุ่นเครื่องอ่าน ประเภทบัตร และรุ่นตู้ควบคุม เพื่อประเมินความเข้ากันได้ก่อนขยายหรือเปลี่ยนระบบ',
        en: 'If you use HID readers or Entrypass controllers, include the reader model, card technology and controller model when requesting a compatibility assessment for an expansion or upgrade.',
      },
    ],
  },
}
