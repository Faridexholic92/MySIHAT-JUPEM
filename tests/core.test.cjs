'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const ICParser = require('../js/ic-parser.js');
const CSVExport = require('../js/csv-export.js');
const AppStore = require('../js/store.js');
const AppConfig = require('../js/config.js');
const AppI18n = require('../js/i18n.js');
const ReportAnalytics = require('../js/report-analytics.js');
const DemoSeed = require('./demo-seed.js');

AppStore.setDemoSeedProvider(DemoSeed.createSeedDemoData);

test('ICParser mengira umur, tarikh lahir, jantina & negeri dengan tepat (1990-an)', () => {
  const refDate = new Date(2026, 10, 26); // 26 Nov 2026
  const res = ICParser.parseMalaysianIC('900512-12-5431', refDate);

  assert.equal(res.valid, true);
  assert.equal(res.digits, '900512125431');
  assert.equal(res.formatted, '900512-12-5431');
  assert.equal(res.birthDateISO, '1990-05-12');
  assert.equal(res.age, 36);
  assert.equal(res.gender, 'Lelaki');
  assert.equal(res.birthState, 'Sabah');
});

test('ICParser mengira umur tepat sebelum dan selepas hari lahir dalam tahun yang sama', () => {
  const refDate = new Date(2026, 10, 26); // 26 Nov 2026

  // Hari lahir 27 Nov 1995 (esok) -> masih 30 tahun
  const beforeBirthday = ICParser.parseMalaysianIC('951127105122', refDate);
  assert.equal(beforeBirthday.valid, true);
  assert.equal(beforeBirthday.age, 30);
  assert.equal(beforeBirthday.gender, 'Perempuan');
  assert.equal(beforeBirthday.birthState, 'Selangor');

  // Hari lahir 26 Nov 1995 (hari ini) -> genap 31 tahun
  const onBirthday = ICParser.parseMalaysianIC('951126105122', refDate);
  assert.equal(onBirthday.valid, true);
  assert.equal(onBirthday.age, 31);
});

test('ICParser menyokong abad ke-2000 termasuk tahun lompat 2000-02-29', () => {
  const refDate = new Date(2026, 10, 26);
  const leap2000 = ICParser.parseMalaysianIC('000229-14-1234', refDate);

  assert.equal(leap2000.valid, true);
  assert.equal(leap2000.birthDateISO, '2000-02-29');
  assert.equal(leap2000.age, 26);
  assert.equal(leap2000.gender, 'Perempuan');
  assert.equal(leap2000.birthState, 'W.P. Kuala Lumpur');
});

test('ICParser menolak tarikh tidak sah, aksara bukan digit, panjang salah, dan tarikh masa hadapan', () => {
  const refDate = new Date(2026, 10, 26);

  assert.equal(ICParser.parseMalaysianIC('', refDate).valid, false);
  assert.equal(ICParser.parseMalaysianIC('990229121234', refDate).valid, false); // 1999 bukan tahun lompat
  assert.equal(ICParser.parseMalaysianIC('901312121234', refDate).valid, false); // bulan 13
  assert.equal(ICParser.parseMalaysianIC('90051212123', refDate).valid, false);  // 11 digit
  assert.equal(ICParser.parseMalaysianIC('90051212ABCD', refDate).valid, false); // huruf
  assert.equal(ICParser.parseMalaysianIC('261231121234', refDate).valid, false); // masa hadapan (31 Dis 2026)
});

test('CSVExport mengekalkan UTF-8 BOM, escape koma/petikan, dan melindungi formula injection', () => {
  const headers = ['Nama', 'IC', 'Catatan'];
  const rows = [
    ['Ali, Ahmad', '900512-12-5431', '=SUM(A1:A2)'],
    ['Siti "Aminah"', '920418-12-5122', '+cmd|calc']
  ];
  const csv = CSVExport.buildCSV(headers, rows);

  assert.ok(csv.startsWith('\uFEFFNama,IC,Catatan\r\n'));
  assert.ok(csv.includes('"Ali, Ahmad",900512-12-5431,\'=SUM(A1:A2)'));
  assert.ok(csv.includes('"Siti ""Aminah""",920418-12-5122,\'+cmd|calc'));

  const xls = CSVExport.buildExcelXML('Kesihatan', headers, [['Ali', '900512-12-5431', 36]]);
  assert.ok(xls.includes('<Data ss:Type="String">900512-12-5431</Data>'));
  assert.ok(xls.includes('<Data ss:Type="Number">36</Data>'));
});

test('AppStore mengesahkan username, resolusi e-mel log masuk, dan deklarasi kesihatan', () => {
  assert.equal(AppStore.resolveAuthEmail('aminah'), 'aminah@jupem.gov.my');
  assert.equal(AppStore.resolveAuthEmail('farid@jupem.gov.my'), 'farid@jupem.gov.my');
  assert.equal(AppStore.resolveAuthEmail('ADMIN@Example.com'), 'admin@example.com');
  assert.equal(AppStore.validateUsername('Ali.Ahmad_01'), 'ali.ahmad_01');
  assert.equal(AppStore.validateUsername('farid.tasim@jupem.gov.my'), 'farid.tasim');
  assert.throws(() => AppStore.validateUsername('a'), /3-32/);

  const valid = AppStore.buildValidatedDeclaration({
    full_name: 'Siti Aminah',
    ic_number: '920418-12-5122',
    health_status: 'Sihat',
    conditions: ['Alahan (Ubat / Makanan / Persekitaran)'],
    confirmed_accurate: true
  });
  assert.equal(valid.ic_number, '920418125122');
  assert.equal(valid.birth_date, '1992-04-18');
  assert.equal(valid.gender, 'Perempuan');

  assert.throws(() => {
    AppStore.buildValidatedDeclaration({
      full_name: 'Siti Aminah',
      ic_number: '920418-12-5122',
      health_status: 'Sihat',
      confirmed_accurate: false
    });
  }, /perakuan/);
});

