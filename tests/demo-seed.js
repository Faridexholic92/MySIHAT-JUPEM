(function (root) {
  'use strict';

  function getICParser() {
    if (typeof module !== 'undefined' && module.exports) {
      return require('../js/ic-parser.js');
    }
    return root.ICParser;
  }

  function createSeedDemoData() {
    var now = new Date().toISOString();
    var adminId = 'demo-admin-001';
    var staff1Id = 'demo-staff-001';
    var staff2Id = 'demo-staff-002';
    var staff3Id = 'demo-staff-003';

    var parser = getICParser();
    var icAminah = parser.parseMalaysianIC('920418-12-5122');
    var icHakim = parser.parseMalaysianIC('851103-10-5317');

    var demoDecls = [
      {
        id: 'decl-001',
        user_id: staff1Id,
        cycle_code: '2026',
        full_name: 'Siti Aminah binti Rahman',
        ic_number: icAminah.digits,
        birth_date: icAminah.birthDateISO,
        age: icAminah.age,
        gender: icAminah.gender,
        department: 'Unit Kewangan',
        position: 'Pembantu Tadbir Kewangan',
        grade: 'W1',
        phone: '013-8824109',
        health_status: 'Sihat',
        conditions: [],
        other_conditions: null,
        medications: null,
        emergency_contact: 'Rahman (Bapa) - 019-8812345',
        notes: 'Tiada alahan ubat atau makanan.',
        confirmed_accurate: true,
        submitted_at: now,
        updated_at: now
      },
      {
        id: 'decl-002',
        user_id: staff2Id,
        cycle_code: '2026',
        full_name: 'Muhammad Hakim bin Rosli',
        ic_number: icHakim.digits,
        birth_date: icHakim.birthDateISO,
        age: icHakim.age,
        gender: icHakim.gender,
        department: 'Unit Operasi Teknikal',
        position: 'Ketua Unit Operasi',
        grade: 'J9',
        phone: '012-7745120',
        health_status: 'Dalam Pemantauan / Rawatan',
        conditions: ['Asma / Lelah', 'Alahan (Ubat / Makanan / Persekitaran)'],
        other_conditions: 'Alahan kepada makanan laut (udang/ketam).',
        medications: 'Inhaler Salbutamol (bila perlu)',
        emergency_contact: 'Nurul (Isteri) - 017-5548901',
        notes: 'Sentiasa membawa inhaler bersama semasa aktiviti luar.',
        confirmed_accurate: true,
        submitted_at: now,
        updated_at: now
      }
    ];

    return {
      users: [
        {
          id: adminId,
          username: 'admin',
          password: 'Admin@1234',
          full_name: 'Pentadbir Sistem (Admin)',
          department: 'Pentadbiran & Sumber Manusia',
          position: 'Penolong Pegawai Tadbir',
          grade: 'N5',
          role: 'admin',
          is_active: true,
          must_change_password: false,
          created_at: now,
          updated_at: now
        },
        {
          id: staff1Id,
          username: 'aminah',
          password: 'Staf@1234',
          full_name: 'Siti Aminah binti Rahman',
          department: 'Unit Kewangan',
          position: 'Pembantu Tadbir Kewangan',
          grade: 'W1',
          role: 'staff',
          is_active: true,
          must_change_password: false,
          created_at: now,
          updated_at: now
        },
        {
          id: staff2Id,
          username: 'hakim',
          password: 'Staf@1234',
          full_name: 'Muhammad Hakim bin Rosli',
          department: 'Unit Operasi Teknikal',
          position: 'Ketua Unit Operasi',
          grade: 'J9',
          role: 'staff',
          is_active: true,
          must_change_password: false,
          created_at: now,
          updated_at: now
        },
        {
          id: staff3Id,
          username: 'farid',
          password: 'Staf@1234',
          full_name: 'Farid bin Tasim',
          department: 'Seksyen Penawanan Data',
          position: 'Penolong Juruukur',
          grade: 'JA5',
          role: 'staff',
          is_active: true,
          must_change_password: false,
          created_at: now,
          updated_at: now
        }
      ],
      cycles: [
        {
          id: 'cycle-2026',
          cycle_code: '2026',
          title: 'Kitaran Pengisytiharan 2026',
          is_active: true,
          started_at: now
        }
      ],
      declarations: demoDecls,
      declaration_history: demoDecls.map(function (d) {
        return Object.assign({}, d, {
          id: 'hist-' + d.id,
          declaration_id: d.id,
          recorded_at: d.updated_at || d.submitted_at
        });
      }),
      announcements: [
        {
          id: 'ann-001',
          title: 'Makluman Pengisian Rekod Kesihatan',
          message: 'Semua kakitangan Bahagian Pemetaan Topografi Sabah dimohon menyemak maklumat jawatan dan melengkapkan pengisytiharan kesihatan terkini serta menukar kata laluan pada log masuk pertama.',
          level: 'info',
          is_active: true,
          expires_at: null,
          created_at: now,
          updated_at: now
        }
      ]
    };
  }

  var api = {
    createSeedDemoData: createSeedDemoData
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.DemoSeed = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
