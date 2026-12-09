// ==================== CONFIGURATION & STATE ====================
const ADMIN_PASS = 'Janus';
const STORAGE_KEY = 'velmora_substratum_roster_v1';

let applicants = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let selectedIds = new Set();
let currentFoundRecord = null;
let doorAnimTimers = [];

// ==================== DOM ELEMENTS ====================
const playerView = document.getElementById('playerView');
const resultView = document.getElementById('resultView');
const adminView = document.getElementById('adminView');

const adminKeyBtn = document.getElementById('adminKeyBtn');
const adminLoginModal = document.getElementById('adminLoginModal');
const closeLoginModal = document.getElementById('closeLoginModal');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminPasswordInput = document.getElementById('adminPasswordInput');
const loginErrorMsg = document.getElementById('loginErrorMsg');

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const searchErrorMsg = document.getElementById('searchErrorMsg');
const backToSearchBtn = document.getElementById('backToSearchBtn');
const resultStage = document.getElementById('resultStage');
const resultTopTag = document.getElementById('resultTopTag');

const exitAdminBtn = document.getElementById('exitAdminBtn');
const singleAddForm = document.getElementById('singleAddForm');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const sheetFileInput = document.getElementById('sheetFileInput');
const pasteSheetInput = document.getElementById('pasteSheetInput');
const importPasteBtn = document.getElementById('importPasteBtn');
const downloadTemplateBtn = document.getElementById('downloadTemplateBtn');
const exportCsvBtn = document.getElementById('exportCsvBtn');

const rosterTableBody = document.getElementById('rosterTableBody');
const adminFilterSearch = document.getElementById('adminFilterSearch');
const adminFilterStatus = document.getElementById('adminFilterStatus');
const selectAllCheckbox = document.getElementById('selectAllCheckbox');
const selectedCountEl = document.getElementById('selectedCount');
const bulkStatusSelect = document.getElementById('bulkStatusSelect');
const applyBulkStatusBtn = document.getElementById('applyBulkStatusBtn');
const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
const toastNotice = document.getElementById('toastNotice');

// ==================== HELPERS ====================
function showToast(msg) {
  toastNotice.textContent = msg;
  toastNotice.classList.remove('hidden');
  clearTimeout(toastNotice._t);
  toastNotice._t = setTimeout(() => toastNotice.classList.add('hidden'), 3200);
}

function clearDoorTimers() {
  doorAnimTimers.forEach(t => clearTimeout(t));
  doorAnimTimers = [];
}

function switchView(target) {
  clearDoorTimers();
  [playerView, resultView, adminView].forEach(v => v.classList.remove('active'));
  target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== ADMIN AUTH ====================
adminKeyBtn.addEventListener('click', () => {
  if (adminView.classList.contains('active')) {
    switchView(playerView);
    return;
  }
  adminPasswordInput.value = '';
  loginErrorMsg.classList.add('hidden');
  adminLoginModal.classList.remove('hidden');
  setTimeout(() => adminPasswordInput.focus(), 80);
});

closeLoginModal.addEventListener('click', () => {
  adminLoginModal.classList.add('hidden');
});

adminLoginModal.addEventListener('click', (e) => {
  if (e.target === adminLoginModal) adminLoginModal.classList.add('hidden');
});

adminLoginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (adminPasswordInput.value === ADMIN_PASS) {
    adminLoginModal.classList.add('hidden');
    renderAdminDashboard();
    switchView(adminView);
  } else {
    loginErrorMsg.classList.remove('hidden');
    adminPasswordInput.value = '';
    adminPasswordInput.focus();
  }
});

exitAdminBtn.addEventListener('click', () => {
  switchView(playerView);
});

// ==================== PLAYER SEARCH ====================
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return;

  const found = applicants.find(item =>
    item.icName.toLowerCase() === query ||
    item.discord.toLowerCase() === query ||
    item.icName.toLowerCase().includes(query) ||
    item.discord.toLowerCase().includes(query)
  );

  if (!found) {
    searchErrorMsg.textContent = 'ไม่พบรายชื่อ IC หรือ Discord นี้ในระบบ กรุณาตรวจสอบตัวสะกดอีกครั้ง';
    searchErrorMsg.classList.remove('hidden');
    return;
  }

  searchErrorMsg.classList.add('hidden');
  currentFoundRecord = found;
  renderPlayerResult(found);
  switchView(resultView);
});

backToSearchBtn.addEventListener('click', () => {
  switchView(playerView);
});