test('Aliran penuh Mod Demo: log masuk admin & staf, cipta akaun, kemaskini deklarasi, dan sekatan akaun nyahaktif', async () => {
  assert.equal(AppStore.isSupabaseConfigured(), true);

  const origUrl = AppConfig.SUPABASE_URL;
  const origKey = AppConfig.SUPABASE_ANON_KEY;
  AppConfig.SUPABASE_URL = '';
  AppConfig.SUPABASE_ANON_KEY = '';
  assert.equal(AppStore.isSupabaseConfigured(), false);

  // Sediakan mock localStorage dalam globalThis sebelum menguji aliran stor
  const storeMap = new Map();
  globalThis.localStorage = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };

  try {
    AppStore.resetDemoData();

    // 1. Staf belum isi ('farid') log masuk dan isi deklarasi kesihatan
    const faridSession = await AppStore.signIn('farid', 'Staf@1234');
    assert.equal(faridSession.profile.role, 'staff');
    assert.equal(await AppStore.getMyDeclaration(faridSession.profile.id), null);

    const savedDecl = await AppStore.upsertMyDeclaration(faridSession.profile.id, {
      full_name: 'Farid bin Tasim',
      ic_number: '940815-12-5311',
      department: 'Unit ICT',
      phone: '011-1234567',
      health_status: 'Mempunyai Masalah Kesihatan',
      conditions: ['Asma / Lelah'],
      other_conditions: 'Sensitif habuk',
      medications: 'Inhaler bila perlu',
      confirmed_accurate: true
    });
    assert.equal(savedDecl.ic_number, '940815125311');
    assert.equal(savedDecl.gender, 'Lelaki');

    await AppStore.signOut();
    assert.equal(await AppStore.getCurrentSession(), null);

    // 2. Admin log masuk, lihat semua rekod, cipta staf baharu, reset password & nyahaktifkan akaun
    const adminSession = await AppStore.signIn('admin', 'Admin@1234');
    assert.equal(adminSession.profile.role, 'admin');

    const allRecords = await AppStore.getAdminDashboardData();
    assert.equal(allRecords.length, 4);
    const faridView = allRecords.find((r) => r.profile.username === 'farid');
    assert.equal(faridView.has_declared, true);
    assert.equal(faridView.health_status, 'Mempunyai Masalah Kesihatan');

    const newStaff = await AppStore.adminCreateUser({
      username: 'nadia.ali',
      email: 'nadia.rasmi@jupem.gov.my',
      password: 'Password123',
      full_name: 'Nadia binti Ali',
      department: 'Unit Kewangan',
      role: 'staff'
    });
    assert.equal(newStaff.username, 'nadia.ali');
    assert.equal(newStaff.email, 'nadia.rasmi@jupem.gov.my');

    await AppStore.adminResetPassword(newStaff.id, 'Baharu999');
    await AppStore.signOut();

    // Staf baharu boleh log masuk menggunakan e-mel penuh @jupem.gov.my
    const nadiaSession = await AppStore.signIn('nadia.rasmi@jupem.gov.my', 'Baharu999');
    assert.equal(nadiaSession.profile.role, 'staff');
    await AppStore.signOut();

    // Admin nyahaktifkan staf baharu -> staf disekat daripada log masuk
    await AppStore.signIn('admin', 'Admin@1234');
    await AppStore.adminToggleActive(newStaff.id, false, adminSession.profile.id);
    await AppStore.signOut();

    await assert.rejects(() => AppStore.signIn('nadia.ali', 'Baharu999'), /dinyahaktifkan/);
  } finally {
    AppConfig.SUPABASE_URL = origUrl;
    AppConfig.SUPABASE_ANON_KEY = origKey;
    delete globalThis.localStorage;
  }
});

test('AppI18n menyokong Bahasa Melayu baku (DBP) dan Bahasa Inggeris untuk label, status, penyakit, dan ralat', () => {
  AppI18n.setLanguage('ms');
  assert.equal(AppI18n.t('appTitle'), 'Sistem Pengisytiharan Kesihatan Kakitangan');
  assert.equal(AppI18n.t('roleStaff'), 'Kakitangan');
  assert.equal(AppI18n.t('btnResetPw'), 'Set Semula Kata Laluan');
  assert.equal(AppI18n.translateCondition('Gastric / GERD'), 'Gastrik / GERD');
  assert.equal(AppI18n.translateStatus('Sihat'), 'Sihat');
  assert.equal(AppI18n.translateGender('Lelaki'), 'Lelaki');
  assert.equal(AppI18n.formatBirthDate(1992, 8, 15), '15 Ogos 1992');

  AppI18n.setLanguage('en');
  assert.equal(AppI18n.t('appTitle'), 'Staff Health Declaration System');
  assert.equal(AppI18n.t('roleStaff'), 'Staff');
  assert.equal(AppI18n.t('btnResetPw'), 'Reset Password');
  assert.equal(AppI18n.translateCondition('Gastric / GERD'), 'Gastritis / GERD');
  assert.equal(AppI18n.translateStatus('Sihat'), 'Healthy');
  assert.equal(AppI18n.translateGender('Lelaki'), 'Male');
  assert.equal(AppI18n.formatBirthDate(1992, 8, 15), '15 August 1992');

  const invalidIC = ICParser.parseMalaysianIC('990229121234', new Date(2026, 10, 26));
  assert.match(AppI18n.translateICError(invalidIC, 'ms'), /Nombor Kad Pengenalan/);
  assert.match(AppI18n.translateICError(invalidIC, 'en'), /NRIC digits/);

  AppI18n.setLanguage('ms');
});

