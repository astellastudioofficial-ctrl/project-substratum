(function () {
  'use strict';

  const STORAGE_KEY = 'velmora_substratum_roster_v1';

  // Initial seed records for immediate admin usability (hidden from Player View)
  const DEFAULT_ROSTER = [
    {
      id: 'r1',
      icName: 'Aurelia Vance',
      discordName: 'aurelia.v',
      role: 'นักศึกษา',
      faculty: 'คณะการบริหารและยุทธศาสตร์โลก',
      studentType: 'ชนชั้นสูง',
      status: 'ผ่านสัม',
      note: ''
    },
    {
      id: 'r2',
      icName: 'Kaelen Mercer',
      discordName: 'kaelen_m',
      role: 'นักศึกษา',
      faculty: 'คณะนวัตกรรมและวิทยาศาสตร์ขั้นสูง',
      studentType: 'อัจฉริยะ',
      status: 'ผ่านสัม',
      note: ''
    },
    {
      id: 'r3',
      icName: 'Seraphina Loire',
      discordName: 'sera.art',
      role: 'นักศึกษา',
      faculty: 'คณะศิลปะ วัฒนธรรม และสุนทรียศาสตร์ชั้นสูง',
      studentType: 'ผู้ติดตาม',
      status: 'รอสัม',
      note: ''
    },
    {
      id: 'r4',
      icName: 'Dr. Julian Thorne',
      discordName: 'jthorne_md',
      role: 'แพทย์ประจำห้องพยาบาล',
      faculty: '',
      studentType: '',
      status: 'ผ่านสัม',
      note: ''
    },
    {
      id: 'r5',
      icName: 'Vespera IX',
      discordName: 'vespera_sub',
      role: 'ผู้คุมกฎทาส',
      faculty: '',
      studentType: '',
      status: 'ผ่านสัม',
      note: ''
    },
    {
      id: 'r6',
      icName: 'Noctis 07',
      discordName: 'noctis_07',
      role: 'เหยื่อลักพาตัว',
      faculty: '',
      studentType: '',
      status: 'รอตรวจ',
      note: ''
    },
    {
      id: 'r7',
      icName: 'Elena Cross',
      discordName: 'elena_press',
      role: 'สายลับ',
      faculty: '',
      studentType: '',
      status: 'ผ่านสัม',
      note: ''
    },
    {
      id: 'r8',
      icName: 'Marcus Vane',
      discordName: 'marcus_v',
      role: 'นักศึกษา',
      faculty: 'คณะการบริหารและยุทธศาสตร์โลก',
      studentType: 'ชนชั้นสูง',
      status: 'ไม่ผ่าน',
      note: 'ประวัติตัวละครยังไม่สอดคล้องกับเกณฑ์การรับรองของคณะ กรุณาปรับแก้ไขและส่งใหม่อีกครั้ง'
    }
  ];

  let roster = [];
  let selectedIds = new Set();
  let currentMatchedRecord = null;
  let isAdminLoggedIn = false;

  // Load/Save with try/catch for sandboxed storage safety
  function loadRoster() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          roster = parsed;
          return;
        }
      }
    } catch (e) {}
    roster = DEFAULT_ROSTER.map(item => ({ ...item }));
    saveRoster();
  }

  function saveRoster() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(roster));
    } catch (e) {}
  }

  function showToast(msg) {
    const box = document.getElementById('toastBox');
    box.textContent = msg;
    box.classList.remove('hidden');
    clearTimeout(box._timer);
    box._timer = setTimeout(() => box.classList.add('hidden'), 3200);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Theme & Color Palette Resolver based on Role & Faculty
  function getThemeConfig(record) {
    if (record.role === 'นักศึกษา') {
      if (record.faculty === 'คณะการบริหารและยุทธศาสตร์โลก') {
        return {
          groupLabel: 'Velmora University — คณะการบริหารและยุทธศาสตร์โลก',
          envBg: 'linear-gradient(160deg, #6e1423 0%, #420912 100%)',
          envFlap: '#851b2d',
          waxColor: '#d4af37',
          waxRim: '#9c7816',
          accentHex: '#b91c1c',
          badgeClass: 'bg-rose-950/80 border-rose-500/50 text-rose-200',
          isSubstratum: false,
          isSpy: false
        };
      }
      if (record.faculty === 'คณะนวัตกรรมและวิทยาศาสตร์ขั้นสูง') {
        return {
          groupLabel: 'Velmora University — คณะนวัตกรรมและวิทยาศาสตร์ขั้นสูง',
          envBg: 'linear-gradient(160deg, #16376e 0%, #0b1c3d 100%)',
          envFlap: '#1e488f',
          waxColor: '#d4af37',
          waxRim: '#9c7816',
          accentHex: '#1d4ed8',
          badgeClass: 'bg-blue-950/80 border-blue-500/50 text-blue-200',
          isSubstratum: false,
          isSpy: false
        };
      }
      return {
        groupLabel: 'Velmora University — คณะศิลปะ วัฒนธรรม และสุนทรียศาสตร์ชั้นสูง',
        envBg: 'linear-gradient(160deg, #8a6914 0%, #4d3906 100%)',
        envFlap: '#a8811b',
        waxColor: '#e5c158',
        waxRim: '#8a660b',
        accentHex: '#ca8a04',
        badgeClass: 'bg-amber-950/80 border-amber-500/50 text-amber-200',
        isSubstratum: false,
        isSpy: false
      };
    }

    if (['อาจารย์', 'แพทย์ประจำห้องพยาบาล', 'เจ้าหน้าที่รักษาความปลอดภัย'].includes(record.role)) {
      return {
        groupLabel: 'Velmora University — บุคลากรทางการแพทย์และบริหารเบื้องหน้า',
        envBg: 'linear-gradient(160deg, #3b175c 0%, #0f4232 100%)',
        envFlap: '#481d70',
        waxColor: '#10b981',
        waxRim: '#065f46',
        accentHex: '#6d28d9',
        badgeClass: 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200',
        isSubstratum: false,
        isSpy: false
      };
    }

    if (['ผู้คุมกฎทาส', 'หมอเถื่อนใต้ดิน', 'เหยื่อลักพาตัว', 'ทาสใต้ดินแต่กำเนิด'].includes(record.role)) {
      return {
        groupLabel: 'PROJECT SUBSTRATUM — SECTOR 0-B',
        envBg: 'linear-gradient(160deg, #2b090d 0%, #141417 100%)',
        envFlap: '#3b0d13',
        waxColor: '#881337',
        waxRim: '#4c0519',
        accentHex: '#991b1b',
        badgeClass: 'bg-zinc-900 border-red-800/60 text-rose-300',
        isSubstratum: true,
        isSpy: false
      };
    }

    // Group 4: Undercover Spy
    return {
      groupLabel: 'CLASSIFIED INVESTIGATION DOSSIER',
      envBg: 'linear-gradient(160deg, #0c2442 0%, #071324 100%)',
      envFlap: '#133561',
      waxColor: '#38bdf8',
      waxRim: '#0369a1',
      accentHex: '#0284c7',
      badgeClass: 'bg-sky-950/80 border-sky-400/50 text-sky-200',
      isSubstratum: false,
      isSpy: true
    };
  }

  // STRICT LORE ISOLATION: Generate role-appropriate document content
  function buildDocumentContent(record) {
    const ic = record.icName;

    // 1. Students (NO mention of Substratum, slaves, or underground; NO forbidden words for Elite)
    if (record.role === 'นักศึกษา') {
      let typePara = '';
      let statusTitle = '';
      if (record.studentType === 'ชนชั้นสูง') {
        statusTitle = 'นักศึกษาภาคปกติ (Elite Regular Admission)';
        typePara = `มหาวิทยาลัยขอรับรองสถานภาพการเป็นนักศึกษาภาคปกติของท่าน ท่านได้ดำเนินการชำระค่าธรรมเนียมการศึกษาเต็มจำนวนเรียบร้อยแล้ว และได้รับสิทธิ์เข้าใช้สิ่งอำนวยความสะดวกทางวิชาการ หอพักมาตรฐานสากล และศูนย์วิจัยประจำคณะอย่างเต็มรูปแบบตามระเบียบของสถาบัน`;
      } else if (record.studentType === 'อัจฉริยะ') {
        statusTitle = 'นักศึกษาทุนความสามารถพิเศษ (Prodigy Scholarship)';
        typePara = `ด้วยศักยภาพและผลงานอันโดดเด่นระดับแนวหน้า คณะกรรมการอธิการบดีจึงมีมติคัดเลือกและเชิญท่านเข้าศึกษาในฐานะนักศึกษาทุนความสามารถพิเศษ โดยได้รับการยกเว้นค่าธรรมเนียมการศึกษาเต็มจำนวนตลอดหลักสูตร พร้อมสิทธิ์ในการเข้าร่วมโครงการพัฒนาศักยภาพเฉพาะทางของคณะ`;
      } else {
        statusTitle = 'นักศึกษาโควตาผู้ติดตามและดูแลส่วนบุคคล (Attendant Quota)';
        typePara = `ท่านได้รับการขึ้นทะเบียนในโควตาผู้ติดตามและดูแลส่วนบุคคลของนักศึกษาภาคปกติ โดยได้รับอนุญาตให้พำนักและปฏิบัติหน้าที่ควบคู่กับการศึกษาภายในเขตวิทยาเขตเกาะเวลโมราภายใต้ข้อบังคับและมาตรฐานจริยธรรมของมหาวิทยาลัย`;
      }

      return {
        headerTop: 'VELMORA UNIVERSITY • OFFICE OF ADMISSIONS',
        docTitle: 'หนังสือตอบรับการเข้าศึกษาอย่างเป็นทางการ',
        docSubtitle: `${record.faculty} | ${statusTitle}`,
        salutation: `เรียน คุณ ${ic}`,
        paragraphs: [
          `ด้วยความยินดีอย่างยิ่ง สำนักงานทะเบียนและรับรองสถานภาพนักศึกษา มหาวิทยาลัยเวลโมรา ขอแจ้งให้ท่านทราบว่า ท่านผ่านการพิจารณาคัดเลือกเข้าเป็นนักศึกษาประจำภาคการศึกษาใหม่ ณ วิทยาเขตเกาะเวลโมราเรียบร้อยแล้ว`,
          typePara,
          `ขอให้ท่านเก็บรักษาเอกสารรับรองฉบับนี้ไว้เป็นหลักฐานสำคัญในการรายงานตัวเมื่อเดินทางมาถึงท่าเทียบเรือหลักของมหาวิทยาลัย และปฏิบัติตามกำหนดการปฐมนิเทศอย่างเคร่งครัด`
        ],
        footerSign: 'คณะกรรมการบริหารวิชาการ\nมหาวิทยาลัยเวลโมรา (Velmora University)',
        stampText: 'OFFICIAL ADMISSION'
      };
    }

    // 2. Front-Facing Staff (NO mention of Substratum, slaves, or underground)
    if (record.role === 'อาจารย์') {
      return {
        headerTop: 'VELMORA UNIVERSITY • ACADEMIC AFFAIRS',
        docTitle: 'หนังสือแต่งตั้งคณาจารย์ประจำคณะ',
        docSubtitle: `${record.faculty || 'คณาจารย์ประจำมหาวิทยาลัย'}`,
        salutation: `เรียน อาจารย์ ${ic}`,
        paragraphs: [
          `สภามหาวิทยาลัยเวลโมราขอแสดงความยินดีและขอเรียนเชิญท่านเข้ารับตำแหน่งคณาจารย์ประจำ ${record.faculty || 'คณะวิชาการ'} เพื่อร่วมขับเคลื่อนหลักสูตรการสอนและการวิจัยระดับสูงบนวิทยาเขตเกาะเวลโมรา`,
          `เอกสารฉบับนี้ใช้ยืนยันสิทธิ์การเข้าถึงห้องปฏิบัติการ อาคารเรียน และห้องพักคณาจารย์ตลอดระยะเวลาการปฏิบัติหน้าที่ตามสัญญาจ้างอย่างเป็นทางการ`
        ],
        footerSign: 'สำนักงานอธิการบดี\nมหาวิทยาลัยเวลโมรา',
        stampText: 'FACULTY APPOINTED'
      };
    }

    if (record.role === 'แพทย์ประจำห้องพยาบาล') {
      return {
        headerTop: 'VELMORA UNIVERSITY • CAMPUS MEDICAL CENTER',
        docTitle: 'หนังสือแต่งตั้งบุคลากรทางการแพทย์',
        docSubtitle: 'สถานพยาบาลประจำวิทยาเขตเกาะเวลโมรา',
        salutation: `เรียน แพทย์หญิง/นายแพทย์ ${ic}`,
        paragraphs: [
          `ฝ่ายบริหารบุคลากรทางการแพทย์ มหาวิทยาลัยเวลโมรา ขอยืนยันการบรรจุและแต่งตั้งท่านเข้าปฏิบัติหน้าที่ในตำแหน่งแพทย์ประจำห้องพยาบาล เพื่อดูแลสุขภาพและความปลอดภัยของนักศึกษาและบุคลากรภายในวิทยาเขต`,
          `ขอให้ท่านนำเอกสารรับรองฉบับนี้แสดงต่อเจ้าหน้าที่ท่าเรือเพื่อรับบัตรประจำตัวและกุญแจเข้าถึงคลังเวชภัณฑ์ของสถานพยาบาล`
        ],
        footerSign: 'ผู้อำนวยการฝ่ายการแพทย์และสวัสดิการ\nมหาวิทยาลัยเวลโมรา',
        stampText: 'MEDICAL STAFF'
      };
    }

    if (record.role === 'เจ้าหน้าที่รักษาความปลอดภัย') {
      return {
        headerTop: 'VELMORA UNIVERSITY • CAMPUS SECURITY DIVISION',
        docTitle: 'หนังสือบรรจุเจ้าหน้าที่รักษาความปลอดภัย',
        docSubtitle: 'ฝ่ายรักษาความสงบเรียบร้อยวิทยาเขต',
        salutation: `เรียน คุณ ${ic}`,
        paragraphs: [
          `ฝ่ายรักษาความปลอดภัย มหาวิทยาลัยเวลโมรา ขอรับรองการบรรจุท่านเข้าปฏิบัติหน้าที่ดูแลความสงบเรียบร้อย จุดตรวจทางเข้า และความปลอดภัยโดยรอบวิทยาเขตเกาะเวลโมรา`,
          `กรุณาแสดงเอกสารฉบับนี้ต่อหัวหน้าเวรประจำท่าเรือเมื่อเดินทางมาถึง เพื่อรับเครื่องแบบ วิทยุสื่อสาร และตารางปฏิบัติการประจำจุด`
        ],
        footerSign: 'หัวหน้าฝ่ายรักษาความปลอดภัยวิทยาเขต\nมหาวิทยาลัยเวลโมรา',
        stampText: 'SECURITY CLEARANCE'
      };
    }

    // 3. Project Substratum (NO Velmora University Admission letterhead — Classified Sector Memo / Dossier)
    if (record.role === 'ผู้คุมกฎทาส') {
      return {
        headerTop: 'PROJECT SUBSTRATUM // COMMAND DIRECTIVE',
        docTitle: 'แฟ้มคำสั่งปฏิบัติการ: ผู้คุมกฎเขตใต้ดิน',
        docSubtitle: 'รหัสชั้นความลับ: OBSIDIAN-ENFORCER',
        salutation: `ถึง เจ้าหน้าที่ ${ic}`,
        paragraphs: [
          `คำสั่งอนุมัติจากศูนย์บัญชาการใต้ดิน: ท่านได้รับการบรรจุเข้าสู่หน่วยผู้คุมกฎแห่ง Project Substratum เพื่อควบคุมความสงบ ตรวจตราการเคลื่อนย้าย และบังคับใช้ระเบียบวินัยในชั้นใต้ดินอย่างเด็ดขาด`,
          `ห้ามเปิดเผยตัวตนและโครงสร้างปฏิบัติการเบื้องล่างต่อบุคคลภายนอกโดยเด็ดขาด การฝ่าฝืนมาตรการรักษาความลับมีโทษสูงสุดตามกฎเหล็กของเขตปฏิบัติการ`
        ],
        footerSign: 'ผู้บัญชาการสูงสุดเขตใต้ดิน\nPROJECT SUBSTRATUM',
        stampText: 'RESTRICTED // ENFORCER'
      };
    }

    if (record.role === 'หมอเถื่อนใต้ดิน') {
      return {
        headerTop: 'PROJECT SUBSTRATUM // BLACK CLINIC MEMO',
        docTitle: 'บันทึกมอบหมายงาน: ศัลยแพทย์เขตใต้ดิน',
        docSubtitle: 'รหัสชั้นความลับ: BIO-EXTRACTION UNIT',
        salutation: `ถึง แพทย์ผู้ปฏิบัติการ ${ic}`,
        paragraphs: [
          `ศูนย์ปฏิบัติการใต้ดินขอยืนยันสิทธิ์การเข้าถึงห้องผ่าตัดลับและคลังอุปกรณ์ชีวภาพสำหรับท่าน หน้าที่หลักคือการประคับประคองสภาพร่างกายของทรัพยากรมีชีวิตและดำเนินการตามคำสั่งพิเศษจากเบื้องบน`,
          `ทุกหัตถการภายในเขต Substratum อยู่เหนือข้อบังคับทางการแพทย์สากล และต้องเก็บรักษาบันทึกทั้งหมดไว้ภายในชั้นใต้ดินเท่านั้น`
        ],
        footerSign: 'ฝ่ายบริหารปฏิบัติการชีวภาพ\nPROJECT SUBSTRATUM',
        stampText: 'EYES ONLY // SURGEON'
      };
    }

    if (record.role === 'เหยื่อลักพาตัว' || record.role === 'ทาสใต้ดินแต่กำเนิด') {
      const isBorn = record.role === 'ทาสใต้ดินแต่กำเนิด';
      return {
        headerTop: 'PROJECT SUBSTRATUM // ASSET REGISTRY',
        docTitle: isBorn ? 'บันทึกทะเบียนทรัพย์สินกำเนิดในเขตใต้ดิน' : 'แฟ้มบันทึกการควบคุมตัวและโอนย้ายทรัพย์สิน',
        docSubtitle: isBorn ? 'สถานะ: แรงงานใต้ดินแต่กำเนิด (BORN ASSET)' : 'สถานะ: ผู้ถูกกักกันรายใหม่ (CAPTIVE ASSET)',
        salutation: `รหัสระบุตัวตน: ${ic}`,
        paragraphs: [
          isBorn
            ? `บันทึกนี้ยืนยันการขึ้นทะเบียนของท่านในฐานะประชากรแรงงานที่ถือกำเนิดและอยู่ภายใต้การครอบครองของระบบ Project Substratum สิทธิ์ในการเคลื่อนย้ายและการดำรงชีพทั้งหมดขึ้นอยู่กับคำสั่งของผู้คุมกฎประจำเขต`
            : `การเชื่อมต่อกับโลกภายนอกของท่านถูกตัดขาดอย่างสมบูรณ์แล้ว ณ เวลานี้ ท่านถูกโอนย้ายเข้าสู่บัญชีทรัพย์สินควบคุมของ Project Substratum และต้องปฏิบัติตามคำสั่งของผู้คุมกฎอย่างไม่มีเงื่อนไข`,
          `การขัดขืนหรือความพยายามหลบหนีออกจากเขตควบคุมจะนำไปสู่มาตรการลงทัณฑ์ขั้นเด็ดขาด`
        ],
        footerSign: 'สำนักทะเบียนเขตใต้ดิน\nPROJECT SUBSTRATUM',
        stampText: 'SUBSTRATUM ASSET'
      };
    }

    // 4. Undercover Spy (Classified Investigation Dossier — NO University admission letterhead)
    return {
      headerTop: 'CLASSIFIED DOSSIER // EXTERNAL INTELLIGENCE',
      docTitle: 'แฟ้มปฏิบัติการลับ: การแทรกซึมและสืบสวนสอบสวน',
      docSubtitle: 'ชั้นความลับสูงสุด: DEEP COVER // EYES ONLY',
      salutation: `ถึง สายสืบ/ผู้สื่อข่าวภาคสนาม ${ic}`,
      paragraphs: [
        `คำสั่งปฏิบัติการภาคสนาม: ตัวตนเบื้องหน้าของท่านได้รับการจัดทำเอกสารอำพรางเรียบร้อยแล้ว ภารกิจหลักคือการแทรกซึมเข้าสู่เกาะเพื่อรวบรวมหลักฐานความผิดปกติ การหายตัวไปของบุคคล และเครือข่ายใต้ดินที่ซ่อนอยู่เบื้องหลังฉากหน้าอันหรูหรา`,
        `กรุณาทำลายหรือซ่อนแฟ้มลับฉบับนี้ทันทีหลังอ่านจบ ติดต่อศูนย์ประสานงานผ่านช่องทางเข้ารหัสเท่านั้น และระมัดระวังบุคคลรอบตัวทุกฝีก้าว`
      ],
      footerSign: 'หน่วยข่าวกรองและสืบสวนอิสระ\nOPERATION: GLASS KEYHOLE',
      stampText: 'TOP SECRET // SPY'
    };
  }

  // ==================== PLAYER SEARCH & 4 STATUS FLOWS ====================
  const searchForm = document.getElementById('playerSearchForm');
  const searchInput = document.getElementById('playerSearchInput');
  const searchError = document.getElementById('searchErrorMsg');
  const resultSection = document.getElementById('playerResultSection');

  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const query = searchInput.value.trim().toLowerCase();
    searchError.classList.add('hidden');
    resultSection.classList.add('hidden');
    resultSection.innerHTML = '';

    if (!query) {
      searchError.classList.remove('hidden');
      return;
    }

    // Exact match only (never show suggestions or other people's data)
    const matched = roster.find(r =>
      r.icName.trim().toLowerCase() === query ||
      r.discordName.trim().toLowerCase() === query
    );

    if (!matched) {
      searchError.classList.remove('hidden');
      return;
    }

    currentMatchedRecord = matched;
    renderPlayerStatus(matched);
  });

  function renderPlayerStatus(record) {
    resultSection.classList.remove('hidden');
    const theme = getThemeConfig(record);

    if (record.status === 'รอสัม') {
      resultSection.innerHTML = `
        <div class="editorial-card p-6 sm:p-8 text-center letter-reveal">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-400/50 text-amber-200 text-xs font-tech tracking-widest uppercase mb-4">
            STATUS: รอสัมภาษณ์
          </div>
          <h3 class="font-serif-display text-2xl text-amber-100 mb-2">${escapeHtml(record.icName)}</h3>
          <p class="text-sm text-gray-300 mb-5">Discord: ${escapeHtml(record.discordName)}</p>
          <div class="max-w-lg mx-auto bg-black/40 border border-amber-500/30 rounded-lg p-5 text-sm sm:text-base text-amber-50/90 leading-relaxed">
            ขณะนี้รายชื่อของท่านอยู่ในสถานะ <span class="text-amber-300 font-semibold">รอการสัมภาษณ์</span><br/>
            กรุณาติดต่อนัดหมายเวลาสัมภาษณ์กับทีมงานใน <span class="text-emerald-300 font-semibold">Discord</span> ให้เรียบร้อยก่อน จึงจะสามารถเปิดรับซองจดหมายและตั๋วเข้าสู่เกาะจริงได้
          </div>
        </div>
      `;
      return;
    }

    if (record.status === 'รอตรวจ') {
      resultSection.innerHTML = `
        <div class="editorial-card p-6 sm:p-8 text-center letter-reveal">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-400/50 text-purple-200 text-xs font-tech tracking-widest uppercase mb-4">
            STATUS: อยู่ระหว่างการตรวจสอบ
          </div>
          <h3 class="font-serif-display text-2xl text-amber-100 mb-2">${escapeHtml(record.icName)}</h3>
          <p class="text-sm text-gray-300 mb-5">Discord: ${escapeHtml(record.discordName)}</p>
          <div class="max-w-lg mx-auto bg-black/40 border border-purple-500/30 rounded-lg p-5 text-sm sm:text-base text-purple-100/90 leading-relaxed">
            เอกสารและข้อมูลใบสมัครของท่านกำลังอยู่ระหว่างการตรวจสอบของคณะกรรมการ<br/>
            กรุณารอประกาศผลหรือติดตามความคืบหน้าจากทีมงานอีกครั้ง
          </div>
        </div>
      `;
      return;
    }

    if (record.status === 'ไม่ผ่าน') {
      const noteText = record.note && record.note.trim()
        ? escapeHtml(record.note)
        : 'ไม่ผ่านเกณฑ์การพิจารณาในรอบนี้';
      resultSection.innerHTML = `
        <div class="editorial-card p-6 sm:p-8 text-center border-rose-500/45 letter-reveal">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-400/50 text-rose-200 text-xs font-tech tracking-widest uppercase mb-4">
            STATUS: ไม่ผ่านการคัดเลือก
          </div>
          <h3 class="font-serif-display text-2xl text-rose-100 mb-2">${escapeHtml(record.icName)}</h3>
          <p class="text-sm text-gray-400 mb-5">Discord: ${escapeHtml(record.discordName)}</p>
          <div class="max-w-lg mx-auto bg-rose-950/40 border border-rose-500/35 rounded-lg p-5 text-left">
            <div class="text-xs font-tech uppercase tracking-wider text-rose-300 mb-1.5">หมายเหตุจากทีมงาน:</div>
            <p class="text-sm sm:text-base text-rose-50 leading-relaxed">${noteText}</p>
          </div>
        </div>
      `;
      return;
    }

    // Status === 'ผ่านสัม' -> Start 3-Step Sequence
    startPassedStep1Door(record, theme);
  }

  // STEP 1: Door Animation Scene (Peephole, Doorknob, Mail Slot, Sliding Wax-Sealed Envelope, Replay button)
  function startPassedStep1Door(record, theme) {
    resultSection.innerHTML = `
      <div class="editorial-card p-5 sm:p-8 relative overflow-hidden letter-reveal">
        <div class="flex items-center justify-between mb-4">
          <span class="text-xs font-tech tracking-widest text-emerald-300 uppercase">Step 1 / 3 — หน้าประตูห้องพัก</span>
          <button id="replayDoorBtn" type="button" class="editorial-btn px-3 py-1 bg-black/50 text-amber-200 text-xs cursor-pointer">
            ↻ เล่นซ้ำ
          </button>
        </div>

        <div class="door-scene-stage relative mx-auto max-w-md h-[400px] bg-gradient-to-b from-[#17121e] via-[#120d17] to-[#261c17] rounded-lg border border-amber-500/30 overflow-hidden shadow-2xl flex flex-col items-center justify-end">
          <!-- Room Door -->
          <div class="relative w-64 sm:w-72 h-[340px] bg-gradient-to-b from-[#2b1f29] via-[#211720] to-[#191118] border-x-4 border-t-4 border-[#3c2b35] rounded-t-md shadow-inner flex flex-col items-center">
            <!-- Peephole at top -->
            <div class="mt-7 w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 via-amber-600 to-amber-900 p-1 shadow-md">
              <div class="w-full h-full rounded-full bg-radial from-sky-200/40 via-slate-800 to-black border border-black"></div>
            </div>

            <!-- Door Upper Panel -->
            <div class="mt-5 w-44 h-24 border-2 border-[#3f2d38] rounded-sm bg-black/15"></div>

            <!-- Doorknob on the right -->
            <div class="absolute right-3.5 top-44 flex items-center">
              <div class="w-3 h-9 rounded-sm bg-gradient-to-b from-amber-400 to-amber-800 border border-amber-200/30"></div>
              <div class="-ml-1.5 w-6 h-6 rounded-full bg-gradient-to-br from-amber-200 via-amber-500 to-amber-900 shadow-lg"></div>
            </div>

            <!-- Mail Slot near bottom -->
            <div class="mt-auto mb-9 relative w-40 h-7 bg-[#0d080c] border-2 border-amber-600/60 rounded-sm shadow-inner">
              <div id="doorMailFlap" class="mail-flap absolute inset-0 bg-gradient-to-b from-amber-600 to-amber-800 border border-amber-300/40 flex items-center justify-center">
                <div class="w-16 h-0.5 bg-amber-200/40"></div>
              </div>
            </div>
          </div>

          <!-- Room Floor -->
          <div class="w-full h-14 bg-gradient-to-b from-[#2b1e16] to-[#140d09] border-t border-amber-500/20"></div>

          <!-- Sliding Envelope -->
          <div id="doorSlidingEnv" class="sliding-envelope absolute left-1/2 bottom-16 z-20 w-36 h-24 rounded-sm shadow-[0_12px_25px_rgba(0,0,0,0.8)] velvet-surface border border-amber-400/40 flex items-center justify-center" style="background: ${theme.envBg};">
            <div class="w-full h-full relative">
              <div class="absolute inset-x-0 top-0 h-11 border-b border-black/35" style="clip-path: polygon(0 0, 100% 0, 50% 100%); background: ${theme.envFlap};"></div>
              <!-- Wax Seal -->
              <div class="absolute left-1/2 top-9 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full shadow-md border border-white/25" style="background: radial-gradient(circle at 35% 35%, ${theme.waxColor}, ${theme.waxRim});"></div>
            </div>
          </div>
        </div>

        <!-- Step 2: Choice Box (appears after envelope lands) -->
        <div id="step2ChoiceBox" class="hidden mt-6 text-center space-y-3 letter-reveal">
          <p class="text-sm sm:text-base text-amber-100/90">
            มีซองเอกสารปิดผนึกตราครั่งสอดเข้ามาใต้บานประตูห้องพักของคุณ...
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <button id="acceptLetterBtn" type="button" class="editorial-btn px-6 py-2.5 bg-gradient-to-r from-[#4b1d78] to-[#125e43] text-amber-100 font-medium text-sm sm:text-base cursor-pointer">
              ✉️ รับจดหมาย
            </button>
            <button id="declineLetterBtn" type="button" class="editorial-btn px-6 py-2.5 bg-black/60 text-gray-300 text-sm sm:text-base cursor-pointer">
              🚪 ไม่รับจดหมาย
            </button>
          </div>
        </div>

        <!-- Declined Narrative Box -->
        <div id="declinedNarrativeBox" class="hidden mt-6 max-w-lg mx-auto bg-black/55 border border-amber-500/25 rounded-lg p-5 text-center space-y-3 letter-reveal">
          <p class="text-sm text-gray-300 leading-relaxed italic">
            คุณเลือกที่จะปล่อยซองจดหมายฉบับนั้นทิ้งไว้บนพื้นหน้าประตู ความเงียบงันโอบล้อมทางเดินสลัว ทว่าตราครั่งที่สะท้อนแสงไฟสลัวยังคงรอคอยการตัดสินใจของคุณอยู่ตรงนั้น...
          </p>
          <button id="reconsiderLetterBtn" type="button" class="editorial-btn px-5 py-2 bg-[#2b1742] text-amber-200 text-sm cursor-pointer">
            หยิบจดหมายขึ้นมาอ่าน
          </button>
        </div>
      </div>
    `;

    function runDoorAnim() {
      const flap = document.getElementById('doorMailFlap');
      const env = document.getElementById('doorSlidingEnv');
      const choice = document.getElementById('step2ChoiceBox');
      const declined = document.getElementById('declinedNarrativeBox');
      flap.classList.remove('is-open');
      env.classList.remove('is-delivered');
      choice.classList.add('hidden');
      declined.classList.add('hidden');

      setTimeout(() => flap.classList.add('is-open'), 350);
      setTimeout(() => env.classList.add('is-delivered'), 680);
      setTimeout(() => flap.classList.remove('is-open'), 1550);
      setTimeout(() => choice.classList.remove('hidden'), 1750);
    }

    runDoorAnim();
    document.getElementById('replayDoorBtn').addEventListener('click', runDoorAnim);
    document.getElementById('acceptLetterBtn').addEventListener('click', () => startPassedStep3Envelope(record, theme));
    document.getElementById('declineLetterBtn').addEventListener('click', () => {
      document.getElementById('step2ChoiceBox').classList.add('hidden');
      document.getElementById('declinedNarrativeBox').classList.remove('hidden');
    });
    document.getElementById('reconsiderLetterBtn').addEventListener('click', () => startPassedStep3Envelope(record, theme));
  }

  // STEP 3: Wax-Sealed Matte Velvet Envelope under Conical Spotlight -> Click to Open -> Save High-Res 1600x2000 PNG
  function startPassedStep3Envelope(record, theme) {
    const doc = buildDocumentContent(record);

    resultSection.innerHTML = `
      <div class="editorial-card p-5 sm:p-8 relative overflow-hidden letter-reveal">
        <!-- Conical Grainy Spotlight -->
        <div class="spotlight-cone"></div>

        <!-- Gold Topographic Lines behind Envelope -->
        <svg class="absolute inset-x-0 top-12 w-full h-64 opacity-30 pointer-events-none" viewBox="0 0 800 300" fill="none">
          <path d="M-20 140 C160 60, 260 220, 410 145 C560 70, 660 200, 820 115" stroke="#d4af37" stroke-width="1.2"/>
          <path d="M-20 158 C160 78, 260 238, 410 163 C560 88, 660 218, 820 133" stroke="#d4af37" stroke-width="0.9"/>
          <path d="M-20 176 C160 96, 260 256, 410 181 C560 106, 660 236, 820 151" stroke="#9ca3af" stroke-width="0.8"/>
        </svg>

        <div class="relative z-10 flex items-center justify-between mb-6">
          <span class="text-xs font-tech tracking-widest text-amber-300 uppercase">Step 3 / 3 — เปิดผนึกเอกสาร</span>
          <span class="px-3 py-0.5 rounded-full text-xs border ${theme.badgeClass}">${escapeHtml(record.role)}</span>
        </div>

        <!-- Sealed Envelope State with 3D Flap + Paper Slide-Out Animation -->
        <div id="sealedEnvelopeStage" class="envelope-stage-3d relative z-10 pt-24 pb-8 flex flex-col items-center">
          <div class="relative w-72 sm:w-96 h-52 sm:h-60 rounded-sm shadow-[0_24px_55px_rgba(0,0,0,0.85)] border border-amber-400/35" style="background: ${theme.envBg};">
            <!-- Inner Dark Cavity -->
            <div class="absolute inset-0 bg-black/35 rounded-sm z-0"></div>

            <!-- Sliding Cream Paper Sheet (slides up when opened) -->
            <div id="envPaperPull" class="envelope-paper-pull rounded-t-sm shadow-xl p-4 sm:p-5 text-[#1c1714] border border-[#cbb999] overflow-hidden" style="background-color: #F3ECE0;">
              <div class="font-tech text-[9px] sm:text-[10px] tracking-widest uppercase mb-1" style="color: ${theme.accentHex};">${escapeHtml(doc.headerTop)}</div>
              <div class="font-thai-serif font-bold text-xs sm:text-sm text-[#19130f] mb-1">${escapeHtml(doc.docTitle)}</div>
              <div class="font-thai-serif text-[11px] text-[#2b231d] font-semibold mb-1.5">${escapeHtml(doc.salutation)}</div>
              <div class="font-thai-serif text-[10px] leading-relaxed text-[#2b231d]/85 line-clamp-4">${escapeHtml(doc.paragraphs[0])}</div>
            </div>

            <!-- Envelope Front Pocket (covers lower half of paper while inside) -->
            <div class="velvet-surface absolute inset-0 z-15 pointer-events-none rounded-sm" style="background: ${theme.envBg}; clip-path: polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%);"></div>

            <!-- Envelope Top Flap (flips open in 3D) -->
            <div id="envTopFlap" class="envelope-flap-3d velvet-surface absolute inset-x-0 top-0 h-28 sm:h-32 border-b border-black/40 shadow-md" style="clip-path: polygon(0 0, 100% 0, 50% 100%); background: ${theme.envFlap};"></div>

            <!-- 3D Asymmetric Wax Seal + Starburst Glint -->
            <button id="breakWaxSealBtn" type="button" class="wax-seal-btn absolute left-1/2 top-28 sm:top-32 w-20 h-20 flex items-center justify-center" title="คลิกเพื่อเปิดผนึกตราครั่ง">
              <svg class="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]" viewBox="0 0 100 100">
                <path d="M50 7 C66 5, 81 14, 88 28 C95 43, 92 61, 84 74 C75 88, 59 95, 43 92 C27 90, 13 79, 9 62 C5 46, 12 27, 24 17 C33 10, 41 8, 50 7 Z" fill="${theme.waxRim}"/>
                <circle cx="49" cy="49" r="32" fill="${theme.waxColor}" stroke="${theme.waxRim}" stroke-width="2.5"/>
                <circle cx="49" cy="49" r="24" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
                <text x="49" y="56" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="22" fill="rgba(20,10,5,0.72)">V</text>
              </svg>
              <!-- Starburst Glint -->
              <svg class="starburst-glint absolute -top-1 right-1 w-7 h-7 text-amber-100 pointer-events-none" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0 L13.8 9.2 L24 12 L13.8 14.8 L12 24 L10.2 14.8 L0 12 L10.2 9.2 Z"/>
              </svg>
            </button>
          </div>
          <p id="clickSealHint" class="mt-6 text-sm text-amber-200/90 animate-pulse">คลิกที่ตราครั่งเพื่อเปิดอ่านเอกสาร</p>
        </div>

        <!-- Opened Letter Content State -->
        <div id="openedLetterStage" class="hidden relative z-10 letter-reveal">
          <div class="max-w-2xl mx-auto rounded-sm shadow-[0_24px_60px_rgba(0,0,0,0.8)] p-6 sm:p-10 text-[#1c1714] border-2 border-[#cbb999] relative overflow-hidden" style="background-color: #F3ECE0;">
            <!-- Subtle Watermark -->
            <div class="absolute inset-0 flex items-center justify-center opacity-[0.045] pointer-events-none">
              <span class="font-serif-display text-7xl sm:text-8xl font-bold tracking-widest -rotate-12">${theme.isSubstratum ? 'SUBSTRATUM' : theme.isSpy ? 'CLASSIFIED' : 'VELMORA'}</span>
            </div>

            <div class="relative z-10">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2c221b]/20 pb-3 mb-5">
                <span class="font-tech text-[11px] sm:text-xs tracking-[0.2em] font-semibold uppercase" style="color: ${theme.accentHex};">
                  ${escapeHtml(doc.headerTop)}
                </span>
                <span class="font-tech text-[11px] px-2 py-0.5 border border-[#2c221b]/30 text-[#2c221b]/75 uppercase">
                  ${escapeHtml(doc.stampText)}
                </span>
              </div>

              <h3 class="font-thai-serif text-xl sm:text-2xl font-bold text-[#19130f] mb-1">
                ${escapeHtml(doc.docTitle)}
              </h3>
              <p class="text-xs sm:text-sm font-medium mb-6" style="color: ${theme.accentHex};">
                ${escapeHtml(doc.docSubtitle)}
              </p>

              <p class="font-thai-serif font-semibold text-base sm:text-lg mb-4 text-[#19130f]">
                ${escapeHtml(doc.salutation)}
              </p>

              <div class="space-y-4 text-sm sm:text-base leading-relaxed text-[#2b231d] font-thai-serif">
                ${doc.paragraphs.map(p => `<p class="indent-6">${escapeHtml(p)}</p>`).join('')}
              </div>

              <div class="mt-8 pt-5 border-t border-[#2c221b]/20 flex flex-wrap items-end justify-between gap-4">
                <div class="text-xs text-[#594b3f]">
                  <div>ผู้รับรอง: <span class="font-semibold text-[#19130f]">${escapeHtml(record.icName)}</span></div>
                  <div>Discord: ${escapeHtml(record.discordName)}</div>
                </div>
                <div class="text-right font-thai-serif text-xs sm:text-sm font-semibold text-[#19130f] whitespace-pre-line">
                  ${escapeHtml(doc.footerSign)}
                </div>
              </div>
            </div>
          </div>

          <!-- High-Res PNG Export Button -->
          <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button id="exportPngBtn" type="button" class="editorial-btn px-7 py-3 bg-gradient-to-r from-[#522082] via-[#2b3b5c] to-[#105c40] text-amber-100 font-medium text-sm sm:text-base cursor-pointer shadow-xl">
              บันทึกภาพเอกสาร (.PNG)
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('breakWaxSealBtn').addEventListener('click', () => {
      const sealBtn = document.getElementById('breakWaxSealBtn');
      const hint = document.getElementById('clickSealHint');
      const flap = document.getElementById('envTopFlap');
      const paper = document.getElementById('envPaperPull');

      sealBtn.classList.add('is-broken');
      if (hint) hint.classList.add('opacity-0');

      setTimeout(() => flap.classList.add('is-opened'), 220);
      setTimeout(() => paper.classList.add('is-pulled'), 550);
      setTimeout(() => {
        document.getElementById('sealedEnvelopeStage').classList.add('hidden');
        document.getElementById('openedLetterStage').classList.remove('hidden');
      }, 1550);
    });

    document.getElementById('exportPngBtn').addEventListener('click', () => {
      exportDocumentPng(record, theme, doc);
    });
  }

  // ==================== 1600x2000 HIGH-RES PNG RENDERER ====================
  async function exportDocumentPng(record, theme, doc) {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const canvas = document.getElementById('pngExportCanvas');
    const ctx = canvas.getContext('2d');
    const W = 1600;
    const H = 2000;

    // 1. Dark Studio Background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (theme.isSubstratum) {
      bgGrad.addColorStop(0, '#0d0608');
      bgGrad.addColorStop(0.5, '#190a0e');
      bgGrad.addColorStop(1, '#0b0b0e');
    } else if (theme.isSpy) {
      bgGrad.addColorStop(0, '#061121');
      bgGrad.addColorStop(0.5, '#0b1e38');
      bgGrad.addColorStop(1, '#040b14');
    } else {
      bgGrad.addColorStop(0, '#140824');
      bgGrad.addColorStop(0.5, '#18142c');
      bgGrad.addColorStop(1, '#09241b');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Topographic Gold Contour Lines
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const yBase = 160 + i * 24;
      ctx.moveTo(0, yBase);
      ctx.bezierCurveTo(420, yBase - 110, 1180, yBase + 130, W, yBase - 40);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Conical Spotlight from Top
    const spotGrad = ctx.createLinearGradient(W / 2, 0, W / 2, 1100);
    spotGrad.addColorStop(0, 'rgba(255, 244, 204, 0.22)');
    spotGrad.addColorStop(1, 'rgba(255, 244, 204, 0)');
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.moveTo(540, 0);
    ctx.lineTo(1060, 0);
    ctx.lineTo(1540, 1150);
    ctx.lineTo(60, 1150);
    ctx.closePath();
    ctx.fill();

    // 4. Cream Paper Sheet (#F3ECE0)
    const cardX = 140;
    const cardY = 210;
    const cardW = 1320;
    const cardH = 1580;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
    ctx.shadowBlur = 55;
    ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#F3ECE0';
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.restore();

    // Inner Double Border
    ctx.strokeStyle = theme.accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(cardX + 36, cardY + 36, cardW - 72, cardH - 72);
    ctx.strokeStyle = 'rgba(44, 34, 27, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cardX + 48, cardY + 48, cardW - 96, cardH - 96);

    // Watermark
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.2);
    ctx.fillStyle = 'rgba(28, 23, 20, 0.045)';
    ctx.font = 'bold 128px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.fillText(theme.isSubstratum ? 'SUBSTRATUM' : theme.isSpy ? 'CLASSIFIED' : 'VELMORA', 0, 40);
    ctx.restore();

    // Header Top
    ctx.fillStyle = theme.accentHex;
    ctx.font = '600 26px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(doc.headerTop, cardX + 90, cardY + 125);

    // Stamp Badge
    ctx.strokeStyle = theme.accentHex;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cardX + cardW - 390, cardY + 92, 300, 48);
    ctx.font = '600 22px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(doc.stampText, cardX + cardW - 240, cardY + 124);

    // Divider Line
    ctx.strokeStyle = 'rgba(44, 34, 27, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 90, cardY + 162);
    ctx.lineTo(cardX + cardW - 90, cardY + 162);
    ctx.stroke();

    // Document Title & Subtitle
    ctx.textAlign = 'left';
    ctx.fillStyle = '#19130f';
    ctx.font = 'bold 48px "Noto Serif Thai", "Sarabun", sans-serif';
    ctx.fillText(doc.docTitle, cardX + 90, cardY + 250);

    ctx.fillStyle = theme.accentHex;
    ctx.font = '600 30px "Sarabun", sans-serif';
    ctx.fillText(doc.docSubtitle, cardX + 90, cardY + 308);

    // Salutation
    ctx.fillStyle = '#19130f';
    ctx.font = 'bold 36px "Noto Serif Thai", "Sarabun", sans-serif';
    ctx.fillText(doc.salutation, cardX + 90, cardY + 410);

    // Thai Word-Wrapping Helper (using Intl.Segmenter when available for clean Thai line breaks!)
    function wrapThaiText(context, text, maxWidth) {
      let tokens = [];
      if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
        for (const seg of segmenter.segment(text)) {
          tokens.push(seg.segment);
        }
      } else {
        tokens = text.split('');
      }

      const lines = [];
      let currentLine = '';
      for (const token of tokens) {
        const testLine = currentLine + token;
        if (context.measureText(testLine).width > maxWidth && currentLine.length > 0) {
          lines.push(currentLine.trimEnd());
          currentLine = token.trimStart();
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine.trim().length > 0) {
        lines.push(currentLine.trimEnd());
      }
      return lines;
    }

    // Render Paragraphs
    ctx.fillStyle = '#2b231d';
    ctx.font = '400 32px "Noto Serif Thai", "Sarabun", sans-serif';
    let cursorY = cardY + 490;
    const maxTextW = cardW - 180;
    const lineHeight = 56;

    for (const para of doc.paragraphs) {
      const lines = wrapThaiText(ctx, '      ' + para, maxTextW);
      for (const line of lines) {
        ctx.fillText(line, cardX + 90, cursorY);
        cursorY += lineHeight;
      }
      cursorY += 30;
    }

    // Wax Seal on Bottom Left of Paper
    const sealX = cardX + 185;
    const sealY = cardY + cardH - 220;
    ctx.save();
    ctx.beginPath();
    ctx.arc(sealX, sealY, 64, 0, Math.PI * 2);
    ctx.fillStyle = theme.waxRim;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sealX - 2, sealY - 2, 54, 0, Math.PI * 2);
    ctx.fillStyle = theme.waxColor;
    ctx.fill();
    ctx.fillStyle = 'rgba(20, 10, 5, 0.72)';
    ctx.font = 'bold 46px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.fillText('V', sealX - 2, sealY + 14);
    ctx.restore();

    // Recipient & Signature Footer
    ctx.textAlign = 'left';
    ctx.fillStyle = '#594b3f';
    ctx.font = '500 26px "Sarabun", sans-serif';
    ctx.fillText(`ผู้รับรอง: ${record.icName}`, cardX + 290, cardY + cardH - 235);
    ctx.fillText(`Discord: ${record.discordName}`, cardX + 290, cardY + cardH - 192);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#19130f';
    ctx.font = '600 28px "Noto Serif Thai", "Sarabun", sans-serif';
    const signLines = doc.footerSign.split('\n');
    signLines.forEach((sl, idx) => {
      ctx.fillText(sl, cardX + cardW - 90, cardY + cardH - 235 + idx * 42);
    });

    // Trigger Download with IC Name
    const safeName = record.icName.replace(/[^a-zA-Z0-9ก-๙_-]/g, '_');
    const link = document.createElement('a');
    link.download = `Velmora_${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast(`บันทึกภาพเอกสาร Velmora_${safeName}.png เรียบร้อยแล้ว`);
  }

  // ==================== ADMIN ACCESS & DASHBOARD ====================
  const adminModal = document.getElementById('adminLoginModal');
  const adminPassInput = document.getElementById('adminPasswordInput');
  const adminLoginError = document.getElementById('adminLoginError');
  const playerView = document.getElementById('playerView');
  const adminDashboard = document.getElementById('adminDashboard');

  document.getElementById('openAdminModalBtn').addEventListener('click', () => {
    if (isAdminLoggedIn) {
      playerView.classList.add('hidden');
      adminDashboard.classList.remove('hidden');
      renderAdminDashboard();
      return;
    }
    adminPassInput.value = '';
    adminLoginError.classList.add('hidden');
    adminModal.classList.remove('hidden');
    setTimeout(() => adminPassInput.focus(), 50);
  });

  document.getElementById('closeAdminLoginBtn').addEventListener('click', () => {
    adminModal.classList.add('hidden');
  });

  document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (['Janus', 'JANUS', 'janus'].includes(adminPassInput.value.trim())) {
      isAdminLoggedIn = true;
      adminModal.classList.add('hidden');
      playerView.classList.add('hidden');
      adminDashboard.classList.remove('hidden');
      renderAdminDashboard();
      showToast('เข้าสู่ระบบผู้ดูแลสำเร็จ');
    } else {
      adminLoginError.classList.remove('hidden');
    }
  });

  document.getElementById('backToPlayerBtn').addEventListener('click', () => {
    adminDashboard.classList.add('hidden');
    playerView.classList.remove('hidden');
  });

  document.getElementById('adminLogoutBtn').addEventListener('click', () => {
    isAdminLoggedIn = false;
    adminDashboard.classList.add('hidden');
    playerView.classList.remove('hidden');
    showToast('ออกจากระบบผู้ดูแลแล้ว');
  });

  // Quota Calculation & Rendering (100-person structure)
  function renderQuotaBars() {
    const passed = roster.filter(r => r.status === 'ผ่านสัม');
    document.getElementById('totalPassedCount').textContent = passed.length;
    document.getElementById('totalRecordsCount').textContent = roster.length;

    const students = passed.filter(r => r.role === 'นักศึกษา');
    const facRed = students.filter(r => r.faculty === 'คณะการบริหารและยุทธศาสตร์โลก').length;
    const facBlue = students.filter(r => r.faculty === 'คณะนวัตกรรมและวิทยาศาสตร์ขั้นสูง').length;
    const facYellow = students.filter(r => r.faculty === 'คณะศิลปะ วัฒนธรรม และสุนทรียศาสตร์ชั้นสูง').length;

    document.getElementById('qStudentText').textContent = `${students.length} / 42`;
    document.getElementById('qStudentBar').style.width = `${Math.min(100, (students.length / 42) * 100)}%`;
    document.getElementById('qFacRed').textContent = facRed;
    document.getElementById('qFacBlue').textContent = facBlue;
    document.getElementById('qFacYellow').textContent = facYellow;

    const profs = passed.filter(r => r.role === 'อาจารย์').length;
    const docs = passed.filter(r => r.role === 'แพทย์ประจำห้องพยาบาล').length;
    const guards = passed.filter(r => r.role === 'เจ้าหน้าที่รักษาความปลอดภัย').length;
    const staffTotal = profs + docs + guards;
    document.getElementById('qStaffText').textContent = `${staffTotal} / 12`;
    document.getElementById('qStaffBar').style.width = `${Math.min(100, (staffTotal / 12) * 100)}%`;
    document.getElementById('qStaffSub').innerHTML = `<span>อาจารย์ ${profs}/6</span><span>แพทย์ ${docs}/2</span><span>รปภ. ${guards}/4</span>`;

    const enforcers = passed.filter(r => r.role === 'ผู้คุมกฎทาส').length;
    const surgeons = passed.filter(r => r.role === 'หมอเถื่อนใต้ดิน').length;
    const slaves = passed.filter(r => r.role === 'เหยื่อลักพาตัว' || r.role === 'ทาสใต้ดินแต่กำเนิด').length;
    const subTotal = enforcers + surgeons + slaves;
    document.getElementById('qSubText').textContent = `${subTotal} / 41`;
    document.getElementById('qSubBar').style.width = `${Math.min(100, (subTotal / 41) * 100)}%`;
    document.getElementById('qSubSub').innerHTML = `<span>ผู้คุม ${enforcers}/6</span><span>หมอเถื่อน ${surgeons}/2</span><span>ทาส ${slaves}/33</span>`;

    const spies = passed.filter(r => r.role === 'สายลับ').length;
    document.getElementById('qSpyText').textContent = `${spies} / 5`;
    document.getElementById('qSpyBar').style.width = `${Math.min(100, (spies / 5) * 100)}%`;
    document.getElementById('qSpySub').textContent = `นักข่าวสืบสวน / สายลับ: ${spies} / 5`;
  }

  function renderAdminDashboard() {
    renderQuotaBars();

    const searchQ = document.getElementById('adminFilterInput').value.trim().toLowerCase();
    const statusF = document.getElementById('adminStatusFilter').value;

    const filtered = roster.filter(r => {
      const matchText = !searchQ ||
        r.icName.toLowerCase().includes(searchQ) ||
        r.discordName.toLowerCase().includes(searchQ) ||
        r.role.toLowerCase().includes(searchQ) ||
        (r.faculty || '').toLowerCase().includes(searchQ);
      const matchStatus = statusF === 'ALL' || r.status === statusF;
      return matchText && matchStatus;
    });

    const tbody = document.getElementById('adminTableBody');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-gray-400">ไม่พบข้อมูลรายชื่อในเงื่อนไขที่เลือก</td></tr>`;
    } else {
      tbody.innerHTML = filtered.map(r => {
        const theme = getThemeConfig(r);
        const checked = selectedIds.has(r.id) ? 'checked' : '';
        const facDisplay = r.faculty ? `${r.faculty}${r.studentType ? ' (' + r.studentType + ')' : ''}` : '-';
        return `
          <tr class="hover:bg-white/5 transition-colors">
            <td class="p-3">
              <input type="checkbox" class="row-checkbox rounded accent-amber-400 cursor-pointer" data-id="${escapeHtml(r.id)}" ${checked} />
            </td>
            <td class="p-3 font-medium text-amber-100">${escapeHtml(r.icName)}</td>
            <td class="p-3 text-gray-300">${escapeHtml(r.discordName)}</td>
            <td class="p-3">
              <span class="px-2 py-0.5 rounded text-xs border ${theme.badgeClass}">${escapeHtml(r.role)}</span>
            </td>
            <td class="p-3 text-xs text-gray-300">${escapeHtml(facDisplay)}</td>
            <td class="p-3">
              <select class="inline-status-select px-2 py-1 bg-black/60 border border-amber-500/35 rounded text-xs text-amber-100 cursor-pointer" data-id="${escapeHtml(r.id)}">
                <option value="ผ่านสัม" ${r.status === 'ผ่านสัม' ? 'selected' : ''}>ผ่านสัม</option>
                <option value="รอสัม" ${r.status === 'รอสัม' ? 'selected' : ''}>รอสัม</option>
                <option value="รอตรวจ" ${r.status === 'รอตรวจ' ? 'selected' : ''}>รอตรวจ</option>
                <option value="ไม่ผ่าน" ${r.status === 'ไม่ผ่าน' ? 'selected' : ''}>ไม่ผ่าน</option>
              </select>
            </td>
            <td class="p-3 text-xs text-gray-400 max-w-[180px] truncate" title="${escapeHtml(r.note || '')}">${escapeHtml(r.note || '-')}</td>
            <td class="p-3 text-right whitespace-nowrap space-x-2">
              <button type="button" class="preview-row-btn text-xs text-emerald-300 hover:underline cursor-pointer" data-id="${escapeHtml(r.id)}">ดูตัวอย่าง</button>
              <button type="button" class="edit-row-btn text-xs text-amber-300 hover:underline cursor-pointer" data-id="${escapeHtml(r.id)}">แก้ไข</button>
              <button type="button" class="delete-row-btn text-xs text-rose-400 hover:underline cursor-pointer" data-id="${escapeHtml(r.id)}">ลบ</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    // Sync Bulk Bar
    const bulkBar = document.getElementById('bulkActionBar');
    const selCount = selectedIds.size;
    document.getElementById('selectedCountBadge').textContent = selCount;
    bulkBar.classList.toggle('hidden', selCount === 0);

    const selectAllCb = document.getElementById('selectAllCheckbox');
    selectAllCb.checked = filtered.length > 0 && filtered.every(r => selectedIds.has(r.id));
  }

  // Event Delegation for Admin Table
  document.getElementById('adminTableBody').addEventListener('change', (e) => {
    if (e.target.classList.contains('row-checkbox')) {
      const id = e.target.dataset.id;
      if (e.target.checked) selectedIds.add(id);
      else selectedIds.delete(id);
      renderAdminDashboard();
    } else if (e.target.classList.contains('inline-status-select')) {
      const id = e.target.dataset.id;
      const rec = roster.find(r => r.id === id);
      if (rec) {
        rec.status = e.target.value;
        saveRoster();
        renderQuotaBars();
        showToast(`อัปเดตสถานะของ ${rec.icName} เป็น "${rec.status}"`);
      }
    }
  });

  let currentPreviewRecord = null;
  function renderAdminPreviewBody(rec) {
    const theme = getThemeConfig(rec);
    const doc = buildDocumentContent(rec);

    const roleBadge = document.getElementById('previewRoleBadge');
    roleBadge.className = `px-2.5 py-0.5 rounded-full text-xs border ${theme.badgeClass}`;
    roleBadge.textContent = rec.role;

    document.getElementById('previewStatusBadge').textContent = `สถานะ: ${rec.status}`;
    document.getElementById('previewEnvelopeMini').innerHTML = `
      <div class="relative w-52 h-32 rounded-sm shadow-xl velvet-surface border border-amber-400/35" style="background: ${theme.envBg};">
        <div class="absolute inset-x-0 top-0 h-16 border-b border-black/40" style="clip-path: polygon(0 0, 100% 0, 50% 100%); background: ${theme.envFlap};"></div>
        <div class="absolute left-1/2 top-16 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full shadow-md border border-white/25 flex items-center justify-center font-serif-display text-xs font-bold text-black/70" style="background: radial-gradient(circle at 35% 35%, ${theme.waxColor}, ${theme.waxRim});">V</div>
      </div>
    `;

    document.getElementById('adminPreviewContent').innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2c221b]/20 pb-3 mb-4">
        <span class="font-tech text-[11px] sm:text-xs tracking-[0.2em] font-semibold uppercase" style="color: ${theme.accentHex};">
          ${escapeHtml(doc.headerTop)}
        </span>
        <span class="font-tech text-[11px] px-2 py-0.5 border border-[#2c221b]/30 text-[#2c221b]/75 uppercase">
          ${escapeHtml(doc.stampText)}
        </span>
      </div>
      <h4 class="font-thai-serif text-xl font-bold text-[#19130f] mb-1">${escapeHtml(doc.docTitle)}</h4>
      <p class="text-xs sm:text-sm font-medium mb-5" style="color: ${theme.accentHex};">${escapeHtml(doc.docSubtitle)}</p>
      <p class="font-thai-serif font-semibold text-base mb-3 text-[#19130f]">${escapeHtml(doc.salutation)}</p>
      <div class="space-y-3 text-sm leading-relaxed text-[#2b231d] font-thai-serif">
        ${doc.paragraphs.map(p => `<p class="indent-6">${escapeHtml(p)}</p>`).join('')}
      </div>
      <div class="mt-6 pt-4 border-t border-[#2c221b]/20 flex flex-wrap items-end justify-between gap-4">
        <div class="text-xs text-[#594b3f]">
          <div>ผู้รับรอง: <span class="font-semibold text-[#19130f]">${escapeHtml(rec.icName)}</span></div>
          <div>Discord: ${escapeHtml(rec.discordName)}</div>
        </div>
        <div class="text-right font-thai-serif text-xs sm:text-sm font-semibold text-[#19130f] whitespace-pre-line">${escapeHtml(doc.footerSign)}</div>
      </div>
    `;
  }

  function syncPreviewSwitcherVisibility() {
    const r = document.getElementById('previewSwitchRole').value;
    document.getElementById('previewSwitchFacWrap').classList.toggle('hidden', r !== 'นักศึกษา' && r !== 'อาจารย์');
    document.getElementById('previewSwitchTypeWrap').classList.toggle('hidden', r !== 'นักศึกษา');
  }

  function updatePreviewFromSwitchers() {
    if (!currentPreviewRecord) return;
    syncPreviewSwitcherVisibility();
    const role = document.getElementById('previewSwitchRole').value;
    currentPreviewRecord = {
      ...currentPreviewRecord,
      role,
      faculty: (role === 'นักศึกษา' || role === 'อาจารย์') ? document.getElementById('previewSwitchFaculty').value : '',
      studentType: role === 'นักศึกษา' ? document.getElementById('previewSwitchType').value : ''
    };
    renderAdminPreviewBody(currentPreviewRecord);
  }

  ['previewSwitchRole', 'previewSwitchFaculty', 'previewSwitchType'].forEach(id => {
    document.getElementById(id).addEventListener('change', updatePreviewFromSwitchers);
  });

  function openAdminPreviewModal(id) {
    const rec = roster.find(r => r.id === id);
    if (!rec) return;
    currentPreviewRecord = { ...rec };
    document.getElementById('previewSwitchRole').value = rec.role;
    if (rec.faculty) document.getElementById('previewSwitchFaculty').value = rec.faculty;
    if (rec.studentType) document.getElementById('previewSwitchType').value = rec.studentType;
    syncPreviewSwitcherVisibility();
    renderAdminPreviewBody(currentPreviewRecord);
    document.getElementById('adminPreviewModal').classList.remove('hidden');
  }

  document.getElementById('closeAdminPreviewBtn').addEventListener('click', () => {
    document.getElementById('adminPreviewModal').classList.add('hidden');
  });
  document.getElementById('closeAdminPreviewFooterBtn').addEventListener('click', () => {
    document.getElementById('adminPreviewModal').classList.add('hidden');
  });
  document.getElementById('adminPreviewExportPngBtn').addEventListener('click', () => {
    if (!currentPreviewRecord) return;
    const theme = getThemeConfig(currentPreviewRecord);
    const doc = buildDocumentContent(currentPreviewRecord);
    exportDocumentPng(currentPreviewRecord, theme, doc);
  });

  document.getElementById('adminTableBody').addEventListener('click', (e) => {
    if (e.target.classList.contains('preview-row-btn')) {
      openAdminPreviewModal(e.target.dataset.id);
    } else if (e.target.classList.contains('edit-row-btn')) {
      openRecordModal(e.target.dataset.id);
    } else if (e.target.classList.contains('delete-row-btn')) {
      const id = e.target.dataset.id;
      roster = roster.filter(r => r.id !== id);
      selectedIds.delete(id);
      saveRoster();
      renderAdminDashboard();
      showToast('ลบรายชื่อเรียบร้อยแล้ว');
    }
  });

  document.getElementById('selectAllCheckbox').addEventListener('change', (e) => {
    const checkboxes = document.querySelectorAll('.row-checkbox');
    checkboxes.forEach(cb => {
      const id = cb.dataset.id;
      if (e.target.checked) selectedIds.add(id);
      else selectedIds.delete(id);
    });
    renderAdminDashboard();
  });

  document.getElementById('applyBulkStatusBtn').addEventListener('click', () => {
    const newStatus = document.getElementById('bulkStatusSelect').value;
    roster.forEach(r => {
      if (selectedIds.has(r.id)) r.status = newStatus;
    });
    saveRoster();
    renderAdminDashboard();
    showToast(`เปลี่ยนสถานะ ${selectedIds.size} รายการเป็น "${newStatus}" แล้ว`);
  });

  document.getElementById('bulkDeleteBtn').addEventListener('click', () => {
    const count = selectedIds.size;
    roster = roster.filter(r => !selectedIds.has(r.id));
    selectedIds.clear();
    saveRoster();
    renderAdminDashboard();
    showToast(`ลบ ${count} รายการที่เลือกแล้ว`);
  });

  document.getElementById('adminFilterInput').addEventListener('input', renderAdminDashboard);
  document.getElementById('adminStatusFilter').addEventListener('change', renderAdminDashboard);

  // ==================== ADD / EDIT MODAL ====================
  const recordModal = document.getElementById('recordModal');
  const formRole = document.getElementById('formRole');
  const studentFieldsWrap = document.getElementById('studentFieldsWrap');
  const studentTypeWrap = document.getElementById('studentTypeWrap');

  function syncStudentFieldsVisibility() {
    const role = formRole.value;
    const needsFaculty = role === 'นักศึกษา' || role === 'อาจารย์';
    studentFieldsWrap.classList.toggle('hidden', !needsFaculty);
    studentTypeWrap.classList.toggle('hidden', role !== 'นักศึกษา');
  }
  formRole.addEventListener('change', syncStudentFieldsVisibility);

  function openRecordModal(editId = null) {
    document.getElementById('editRecordId').value = editId || '';
    if (editId) {
      const rec = roster.find(r => r.id === editId);
      if (!rec) return;
      document.getElementById('recordModalTitle').textContent = 'แก้ไขข้อมูลรายชื่อ';
      document.getElementById('formIcName').value = rec.icName;
      document.getElementById('formDiscordName').value = rec.discordName;
      formRole.value = rec.role;
      document.getElementById('formStatus').value = rec.status;
      if (rec.faculty) document.getElementById('formFaculty').value = rec.faculty;
      if (rec.studentType) document.getElementById('formStudentType').value = rec.studentType;
      document.getElementById('formNote').value = rec.note || '';
    } else {
      document.getElementById('recordModalTitle').textContent = 'เพิ่มรายชื่อใหม่';
      document.getElementById('recordForm').reset();
    }
    syncStudentFieldsVisibility();
    recordModal.classList.remove('hidden');
  }

  document.getElementById('openAddRecordBtn').addEventListener('click', () => openRecordModal(null));
  document.getElementById('closeRecordModalBtn').addEventListener('click', () => recordModal.classList.add('hidden'));
  document.getElementById('cancelRecordModalBtn').addEventListener('click', () => recordModal.classList.add('hidden'));

  document.getElementById('recordForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('editRecordId').value;
    const role = formRole.value;
    const payload = {
      id: editId || 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      icName: document.getElementById('formIcName').value.trim(),
      discordName: document.getElementById('formDiscordName').value.trim(),
      role,
      faculty: (role === 'นักศึกษา' || role === 'อาจารย์') ? document.getElementById('formFaculty').value : '',
      studentType: role === 'นักศึกษา' ? document.getElementById('formStudentType').value : '',
      status: document.getElementById('formStatus').value,
      note: document.getElementById('formNote').value.trim()
    };

    if (editId) {
      const idx = roster.findIndex(r => r.id === editId);
      if (idx !== -1) roster[idx] = payload;
    } else {
      roster.unshift(payload);
    }

    saveRoster();
    recordModal.classList.add('hidden');
    renderAdminDashboard();
    showToast(editId ? 'บันทึกการแก้ไขแล้ว' : 'เพิ่มรายชื่อใหม่เรียบร้อยแล้ว');
  });

  // ==================== CSV / TSV IMPORT & EXPORT ====================
  function parseDelimitedText(text) {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return 0;

    let added = 0;
    lines.forEach((line, idx) => {
      const sep = line.includes('\t') ? '\t' : ',';
      const cols = line.split(sep).map(c => c.replace(/^"|"$/g, '').trim());
      if (cols.length < 2) return;
      // Skip header row if detected
      if (idx === 0 && (cols[0].toLowerCase().includes('ic') || cols[0].includes('ชื่อ'))) return;

      const [icName, discordName, role = 'นักศึกษา', faculty = '', studentType = '', status = 'รอตรวจ', note = ''] = cols;
      if (!icName || !discordName) return;

      roster.push({
        id: 'imp_' + Date.now() + '_' + idx,
        icName,
        discordName,
        role: role || 'นักศึกษา',
        faculty,
        studentType,
        status: ['ผ่านสัม', 'รอสัม', 'ไม่ผ่าน', 'รอตรวจ'].includes(status) ? status : 'รอตรวจ',
        note
      });
      added++;
    });
    return added;
  }

  document.getElementById('csvFileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const count = parseDelimitedText(ev.target.result);
      saveRoster();
      renderAdminDashboard();
      showToast(`นำเข้าข้อมูลจากไฟล์สำเร็จ ${count} รายการ`);
      e.target.value = '';
    };
    reader.readAsText(file, 'UTF-8');
  });

  const pasteModal = document.getElementById('pasteModal');
  document.getElementById('openPasteModalBtn').addEventListener('click', () => {
    document.getElementById('pasteDataArea').value = '';
    pasteModal.classList.remove('hidden');
  });
  document.getElementById('closePasteModalBtn').addEventListener('click', () => pasteModal.classList.add('hidden'));
  document.getElementById('cancelPasteBtn').addEventListener('click', () => pasteModal.classList.add('hidden'));
  document.getElementById('confirmPasteBtn').addEventListener('click', () => {
    const raw = document.getElementById('pasteDataArea').value;
    const count = parseDelimitedText(raw);
    saveRoster();
    pasteModal.classList.add('hidden');
    renderAdminDashboard();
    showToast(`นำเข้าข้อมูลจากคลิปบอร์ดสำเร็จ ${count} รายการ`);
  });

  function downloadCsvFile(filename, content) {
    const bom = '\uFEFF';
    const blob = new Blob([bom + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById('downloadSampleCsvBtn').addEventListener('click', () => {
    const sample = [
      'ชื่อ IC,ชื่อ Discord,บทบาท,คณะ,ประเภทนักศึกษา,สถานะ,หมายเหตุ',
      'Lucian Sterling,lucian#001,นักศึกษา,คณะการบริหารและยุทธศาสตร์โลก,ชนชั้นสูง,ผ่านสัม,',
      'Iris Hawthorne,iris_sci,นักศึกษา,คณะนวัตกรรมและวิทยาศาสตร์ขั้นสูง,อัจฉริยะ,รอสัม,',
      'Subject-14,sub_14,เหยื่อลักพาตัว,,,รอตรวจ,',
      'Agent K,agent_k,สายลับ,,,ผ่านสัม,'
    ].join('\n');
    downloadCsvFile('velmora_sample_template.csv', sample);
    showToast('ดาวน์โหลดไฟล์ตัวอย่าง .CSV แล้ว');
  });

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const header = 'ชื่อ IC,ชื่อ Discord,บทบาท,คณะ,ประเภทนักศึกษา,สถานะ,หมายเหตุ';
    const rows = roster.map(r => [
      r.icName, r.discordName, r.role, r.faculty || '', r.studentType || '', r.status, (r.note || '').replace(/[\r\n]+/g, ' ')
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    downloadCsvFile('velmora_substratum_roster.csv', [header, ...rows].join('\n'));
    showToast('ส่งออกข้อมูลทั้งหมดเป็น .CSV แล้ว');
  });

  // Init
  loadRoster();
})();