// ==================== LETTER THEME & CONTENT GENERATOR ====================
function getRoleLetterConfig(person) {
  const role = person.role || '';
  const fac = person.faculty || '-';

  // 1. Students (Faculty Colors: Red, Blue, Yellow)
  if (role.includes('นักศึกษา')) {
    let env1 = '#450a0a', env2 = '#1c0404', border = '#dc2626', sealL = '#ef4444', sealD = '#7f1d1d', accent = '#b91c1c', facEn = 'EXECUTIVE GOVERNANCE & WORLD STRATEGY';
    if (fac.includes('นวัตกรรม')) {
      env1 = '#172554'; env2 = '#090d26'; border = '#2563eb'; sealL = '#3b82f6'; sealD = '#1e3a8a'; accent = '#1d4ed8'; facEn = 'ADVANCED INNOVATION & SCIENCES';
    } else if (fac.includes('ศิลปะ')) {
      env1 = '#422006'; env2 = '#1c0d02'; border = '#eab308'; sealL = '#facc15'; sealD = '#854d0e'; accent = '#b45309'; facEn = 'FINE ARTS, CULTURE & HIGH AESTHETICS';
    }

    let tierNote = '<strong>ประเภทการรับเข้า:</strong> นักศึกษาภาคปกติ — การสมัครเข้าศึกษาต่อและการชำระค่าธรรมเนียมการศึกษาภาคปกติเต็มจำนวน (<strong>10,000,000 บาท</strong>) เสร็จสมบูรณ์ตามระเบียบของสถาบัน คุณได้รับสิทธิ์การพำนักในเขตที่พักอาศัยชั้นบนและการเข้าถึงสิ่งอำนวยความสะดวกทางสังคมของมหาวิทยาลัยอย่างเต็มรูปแบบ';
    if (role.includes('อัจฉริยะ')) {
      tierNote = '<strong>ประเภทการรับเข้า:</strong> นักศึกษาทุนความสามารถพิเศษ (Prodigy / Talent) — ได้รับการคัดเลือกเชิญตัวจากสภามหาวิทยาลัยและอนุมัติยกเว้นค่าธรรมเนียมการศึกษาเต็มจำนวนตลอดหลักสูตร เพื่อร่วมสร้างชื่อเสียงและผลงานวิจัยระดับสูงให้แก่สถาบัน';
    } else if (role.includes('ผู้ติดตาม')) {
      tierNote = '<strong>ประเภทการรับเข้า:</strong> นักศึกษาโควตาผู้ติดตาม (Attendant) — ได้รับการรับรองสิทธิ์การเข้าศึกษาและพำนักในฐานะผู้ติดตามและผู้ดูแลส่วนบุคคลของนักศึกษาภาคปกติ ภายใต้ข้อบังคับและวินัยของมหาวิทยาลัยอย่างเคร่งครัด';
    }

    return {
      env1, env2, border, sealL, sealD, accent,
      sealChar: 'V',
      docBg: '#f6f2e9',
      docText: '#1c1917',
      docTitleColor: '#111827',
      docBorder: border,
      docInnerBorder: 'rgba(0,0,0,0.14)',
      docMetaBg: 'rgba(0,0,0,0.04)',
      orgHeader: `VELMORA UNIVERSITY // ${facEn}`,
      mainTitle: 'OFFICIAL ACCEPTANCE LETTER',
      badgeText: 'ADMITTED STUDENT',
      salutation: `เรียน คุณ ${person.icName}`,
      paragraphs: [
        `สำนักทะเบียนและคณะกรรมการคัดเลือกนักศึกษา <strong>มหาวิทยาลัยเวลโมรา (Velmora University)</strong> มีความยินดีอย่างยิ่งที่จะแจ้งให้ทราบว่า คุณได้รับการอนุมัติให้เข้าศึกษาต่อในสังกัด <strong>${fac}</strong> ประจำปีการศึกษา 2030 อย่างเป็นทางการ`,
        tierNote,
        `ขอให้คุณเก็บรักษาเอกสารฉบับนี้ไว้เป็นหลักฐานสำคัญเพื่อใช้แสดงต่อเจ้าหน้าที่ฝ่ายทะเบียนในวันเดินทางเข้าสู่เกาะและรายงานตัวเข้าหอพักตามกำหนดการ`
      ],
      quote: '“Veritas, Virtus, et Velmora — Excellence Above All.”',
      signer: 'Office of Admissions & Registrar'
    };
  }

  // 2. Frontline Staff: Professor, School Doctor, Security Guard (University Purple & Green)
  if (role.includes('อาจารย์') || role.includes('แพทย์ประจำห้องพยาบาล') || role.includes('รักษาความปลอดภัย')) {
    let staffTitle = 'FACULTY APPOINTMENT LETTER';
    let badgeText = 'PROFESSOR // STAFF';
    let bodyList = [
      `ทางสภามหาวิทยาลัย <strong>Velmora University</strong> ขอยืนยันการแต่งตั้งให้คุณเข้าดำรงตำแหน่ง <strong>${role}</strong> ${fac !== '-' ? `ประจำ <strong>${fac}</strong>` : 'ประจำส่วนกลางของสถาบัน'}`,
      `หน้าที่ของคุณคือการรักษามาตรฐานทางวิชาการอันทรงเกียรติ ถ่ายทอดองค์ความรู้ และดูแลระเบียบวินัยของนักศึกษาภายใต้ข้อบังคับของสภามหาวิทยาลัยอย่างเคร่งครัด`,
      `กรุณานำเอกสารยืนยันตำแหน่งฉบับนี้แสดงต่อฝ่ายบริหารทรัพยากรบุคคลในวันรายงานตัวเข้าปฏิบัติหน้าที่ ณ เกาะเวลโมรา`
    ];

    if (role.includes('แพทย์ประจำห้องพยาบาล')) {
      staffTitle = 'MEDICAL DIVISION APPOINTMENT';
      badgeText = 'SCHOOL DOCTOR';
      bodyList = [
        `ฝ่ายการแพทย์และสวัสดิการนักศึกษาประจำ <strong>Velmora University</strong> ขออนุมัติการบรรจุคุณเข้าปฏิบัติหน้าที่ในตำแหน่ง <strong>แพทย์ประจำห้องพยาบาล (School Doctor)</strong>`,
        `คุณมีหน้าที่ดูแลสุขภาพ รักษาอาการบาดเจ็บเบื้องต้นของนักศึกษาและบุคลากร รวมถึงจัดเก็บเวชระเบียนทั้งหมดตามมาตรฐานจรรยาบรรณและข้อตกลงรักษาความลับของสถาบัน`,
        `โปรดรายงานตัว ณ อาคารพยาบาลกลางก่อนวันเปิดภาคเรียนเพื่อรับมอบกุญแจและอุปกรณ์ปฏิบัติการ`
      ];
    } else if (role.includes('รักษาความปลอดภัย')) {
      staffTitle = 'SECURITY & SURVEILLANCE WARRANT';
      badgeText = 'SECURITY GUARD';
      bodyList = [
        `ฝ่ายรักษาความปลอดภัยและบริหารพื้นที่แห่ง <strong>Velmora University</strong> ขอมอบหมายให้คุณปฏิบัติหน้าที่ในตำแหน่ง <strong>เจ้าหน้าที่รักษาความปลอดภัย (Security Guard)</strong>`,
        `คุณมีหน้าที่ตรวจตราความเรียบร้อยโดยรอบเขตมหาวิทยาลัย ควบคุมจุดคัดกรองการเข้า-ออกท่าเรือ และอำนวยความสะดวกด้านความปลอดภัยให้แก่นักศึกษาและคณาจารย์ตลอด 24 ชั่วโมง`,
        `โปรดรายงานตัว ณ กองอำนวยการรักษาความปลอดภัยเพื่อรับตารางเวรและบัตรผ่านพื้นที่`
      ];
    }

    return {
      env1: '#2e1065', env2: '#064e3b', border: '#10b981', sealL: '#8b5cf6', sealD: '#4c1d95', accent: '#6d28d9',
      sealChar: 'V',
      docBg: '#f3f4f6',
      docText: '#111827',
      docTitleColor: '#2e1065',
      docBorder: '#7c3aed',
      docInnerBorder: 'rgba(16, 185, 129, 0.45)',
      docMetaBg: 'rgba(124, 58, 237, 0.06)',
      orgHeader: 'VELMORA UNIVERSITY // OFFICIAL ADMINISTRATION',
      mainTitle: staffTitle,
      badgeText,
      salutation: `เรียน คุณ ${person.icName}`,
      paragraphs: bodyList,
      quote: '“Order, Prestige, and Academic Integrity — The Pillars of Velmora.”',
      signer: 'Office of the Chancellor'
    };
  }

  // 3. Underground Surgeon
  if (role.includes('หมอเถื่อน')) {
    return {
      env1: '#18181b', env2: '#09090b', border: '#991b1b', sealL: '#dc2626', sealD: '#450a0a', accent: '#dc2626',
      sealChar: '✦',
      docBg: '#121215',
      docText: '#e5e7eb',
      docTitleColor: '#f87171',
      docBorder: '#991b1b',
      docInnerBorder: 'rgba(220, 38, 38, 0.35)',
      docMetaBg: 'rgba(220, 38, 38, 0.08)',
      orgHeader: 'PROJECT SUBSTRATUM // BIO-EXTRACTION & SURGERY',
      mainTitle: 'BLACK-FILE CONTRACT',
      badgeText: 'UNDERGROUND SURGEON',
      salutation: `ถึง ศัลยแพทย์รหัส [${person.icName}]`,
      paragraphs: [
        `ใบอนุญาตประกอบวิชาชีพเดิมของคุณไม่มีความหมายอีกต่อไป ณ ชั้นใต้ดินแห่งนี้ <strong>Project Substratum</strong> ยินดีต้อนรับคุณเข้าสู่ห้องผ่าตัดไร้แสงตะวันในฐานะ <strong>หมอเถื่อนใต้ดิน (Underground Surgeon)</strong>`,
        `หน้าที่ของคุณคือการยื้อชีวิต “สินค้า” และ “แรงงาน” ให้พร้อมใช้งานอยู่เสมอ รวมถึงดำเนินการผ่าตัด ดัดแปลง หรือจัดการร่องรอยทางกายภาพตามใบสั่งซื้อของเบื้องบน`,
        `ในชั้นใต้ดินแห่งนี้ ไม่มีจรรยาบรรณแพทย์ มีเพียงค่าตอบแทนมหาศาลและลมหายใจของคุณเองที่ต้องรักษาไว้`
      ],
      quote: '“No names, no records, no mercy. Keep the subjects breathing until their debt is paid.”',
      signer: 'Substratum Medical Overseer'
    };
  }

  // 4. Slave Enforcer
  if (role.includes('ผู้คุมกฎทาส')) {
    return {
      env1: '#270911', env2: '#09090b', border: '#b91c1c', sealL: '#991b1b', sealD: '#450a0a', accent: '#ef4444',
      sealChar: '⛓',
      docBg: '#141113',
      docText: '#f3f4f6',
      docTitleColor: '#fca5a5',
      docBorder: '#b91c1c',
      docInnerBorder: 'rgba(239, 68, 68, 0.35)',
      docMetaBg: 'rgba(239, 68, 68, 0.08)',
      orgHeader: 'PROJECT SUBSTRATUM // DISCIPLINARY DIVISION',
      mainTitle: 'ENFORCER MANDATE',
      badgeText: 'SLAVE ENFORCER',
      salutation: `คำสั่งแต่งตั้งถึง [${person.icName}]`,
      paragraphs: [
        `คุณได้รับมอบอำนาจสิทธิ์ขาดในการควบคุม ตรวจตรา และลงทัณฑ์แรงงานทาสทั้งหมดภายในเขตใต้ดินของ <strong>Project Substratum</strong> ในฐานะ <strong>ผู้คุมกฎทาส (Enforcer)</strong>`,
        `จงทำให้พวกมันตระหนักอยู่เสมอว่าใครคือผู้ถือแส้และกุญแจโซ่ตรวน ห้ามปล่อยให้เกิดการซ่องสุม การหลบหนี หรือการติดต่อกับชนชั้นเบื้องบนโดยไม่ได้รับอนุญาตอย่างเด็ดขาด`,
        `ความเมตตาคือความบกพร่องต่อหน้าที่ จงรักษาความหวาดกลัวให้คงอยู่ในความมืดตลอดไป`
      ],
      quote: '“Fear is the chain that never rusts.”',
      signer: 'Warden of Substratum'
    };
  }

  // 5. Slaves (Captive & Born Slave)
  if (role.includes('ทาส') || role.includes('เหยื่อลักพาตัว')) {
    const isCaptive = role.includes('ลักพาตัว') || role.includes('Captive');
    return {
      env1: '#18181b', env2: '#050505', border: '#52525b', sealL: '#52525b', sealD: '#18181b', accent: '#a1a1aa',
      sealChar: '✕',
      docBg: '#0e0e10',
      docText: '#d4d4d8',
      docTitleColor: '#f4f4f5',
      docBorder: '#52525b',
      docInnerBorder: 'rgba(255, 255, 255, 0.14)',
      docMetaBg: 'rgba(255, 255, 255, 0.04)',
      orgHeader: 'PROJECT SUBSTRATUM // ASSET REGISTRATION',
      mainTitle: isCaptive ? 'CONFISCATION & CAPTIVITY RECORD' : 'SUBSTRATUM PROPERTY TAG',
      badgeText: isCaptive ? 'CAPTIVE ASSET' : 'BORN SLAVE',
      salutation: `หมายเลขทะเบียนทรัพย์สิน: [${person.icName}]`,
      paragraphs: isCaptive
        ? [
            `ตัวตนในโลกภายนอกของคุณได้ถูกลบออกจากสารบบอย่างสมบูรณ์แล้ว นับจากวินาทีนี้ คุณคือทรัพย์สินมีชีวิตภายใต้การครอบครองของ <strong>Project Substratum</strong> ในสถานะ <strong>เหยื่อลักพาตัว / ทาสจับมา (Captive)</strong>`,
            `จงลืมชื่อเสียง ฐานะ หรืออดีตที่คุณเคยมี คำสั่งของผู้คุมกฎและชนชั้นเบื้องบนคือประกาศิตสูงสุด หากคิดขัดขืนหรือพยายามหลบหนี บทลงโทษจะรุนแรงยิ่งกว่าความตาย`,
            `จงก้มหน้ายอมรับชะตากรรม และมีชีวิตอยู่รอดในความมืดให้ได้... หากคุณยังทำได้`
          ]
        : [
            `คุณถือกำเนิดขึ้นในความมืดใต้ผืนดินของเกาะแห่งนี้ และลมหายใจของคุณเป็นกรรมสิทธิ์ของ <strong>Project Substratum</strong> ตั้งแต่แรกเกิดในฐานะ <strong>ทาสใต้ดินแต่กำเนิด (Born Slave)</strong>`,
            `โลกเบื้องบนที่มีแสงแดดและเสียงหัวเราะไม่ใช่ที่ของคุณ หน้าที่เดียวของคุณคือการทำงาน รับใช้ และเชื่อฟังคำสั่งของผู้คุมกฎโดยห้ามตั้งคำถาม`,
            `จงเจียมตัวและอย่าเงยหน้ามองเหล่า “พวกขี้ฟ้า” เกินความจำเป็น หากยังอยากรักษาชีวิตไว้`
          ],
      quote: '“Your name belongs to the dark now. Obey, endure, and survive.”',
      signer: 'Substratum Inventory System'
    };
  }

  // 6. Undercover Spy / Investigative Journalist
  return {
    env1: '#0f172a', env2: '#020617', border: '#38bdf8', sealL: '#0284c7', sealD: '#0c4a6e', accent: '#38bdf8',
    sealChar: '◈',
    docBg: '#0b1120',
    docText: '#e2e8f0',
    docTitleColor: '#7dd3fc',
    docBorder: '#0284c7',
    docInnerBorder: 'rgba(56, 189, 248, 0.35)',
    docMetaBg: 'rgba(56, 189, 248, 0.08)',
    orgHeader: 'ENCRYPTED TRANSMISSION // OPERATION: JANUS',
    mainTitle: 'CONFIDENTIAL BRIEFING DOSSIER',
    badgeText: 'UNDERCOVER SPY',
    salutation: `ถึง สายลับปฏิบัติการ [${person.icName}]`,
    paragraphs: [
      `การแทรกซึมเข้าสู่เกาะ <strong>Velmora University</strong> ของคุณได้รับการอนุมัติแล้ว เบื้องหน้าของสถาบันการศึกษาอันหรูหราแห่งนี้ มีรายงานการหายตัวไปของบุคคลจำนวนมากและร่องรอยของโครงการลับที่ชื่อว่า <strong>“Project Substratum”</strong>`,
      `ภารกิจของคุณคือการสวมบทบาทแฝงตัว เก็บรวบรวมหลักฐาน บันทึกรายชื่อผู้เกี่ยวข้อง และเปิดโปงความโสมมที่ซ่อนอยู่ใต้เกาะแห่งนี้ให้จงได้`,
      `จงอย่าไว้ใจใครง่ายๆ แม้แต่คนใกล้ตัวที่สุด เพราะหากความลับของคุณรั่วไหล คุณจะกลายเป็นเพียง “เหยื่อรายต่อไป” ที่ไม่มีใครตามหาเจอ`
    ],
    quote: '“Trust no one. Document everything. Burn this message after reading.”',
    signer: 'Handler // Independent Press Syndicate'
  };
}