test('Ciri baharu v2: polisi kata laluan >=8, tukar kata laluan wajib log masuk pertama, jawatan kakitangan, dan pengumuman ticker', async () => {
  const origUrl = AppConfig.SUPABASE_URL;
  const origKey = AppConfig.SUPABASE_ANON_KEY;
  AppConfig.SUPABASE_URL = '';
  AppConfig.SUPABASE_ANON_KEY = '';

  const storeMap = new Map();
  globalThis.localStorage = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };

  try {
    AppStore.resetDemoData();

    // 1. Admin cipta akaun kakitangan dengan jawatan dan semak had >= 8 aksara
    const adminSession = await AppStore.signIn('admin', 'Admin@1234');
    await assert.rejects(
      () =>
        AppStore.adminCreateUser({
          username: 'short.pw',
          password: '123456',
          full_name: 'Pendek',
          role: 'staff'
        }),
      /sekurang-kurangnya 8/
    );

    const created = await AppStore.adminCreateUser({
      username: 'jamil.ahmad',
      email: 'jamil@jupem.gov.my',
      password: 'user@123',
      full_name: 'Jamil bin Ahmad',
      department: 'Seksyen Penawanan Data',
      position: 'Penolong Juruukur',
      role: 'staff'
    });
    assert.equal(created.position, 'Penolong Juruukur');
    assert.equal(created.must_change_password, true);

    // Admin urus pengumuman ticker
    const pubBefore = await AppStore.getPublicAnnouncements();
    assert.equal(pubBefore.length, 1);
    const urgentAnn = await AppStore.adminCreateAnnouncement(
      { title: 'Notis Segera', message: 'Sila kemas kini rekod sebelum Jumaat.', level: 'urgent', is_active: true },
      adminSession.profile.id
    );
    const pubAfter = await AppStore.getPublicAnnouncements();
    assert.equal(pubAfter.length, 2);
    await AppStore.adminToggleAnnouncement(urgentAnn.id, false);
    assert.equal((await AppStore.getPublicAnnouncements()).length, 1);
    await AppStore.adminDeleteAnnouncement(urgentAnn.id);

    await AppStore.signOut();

    // 2. Kakitangan log masuk kali pertama -> must_change_password = true, tolak user@123 dan kata laluan pendek
    const firstSession = await AppStore.signIn('jamil.ahmad', 'user@123');
    assert.equal(firstSession.profile.must_change_password, true);
    assert.equal(firstSession.profile.position, 'Penolong Juruukur');

    await assert.rejects(() => AppStore.changeOwnPassword('1234567'), /8 aksara/);
    await assert.rejects(() => AppStore.changeOwnPassword('user@123'), /berbeza/);

    await AppStore.changeOwnPassword('JupemSabah#2026');
    const refreshed = await AppStore.getCurrentSession();
    assert.equal(refreshed.profile.must_change_password, false);

    // Kakitangan hantar deklarasi termasuk jawatan
    const savedDecl = await AppStore.upsertMyDeclaration(refreshed.profile.id, {
      full_name: 'Jamil bin Ahmad',
      ic_number: '930101-12-5111',
      department: 'Seksyen Penawanan Data',
      position: 'Penolong Juruukur Kanan',
      health_status: 'Sihat',
      confirmed_accurate: true
    });
    assert.equal(savedDecl.position, 'Penolong Juruukur Kanan');

    await AppStore.signOut();
    await AppStore.signIn('admin', 'Admin@1234');
    const rows = await AppStore.getAdminDashboardData();
    const jamilRow = rows.find((r) => r.profile.username === 'jamil.ahmad');
    assert.equal(jamilRow.position, 'Penolong Juruukur Kanan');
  } finally {
    AppConfig.SUPABASE_URL = origUrl;
    AppConfig.SUPABASE_ANON_KEY = origKey;
    delete globalThis.localStorage;
  }
});

test('Ciri baharu v3: gred SSPA, sunting profil kakitangan, kitaran berkala, arkib sejarah, dan tarikh tamat ticker', async () => {
  const origUrl = AppConfig.SUPABASE_URL;
  const origKey = AppConfig.SUPABASE_ANON_KEY;
  AppConfig.SUPABASE_URL = '';
  AppConfig.SUPABASE_ANON_KEY = '';

  const storeMap = new Map();
  globalThis.localStorage = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };

  try {
    AppStore.resetDemoData();
    const adminSession = await AppStore.signIn('admin', 'Admin@1234');

    // 1. Cipta & sunting pengguna beserta gred SSPA
    const created = await AppStore.adminCreateUser({
      username: 'salma.ukur',
      password: 'JupemUser#26',
      full_name: 'Salma binti Ukur',
      department: 'Seksyen Penawanan Data',
      position: 'Penolong Juruukur',
      grade: 'JA5',
      role: 'staff'
    });
    assert.equal(created.grade, 'JA5');

    const updated = await AppStore.adminUpdateUser({
      user_id: created.id,
      full_name: 'Salma binti Ukur (Kanan)',
      department: 'Seksyen Pangkalan Data Topografi',
      position: 'Juruukur',
      grade: 'J9',
      role: 'staff'
    }, adminSession.profile.id);
    assert.equal(updated.department, 'Seksyen Pangkalan Data Topografi');
    assert.equal(updated.grade, 'J9');

    // 2. Pengumuman bertarikh tamat (sudah tamat vs masih sah)
    const pastIso = new Date(Date.now() - 3600 * 1000).toISOString();
    const futureIso = new Date(Date.now() + 86400 * 1000).toISOString();
    await AppStore.adminCreateAnnouncement({
      title: 'Sudah Tamat',
      message: 'Tidak patut muncul di ticker.',
      level: 'info',
      expires_at: pastIso,
      is_active: true
    }, adminSession.profile.id);
    await AppStore.adminCreateAnnouncement({
      title: 'Masih Sah',
      message: 'Patut muncul di ticker.',
      level: 'warning',
      expires_at: futureIso,
      is_active: true
    }, adminSession.profile.id);

    const activePublic = await AppStore.getPublicAnnouncements();
    assert.equal(activePublic.some((a) => a.title === 'Sudah Tamat'), false);
    assert.equal(activePublic.some((a) => a.title === 'Masih Sah'), true);

    // 3. Rekod kitaran 2026 & buka kitaran baharu 2027 tanpa hilangkan sejarah 2026
    await AppStore.upsertMyDeclaration(created.id, {
      full_name: 'Salma binti Ukur (Kanan)',
      ic_number: '910515-12-5222',
      department: 'Seksyen Pangkalan Data Topografi',
      position: 'Juruukur',
      grade: 'J9',
      health_status: 'Sihat',
      confirmed_accurate: true
    }, '2026');

    const newCycle = await AppStore.adminStartNewCycle('2027', 'Kitaran Pengisytiharan 2027');
    assert.equal(newCycle.cycle_code, '2027');
    assert.equal(newCycle.is_active, true);

    const rows2027 = await AppStore.getAdminDashboardData('2027');
    assert.equal(rows2027.every((r) => r.has_declared === false), true);
    const rows2026 = await AppStore.getAdminDashboardData('2026');
    const salma2026 = rows2026.find((r) => r.profile.id === created.id);
    assert.equal(salma2026.has_declared, true);
    assert.equal(salma2026.grade, 'J9');

    // Hantar pengisytiharan kitaran 2027 -> kedua-dua rekod wujud dalam sejarah
    await AppStore.upsertMyDeclaration(created.id, {
      full_name: 'Salma binti Ukur (Kanan)',
      ic_number: '910515-12-5222',
      department: 'Seksyen Pangkalan Data Topografi',
      position: 'Juruukur',
      grade: 'J10',
      health_status: 'Dalam Pemantauan / Rawatan',
      other_conditions: 'Pemeriksaan berkala.',
      confirmed_accurate: true
    }, '2027');

    const hist = await AppStore.getUserDeclarationHistory(created.id);
    assert.equal(hist.length, 2);
    assert.equal(hist[0].cycle_code, '2027');
    assert.equal(hist[0].grade, 'J10');
    assert.equal(hist[1].cycle_code, '2026');
    assert.equal(hist[1].grade, 'J9');

    assert.equal(AppI18n.t('exportHeaders', null, 'ms').length, 20);
    assert.equal(AppI18n.t('exportHeaders', null, 'en').length, 20);
  } finally {
    AppConfig.SUPABASE_URL = origUrl;
    AppConfig.SUPABASE_ANON_KEY = origKey;
    delete globalThis.localStorage;
  }
});