// ==================== RENDER PLAYER RESULT (WITH DOOR SLIDE ANIMATION) ====================
function renderPlayerResult(person) {
  clearDoorTimers();
  const status = person.status || 'รอตรวจ';

  // Status 1: รอสัม (Interview Pending)
  if (status === 'รอสัม') {
    resultTopTag.textContent = 'STATUS // INTERVIEW REQUIRED';
    resultStage.innerHTML = `
      <div class="status-notice-card notice-interview">
        <div class="notice-icon">🎙️</div>
        <h2 class="notice-title">กรุณาติดต่อนัดสัมภาษณ์</h2>
        <div class="notice-player">${escapeHtml(person.icName)} (${escapeHtml(person.discord)})</div>
        <p class="notice-desc">
          ใบสมัครของคุณผ่านการคัดกรองเบื้องต้นแล้ว กรุณาติดต่อทีมงานในห้อง <strong>Discord</strong> เพื่อเข้ารับการสัมภาษณ์ตัวละครก่อนรับซองจดหมายและตั๋วเข้าสู่เกาะอย่างเป็นทางการ
        </p>
        ${person.note ? `<div class="notice-note-box">หมายเหตุจากทีมงาน: ${escapeHtml(person.note)}</div>` : ''}
      </div>
    `;
    return;
  }

  // Status 2: รอตรวจ (Under Review)
  if (status === 'รอตรวจ') {
    resultTopTag.textContent = 'STATUS // UNDER REVIEW';
    resultStage.innerHTML = `
      <div class="status-notice-card notice-review">
        <div class="notice-icon">⏳</div>
        <h2 class="notice-title">อยู่ระหว่างตรวจสอบข้อมูล</h2>
        <div class="notice-player">${escapeHtml(person.icName)} (${escapeHtml(person.discord)})</div>
        <p class="notice-desc">
          รายชื่อของคุณอยู่ในคิวการพิจารณาของคณะกรรมการ โปรดติดตามประกาศอัปเดตสถานะอีกครั้งในเร็วๆ นี้
        </p>
        ${person.note ? `<div class="notice-note-box">หมายเหตุ: ${escapeHtml(person.note)}</div>` : ''}
      </div>
    `;
    return;
  }

  // Status 3: ไม่ผ่าน (Rejected)
  if (status === 'ไม่ผ่าน') {
    resultTopTag.textContent = 'STATUS // APPLICATION DECLINED';
    resultStage.innerHTML = `
      <div class="status-notice-card notice-rejected">
        <div class="notice-icon">✕</div>
        <h2 class="notice-title">ไม่ผ่านการคัดเลือก</h2>
        <div class="notice-player">${escapeHtml(person.icName)} (${escapeHtml(person.discord)})</div>
        <p class="notice-desc">
          ขอขอบคุณที่ให้ความสนใจเข้าร่วมโปรเจกต์ <strong>Velmora University // Project Substratum</strong> ทางทีมงานขอแจ้งว่าคุณยังไม่ผ่านการคัดเลือกในรอบนี้
        </p>
        <div class="notice-note-box">
          <strong>หมายเหตุ:</strong> ${person.note ? escapeHtml(person.note) : 'โควตาเต็มหรือเงื่อนไขตัวละครยังไม่สอดคล้องกับโครงสร้างในรอบนี้'}
        </div>
      </div>
    `;
    return;
  }

  // Status 4: ผ่านสัม -> Door Slide Animation -> Accept / Decline Choice -> Sealed Envelope -> Letter + PNG Download
  resultTopTag.textContent = 'INCOMING DISPATCH // DOORWAY';
  const cfg = getRoleLetterConfig(person);

  resultStage.innerHTML = `
    <!-- STEP 1: DOOR & MAIL SLOT ANIMATION -->
    <div id="doorSceneWrapper" class="door-scene-wrapper">
      <div class="door-scene-topbar">
        <span>หน้าประตูห้องพักของ <strong>${escapeHtml(person.icName)}</strong></span>
        <button type="button" id="replayDoorBtn" class="ghost-btn small">↻ เล่นซ้ำ</button>
      </div>

      <div class="room-backdrop">
        <div class="door-frame">
          <div class="door-leaf">
            <div class="door-molding-top">
              <div class="door-peephole" title="ที่ส่องตาแมว"></div>
            </div>
            <div class="door-knob" title="ลูกบิดประตู"></div>

            <!-- Mail Slot -->
            <div id="mailSlotHousing" class="mail-slot-housing" title="ช่องส่งจดหมาย">
              <div class="mail-slot-flap"></div>
            </div>
          </div>
        </div>

        <!-- Sliding Envelope -->
        <div
          id="slidingEnvelope"
          class="sliding-envelope"
          style="
            --env-bg-1: ${cfg.env1};
            --env-bg-2: ${cfg.env2};
            --env-border: ${cfg.border};
            --env-glow: ${cfg.border}66;
            --seal-light: ${cfg.sealL};
            --seal-dark: ${cfg.sealD};
          "
          title="คลิกเพื่อรับจดหมาย"
        >
          <div class="mini-wax">${cfg.sealChar}</div>
        </div>

        <!-- Floor -->
        <div class="room-floor"></div>
      </div>

      <!-- Choice Prompt Box (รับจดหมาย / ไม่รับจดหมาย) -->
      <div id="doorChoiceBox" class="door-choice-box hidden">
        <div class="choice-prompt-title">มีซองจดหมายปิดผนึกสอดเข้ามาทางช่องประตู</div>
        <p class="choice-prompt-sub">คุณต้องการหยิบซองจดหมายฉบับนี้ขึ้นมาเปิดอ่านหรือไม่?</p>
        <div class="choice-btn-row">
          <button type="button" id="acceptMailBtn" class="accept-mail-btn">✉️ รับจดหมาย</button>
          <button type="button" id="declineMailBtn" class="decline-mail-btn">🚪 ไม่รับจดหมาย</button>
        </div>
      </div>

      <!-- Declined Feedback Box -->
      <div id="declinedFeedbackBox" class="declined-feedback-box hidden">
        <p style="color:#e2e8f0; margin-bottom:0.85rem; line-height:1.6;">
          คุณเลือกที่จะไม่แตะต้องซองจดหมายฉบับนั้น ปล่อยให้มันวางนิ่งอยู่บนพื้นหน้าประตูท่ามกลางความเงียบงัน...
        </p>
        <div class="choice-btn-row">
          <button type="button" id="reconsiderMailBtn" class="accept-mail-btn">✉️ เปลี่ยนใจหยิบจดหมายขึ้นมา</button>
          <button type="button" id="declinedBackBtn" class="ghost-btn">กลับหน้าค้นหา</button>
        </div>
      </div>
    </div>

    <!-- STEP 2: SEALED ENVELOPE -->
    <div id="envelopeStage" class="envelope-stage hidden">
      <div
        id="envelopeCard"
        class="envelope-card"
        style="
          --env-bg-1: ${cfg.env1};
          --env-bg-2: ${cfg.env2};
          --env-border: ${cfg.border};
          --env-glow: ${cfg.border}44;
          --seal-light: ${cfg.sealL};
          --seal-dark: ${cfg.sealD};
        "
      >
        <div class="envelope-flap"></div>
        <div class="wax-seal">${cfg.sealChar}</div>
        <div class="envelope-recipient">TO: ${escapeHtml(person.icName)}</div>
      </div>
      <p class="open-envelope-hint">✦ คลิกที่ตราครั่งเพื่อเปิดผนึกจดหมายตอบรับ ✦</p>
    </div>

    <!-- STEP 3: FULL LETTER & PNG DOWNLOAD -->
    <div id="letterWrapper" class="letter-wrapper hidden">
      <div class="letter-actions-bar">
        <button id="downloadPngBtn" class="primary-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle; margin-right:6px;">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          บันทึกภาพเอกสาร (.PNG)
        </button>
      </div>

      <div
        id="documentSheet"
        class="document-sheet"
        style="
          --doc-bg: ${cfg.docBg};
          --doc-text: ${cfg.docText};
          --doc-title-color: ${cfg.docTitleColor};
          --doc-border: ${cfg.docBorder};
          --doc-inner-border: ${cfg.docInnerBorder};
          --doc-meta-bg: ${cfg.docMetaBg};
          --doc-accent: ${cfg.accent};
        "
      >
        <div class="doc-header">
          <div>
            <div class="doc-org">${cfg.orgHeader}</div>
            <h1 class="doc-main-title">${cfg.mainTitle}</h1>
          </div>
          <div class="doc-badge">${cfg.badgeText}</div>
        </div>

        <div class="doc-meta-grid">
          <div class="meta-item">
            <span>CHARACTER NAME (IC)</span>
            <strong>${escapeHtml(person.icName)}</strong>
          </div>
          <div class="meta-item">
            <span>DISCORD IDENTIFIER</span>
            <strong>${escapeHtml(person.discord)}</strong>
          </div>
          <div class="meta-item">
            <span>ASSIGNED ROLE</span>
            <strong>${escapeHtml(person.role)}</strong>
          </div>
          ${person.faculty && person.faculty !== '-' ? `
          <div class="meta-item">
            <span>FACULTY / DIVISION</span>
            <strong>${escapeHtml(person.faculty)}</strong>
          </div>` : ''}
          ${person.note ? `
          <div class="meta-item">
            <span>PASSCODE / NOTE</span>
            <strong>${escapeHtml(person.note)}</strong>
          </div>` : ''}
        </div>

        <div class="doc-body">
          <p><strong>${cfg.salutation}</strong></p>
          ${cfg.paragraphs.map(p => `<p>${p}</p>`).join('')}
          <div class="doc-quote-box">${cfg.quote}</div>
        </div>

        <div class="doc-footer">
          <div>
            <div>STATUS: <strong>CONFIRMED & VERIFIED</strong></div>
            <div style="opacity:0.7; font-size:0.78rem;">VELMORA ISLAND // SUBSTRATUM ARCHIVE</div>
          </div>
          <div class="doc-signature">
            <div class="sig-script">${cfg.signer}</div>
            <div style="opacity:0.75; font-size:0.76rem;">OFFICIAL SEALED DOCUMENT</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Door Animation Sequence Controller
  const mailSlotHousing = document.getElementById('mailSlotHousing');
  const slidingEnvelope = document.getElementById('slidingEnvelope');
  const doorChoiceBox = document.getElementById('doorChoiceBox');
  const declinedFeedbackBox = document.getElementById('declinedFeedbackBox');
  const doorSceneWrapper = document.getElementById('doorSceneWrapper');
  const envelopeStage = document.getElementById('envelopeStage');
  const letterWrapper = document.getElementById('letterWrapper');

  function runDoorSlideSequence() {
    clearDoorTimers();
    mailSlotHousing.classList.remove('open');
    slidingEnvelope.classList.remove('slid-out');
    doorChoiceBox.classList.add('hidden');
    declinedFeedbackBox.classList.add('hidden');

    doorAnimTimers.push(setTimeout(() => {
      mailSlotHousing.classList.add('open');
    }, 350));

    doorAnimTimers.push(setTimeout(() => {
      slidingEnvelope.classList.add('slid-out');
    }, 650));

    doorAnimTimers.push(setTimeout(() => {
      mailSlotHousing.classList.remove('open');
      doorChoiceBox.classList.remove('hidden');
      doorChoiceBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1550));
  }

  runDoorSlideSequence();

  document.getElementById('replayDoorBtn').addEventListener('click', runDoorSlideSequence);

  function proceedToEnvelope() {
    doorSceneWrapper.classList.add('hidden');
    envelopeStage.classList.remove('hidden');
    resultTopTag.textContent = 'SEALED DISPATCH // CLICK TO OPEN';
  }

  slidingEnvelope.addEventListener('click', proceedToEnvelope);
  document.getElementById('acceptMailBtn').addEventListener('click', proceedToEnvelope);

  document.getElementById('declineMailBtn').addEventListener('click', () => {
    doorChoiceBox.classList.add('hidden');
    declinedFeedbackBox.classList.remove('hidden');
    resultTopTag.textContent = 'DISPATCH LEFT UNOPENED';
  });

  document.getElementById('reconsiderMailBtn').addEventListener('click', proceedToEnvelope);
  document.getElementById('declinedBackBtn').addEventListener('click', () => {
    switchView(playerView);
  });

  // Envelope click handler -> Reveal full letter
  document.getElementById('envelopeCard').addEventListener('click', () => {
    envelopeStage.classList.add('hidden');
    letterWrapper.classList.remove('hidden');
    resultTopTag.textContent = 'OFFICIAL DOCUMENT // VERIFIED';
  });

  // PNG Download handler
  const downloadPngBtn = document.getElementById('downloadPngBtn');
  downloadPngBtn.addEventListener('click', async () => {
    const sheet = document.getElementById('documentSheet');
    downloadPngBtn.disabled = true;
    downloadPngBtn.textContent = 'กำลังสร้างไฟล์ภาพ...';
    try {
      const canvas = await html2canvas(sheet, {
        scale: 2,
        useCORS: true,
        backgroundColor: null
      });
      const link = document.createElement('a');
      const safeName = person.icName.replace(/[^a-zA-Z0-9ก-๙_-]/g, '_');
      link.download = `Velmora_Substratum_${safeName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      showToast('เกิดข้อผิดพลาดในการสร้างไฟล์ PNG กรุณาลองใหม่อีกครั้ง');
    } finally {
      downloadPngBtn.disabled = false;
      downloadPngBtn.textContent = 'บันทึกภาพเอกสาร (.PNG)';
    }
  });
}