test('Keselamatan semakan: had percubaan log masuk (lockout), tiada benih demo/kata laluan lalai dalam fail produksi, dan pemadaman melalui Edge Function', async () => {
  const fs = require('fs');
  const path = require('path');

  // 1. Pastikan fail produksi tidak mengandungi nilai kata laluan lalai teks biasa atau data demo IC/telefon
  const prodFiles = ['index.html', 'js/store.js', 'js/app.js', 'js/i18n.js', 'js/config.js'];
  for (const rel of prodFiles) {
    const content = fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
    assert.equal(content.includes('DEFAULT_INITIAL_PASSWORD'), false, `${rel} tidak sepatutnya mengandungi DEFAULT_INITIAL_PASSWORD`);
    assert.equal(content.includes('user@123'), false, `${rel} tidak sepatutnya mendedahkan user@123`);
    assert.equal(content.includes('920418-12-5122'), false, `${rel} tidak sepatutnya membundel nombor IC demo`);
    assert.equal(content.includes('013-8824109'), false, `${rel} tidak sepatutnya membundel nombor telefon demo`);
  }

  // 2. Pastikan had percubaan log masuk menyekat percubaan ke-5 (AUTH_RATE_LIMITED) dan diset semula selepas berjaya
  const origUrl = AppConfig.SUPABASE_URL;
  const origKey = AppConfig.SUPABASE_ANON_KEY;
  AppConfig.SUPABASE_URL = '';
  AppConfig.SUPABASE_ANON_KEY = '';

  const storeMap = new Map();
  globalThis.localStorage = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };

  try {
    AppStore.resetDemoData();

    for (let i = 1; i <= 4; i++) {
      await assert.rejects(() => AppStore.signIn('aminah', 'Salah123!'), (err) => {
        assert.ok(err.code === 'AUTH_INVALID' || err.code === 'AUTH_INVALID_REMAINING');
        return true;
      });
    }

    // Percubaan ke-5 mencetuskan sekatan sementara
    await assert.rejects(() => AppStore.signIn('aminah', 'Salah123!'), (err) => {
      assert.equal(err.code, 'AUTH_RATE_LIMITED');
      return true;
    });

    // Walaupun kata laluan betul diberi semasa tempoh kunci, akses tetap disekat
    await assert.rejects(() => AppStore.signIn('aminah', 'Staf@1234'), (err) => {
      assert.equal(err.code, 'AUTH_RATE_LIMITED');
      return true;
    });

    const lockInfo = AppStore.getLoginLockStatus('aminah@jupem.gov.my');
    assert.equal(lockInfo.locked, true);
    assert.ok(lockInfo.lockedSeconds > 0);

    // Apabila tempoh kunci tamat (reset manual untuk ujian), log masuk berjaya akan menetapkan semula kaunter
    AppStore.resetDemoData();
    const ok = await AppStore.signIn('aminah', 'Staf@1234');
    assert.equal(ok.profile.username, 'aminah');
    assert.equal(AppStore.getLoginLockStatus('aminah@jupem.gov.my').locked, false);
  } finally {
    AppConfig.SUPABASE_URL = origUrl;
    AppConfig.SUPABASE_ANON_KEY = origKey;
    delete globalThis.localStorage;
  }

  // 3. Pastikan adminDeleteDeclaration menyekat ID kosong dan memanggil Edge Function (bukan delete jadual terus)
  await assert.rejects(() => AppStore.adminDeleteDeclaration(''), (err) => {
    assert.equal(err.code, 'DECL_ID_REQUIRED');
    return true;
  });

  const storeSrc = fs.readFileSync(path.join(__dirname, '..', 'js/store.js'), 'utf8');
  assert.equal(/\.from\(['"]health_declarations['"]\)\s*\.delete\(/.test(storeSrc), false);
  assert.ok(storeSrc.includes("action: 'delete_declaration'"));
});

test('Cadangan seksyen UI merangkumi 3 Pejabat Topografi Wilayah Sabah & tiada had 6 pil seksyen', () => {
  const fs = require('fs');
  const path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, '..', 'js/app.js'), 'utf8');

  assert.ok(html.includes('<option value="Pejabat Topografi Wilayah Kota Kinabalu"></option>'));
  assert.ok(html.includes('<option value="Pejabat Topografi Wilayah Sandakan"></option>'));
  assert.ok(html.includes('<option value="Pejabat Topografi Wilayah Tawau"></option>'));
  assert.ok(appJs.includes(".replace(/^Pejabat\\s+Topografi\\s+/i, '')"));
  assert.equal(appJs.includes('.slice(0, 6)'), false);
});

test('ReportAnalytics mengira umur, jantina, sakit vs sihat dan mengecualikan Pejabat Wilayah dalam eksport graf + jadual', () => {
  const sampleRecords = [
    {
      profile: { id: '1', username: 'ali', email: 'ali@jupem.gov.my' },
      display_name: 'Ali',
      department: 'Seksyen Penawanan Data',
      position: 'Penolong Juruukur',
      grade: 'JA5',
      has_declared: true,
      live_age: 27,
      gender: 'Lelaki',
      health_status: 'Sihat',
      conditions: [],
      declaration: { id: 'd1', ic_number: '990101125111', submitted_at: '2026-11-30T08:00:00Z' }
    },
    {
      profile: { id: '2', username: 'siti', email: 'siti@jupem.gov.my' },
      display_name: 'Siti <script>',
      department: 'Seksyen Pangkalan Data Topografi',
      position: 'Penolong Juruukur',
      grade: 'JA6',
      has_declared: true,
      live_age: 35,
      gender: 'Perempuan',
      health_status: 'Mempunyai Masalah Kesihatan',
      conditions: ['Darah Tinggi (Hipertensi)'],
      declaration: { id: 'd2', ic_number: '910202125112', submitted_at: '2026-11-30T08:00:00Z' }
    },
    {
      profile: { id: '3', username: 'budi', email: 'budi@jupem.gov.my' },
      display_name: 'Budi',
      department: 'Cawangan Pentadbiran Dan Kewangan',
      position: 'Pembantu Tadbir',
      grade: 'N5',
      has_declared: true,
      live_age: 46,
      gender: 'Lelaki',
      health_status: 'Dalam Pemantauan / Rawatan',
      conditions: ['Kencing Manis (Diabetes)'],
      declaration: { id: 'd3', ic_number: '800303125113', submitted_at: '2026-11-30T08:00:00Z' }
    },
    {
      profile: { id: '4', username: 'zina', email: 'zina@jupem.gov.my' },
      display_name: 'Zina',
      department: 'Bahagian Pemetaan Topografi Sabah',
      position: 'Pengarah Ukur Bahagian',
      grade: 'J12',
      has_declared: false,
      live_age: null,
      gender: '-',
      health_status: 'Belum Mengisi',
      conditions: [],
      declaration: null
    },
    {
      profile: { id: '5', username: 'hazman.jauhar', email: 'hazman.jauhar@jupem.gov.my' },
      display_name: 'Hazman Wilayah',
      department: 'Pejabat Topografi Wilayah Kota Kinabalu',
      position: 'Penolong Pengarah Ukur',
      grade: 'J9',
      has_declared: true,
      live_age: 52,
      gender: 'Lelaki',
      health_status: 'Mempunyai Masalah Kesihatan',
      conditions: ['Asma / Lelah'],
      declaration: { id: 'd5', ic_number: '740404125115', submitted_at: '2026-11-30T08:00:00Z' }
    },
    {
      profile: { id: '6', username: 'kcwong', email: 'kcwong@jupem.gov.my' },
      display_name: 'Wong Wilayah',
      department: 'Pejabat Topografi Wilayah Tawau',
      position: 'Penolong Pengarah Ukur',
      grade: 'J9',
      has_declared: true,
      live_age: 44,
      gender: 'Lelaki',
      health_status: 'Sihat',
      conditions: [],
      declaration: { id: 'd6', ic_number: '820505125117', submitted_at: '2026-11-30T08:00:00Z' }
    }
  ];

  // 1. Lalai: Pejabat Topografi Wilayah dikecualikan (4 HQ sahaja, 2 wilayah dikecualikan)
  const hqSummary = ReportAnalytics.buildExecutiveSummary(sampleRecords, { excludeRegionalOffices: true, lang: 'ms' });
  assert.equal(hqSummary.total, 4);
  assert.equal(hqSummary.excludedRegionalCount, 2);
  assert.equal(hqSummary.healthy, 1);
  assert.equal(hqSummary.sick, 2);
  assert.equal(hqSummary.sickCondition, 1);
  assert.equal(hqSummary.sickMonitoring, 1);
  assert.equal(hqSummary.pending, 1);
  assert.equal(hqSummary.ageStats.knownAgeCount, 3);
  assert.equal(hqSummary.ageStats.minAge, 27);
  assert.equal(hqSummary.ageStats.maxAge, 46);
  assert.equal(hqSummary.ageStats.avgAge, 36);

  const male = hqSummary.genderGroups.find((g) => g.key === 'Lelaki');
  const female = hqSummary.genderGroups.find((g) => g.key === 'Perempuan');
  assert.equal(male.total, 2);
  assert.equal(male.healthy, 1);
  assert.equal(male.sick, 1);
  assert.equal(female.total, 1);
  assert.equal(female.sick, 1);

  assert.equal(hqSummary.conditionGroups.some((c) => c.name === 'Asma / Lelah'), false);
  assert.equal(hqSummary.conditionGroups.length, 2);

  // 2. HTML laporan untuk DOM mesti ada SVG graf, tiada inline style/script (selaras CSP), dan escape XSS
  const domHtml = ReportAnalytics.buildExecutiveReportHTML(hqSummary, { cycleCode: '2026', includeAppendix: true });
  assert.ok(domHtml.includes('<svg class="report-svg-donut"'));
  assert.ok(domHtml.includes('<svg class="report-svg-chart"'));
  assert.equal(domHtml.includes('style="'), false);
  assert.equal(domHtml.includes('<script>alert'), false);
  assert.ok(domHtml.includes('Siti &lt;script&gt;'));
  assert.equal(domHtml.includes('Wilayah Kota Kinabalu'), false);

  // 3. Laporan HTML kendiri & Excel Multi-Helaian
  const standaloneHtml = ReportAnalytics.buildStandaloneReportHTML(hqSummary, { cycleCode: '2026' });
  assert.ok(standaloneHtml.startsWith('<!DOCTYPE html>'));
  assert.ok(standaloneHtml.includes('Mengecualikan 2 rekod daripada Pejabat Topografi Wilayah'));

  const headers20 = AppI18n.t('exportHeaders', null, 'ms');
  const staffRows = hqSummary.scopedRecords.map((r, i) => [
    i + 1, r.display_name, r.profile.username, r.profile.email, r.department, r.position, r.grade,
    r.declaration ? r.declaration.ic_number : '-', '-', r.live_age || '-', r.gender, '-', '-', r.health_status, '-', '-', '-', '-', '-', '-'
  ]);
  const sheets = ReportAnalytics.buildExecutiveExcelSheets(hqSummary, headers20, staffRows, { cycleCode: '2026' });
  assert.equal(sheets.length, 2);
  const workbookXml = CSVExport.buildWorkbookXML(sheets);
  assert.ok(workbookXml.includes('ss:Name="Ringkasan &amp; Graf"'));
  assert.ok(workbookXml.includes('ss:Name="Pengisytiharan Kesihatan"') || workbookXml.includes('ss:Name="Senarai Kakitangan"'));
  assert.ok(workbookXml.includes('Taburan Umur Kakitangan'));
  assert.ok(workbookXml.includes('Taburan Jantina Kakitangan'));
  assert.ok(workbookXml.includes('████████'));

  // 4. Semak buildExportRows dalam app.js mengandungi 20 kolum termasuk grade
  const fs = require('fs');
  const path = require('path');
  const appSrc = fs.readFileSync(path.join(__dirname, '..', 'js/app.js'), 'utf8');
  assert.ok(appSrc.includes("r.grade || '-',"));
});