// ==================== ADMIN DASHBOARD & QUOTA ====================
function saveRoster() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applicants));
  renderAdminDashboard();
}

function updateQuotaCounters() {
  const passed = applicants.filter(a => a.status === 'ผ่านสัม');

  // 1. Students (42: 14 per faculty)
  const students = passed.filter(a => a.role.includes('นักศึกษา'));
  const facRed = students.filter(a => a.faculty.includes('บริหาร')).length;
  const facBlue = students.filter(a => a.faculty.includes('นวัตกรรม')).length;
  const facYellow = students.filter(a => a.faculty.includes('ศิลปะ')).length;

  document.getElementById('qStudent').textContent = `${students.length} / 42`;
  document.getElementById('barStudent').style.width = `${Math.min(100, (students.length / 42) * 100)}%`;
  document.getElementById('qFacultyDetail').textContent = `บริหาร(แดง): ${facRed}/14 • นวัตกรรม(น้ำเงิน): ${facBlue}/14 • ศิลปะ(เหลือง): ${facYellow}/14`;

  // 2. Frontline Staff (12: Prof 6, Doc 2, Sec 4)
  const profs = passed.filter(a => a.role.includes('อาจารย์')).length;
  const docs = passed.filter(a => a.role.includes('แพทย์ประจำห้องพยาบาล')).length;
  const secs = passed.filter(a => a.role.includes('รักษาความปลอดภัย')).length;
  const staffTotal = profs + docs + secs;

  document.getElementById('qStaff').textContent = `${staffTotal} / 12`;
  document.getElementById('barStaff').style.width = `${Math.min(100, (staffTotal / 12) * 100)}%`;
  document.getElementById('qStaffDetail').textContent = `อาจารย์: ${profs}/6 • แพทย์: ${docs}/2 • รปภ.: ${secs}/4`;

  // 3. Substratum (41: Enforcer 6, Surgeon 2, Captive 20, Born Slave 13)
  const enforcers = passed.filter(a => a.role.includes('ผู้คุมกฎทาส')).length;
  const surgeons = passed.filter(a => a.role.includes('หมอเถื่อน')).length;
  const captives = passed.filter(a => a.role.includes('ลักพาตัว') || a.role.includes('Captive')).length;
  const bornSlaves = passed.filter(a => a.role.includes('แต่กำเนิด') || a.role.includes('Born Slave')).length;
  const subTotal = enforcers + surgeons + captives + bornSlaves;

  document.getElementById('qSubstratum').textContent = `${subTotal} / 41`;
  document.getElementById('barSubstratum').style.width = `${Math.min(100, (subTotal / 41) * 100)}%`;
  document.getElementById('qSubDetail').textContent = `ผู้คุมกฎ: ${enforcers}/6 • หมอเถื่อน: ${surgeons}/2 • ทาส: ${captives + bornSlaves}/33 (จับมา ${captives}/กำเนิด ${bornSlaves})`;

  // 4. Spies (5)
  const spies = passed.filter(a => a.role.includes('สายลับ') || a.role.includes('Spy')).length;
  document.getElementById('qSpy').textContent = `${spies} / 5`;
  document.getElementById('barSpy').style.width = `${Math.min(100, (spies / 5) * 100)}%`;
  document.getElementById('qTotalDetail').textContent = `ยอดรวมผู้ผ่านทั้งหมด: ${passed.length} / 100 คน`;
}

function renderAdminDashboard() {
  updateQuotaCounters();

  const keyword = adminFilterSearch.value.trim().toLowerCase();
  const statusFilter = adminFilterStatus.value;

  const filtered = applicants.filter(item => {
    const matchText =
      item.icName.toLowerCase().includes(keyword) ||
      item.discord.toLowerCase().includes(keyword) ||
      item.role.toLowerCase().includes(keyword) ||
      (item.faculty && item.faculty.toLowerCase().includes(keyword));
    const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchText && matchStatus;
  });

  if (filtered.length === 0) {
    rosterTableBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding:2rem; color:#9ca3af;">
          ยังไม่มีข้อมูลรายชื่อที่ตรงกับเงื่อนไข (สามารถเพิ่มรายบุคคลหรือนำเข้าจาก Google Sheets ด้านบน)
        </td>
      </tr>
    `;
    updateSelectedCount();
    return;
  }

  rosterTableBody.innerHTML = filtered.map(person => `
    <tr>
      <td>
        <input type="checkbox" class="row-checkbox" data-id="${person.id}" ${selectedIds.has(person.id) ? 'checked' : ''} />
      </td>
      <td><strong>${escapeHtml(person.icName)}</strong></td>
      <td>${escapeHtml(person.discord)}</td>
      <td>${escapeHtml(person.role)}</td>
      <td>${escapeHtml(person.faculty || '-')}</td>
      <td>
        <select class="status-inline-select" data-id="${person.id}" data-status="${person.status}">
          <option value="ผ่านสัม" ${person.status === 'ผ่านสัม' ? 'selected' : ''}>ผ่านสัม</option>
          <option value="รอสัม" ${person.status === 'รอสัม' ? 'selected' : ''}>รอสัม</option>
          <option value="รอตรวจ" ${person.status === 'รอตรวจ' ? 'selected' : ''}>รอตรวจ</option>
          <option value="ไม่ผ่าน" ${person.status === 'ไม่ผ่าน' ? 'selected' : ''}>ไม่ผ่าน</option>
        </select>
      </td>
      <td>${escapeHtml(person.note || '-')}</td>
      <td>
        <div class="row-btn-group">
          <button type="button" class="icon-mini-btn preview-btn" data-id="${person.id}" title="ดูตัวอย่างจดหมาย">ดูผล</button>
          <button type="button" class="icon-mini-btn edit-btn" data-id="${person.id}" title="แก้ไข">แก้</button>
          <button type="button" class="icon-mini-btn del del-btn" data-id="${person.id}" title="ลบ">ลบ</button>
        </div>
      </td>
    </tr>
  `).join('');

  // Bind row events
  document.querySelectorAll('.row-checkbox').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const id = e.target.dataset.id;
      if (e.target.checked) selectedIds.add(id);
      else selectedIds.delete(id);
      updateSelectedCount();
    });
  });

  document.querySelectorAll('.status-inline-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const id = e.target.dataset.id;
      const newStatus = e.target.value;
      const target = applicants.find(a => a.id === id);
      if (target) {
        target.status = newStatus;
        e.target.dataset.status = newStatus;
        saveRoster();
      }
    });
  });

  document.querySelectorAll('.preview-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const person = applicants.find(a => a.id === btn.dataset.id);
      if (person) {
        currentFoundRecord = person;
        renderPlayerResult(person);
        switchView(resultView);
      }
    });
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const person = applicants.find(a => a.id === btn.dataset.id);
      if (person) {
        document.getElementById('editId').value = person.id;
        document.getElementById('fIcName').value = person.icName;
        document.getElementById('fDiscord').value = person.discord;
        document.getElementById('fRole').value = person.role;
        document.getElementById('fFaculty').value = person.faculty || '-';
        document.getElementById('fStatus').value = person.status;
        document.getElementById('fNote').value = person.note || '';
        document.getElementById('saveSingleBtn').textContent = 'อัปเดตข้อมูล';
        cancelEditBtn.classList.remove('hidden');
        singleAddForm.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  document.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      applicants = applicants.filter(a => a.id !== id);
      selectedIds.delete(id);
      saveRoster();
    });
  });

  updateSelectedCount();
}

function updateSelectedCount() {
  selectedCountEl.textContent = selectedIds.size;
  const allBoxes = document.querySelectorAll('.row-checkbox');
  selectAllCheckbox.checked = allBoxes.length > 0 && Array.from(allBoxes).every(cb => cb.checked);
}

// ==================== SINGLE ADD / EDIT FORM ====================
singleAddForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('editId').value;
  const record = {
    id: editId || 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    icName: document.getElementById('fIcName').value.trim(),
    discord: document.getElementById('fDiscord').value.trim(),
    role: document.getElementById('fRole').value,
    faculty: document.getElementById('fFaculty').value,
    status: document.getElementById('fStatus').value,
    note: document.getElementById('fNote').value.trim()
  };

  if (editId) {
    const idx = applicants.findIndex(a => a.id === editId);
    if (idx !== -1) applicants[idx] = record;
    showToast('อัปเดตข้อมูลเรียบร้อยแล้ว');
  } else {
    applicants.unshift(record);
    showToast('เพิ่มรายชื่อเรียบร้อยแล้ว');
  }

  resetSingleForm();
  saveRoster();
});

cancelEditBtn.addEventListener('click', resetSingleForm);

function resetSingleForm() {
  singleAddForm.reset();
  document.getElementById('editId').value = '';
  document.getElementById('saveSingleBtn').textContent = 'บันทึกข้อมูล';
  cancelEditBtn.classList.add('hidden');
}

// ==================== BULK SELECTION & ACTIONS ====================
selectAllCheckbox.addEventListener('change', (e) => {
  const checked = e.target.checked;
  document.querySelectorAll('.row-checkbox').forEach(cb => {
    cb.checked = checked;
    if (checked) selectedIds.add(cb.dataset.id);
    else selectedIds.delete(cb.dataset.id);
  });
  updateSelectedCount();
});

applyBulkStatusBtn.addEventListener('click', () => {
  if (selectedIds.size === 0) {
    showToast('กรุณาติ๊กเลือกรายชื่อที่ต้องการเปลี่ยนสถานะก่อน');
    return;
  }
  const nextStatus = bulkStatusSelect.value;
  applicants.forEach(item => {
    if (selectedIds.has(item.id)) {
      item.status = nextStatus;
    }
  });
  showToast(`เปลี่ยนสถานะ ${selectedIds.size} รายการเรียบร้อยแล้ว`);
  saveRoster();
});

deleteSelectedBtn.addEventListener('click', () => {
  if (selectedIds.size === 0) {
    showToast('กรุณาติ๊กเลือกรายชื่อที่ต้องการลบก่อน');
    return;
  }
  const count = selectedIds.size;
  applicants = applicants.filter(item => !selectedIds.has(item.id));
  selectedIds.clear();
  showToast(`ลบรายชื่อที่เลือกจำนวน ${count} รายการแล้ว`);
  saveRoster();
});

adminFilterSearch.addEventListener('input', renderAdminDashboard);
adminFilterStatus.addEventListener('change', renderAdminDashboard);

// ==================== GOOGLE SHEETS IMPORT (CSV / TSV / COPY-PASTE) ====================
function parseAndImportRows(rawText) {
  const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) return 0;

  let imported = 0;
  lines.forEach((line, idx) => {
    const delimiter = line.includes('\t') ? '\t' : ',';
    const cols = splitDelimitedLine(line, delimiter).map(c => c.trim().replace(/^"|"$/g, ''));

    if (cols.length < 2) return;
    if (idx === 0 && (cols[0].toLowerCase().includes('ic') || cols[0].includes('ชื่อ'))) return;

    const icName = cols[0] || '';
    const discord = cols[1] || '';
    if (!icName && !discord) return;

    const rawRole = cols[2] || 'นักศึกษาชนชั้นสูง (Elite Student)';
    const rawFac = cols[3] || '-';
    const rawStatus = normalizeStatus(cols[4] || 'รอตรวจ');
    const note = cols[5] || '';

    applicants.unshift({
      id: 'imp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      icName,
      discord,
      role: normalizeRole(rawRole),
      faculty: normalizeFaculty(rawFac),
      status: rawStatus,
      note
    });
    imported++;
  });

  if (imported > 0) saveRoster();
  return imported;
}

function splitDelimitedLine(line, delimiter) {
  if (delimiter === '\t') return line.split('\t');
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function normalizeStatus(val) {
  const s = val.trim();
  if (s.includes('ผ่าน')) return 'ผ่านสัม';
  if (s.includes('รอสัม') || s.includes('สัมภาษณ์')) return 'รอสัม';
  if (s.includes('ไม่ผ่าน')) return 'ไม่ผ่าน';
  return 'รอตรวจ';
}

function normalizeRole(val) {
  const r = val.trim();
  if (r.includes('ชนชั้นสูง') || r.toLowerCase().includes('elite')) return 'นักศึกษาชนชั้นสูง (Elite Student)';
  if (r.includes('อัจฉริยะ') || r.toLowerCase().includes('prodigy') || r.toLowerCase().includes('talent')) return 'นักศึกษาอัจฉริยะ (Prodigy / Talent)';
  if (r.includes('ผู้ติดตาม') || r.toLowerCase().includes('attendant')) return 'นักศึกษาผู้ติดตาม (Attendant)';
  if (r.includes('อาจารย์') || r.toLowerCase().includes('professor')) return 'อาจารย์ / คณาจารย์ (Professor)';
  if (r.includes('ห้องพยาบาล') || r.toLowerCase().includes('school doctor')) return 'แพทย์ประจำห้องพยาบาล (School Doctor)';
  if (r.includes('รักษาความปลอดภัย') || r.includes('รปภ') || r.toLowerCase().includes('security')) return 'เจ้าหน้าที่รักษาความปลอดภัย (Security Guard)';
  if (r.includes('ผู้คุมกฎ') || r.toLowerCase().includes('enforcer')) return 'ผู้คุมกฎทาส (Enforcer)';
  if (r.includes('หมอเถื่อน') || r.toLowerCase().includes('surgeon')) return 'หมอเถื่อนใต้ดิน (Underground Surgeon)';
  if (r.includes('ลักพาตัว') || r.includes('จับมา') || r.toLowerCase().includes('captive')) return 'เหยื่อลักพาตัว / ทาสจับมา (Captive)';
  if (r.includes('แต่กำเนิด') || r.toLowerCase().includes('born')) return 'ทาสใต้ดินแต่กำเนิด (Born Slave)';
  if (r.includes('สายลับ') || r.includes('นักข่าว') || r.toLowerCase().includes('spy')) return 'นักข่าวสืบสวน / สายลับ (Undercover Spy)';
  return r;
}

function normalizeFaculty(val) {
  const f = val.trim();
  if (f.includes('บริหาร')) return 'คณะการบริหารและยุทธศาสตร์โลก';
  if (f.includes('นวัตกรรม') || f.includes('วิทย์')) return 'คณะนวัตกรรมและวิทยาศาสตร์ขั้นสูง';
  if (f.includes('ศิลปะ') || f.includes('สุนทรีย')) return 'คณะศิลปะ วัฒนธรรม และสุนทรียศาสตร์ชั้นสูง';
  return '-';
}

sheetFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const count = parseAndImportRows(ev.target.result);
    showToast(`นำเข้าข้อมูลจากไฟล์สำเร็จจำนวน ${count} รายชื่อ`);
    sheetFileInput.value = '';
  };
  reader.readAsText(file, 'UTF-8');
});

importPasteBtn.addEventListener('click', () => {
  const raw = pasteSheetInput.value;
  if (!raw.trim()) {
    showToast('กรุณาวางข้อมูลแถวจาก Google Sheets ก่อน');
    return;
  }
  const count = parseAndImportRows(raw);
  showToast(`นำเข้าข้อมูลสำเร็จจำนวน ${count} รายชื่อ`);
  pasteSheetInput.value = '';
});

downloadTemplateBtn.addEventListener('click', () => {
  const csvSample =
    '\uFEFFIC Name,Discord,Role,Faculty,Status,Note\n' +
    'ตัวอย่างชื่อIC,user#0001,นักศึกษาชนชั้นสูง (Elite Student),คณะการบริหารและยุทธศาสตร์โลก,ผ่านสัม,รหัส A-01\n';
  const blob = new Blob([csvSample], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'velmora_substratum_template.csv';
  link.click();
});

exportCsvBtn.addEventListener('click', () => {
  const header = '\uFEFFIC Name,Discord,Role,Faculty,Status,Note\n';
  const rows = applicants.map(a =>
    [a.icName, a.discord, a.role, a.faculty || '-', a.status, a.note || '']
      .map(v => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  ).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'velmora_substratum_roster_export.csv';
  link.click();
});

// ==================== UTILS ====================
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