test('ReportAnalytics.buildBalancedGroups membahagi kakitangan HQ kepada 6 kumpulan seimbang (umur, sakit, jantina) tanpa Pejabat Wilayah', () => {
  const hqDepts = [
    'Cawangan Pentadbiran Dan Kewangan',
    'Seksyen Pengurusan Maklumat Geospatial',
    'Seksyen Penawanan Data',
    'Seksyen Pangkalan Data Topografi'
  ];
  const regionalDepts = [
    'Pejabat Topografi Wilayah Tawau',
    'Pejabat Topografi Wilayah Sandakan',
    'Pejabat Topografi Wilayah Kota Kinabalu'
  ];
  const dataset = [];

  for (let i = 0; i < 97; i += 1) {
    const isFemale = i % 2 === 1;
    const isSick = i < 18;
    dataset.push({
      profile: { id: 'hq-' + i, username: 'user' + i, is_active: true },
      display_name: 'Kakitangan HQ ' + String(i + 1).padStart(2, '0'),
      department: hqDepts[i % hqDepts.length],
      position: 'Penolong Juruukur',
      grade: 'JA5',
      has_declared: true,
      live_age: 25 + ((i * 3) % 34),
      gender: isFemale ? 'Perempuan' : 'Lelaki',
      health_status: isSick
        ? (i % 3 === 0 ? 'Mempunyai Masalah Kesihatan' : 'Dalam Pemantauan / Rawatan')
        : 'Sihat',
      conditions: isSick ? [i % 2 === 0 ? 'Darah Tinggi (Hipertensi)' : 'Asma / Lelah'] : [],
      declaration: { id: 'decl-' + i }
    });
  }

  for (let j = 0; j < 25; j += 1) {
    dataset.push({
      profile: { id: 'wil-' + j, username: 'wil' + j, is_active: true },
      display_name: 'Kakitangan Wilayah ' + (j + 1),
      department: regionalDepts[j % regionalDepts.length],
      position: 'Penolong Juruukur',
      grade: 'JA5',
      has_declared: true,
      live_age: 35,
      gender: 'Lelaki',
      health_status: 'Sihat',
      conditions: [],
      declaration: { id: 'wdecl-' + j }
    });
  }

  const res = ReportAnalytics.buildBalancedGroups(dataset, {
    groupCount: 6,
    excludeRegionalOffices: true,
    lang: 'ms'
  });

  assert.equal(res.totalMembers, 97);
  assert.equal(res.excludedRegionalCount, 25);
  assert.equal(res.groups.length, 6);

  const sizes = res.groups.map((g) => g.total);
  const sickCounts = res.groups.map((g) => g.sick);
  const maleCounts = res.groups.map((g) => g.male);
  const femaleCounts = res.groups.map((g) => g.female);

  assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, 'saiz kumpulan mesti seimbang (beza <= 1)');
  assert.ok(Math.max(...sickCounts) - Math.min(...sickCounts) <= 1, 'bilangan sakit mesti seimbang (beza <= 1)');
  assert.ok(Math.max(...maleCounts) - Math.min(...maleCounts) <= 1, 'bilangan lelaki mesti seimbang (beza <= 1)');
  assert.ok(Math.max(...femaleCounts) - Math.min(...femaleCounts) <= 1, 'bilangan perempuan mesti seimbang (beza <= 1)');

  for (const g of res.groups) {
    assert.ok(g.members.every((m) => !ReportAnalytics.isRegionalOffice(m.department)));
    assert.ok(Math.abs(g.avgAge - res.overallAvgAge) <= 2.5, 'purata umur setiap kumpulan hampir sama');
  }

  const reshuffled = ReportAnalytics.buildBalancedGroups(dataset, {
    groupCount: 6,
    excludeRegionalOffices: true,
    seed: 2,
    lang: 'ms'
  });
  assert.equal(reshuffled.totalMembers, 97);
  assert.notDeepEqual(
    res.groups[0].members.map((m) => m.profile.id),
    reshuffled.groups[0].members.map((m) => m.profile.id)
  );

  const sheets = ReportAnalytics.buildGroupsExcelSheets(res, { cycleCode: '2026' });
  assert.equal(sheets.length, 2);
  const xml = CSVExport.buildWorkbookXML(sheets);
  assert.ok(xml.includes('Ringkasan 6 Kumpulan'));
  assert.ok(xml.includes('Senarai Ahli Kumpulan'));

  const html = ReportAnalytics.buildStandaloneGroupsHTML(res, { cycleCode: '2026' });
  assert.ok(html.includes('Kumpulan 6'));
  assert.equal(html.includes('Wilayah Tawau'), false);

  // Semak pertukaran manual antara dua ahli (cth: hq-0 dengan ahli lain di kumpulan berbeza)
  const grp1First = res.groups[0].members[0];
  const grp2First = res.groups[1].members[0];
  const swapped = ReportAnalytics.buildBalancedGroups(dataset, {
    groupCount: 6,
    excludeRegionalOffices: true,
    manualMoves: {
      [grp1First.profile.id]: 2,
      [grp2First.profile.id]: 1
    },
    lang: 'ms'
  });
  assert.ok(swapped.groups[1].members.some((m) => m.profile.id === grp1First.profile.id));
  assert.ok(swapped.groups[0].members.some((m) => m.profile.id === grp2First.profile.id));
  assert.equal(swapped.groups[0].total, res.groups[0].total);
  assert.equal(swapped.groups[1].total, res.groups[1].total);

  // Semak auto-pengesanan 6 Ketua Kumpulan mengikut jawatan & seksyen
  const withLeaders = dataset.concat([
    { profile: { id: 'l1', username: 'l1', is_active: true }, display_name: 'Ketua Satu', department: 'Bahagian Pemetaan Topografi Sabah', position: 'Pengarah Ukur Bahagian', has_declared: true, live_age: 50, gender: 'Lelaki', health_status: 'Sihat', conditions: [], declaration: { id: 'ld1' } },
    { profile: { id: 'l2', username: 'l2', is_active: true }, display_name: 'Ketua Dua', department: 'Bahagian Pemetaan Topografi Sabah', position: 'Timbalan Pengarah Ukur Bahagian', has_declared: true, live_age: 46, gender: 'Perempuan', health_status: 'Sihat', conditions: [], declaration: { id: 'ld2' } },
    { profile: { id: 'l3', username: 'l3', is_active: true }, display_name: 'Ketua Tiga', department: 'Seksyen Penawanan Data', position: 'Pengarah Ukur Seksyen', has_declared: true, live_age: 50, gender: 'Perempuan', health_status: 'Sihat', conditions: [], declaration: { id: 'ld3' } },
    { profile: { id: 'l4', username: 'l4', is_active: true }, display_name: 'Ketua Empat', department: 'Seksyen Pangkalan Data Topografi', position: 'Pengarah Ukur Seksyen', has_declared: true, live_age: 47, gender: 'Perempuan', health_status: 'Sihat', conditions: [], declaration: { id: 'ld4' } },
    { profile: { id: 'l5', username: 'l5', is_active: true }, display_name: 'Ketua Lima', department: 'Seksyen Pengurusan Maklumat Geospatial', position: 'Pengarah Ukur Seksyen', has_declared: true, live_age: 53, gender: 'Lelaki', health_status: 'Sihat', conditions: [], declaration: { id: 'ld5' } },
    { profile: { id: 'l6', username: 'l6', is_active: true }, display_name: 'Ketua Enam', department: 'Cawangan Pentadbiran Dan Kewangan', position: 'Penolong Pegawai Tadbir', has_declared: true, live_age: 43, gender: 'Lelaki', health_status: 'Sihat', conditions: [], declaration: { id: 'ld6' } }
  ]);
  const ledRes = ReportAnalytics.buildBalancedGroups(withLeaders, { groupCount: 6, excludeRegionalOffices: true, lang: 'ms' });
  assert.equal(ledRes.groups[0].leaderId, 'l1');
  assert.equal(ledRes.groups[1].leaderId, 'l2');
  assert.equal(ledRes.groups[2].leaderId, 'l3');
  assert.equal(ledRes.groups[3].leaderId, 'l4');
  assert.equal(ledRes.groups[4].leaderId, 'l5');
  assert.equal(ledRes.groups[5].leaderId, 'l6');
  for (let gi = 0; gi < 6; gi += 1) {
    assert.equal(ledRes.groups[gi].members[0].profile.id, 'l' + (gi + 1));
  }
  const ledXml = CSVExport.buildWorkbookXML(ReportAnalytics.buildGroupsExcelSheets(ledRes, { cycleCode: '2026' }));
  assert.ok(ledXml.includes('Ketua Kumpulan'));
  const ledHtml = ReportAnalytics.buildStandaloneGroupsHTML(ledRes, { cycleCode: '2026' });
  assert.ok(ledHtml.includes('Ketua: Ketua Satu'));

  // Semak penapis senarai peserta tersuai (includeNames)
  const filteredRes = ReportAnalytics.buildBalancedGroups(withLeaders, {
    groupCount: 6,
    excludeRegionalOffices: true,
    includeNames: 'Ketua Satu\nSr Ketua Dua\nKakitangan HQ 01\nKakitangan HQ 02\nKakitangan HQ 03\nKakitangan HQ 04',
    lang: 'ms'
  });
  assert.equal(filteredRes.hasCustomFilter, true);
  assert.equal(filteredRes.totalMembers, 6);
  assert.equal(filteredRes.groups[0].leaderId, 'l1');
  assert.equal(filteredRes.groups[1].leaderId, 'l2');
});

test('Cookie consent banner dan Penafian PDPA (Akta 709) wujud dalam HTML dan i18n BM/EN', () => {
  const fs = require('fs');
  const path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('id="cookie-consent-banner"'));
  assert.ok(html.includes('id="modal-pdpa-disclaimer"'));
  assert.ok(html.includes('id="btn-open-pdpa"'));
  assert.ok(html.includes('id="btn-open-cookie-prefs"'));

  const origDoc = globalThis.document;
  globalThis.document = { documentElement: {}, querySelectorAll: () => [], getElementById: () => null };
  try {
    AppI18n.setLanguage('ms');
    assert.ok(AppI18n.t('pdpaModalTitle').includes('PDPA'));
    assert.ok(AppI18n.t('cookieConsentTitle').includes('Kuki'));
    AppI18n.setLanguage('en');
    assert.ok(AppI18n.t('pdpaModalTitle').includes('PDPA'));
    assert.ok(AppI18n.t('cookieConsentTitle').includes('Cookie'));
  } finally {
    AppI18n.setLanguage('ms');
    globalThis.document = origDoc;
  }
});
