(function (root) {
  'use strict';

  var REGIONAL_OFFICE_RE = /pejabat\s+topografi\s+wilayah/i;

  var REPORT_LABELS = {
    ms: {
      agency: 'JABATAN UKUR DAN PEMETAAN MALAYSIA (JUPEM)',
      division: 'BAHAGIAN PEMETAAN TOPOGRAFI SABAH',
      reportTitle: 'LAPORAN ANALISIS KESIHATAN KAKITANGAN',
      scopeAllHQ: 'Ibu Pejabat (Tanpa Pejabat Topografi Wilayah)',
      scopeAllInclRegional: 'Keseluruhan (Termasuk Pejabat Topografi Wilayah)',
      cycleLabel: 'Kitaran',
      scopeLabel: 'Skop',
      generatedLabel: 'Dijana',
      excludedNote: '* Mengecualikan {count} rekod daripada Pejabat Topografi Wilayah (Kota Kinabalu, Sandakan & Tawau).',
      kpiTotal: 'Jumlah Kakitangan',
      kpiSihat: 'Status Sihat',
      kpiSakit: 'Sakit / Pemantauan',
      kpiPending: 'Belum Mengisi',
      kpiAvgAge: 'Purata Umur',
      kpiYearsUnit: 'tahun',
      kpiOfTotal: '{pct}% daripada jumlah',
      secHealthTitle: '1. Status Kesihatan (Sihat berbanding Sakit / Pemantauan)',
      secAgeTitle: '2. Taburan Umur Kakitangan',
      secGenderTitle: '3. Taburan Jantina Kakitangan',
      secDeptTitle: '4. Ringkasan Mengikut Bahagian / Seksyen',
      secCondTitle: '5. Pecahan Masalah Kesihatan Dilaporkan',
      secAppendixTitle: 'Lampiran: Senarai Kakitangan dalam Skop Laporan ({count} orang)',
      chartHealthy: 'Sihat',
      chartSick: 'Sakit / Pemantauan',
      chartSickCond: 'Mempunyai Masalah Kesihatan',
      chartMonitoring: 'Dalam Pemantauan / Rawatan',
      chartPending: 'Belum Mengisi',
      thCategory: 'Kategori',
      thAgeGroup: 'Kumpulan Umur',
      thGender: 'Jantina',
      thSection: 'Bahagian / Seksyen',
      thCondition: 'Penyakit / Kondisi',
      thTotal: 'Jumlah',
      thSubmitted: 'Sudah Mengisi',
      thSihat: 'Sihat',
      thSakit: 'Sakit',
      thPending: 'Belum Isi',
      thPercent: '%',
      thCompliance: 'Pematuhan',
      thVisualGraph: 'Graf Visual',
      rowHealthy: 'Sihat',
      rowSickCond: 'Sakit (Masalah Kesihatan)',
      rowMonitoring: 'Dalam Pemantauan / Rawatan',
      rowTotalSick: 'Jumlah Sakit / Pemantauan',
      rowPending: 'Belum Mengisi',
      rowGrandTotal: 'Jumlah Keseluruhan',
      ageUnder30: 'Bawah 30 tahun',
      age30_39: '30 – 39 tahun',
      age40_49: '40 – 49 tahun',
      age50_59: '50 – 59 tahun',
      age60Plus: '60 tahun ke atas',
      ageUnknown: 'Belum Mengisi / Tiada Data',
      genderMale: 'Lelaki',
      genderFemale: 'Perempuan',
      genderUnknown: 'Belum Mengisi / Tiada Data',
      otherConditionLabel: 'Penyakit Lain / Perincian',
      noConditionsMsg: 'Tiada penyakit atau masalah kesihatan dilaporkan dalam skop ini.',
      ageRangeMeta: 'Purata: {avg} tahun  |  Minimum: {min} tahun  |  Maksimum: {max} tahun  |  Rekod Berumur: {known} orang',
      ageNoDataMeta: 'Belum ada data umur daripada pengisytiharan kakitangan.',
      staffCountUnit: '{count} orang',
      sheetSummaryName: 'Ringkasan & Graf',
      sheetStaffName: 'Senarai Kakitangan',
      colStaffName: 'Nama Kakitangan',
      colSection: 'Bahagian / Seksyen',
      colPositionGrade: 'Jawatan & Gred',
      colAgeGender: 'Umur / Jantina',
      colStatus: 'Status',
      colConditions: 'Penyakit / Catatan',
      printBtnStandalone: 'Cetak / Simpan PDF'
    },
    en: {
      agency: 'DEPARTMENT OF SURVEY AND MAPPING MALAYSIA (JUPEM)',
      division: 'SABAH TOPOGRAPHY MAPPING DIVISION',
      reportTitle: 'STAFF HEALTH ANALYSIS EXECUTIVE REPORT',
      scopeAllHQ: 'Headquarters Only (Excluding Regional Topography Offices)',
      scopeAllInclRegional: 'All Offices (Including Regional Topography Offices)',
      cycleLabel: 'Cycle',
      scopeLabel: 'Scope',
      generatedLabel: 'Generated',
      excludedNote: '* Excluded {count} records from Regional Topography Offices (Kota Kinabalu, Sandakan & Tawau).',
      kpiTotal: 'Total Staff',
      kpiSihat: 'Healthy',
      kpiSakit: 'Illness / Monitoring',
      kpiPending: 'Not Submitted',
      kpiAvgAge: 'Average Age',
      kpiYearsUnit: 'yrs',
      kpiOfTotal: '{pct}% of total',
      secHealthTitle: '1. Health Status (Healthy vs Illness / Monitoring)',
      secAgeTitle: '2. Staff Age Distribution',
      secGenderTitle: '3. Staff Gender Distribution',
      secDeptTitle: '4. Breakdown by Division / Section',
      secCondTitle: '5. Reported Medical Conditions Breakdown',
      secAppendixTitle: 'Appendix: Staff List in Report Scope ({count} staff)',
      chartHealthy: 'Healthy',
      chartSick: 'Illness / Monitoring',
      chartSickCond: 'Has Health Condition',
      chartMonitoring: 'Under Monitoring / Treatment',
      chartPending: 'Not Submitted',
      thCategory: 'Category',
      thAgeGroup: 'Age Group',
      thGender: 'Gender',
      thSection: 'Division / Section',
      thCondition: 'Condition / Illness',
      thTotal: 'Total',
      thSubmitted: 'Submitted',
      thSihat: 'Healthy',
      thSakit: 'Illness',
      thPending: 'Pending',
      thPercent: '%',
      thCompliance: 'Compliance',
      thVisualGraph: 'Visual Chart',
      rowHealthy: 'Healthy',
      rowSickCond: 'Has Health Condition',
      rowMonitoring: 'Under Monitoring / Treatment',
      rowTotalSick: 'Total Illness / Monitoring',
      rowPending: 'Not Submitted',
      rowGrandTotal: 'Grand Total',
      ageUnder30: 'Under 30 years',
      age30_39: '30 – 39 years',
      age40_49: '40 – 49 years',
      age50_59: '50 – 59 years',
      age60Plus: '60 years & above',
      ageUnknown: 'Not Submitted / No Data',
      genderMale: 'Male',
      genderFemale: 'Female',
      genderUnknown: 'Not Submitted / No Data',
      otherConditionLabel: 'Other / Specified Conditions',
      noConditionsMsg: 'No medical conditions were reported in this scope.',
      ageRangeMeta: 'Average: {avg} yrs  |  Min: {min} yrs  |  Max: {max} yrs  |  Known Ages: {known} staff',
      ageNoDataMeta: 'No age data recorded yet from staff submissions.',
      staffCountUnit: '{count} staff',
      sheetSummaryName: 'Summary & Charts',
      sheetStaffName: 'Staff List',
      colStaffName: 'Staff Name',
      colSection: 'Division / Section',
      colPositionGrade: 'Position & Grade',
      colAgeGender: 'Age / Gender',
      colStatus: 'Status',
      colConditions: 'Conditions / Notes',
      printBtnStandalone: 'Print / Save PDF'
    }
  };

  function getLabels(lang) {
    return REPORT_LABELS[lang === 'en' ? 'en' : 'ms'];
  }

  function formatTemplate(template, params) {
    var text = String(template || '');
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, function (_, k) {
      return params[k] !== undefined && params[k] !== null ? String(params[k]) : '';
    });
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isRegionalOffice(department) {
    return REGIONAL_OFFICE_RE.test(String(department || '').trim());
  }

  function shortDepartmentLabel(name) {
    var s = String(name || '').trim();
    if (!s || s === '-') return '-';
    return s
      .replace(/^Cawangan\s+/i, '')
      .replace(/^Seksyen\s+/i, '')
      .replace(/^Pejabat\s+Topografi\s+/i, '');
  }

  function classifyHealthStatus(record) {
    var status = record && record.health_status;
    if (status === 'Sihat') return 'healthy';
    if (status === 'Mempunyai Masalah Kesihatan') return 'sick_condition';
    if (status === 'Dalam Pemantauan / Rawatan') return 'sick_monitoring';
    return 'pending';
  }

  function isSickClass(cls) {
    return cls === 'sick_condition' || cls === 'sick_monitoring';
  }

  function pct(part, total, decimals) {
    if (!total || total <= 0) return 0;
    var factor = decimals === 1 ? 10 : 1;
    return Math.round((part / total) * 100 * factor) / factor;
  }

  function getAgeBracketKey(age) {
    if (typeof age !== 'number' || !Number.isFinite(age)) return 'unknown';
    if (age < 30) return 'under30';
    if (age < 40) return '30_39';
    if (age < 50) return '40_49';
    if (age < 60) return '50_59';
    return '60plus';
  }

  function createBucket(key, labelMs, labelEn, shortLabel) {
    return {
      key: key,
      labelMs: labelMs,
      labelEn: labelEn,
      shortLabel: shortLabel,
      total: 0,
      declared: 0,
      pending: 0,
      healthy: 0,
      sick: 0,
      sickCondition: 0,
      sickMonitoring: 0,
      pct: 0
    };
  }

  function incrementBucket(bucket, cls, hasDeclared) {
    bucket.total += 1;
    if (hasDeclared) {
      bucket.declared += 1;
    } else {
      bucket.pending += 1;
    }
    if (cls === 'healthy') {
      bucket.healthy += 1;
    } else if (cls === 'sick_condition') {
      bucket.sick += 1;
      bucket.sickCondition += 1;
    } else if (cls === 'sick_monitoring') {
      bucket.sick += 1;
      bucket.sickMonitoring += 1;
    }
  }

  function buildExecutiveSummary(records, options) {
    var opts = options || {};
    var excludeRegional = opts.excludeRegionalOffices !== false;
    var sectionFilter = String(opts.section || 'ALL').trim() || 'ALL';
    var lang = opts.lang === 'en' ? 'en' : 'ms';
    var L = getLabels(lang);

    var allRecords = Array.isArray(records) ? records : [];
    var afterSection = sectionFilter === 'ALL'
      ? allRecords
      : allRecords.filter(function (r) { return String(r.department || '-') === sectionFilter; });

    var excludedRegionalCount = 0;
    var scopedRecords = excludeRegional
      ? afterSection.filter(function (r) {
          if (isRegionalOffice(r.department)) {
            excludedRegionalCount += 1;
            return false;
          }
          return true;
        })
      : afterSection.slice();

    var total = scopedRecords.length;
    var healthy = 0;
    var sickCondition = 0;
    var sickMonitoring = 0;
    var pending = 0;

    var ageBucketsMap = {
      under30: createBucket('under30', REPORT_LABELS.ms.ageUnder30, REPORT_LABELS.en.ageUnder30, '<30'),
      '30_39': createBucket('30_39', REPORT_LABELS.ms.age30_39, REPORT_LABELS.en.age30_39, '30–39'),
      '40_49': createBucket('40_49', REPORT_LABELS.ms.age40_49, REPORT_LABELS.en.age40_49, '40–49'),
      '50_59': createBucket('50_59', REPORT_LABELS.ms.age50_59, REPORT_LABELS.en.age50_59, '50–59'),
      '60plus': createBucket('60plus', REPORT_LABELS.ms.age60Plus, REPORT_LABELS.en.age60Plus, '≥60'),
      unknown: createBucket('unknown', REPORT_LABELS.ms.ageUnknown, REPORT_LABELS.en.ageUnknown, '-')
    };
    var ageOrderedKeys = ['under30', '30_39', '40_49', '50_59', '60plus'];

    var genderBucketsMap = {
      Lelaki: createBucket('Lelaki', REPORT_LABELS.ms.genderMale, REPORT_LABELS.en.genderMale, REPORT_LABELS.ms.genderMale),
      Perempuan: createBucket('Perempuan', REPORT_LABELS.ms.genderFemale, REPORT_LABELS.en.genderFemale, REPORT_LABELS.ms.genderFemale),
      unknown: createBucket('unknown', REPORT_LABELS.ms.genderUnknown, REPORT_LABELS.en.genderUnknown, '-')
    };

    var sectionMap = {};
    var conditionCounts = {};
    var otherConditionCount = 0;
    var ageSum = 0;
    var knownAgeCount = 0;
    var minAge = null;
    var maxAge = null;

    scopedRecords.forEach(function (r) {
      var cls = classifyHealthStatus(r);
      var hasDeclared = Boolean(r.has_declared);

      if (cls === 'healthy') healthy += 1;
      else if (cls === 'sick_condition') sickCondition += 1;
      else if (cls === 'sick_monitoring') sickMonitoring += 1;
      else pending += 1;

      var parsedAge = r.live_age !== null && r.live_age !== undefined && r.live_age !== '' ? Number(r.live_age) : NaN;
      var ageKey = getAgeBracketKey(parsedAge);
      if (Number.isFinite(parsedAge)) {
        ageSum += parsedAge;
        knownAgeCount += 1;
        if (minAge === null || parsedAge < minAge) minAge = parsedAge;
        if (maxAge === null || parsedAge > maxAge) maxAge = parsedAge;
      }
      incrementBucket(ageBucketsMap[ageKey], cls, hasDeclared);

      var gKey = r.gender === 'Lelaki' || r.gender === 'Perempuan' ? r.gender : 'unknown';
      incrementBucket(genderBucketsMap[gKey], cls, hasDeclared);

      var secName = String((r.department && r.department !== '-' ? r.department : '') || '-').trim() || '-';
      if (!sectionMap[secName]) {
        sectionMap[secName] = createBucket(secName, secName, secName, shortDepartmentLabel(secName));
      }
      incrementBucket(sectionMap[secName], cls, hasDeclared);

      var conds = Array.isArray(r.conditions) ? r.conditions : [];
      conds.forEach(function (c) {
        var cleanCond = String(c || '').trim();
        if (!cleanCond) return;
        conditionCounts[cleanCond] = (conditionCounts[cleanCond] || 0) + 1;
      });
      if (conds.length === 0 && r.declaration && r.declaration.other_conditions && String(r.declaration.other_conditions).trim()) {
        otherConditionCount += 1;
      }
    });

    var sick = sickCondition + sickMonitoring;
    var declared = healthy + sick;

    var ageGroups = ageOrderedKeys.map(function (k) {
      var b = ageBucketsMap[k];
      b.pct = pct(b.total, total, 1);
      return b;
    });
    if (ageBucketsMap.unknown.total > 0) {
      ageBucketsMap.unknown.pct = pct(ageBucketsMap.unknown.total, total, 1);
      ageGroups.push(ageBucketsMap.unknown);
    }

    var genderGroups = ['Lelaki', 'Perempuan'].map(function (k) {
      var b = genderBucketsMap[k];
      b.pct = pct(b.total, total, 1);
      return b;
    });
    if (genderBucketsMap.unknown.total > 0) {
      genderBucketsMap.unknown.pct = pct(genderBucketsMap.unknown.total, total, 1);
      genderGroups.push(genderBucketsMap.unknown);
    }

    var sectionGroups = Object.keys(sectionMap)
      .map(function (k) {
        var sec = sectionMap[k];
        sec.pct = pct(sec.declared, sec.total, 0);
        return sec;
      })
      .sort(function (a, b) {
        if (a.key === '-') return 1;
        if (b.key === '-') return -1;
        if (b.total !== a.total) return b.total - a.total;
        return a.key.localeCompare(b.key);
      });

    var conditionGroups = Object.keys(conditionCounts)
      .map(function (name) {
        return {
          name: name,
          count: conditionCounts[name],
          pctOfTotal: pct(conditionCounts[name], total, 1),
          pctOfSick: pct(conditionCounts[name], sick || declared || total, 1)
        };
      })
      .sort(function (a, b) {
        if (b.count !== a.count) return b.count - a.count;
        return a.name.localeCompare(b.name);
      });
    if (otherConditionCount > 0) {
      conditionGroups.push({
        name: L.otherConditionLabel,
        count: otherConditionCount,
        pctOfTotal: pct(otherConditionCount, total, 1),
        pctOfSick: pct(otherConditionCount, sick || declared || total, 1),
        isOther: true
      });
    }

    var statusRows = [
      { key: 'healthy', label: L.rowHealthy, count: healthy, pct: pct(healthy, total, 1), color: '#059669' },
      { key: 'sick_condition', label: L.rowSickCond, count: sickCondition, pct: pct(sickCondition, total, 1), color: '#dc2626' },
      { key: 'sick_monitoring', label: L.rowMonitoring, count: sickMonitoring, pct: pct(sickMonitoring, total, 1), color: '#d97706' },
      { key: 'total_sick', label: L.rowTotalSick, count: sick, pct: pct(sick, total, 1), color: '#b91c1c', isSubtotal: true },
      { key: 'pending', label: L.rowPending, count: pending, pct: pct(pending, total, 1), color: '#94a3b8' },
      { key: 'grand_total', label: L.rowGrandTotal, count: total, pct: total > 0 ? 100 : 0, isTotal: true }
    ];

    return {
      lang: lang,
      excludeRegional: excludeRegional,
      excludedRegionalCount: excludedRegionalCount,
      sectionFilter: sectionFilter,
      total: total,
      declared: declared,
      pending: pending,
      healthy: healthy,
      sick: sick,
      sickCondition: sickCondition,
      sickMonitoring: sickMonitoring,
      percentages: {
        declaredPct: pct(declared, total, 1),
        healthyPct: pct(healthy, total, 1),
        sickPct: pct(sick, total, 1),
        pendingPct: pct(pending, total, 1),
        healthyOfDeclaredPct: pct(healthy, declared, 1),
        sickOfDeclaredPct: pct(sick, declared, 1)
      },
      ageStats: {
        avgAge: knownAgeCount > 0 ? Math.round((ageSum / knownAgeCount) * 10) / 10 : null,
        minAge: minAge,
        maxAge: maxAge,
        knownAgeCount: knownAgeCount,
        groups: ageGroups
      },
      genderGroups: genderGroups,
      sectionGroups: sectionGroups,
      conditionGroups: conditionGroups,
      statusRows: statusRows,
      scopedRecords: scopedRecords
    };
  }

  function renderTextBar(percentage, width) {
    var slots = width || 16;
    var clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
    var filled = Math.round((clamped / 100) * slots);
    var fullBlock = '';
    var emptyBlock = '';
    for (var i = 0; i < filled; i += 1) fullBlock += '█';
    for (var j = filled; j < slots; j += 1) emptyBlock += '░';
    return fullBlock + emptyBlock + ' ' + clamped + '%';
  }

  function buildStatusDonutSVG(summary, L) {
    var total = summary.total;
    var r = 50;
    var c = 2 * Math.PI * r;
    var segments = [
      { value: summary.healthy, color: '#059669' },
      { value: summary.sickCondition, color: '#dc2626' },
      { value: summary.sickMonitoring, color: '#d97706' },
      { value: summary.pending, color: '#cbd5e1' }
    ];
    var offset = 0;
    var circles = '';

    if (total > 0) {
      segments.forEach(function (seg) {
        if (!seg.value) return;
        var len = (seg.value / total) * c;
        circles +=
          '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + seg.color +
          '" stroke-width="18" stroke-dasharray="' + len.toFixed(2) + ' ' + c.toFixed(2) +
          '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 70 70)" />';
        offset += len;
      });
    }

    var ratioBar = '';
    if (total > 0) {
      var wSihat = (summary.healthy / total) * 320;
      var wSickCond = (summary.sickCondition / total) * 320;
      var wMonitoring = (summary.sickMonitoring / total) * 320;
      var wPend = Math.max(0, 320 - wSihat - wSickCond - wMonitoring);
      var xSickCond = wSihat;
      var xMonitoring = xSickCond + wSickCond;
      var xPend = xMonitoring + wMonitoring;
      ratioBar =
        '<svg class="report-svg-ratio" viewBox="0 0 320 22" role="img" aria-label="' + escapeHtml(L.secHealthTitle) + '">' +
        '<rect x="0" y="3" width="320" height="16" rx="8" fill="#e2e8f0" />' +
        (wSihat > 0 ? '<rect x="0" y="3" width="' + wSihat.toFixed(1) + '" height="16" rx="4" fill="#059669" />' : '') +
        (wSickCond > 0 ? '<rect x="' + xSickCond.toFixed(1) + '" y="3" width="' + wSickCond.toFixed(1) + '" height="16" fill="#dc2626" />' : '') +
        (wMonitoring > 0 ? '<rect x="' + xMonitoring.toFixed(1) + '" y="3" width="' + wMonitoring.toFixed(1) + '" height="16" fill="#d97706" />' : '') +
        (wPend > 0 ? '<rect x="' + xPend.toFixed(1) + '" y="3" width="' + wPend.toFixed(1) + '" height="16" rx="4" fill="#cbd5e1" />' : '') +
        '</svg>';
    }

    return (
      '<div class="report-donut-panel">' +
      '<svg class="report-svg-donut" viewBox="0 0 140 140" role="img" aria-label="' + escapeHtml(L.secHealthTitle) + '">' +
      '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#e2e8f0" stroke-width="18" />' +
      circles +
      '<text x="70" y="67" text-anchor="middle" font-size="22" font-weight="800" fill="#0f172a">' + total + '</text>' +
      '<text x="70" y="84" text-anchor="middle" font-size="10" font-weight="600" fill="#64748b">' + escapeHtml(formatTemplate(L.staffCountUnit, { count: total }).replace(/^\d+\s*/, '')) + '</text>' +
      '</svg>' +
      '<div class="report-legend-col">' +
      '<div class="report-legend-row"><span class="rl-dot rl-sihat"></span><span>' + escapeHtml(L.chartHealthy) + '</span><strong>' + summary.healthy + ' (' + summary.percentages.healthyPct + '%)</strong></div>' +
      '<div class="report-legend-row"><span class="rl-dot rl-sick-cond"></span><span>' + escapeHtml(L.chartSickCond) + '</span><strong>' + summary.sickCondition + '</strong></div>' +
      '<div class="report-legend-row"><span class="rl-dot rl-monitoring"></span><span>' + escapeHtml(L.chartMonitoring) + '</span><strong>' + summary.sickMonitoring + '</strong></div>' +
      '<div class="report-legend-row"><span class="rl-dot rl-pending"></span><span>' + escapeHtml(L.chartPending) + '</span><strong>' + summary.pending + ' (' + summary.percentages.pendingPct + '%)</strong></div>' +
      ratioBar +
      '</div>' +
      '</div>'
    );
  }

  function buildAgeChartSVG(summary, L) {
    var groups = summary.ageStats.groups || [];
    var maxTotal = groups.reduce(function (m, g) { return Math.max(m, g.total); }, 0);
    var scaleMax = Math.max(5, Math.ceil((maxTotal || 1) / 5) * 5);
    var plotLeft = 38;
    var plotRight = 446;
    var plotWidth = plotRight - plotLeft;
    var plotTop = 30;
    var plotBottom = 178;
    var plotHeight = plotBottom - plotTop;
    var slotWidth = groups.length > 0 ? plotWidth / groups.length : plotWidth;
    var barWidth = Math.min(40, Math.max(22, slotWidth * 0.56));

    var gridHtml = [0, 0.5, 1]
      .map(function (ratio) {
        var val = Math.round(scaleMax * ratio);
        var y = plotBottom - ratio * plotHeight;
        return (
          '<line x1="' + plotLeft + '" y1="' + y.toFixed(1) + '" x2="' + plotRight + '" y2="' + y.toFixed(1) +
          '" stroke="' + (ratio === 0 ? '#94a3b8' : '#e2e8f0') + '" stroke-width="1"' +
          (ratio > 0 ? ' stroke-dasharray="3 3"' : '') + ' />' +
          '<text x="' + (plotLeft - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="10" fill="#64748b">' + val + '</text>'
        );
      })
      .join('');

    var barsHtml = groups
      .map(function (g, idx) {
        var cx = plotLeft + slotWidth * idx + slotWidth / 2;
        var x = cx - barWidth / 2;
        var hHealthy = (g.healthy / scaleMax) * plotHeight;
        var hSick = (g.sick / scaleMax) * plotHeight;
        var hPending = (g.pending / scaleMax) * plotHeight;
        var yHealthy = plotBottom - hHealthy;
        var ySick = yHealthy - hSick;
        var yPending = ySick - hPending;
        var topY = plotBottom - ((g.total / scaleMax) * plotHeight);

        return (
          (hHealthy > 0 ? '<rect x="' + x.toFixed(1) + '" y="' + yHealthy.toFixed(1) + '" width="' + barWidth.toFixed(1) + '" height="' + hHealthy.toFixed(1) + '" fill="#059669" rx="2" />' : '') +
          (hSick > 0 ? '<rect x="' + x.toFixed(1) + '" y="' + ySick.toFixed(1) + '" width="' + barWidth.toFixed(1) + '" height="' + hSick.toFixed(1) + '" fill="#dc2626" rx="2" />' : '') +
          (hPending > 0 ? '<rect x="' + x.toFixed(1) + '" y="' + yPending.toFixed(1) + '" width="' + barWidth.toFixed(1) + '" height="' + hPending.toFixed(1) + '" fill="#cbd5e1" rx="2" />' : '') +
          '<text x="' + cx.toFixed(1) + '" y="' + (topY - 5).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">' + g.total + '</text>' +
          '<text x="' + cx.toFixed(1) + '" y="' + (plotBottom + 16) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">' + escapeHtml(g.shortLabel) + '</text>'
        );
      })
      .join('');

    var legend =
      '<rect x="38" y="8" width="10" height="10" rx="2" fill="#059669" />' +
      '<text x="52" y="17" font-size="10.5" font-weight="600" fill="#334155">' + escapeHtml(L.chartHealthy) + '</text>' +
      '<rect x="110" y="8" width="10" height="10" rx="2" fill="#dc2626" />' +
      '<text x="124" y="17" font-size="10.5" font-weight="600" fill="#334155">' + escapeHtml(L.chartSick) + '</text>' +
      '<rect x="242" y="8" width="10" height="10" rx="2" fill="#cbd5e1" />' +
      '<text x="256" y="17" font-size="10.5" font-weight="600" fill="#64748b">' + escapeHtml(L.chartPending) + '</text>';

    return (
      '<svg class="report-svg-chart" viewBox="0 0 460 208" role="img" aria-label="' + escapeHtml(L.secAgeTitle) + '">' +
      legend + gridHtml + barsHtml +
      '</svg>'
    );
  }

  function buildHorizontalComparisonSVG(rows, opts) {
    var list = rows || [];
    var rowH = opts.rowHeight || 48;
    var topPad = 26;
    var totalH = Math.max(90, topPad + list.length * rowH + 8);
    var maxTotal = list.reduce(function (m, r) { return Math.max(m, r.total); }, 0) || 1;
    var barMaxW = 432;
    var L = opts.labels;

    var legend =
      '<rect x="14" y="6" width="10" height="10" rx="2" fill="#059669" />' +
      '<text x="28" y="15" font-size="10.5" font-weight="600" fill="#334155">' + escapeHtml(L.chartHealthy) + '</text>' +
      '<rect x="86" y="6" width="10" height="10" rx="2" fill="#dc2626" />' +
      '<text x="100" y="15" font-size="10.5" font-weight="600" fill="#334155">' + escapeHtml(L.chartSick) + '</text>' +
      '<rect x="218" y="6" width="10" height="10" rx="2" fill="#cbd5e1" />' +
      '<text x="232" y="15" font-size="10.5" font-weight="600" fill="#64748b">' + escapeHtml(L.chartPending) + '</text>';

    var rowsSvg = list
      .map(function (r, idx) {
        var yBase = topPad + idx * rowH;
        var labelText = opts.labelFn(r);
        var statText = r.total + ' (' + r.pct + '%) • ' + L.thSihat + ': ' + r.healthy + ', ' + L.thSakit + ': ' + r.sick;
        var wSihat = (r.healthy / maxTotal) * barMaxW;
        var wSakit = (r.sick / maxTotal) * barMaxW;
        var wPend = (r.pending / maxTotal) * barMaxW;
        return (
          '<text x="14" y="' + (yBase + 14) + '" font-size="11" font-weight="700" fill="#0f172a">' + escapeHtml(labelText) + '</text>' +
          '<text x="446" y="' + (yBase + 14) + '" text-anchor="end" font-size="10.5" font-weight="600" fill="#475569">' + escapeHtml(statText) + '</text>' +
          '<rect x="14" y="' + (yBase + 21) + '" width="' + barMaxW + '" height="14" rx="7" fill="#f1f5f9" />' +
          (wSihat > 0 ? '<rect x="14" y="' + (yBase + 21) + '" width="' + wSihat.toFixed(1) + '" height="14" rx="3" fill="#059669" />' : '') +
          (wSakit > 0 ? '<rect x="' + (14 + wSihat).toFixed(1) + '" y="' + (yBase + 21) + '" width="' + wSakit.toFixed(1) + '" height="14" rx="2" fill="#dc2626" />' : '') +
          (wPend > 0 ? '<rect x="' + (14 + wSihat + wSakit).toFixed(1) + '" y="' + (yBase + 21) + '" width="' + wPend.toFixed(1) + '" height="14" rx="3" fill="#cbd5e1" />' : '')
        );
      })
      .join('');

    return (
      '<svg class="report-svg-chart" viewBox="0 0 460 ' + totalH + '" role="img" aria-label="' + escapeHtml(opts.ariaLabel) + '">' +
      legend + rowsSvg +
      '</svg>'
    );
  }

  function buildConditionChartSVG(conditionGroups, translateConditionFn, L) {
    if (!conditionGroups || conditionGroups.length === 0) {
      return '<p class="report-empty-note">' + escapeHtml(L.noConditionsMsg) + '</p>';
    }
    var maxCount = conditionGroups.reduce(function (m, c) { return Math.max(m, c.count); }, 0) || 1;
    var rowH = 34;
    var totalH = Math.max(60, 12 + conditionGroups.length * rowH);
    var barMaxW = 432;

    var rowsSvg = conditionGroups
      .map(function (c, idx) {
        var label = c.isOther ? c.name : (translateConditionFn ? translateConditionFn(c.name) : c.name);
        var yBase = 10 + idx * rowH;
        var wBar = Math.max(4, (c.count / maxCount) * barMaxW);
        return (
          '<text x="14" y="' + (yBase + 12) + '" font-size="10.5" font-weight="600" fill="#0f172a">' + escapeHtml(label) + '</text>' +
          '<text x="446" y="' + (yBase + 12) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#b91c1c">' + c.count + '</text>' +
          '<rect x="14" y="' + (yBase + 17) + '" width="' + barMaxW + '" height="9" rx="4.5" fill="#fee2e2" />' +
          '<rect x="14" y="' + (yBase + 17) + '" width="' + wBar.toFixed(1) + '" height="9" rx="4.5" fill="#dc2626" />'
        );
      })
      .join('');

    return '<svg class="report-svg-chart" viewBox="0 0 460 ' + totalH + '" role="img" aria-label="' + escapeHtml(L.secCondTitle) + '">' + rowsSvg + '</svg>';
  }

  function buildExecutiveReportHTML(summary, opts) {
    var cfg = opts || {};
    var lang = summary.lang === 'en' ? 'en' : 'ms';
    var L = getLabels(lang);
    var translateStatusFn = cfg.translateStatus || function (s) { return s; };
    var translateGenderFn = cfg.translateGender || function (g) { return g; };
    var translateConditionFn = cfg.translateCondition || function (c) { return c; };
    var formatDateTimeFn = cfg.formatDateTime || function (d) { return String(d || '-'); };
    var scopeTitle = summary.sectionFilter && summary.sectionFilter !== 'ALL'
      ? summary.sectionFilter
      : (summary.excludeRegional ? L.scopeAllHQ : L.scopeAllInclRegional);

    var avgAgeVal = summary.ageStats.avgAge !== null
      ? (summary.ageStats.avgAge + ' ' + L.kpiYearsUnit)
      : '-';

    var ageMetaText = summary.ageStats.knownAgeCount > 0
      ? formatTemplate(L.ageRangeMeta, {
          avg: summary.ageStats.avgAge,
          min: summary.ageStats.minAge,
          max: summary.ageStats.maxAge,
          known: summary.ageStats.knownAgeCount
        })
      : L.ageNoDataMeta;

    var statusRowsHtml = summary.statusRows
      .map(function (row) {
        var rowCls = row.isTotal ? ' class="report-row-total"' : (row.isSubtotal ? ' class="report-row-subtotal"' : '');
        return (
          '<tr' + rowCls + '>' +
          '<td>' + escapeHtml(row.label) + '</td>' +
          '<td class="num">' + row.count + '</td>' +
          '<td class="num">' + row.pct + '%</td>' +
          '</tr>'
        );
      })
      .join('');

    var ageRowsHtml = summary.ageStats.groups
      .map(function (g) {
        var lbl = lang === 'en' ? g.labelEn : g.labelMs;
        return (
          '<tr>' +
          '<td>' + escapeHtml(lbl) + '</td>' +
          '<td class="num"><strong>' + g.total + '</strong></td>' +
          '<td class="num text-sihat">' + g.healthy + '</td>' +
          '<td class="num text-sakit">' + g.sick + '</td>' +
          '<td class="num">' + g.pct + '%</td>' +
          '</tr>'
        );
      })
      .join('') +
      '<tr class="report-row-total">' +
      '<td>' + escapeHtml(L.rowGrandTotal) + '</td>' +
      '<td class="num">' + summary.total + '</td>' +
      '<td class="num text-sihat">' + summary.healthy + '</td>' +
      '<td class="num text-sakit">' + summary.sick + '</td>' +
      '<td class="num">' + (summary.total > 0 ? '100%' : '0%') + '</td>' +
      '</tr>';

    var genderRowsHtml = summary.genderGroups
      .map(function (g) {
        var lbl = lang === 'en' ? g.labelEn : g.labelMs;
        return (
          '<tr>' +
          '<td>' + escapeHtml(lbl) + '</td>' +
          '<td class="num"><strong>' + g.total + '</strong></td>' +
          '<td class="num text-sihat">' + g.healthy + '</td>' +
          '<td class="num text-sakit">' + g.sick + '</td>' +
          '<td class="num">' + g.pct + '%</td>' +
          '</tr>'
        );
      })
      .join('') +
      '<tr class="report-row-total">' +
      '<td>' + escapeHtml(L.rowGrandTotal) + '</td>' +
      '<td class="num">' + summary.total + '</td>' +
      '<td class="num text-sihat">' + summary.healthy + '</td>' +
      '<td class="num text-sakit">' + summary.sick + '</td>' +
      '<td class="num">' + (summary.total > 0 ? '100%' : '0%') + '</td>' +
      '</tr>';

    var deptRowsHtml = summary.sectionGroups
      .map(function (s) {
        return (
          '<tr>' +
          '<td>' + escapeHtml(s.key) + '</td>' +
          '<td class="num"><strong>' + s.total + '</strong></td>' +
          '<td class="num">' + s.declared + '</td>' +
          '<td class="num text-sihat">' + s.healthy + '</td>' +
          '<td class="num text-sakit">' + s.sick + '</td>' +
          '<td class="num">' + s.pending + '</td>' +
          '<td class="num">' + s.pct + '%</td>' +
          '</tr>'
        );
      })
      .join('') +
      '<tr class="report-row-total">' +
      '<td>' + escapeHtml(L.rowGrandTotal) + '</td>' +
      '<td class="num">' + summary.total + '</td>' +
      '<td class="num">' + summary.declared + '</td>' +
      '<td class="num text-sihat">' + summary.healthy + '</td>' +
      '<td class="num text-sakit">' + summary.sick + '</td>' +
      '<td class="num">' + summary.pending + '</td>' +
      '<td class="num">' + summary.percentages.declaredPct + '%</td>' +
      '</tr>';

    var condTableHtml = summary.conditionGroups.length > 0
      ? '<table class="report-table"><thead><tr>' +
        '<th>' + escapeHtml(L.thCondition) + '</th>' +
        '<th class="num">' + escapeHtml(L.thTotal) + '</th>' +
        '<th class="num">' + escapeHtml(L.thPercent) + '</th>' +
        '</tr></thead><tbody>' +
        summary.conditionGroups.map(function (c) {
          var label = c.isOther ? c.name : translateConditionFn(c.name);
          return '<tr><td>' + escapeHtml(label) + '</td><td class="num text-sakit"><strong>' + c.count + '</strong></td><td class="num">' + c.pctOfTotal + '%</td></tr>';
        }).join('') +
        '</tbody></table>'
      : '';

    var appendixHtml = '';
    if (cfg.includeAppendix) {
      var staffRowsHtml = summary.scopedRecords
        .map(function (r, idx) {
          var d = r.declaration;
          var conds = (r.conditions || []).map(function (c) { return translateConditionFn(c); });
          if (d && d.other_conditions) conds.push(d.other_conditions);
          var posGrade = r.position && r.position !== '-'
            ? r.position + (r.grade && r.grade !== '-' ? ' (' + r.grade + ')' : '')
            : (r.grade && r.grade !== '-' ? r.grade : '-');
          var ageGender = d && r.live_age !== null
            ? r.live_age + ' / ' + translateGenderFn(r.gender)
            : '-';
          return (
            '<tr>' +
            '<td class="num">' + (idx + 1) + '</td>' +
            '<td><strong>' + escapeHtml(r.display_name) + '</strong></td>' +
            '<td>' + escapeHtml(shortDepartmentLabel(r.department)) + '</td>' +
            '<td>' + escapeHtml(posGrade) + '</td>' +
            '<td>' + escapeHtml(ageGender) + '</td>' +
            '<td>' + escapeHtml(translateStatusFn(r.health_status)) + '</td>' +
            '<td>' + escapeHtml(conds.length > 0 ? conds.join('; ') : '-') + '</td>' +
            '</tr>'
          );
        })
        .join('');

      appendixHtml =
        '<section class="report-section report-page-break">' +
        '<h4 class="report-sec-title">' + escapeHtml(formatTemplate(L.secAppendixTitle, { count: summary.total })) + '</h4>' +
        '<table class="report-table report-table-compact"><thead><tr>' +
        '<th class="num">#</th>' +
        '<th>' + escapeHtml(L.colStaffName) + '</th>' +
        '<th>' + escapeHtml(L.colSection) + '</th>' +
        '<th>' + escapeHtml(L.colPositionGrade) + '</th>' +
        '<th>' + escapeHtml(L.colAgeGender) + '</th>' +
        '<th>' + escapeHtml(L.colStatus) + '</th>' +
        '<th>' + escapeHtml(L.colConditions) + '</th>' +
        '</tr></thead><tbody>' + staffRowsHtml + '</tbody></table>' +
        '</section>';
    }

    var genderChart = buildHorizontalComparisonSVG(summary.genderGroups, {
      labels: L,
      rowHeight: 50,
      ariaLabel: L.secGenderTitle,
      labelFn: function (g) { return lang === 'en' ? g.labelEn : g.labelMs; }
    });

    var deptChart = buildHorizontalComparisonSVG(summary.sectionGroups, {
      labels: L,
      rowHeight: 46,
      ariaLabel: L.secDeptTitle,
      labelFn: function (s) { return s.shortLabel || s.key; }
    });

    return (
      '<div class="report-paper">' +
      '<header class="report-doc-header">' +
      '<div class="report-doc-agency">' + escapeHtml(L.agency) + '</div>' +
      '<div class="report-doc-division">' + escapeHtml(L.division) + '</div>' +
      '<h3 class="report-doc-title">' + escapeHtml(L.reportTitle) + '</h3>' +
      '<div class="report-doc-meta">' +
      escapeHtml(L.cycleLabel + ': ' + (cfg.cycleCode || '2026')) + '  |  ' +
      escapeHtml(L.scopeLabel + ': ' + scopeTitle) + '  |  ' +
      escapeHtml(L.generatedLabel + ': ' + formatDateTimeFn(cfg.generatedAt || new Date().toISOString())) +
      '</div>' +
      (summary.excludeRegional && summary.excludedRegionalCount > 0
        ? '<div class="report-doc-excluded">' + escapeHtml(formatTemplate(L.excludedNote, { count: summary.excludedRegionalCount })) + '</div>'
        : '') +
      '</header>' +

      '<div class="report-kpi-row">' +
      '<div class="report-kpi rk-blue"><div class="rk-label">' + escapeHtml(L.kpiTotal) + '</div><div class="rk-val">' + summary.total + '</div><div class="rk-sub">' + escapeHtml(L.thSubmitted + ': ' + summary.declared + ' (' + summary.percentages.declaredPct + '%)') + '</div></div>' +
      '<div class="report-kpi rk-sihat"><div class="rk-label">' + escapeHtml(L.kpiSihat) + '</div><div class="rk-val">' + summary.healthy + '</div><div class="rk-sub">' + escapeHtml(formatTemplate(L.kpiOfTotal, { pct: summary.percentages.healthyPct })) + '</div></div>' +
      '<div class="report-kpi rk-sakit"><div class="rk-label">' + escapeHtml(L.kpiSakit) + '</div><div class="rk-val">' + summary.sick + '</div><div class="rk-sub">' + escapeHtml(formatTemplate(L.kpiOfTotal, { pct: summary.percentages.sickPct })) + '</div></div>' +
      '<div class="report-kpi rk-slate"><div class="rk-label">' + escapeHtml(L.kpiPending) + '</div><div class="rk-val">' + summary.pending + '</div><div class="rk-sub">' + escapeHtml(L.kpiAvgAge + ': ' + avgAgeVal) + '</div></div>' +
      '</div>' +

      '<section class="report-section">' +
      '<h4 class="report-sec-title">' + escapeHtml(L.secHealthTitle) + '</h4>' +
      '<div class="report-pair">' +
      '<div class="report-card-box">' + buildStatusDonutSVG(summary, L) + '</div>' +
      '<div class="report-card-box"><table class="report-table"><thead><tr><th>' + escapeHtml(L.thCategory) + '</th><th class="num">' + escapeHtml(L.thTotal) + '</th><th class="num">' + escapeHtml(L.thPercent) + '</th></tr></thead><tbody>' + statusRowsHtml + '</tbody></table></div>' +
      '</div>' +
      '</section>' +

      '<section class="report-section">' +
      '<h4 class="report-sec-title">' + escapeHtml(L.secAgeTitle) + '</h4>' +
      '<div class="report-age-meta">' + escapeHtml(ageMetaText) + '</div>' +
      '<div class="report-pair">' +
      '<div class="report-card-box">' + buildAgeChartSVG(summary, L) + '</div>' +
      '<div class="report-card-box"><table class="report-table"><thead><tr><th>' + escapeHtml(L.thAgeGroup) + '</th><th class="num">' + escapeHtml(L.thTotal) + '</th><th class="num">' + escapeHtml(L.thSihat) + '</th><th class="num">' + escapeHtml(L.thSakit) + '</th><th class="num">' + escapeHtml(L.thPercent) + '</th></tr></thead><tbody>' + ageRowsHtml + '</tbody></table></div>' +
      '</div>' +
      '</section>' +

      '<section class="report-section">' +
      '<h4 class="report-sec-title">' + escapeHtml(L.secGenderTitle) + '</h4>' +
      '<div class="report-pair">' +
      '<div class="report-card-box">' + genderChart + '</div>' +
      '<div class="report-card-box"><table class="report-table"><thead><tr><th>' + escapeHtml(L.thGender) + '</th><th class="num">' + escapeHtml(L.thTotal) + '</th><th class="num">' + escapeHtml(L.thSihat) + '</th><th class="num">' + escapeHtml(L.thSakit) + '</th><th class="num">' + escapeHtml(L.thPercent) + '</th></tr></thead><tbody>' + genderRowsHtml + '</tbody></table></div>' +
      '</div>' +
      '</section>' +

      '<section class="report-section">' +
      '<h4 class="report-sec-title">' + escapeHtml(L.secDeptTitle) + '</h4>' +
      '<div class="report-pair report-pair-stack-print">' +
      '<div class="report-card-box">' + deptChart + '</div>' +
      '<div class="report-card-box"><table class="report-table"><thead><tr><th>' + escapeHtml(L.thSection) + '</th><th class="num">' + escapeHtml(L.thTotal) + '</th><th class="num">' + escapeHtml(L.thSubmitted) + '</th><th class="num">' + escapeHtml(L.thSihat) + '</th><th class="num">' + escapeHtml(L.thSakit) + '</th><th class="num">' + escapeHtml(L.thPending) + '</th><th class="num">' + escapeHtml(L.thCompliance) + '</th></tr></thead><tbody>' + deptRowsHtml + '</tbody></table></div>' +
      '</div>' +
      '</section>' +

      '<section class="report-section">' +
      '<h4 class="report-sec-title">' + escapeHtml(L.secCondTitle) + '</h4>' +
      '<div class="report-pair">' +
      '<div class="report-card-box">' + buildConditionChartSVG(summary.conditionGroups, translateConditionFn, L) + '</div>' +
      '<div class="report-card-box">' + (condTableHtml || '<p class="report-empty-note">' + escapeHtml(L.noConditionsMsg) + '</p>') + '</div>' +
      '</div>' +
      '</section>' +

      appendixHtml +
      '</div>'
    );
  }

  function buildStandaloneReportHTML(summary, opts) {
    var lang = summary.lang === 'en' ? 'en' : 'ms';
    var L = getLabels(lang);
    var bodyContent = buildExecutiveReportHTML(summary, opts);

    return (
      '<!DOCTYPE html>\n<html lang="' + lang + '">\n<head>\n<meta charset="UTF-8" />\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
      '<title>' + escapeHtml(L.reportTitle + ' — ' + L.division) + '</title>\n' +
      '<style>\n' +
      '*,*::before,*::after{box-sizing:border-box}\n' +
      'body{margin:0;padding:24px;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;background:#f1f5f9;color:#0f172a;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n' +
      '.report-paper{max-width:1120px;margin:0 auto;background:#fff;padding:28px 32px;border-radius:14px;box-shadow:0 10px 30px rgba(15,23,42,.08)}\n' +
      '.report-doc-header{text-align:center;border-bottom:2px solid #0f172a;padding-bottom:14px;margin-bottom:18px}\n' +
      '.report-doc-agency{font-size:12px;font-weight:700;color:#475569;letter-spacing:.05em}\n' +
      '.report-doc-division{font-size:15px;font-weight:800;color:#005cb9;margin-top:2px}\n' +
      '.report-doc-title{margin:6px 0 4px;font-size:17px;font-weight:800;color:#0f172a}\n' +
      '.report-doc-meta{font-size:12px;color:#475569}\n' +
      '.report-doc-excluded{font-size:11.5px;font-weight:600;color:#0f766e;margin-top:4px}\n' +
      '.report-kpi-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:20px}\n' +
      '.report-kpi{border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;background:#f8fafc}\n' +
      '.rk-blue{border-left:4px solid #005cb9}.rk-sihat{border-left:4px solid #059669;background:#ecfdf5}.rk-sakit{border-left:4px solid #dc2626;background:#fef2f2}.rk-slate{border-left:4px solid #64748b}\n' +
      '.rk-label{font-size:11.5px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.03em}\n' +
      '.rk-val{font-size:24px;font-weight:800;color:#0f172a;margin:4px 0 2px}\n' +
      '.rk-sub{font-size:11.5px;color:#64748b}\n' +
      '.report-section{margin-bottom:20px;break-inside:avoid}\n' +
      '.report-sec-title{margin:0 0 8px;font-size:14px;font-weight:800;color:#005cb9;border-left:4px solid #005cb9;padding-left:10px}\n' +
      '.report-age-meta{font-size:12px;color:#475569;margin-bottom:8px}\n' +
      '.report-pair{display:grid;grid-template-columns:1.1fr 1fr;gap:14px;align-items:start}\n' +
      '.report-card-box{border:1px solid #e2e8f0;border-radius:10px;padding:12px;background:#fff;overflow-x:auto}\n' +
      '.report-donut-panel{display:flex;align-items:center;gap:16px;flex-wrap:wrap}\n' +
      '.report-svg-donut{width:136px;height:136px;flex-shrink:0}\n' +
      '.report-legend-col{flex:1;min-width:190px;display:flex;flex-direction:column;gap:6px}\n' +
      '.report-legend-row{display:flex;align-items:center;justify-content:space-between;font-size:12px;gap:8px}\n' +
      '.report-legend-row span:nth-child(2){flex:1;color:#334155}\n' +
      '.rl-dot{width:10px;height:10px;border-radius:50%;display:inline-block;flex-shrink:0}\n' +
      '.rl-sihat{background:#059669}.rl-sick-cond{background:#dc2626}.rl-monitoring{background:#d97706}.rl-pending{background:#cbd5e1}\n' +
      '.report-svg-chart,.report-svg-ratio{width:100%;height:auto;display:block}\n' +
      '.report-table{width:100%;border-collapse:collapse;font-size:12px}\n' +
      '.report-table th,.report-table td{padding:7px 8px;border-bottom:1px solid #e2e8f0;text-align:left}\n' +
      '.report-table th{background:#f8fafc;color:#334155;font-weight:700}\n' +
      '.report-table th.num,.report-table td.num{text-align:right;font-variant-numeric:tabular-nums}\n' +
      '.report-table-compact{font-size:11px}\n' +
      '.report-row-subtotal td{background:#fef2f2;font-weight:700;color:#991b1b}\n' +
      '.report-row-total td{background:#f1f5f9;font-weight:800;border-top:2px solid #cbd5e1}\n' +
      '.text-sihat{color:#047857;font-weight:700}.text-sakit{color:#b91c1c;font-weight:700}\n' +
      '.report-empty-note{margin:6px 0;font-size:12.5px;color:#64748b}\n' +
      '.report-page-break{page-break-before:always;break-before:page}\n' +
      '@media(max-width:768px){body{padding:10px}.report-paper{padding:16px}.report-kpi-row,.report-pair{grid-template-columns:1fr}}\n' +
      '@media print{@page{size:A4 landscape;margin:10mm}body{background:#fff;padding:0}.report-paper{box-shadow:none;padding:0;max-width:none}}\n' +
      '</style>\n</head>\n<body>\n' + bodyContent + '\n</body>\n</html>'
    );
  }

  function buildExecutiveExcelSheets(summary, staffHeaders, staffRows, opts) {
    var cfg = opts || {};
    var lang = summary.lang === 'en' ? 'en' : 'ms';
    var L = getLabels(lang);
    var translateConditionFn = cfg.translateCondition || function (c) { return c; };
    var formatDateTimeFn = cfg.formatDateTime || function (d) { return String(d || '-'); };
    var scopeTitle = summary.sectionFilter && summary.sectionFilter !== 'ALL'
      ? summary.sectionFilter
      : (summary.excludeRegional ? L.scopeAllHQ : L.scopeAllInclRegional);

    var sRows = [];
    sRows.push({ cells: [{ value: L.agency + ' — ' + L.division, styleId: 'title' }] });
    sRows.push({ cells: [{ value: L.reportTitle, styleId: 'title' }] });
    sRows.push({
      cells: [{
        value: L.cycleLabel + ': ' + (cfg.cycleCode || '2026') + '  |  ' + L.scopeLabel + ': ' + scopeTitle + '  |  ' + L.generatedLabel + ': ' + formatDateTimeFn(cfg.generatedAt || new Date().toISOString()),
        styleId: 'meta'
      }]
    });
    if (summary.excludeRegional && summary.excludedRegionalCount > 0) {
      sRows.push({
        cells: [{ value: formatTemplate(L.excludedNote, { count: summary.excludedRegionalCount }), styleId: 'meta' }]
      });
    }
    sRows.push({ cells: [''] });

    // 1. Status Kesihatan (Sihat vs Sakit)
    sRows.push({ cells: [{ value: L.secHealthTitle, styleId: 'section' }] });
    sRows.push({
      styleId: 'header',
      cells: [L.thCategory, L.thTotal, L.thPercent, L.thVisualGraph]
    });
    summary.statusRows.forEach(function (r) {
      var sid = r.isTotal ? 'total' : (r.isSubtotal ? 'subtotal' : undefined);
      sRows.push({
        styleId: sid,
        cells: [r.label, r.count, r.pct + '%', renderTextBar(r.pct, 20)]
      });
    });
    sRows.push({ cells: [''] });

    // 2. Umur
    sRows.push({ cells: [{ value: L.secAgeTitle, styleId: 'section' }] });
    if (summary.ageStats.knownAgeCount > 0) {
      sRows.push({
        cells: [{
          value: formatTemplate(L.ageRangeMeta, {
            avg: summary.ageStats.avgAge,
            min: summary.ageStats.minAge,
            max: summary.ageStats.maxAge,
            known: summary.ageStats.knownAgeCount
          }),
          styleId: 'meta'
        }]
      });
    }
    sRows.push({
      styleId: 'header',
      cells: [L.thAgeGroup, L.thTotal, L.thSihat, L.thSakit, L.thPercent, L.thVisualGraph]
    });
    summary.ageStats.groups.forEach(function (g) {
      sRows.push({
        cells: [
          lang === 'en' ? g.labelEn : g.labelMs,
          g.total,
          g.healthy,
          g.sick,
          g.pct + '%',
          renderTextBar(g.pct, 20)
        ]
      });
    });
    sRows.push({
      styleId: 'total',
      cells: [L.rowGrandTotal, summary.total, summary.healthy, summary.sick, summary.total > 0 ? '100%' : '0%', renderTextBar(summary.total > 0 ? 100 : 0, 20)]
    });
    sRows.push({ cells: [''] });

    // 3. Jantina
    sRows.push({ cells: [{ value: L.secGenderTitle, styleId: 'section' }] });
    sRows.push({
      styleId: 'header',
      cells: [L.thGender, L.thTotal, L.thSihat, L.thSakit, L.thPercent, L.thVisualGraph]
    });
    summary.genderGroups.forEach(function (g) {
      sRows.push({
        cells: [
          lang === 'en' ? g.labelEn : g.labelMs,
          g.total,
          g.healthy,
          g.sick,
          g.pct + '%',
          renderTextBar(g.pct, 20)
        ]
      });
    });
    sRows.push({
      styleId: 'total',
      cells: [L.rowGrandTotal, summary.total, summary.healthy, summary.sick, summary.total > 0 ? '100%' : '0%', renderTextBar(summary.total > 0 ? 100 : 0, 20)]
    });
    sRows.push({ cells: [''] });

    // 4. Seksyen Ibu Pejabat
    sRows.push({ cells: [{ value: L.secDeptTitle, styleId: 'section' }] });
    sRows.push({
      styleId: 'header',
      cells: [L.thSection, L.thTotal, L.thSubmitted, L.thSihat, L.thSakit, L.thPending, L.thCompliance, L.thVisualGraph]
    });
    summary.sectionGroups.forEach(function (s) {
      sRows.push({
        cells: [s.key, s.total, s.declared, s.healthy, s.sick, s.pending, s.pct + '%', renderTextBar(s.pct, 20)]
      });
    });
    sRows.push({
      styleId: 'total',
      cells: [L.rowGrandTotal, summary.total, summary.declared, summary.healthy, summary.sick, summary.pending, summary.percentages.declaredPct + '%', renderTextBar(summary.percentages.declaredPct, 20)]
    });

    // 5. Senarai Penyakit Dilaporkan
    if (summary.conditionGroups.length > 0) {
      sRows.push({ cells: [''] });
      sRows.push({ cells: [{ value: L.secCondTitle, styleId: 'section' }] });
      sRows.push({
        styleId: 'header',
        cells: [L.thCondition, L.thTotal, L.thPercent, L.thVisualGraph]
      });
      summary.conditionGroups.forEach(function (c) {
        var label = c.isOther ? c.name : translateConditionFn(c.name);
        sRows.push({
          cells: [label, c.count, c.pctOfTotal + '%', renderTextBar(c.pctOfTotal, 20)]
        });
      });
    }

    var summarySheet = {
      name: L.sheetSummaryName,
      columnWidths: [250, 90, 95, 90, 90, 95, 110, 175],
      rows: sRows
    };

    var staffSheet = {
      name: cfg.staffSheetName || L.sheetStaffName,
      headers: staffHeaders,
      rows: staffRows
    };

    return [summarySheet, staffSheet];
  }

  function hashStringSeed(text) {
    var str = String(text || '');
    var h = 2166136261;
    for (var i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function buildBalancedGroups(records, options) {
    var opts = options || {};
    var groupCount = Math.max(2, Math.min(12, parseInt(opts.groupCount, 10) || 6));
    var excludeRegional = opts.excludeRegionalOffices !== false;
    var excludeInactive = opts.excludeInactive !== false;
    var onlyDeclared = Boolean(opts.onlyDeclared);
    var onlyOfficial80 = Boolean(opts.onlyOfficial80);
    var seed = parseInt(opts.seed, 10) || 0;
    var lang = opts.lang === 'en' ? 'en' : 'ms';

    var OFFICIAL_80_HASHES = {
      '1bc50a276c6b6965': 1, '23e59a5da27ec34b': 1, '3e5d3eec07936ca4': 1, 'ceb7dd3a6ce4eaa8': 1,
      '5452ae67b0c62691': 1, '7108a84e5e987954': 1, 'a1e52227376c4d4f': 1, '079f93a26a11f1f0': 1,
      '5bde131daf4cbd4f': 1, '6f382928617b36ac': 1, '94465b407f373f7c': 1, '14a922974bcd90bf': 1,
      'cd94a19de433eb71': 1, 'd2dc872b057ff723': 1, '55a4778a08797ff4': 1, 'af1b985697143180': 1,
      '5e17f03d7c5359c9': 1, 'a3240f13060ed09f': 1, '4001a5b9f8fe8edd': 1, 'aae81f22a5435650': 1,
      '3c0da4d8d358e15e': 1, '3859352087a275ae': 1, 'db1fb48d11a79c65': 1, '3fd6adaa29502a7a': 1,
      'ef565d039df0afd1': 1, '6ac9ae2b39121cff': 1, '39457a7a418e541a': 1, 'cc29b97a520662b4': 1,
      '5d0d6457f819e653': 1, 'fab0b30dcebfa7cf': 1, '7d2b0c7f0e73417d': 1, '357e9eb215f8e26a': 1,
      'c5cec8a1b05b401d': 1, '6527697d959354a3': 1, '4752bc0c520e3c82': 1, '47e4bd63ca233337': 1,
      'd0401ba18858d307': 1, 'c9f0d052cda23f2c': 1, '7db9c9a263f4db4a': 1, '71705d03152c861f': 1,
      '0ac6a81e90d040de': 1, '29682cd0f2587682': 1, '71f82d1c0f709d16': 1, 'c678203a4a744f7a': 1,
      'e8984a5efc4aed06': 1, '8fee9550bfdfc6de': 1, '450e19e5d1ddd0b5': 1, '372eb8369ed3ba34': 1,
      '156d533e15de9592': 1, 'eef764d47251bbc8': 1, '178239a581ba0201': 1, '6c088dd6c9d0c024': 1,
      'c4d712e9f83f0a19': 1, '62453c6d61372009': 1, '12021222b5bbe978': 1, 'dfe39d7047315cec': 1,
      '545f8479a447a3bb': 1, 'f32ba8d774f03e85': 1, 'e4fd7add35893a13': 1, '80b562758a7ce4dd': 1,
      'f399938416fc9f0e': 1, '81e01ee97369472d': 1, '82199589eb5b6149': 1, 'a0d32a43f9389271': 1,
      '19ff842c07b6d55a': 1, 'fa58594f1a8d4a5f': 1, '8d26d4f37572ff2d': 1, 'b70dbed62dcff1a8': 1,
      'e29dad81102d7391': 1, '3931c37d4b50d60b': 1, '487ba075279eabbb': 1, '4d2368d4e929a258': 1,
      '749b182dadbd14cf': 1, 'bed5b8f8ff85649c': 1, '40872938a85a50b0': 1, '0e4fce074d3c4a6f': 1,
      'd6cc7860ae8c9b20': 1, '7e2add89d4a775e3': 1, '9b5aa2aa1b0212ca': 1, '746b64382e13c390': 1
    };

    var rawInclude = opts.includeNames;
    var includeLines = [];
    if (Array.isArray(rawInclude)) {
      includeLines = rawInclude.map(function (s) { return String(s || '').trim(); }).filter(Boolean);
    } else if (typeof rawInclude === 'string' && rawInclude.trim()) {
      includeLines = rawInclude.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    }

    function normalizeNameKey(name) {
      return String(name || '').toUpperCase().replace(/\s+/g, ' ').trim();
    }
    function stripHonorifics(norm) {
      return norm.replace(/^(?:LSR|SR|DR\.?|TS\.?|IR\.?)\s+/i, '').trim();
    }
    function hashPersonToken(name) {
      var clean = stripHonorifics(normalizeNameKey(name));
      clean = stripHonorifics(clean);
      var s = 'JUPEM_SBH_80|' + clean;
      var h1 = 2166136261;
      var h2 = 5381;
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        h1 ^= c;
        h1 = Math.imul(h1, 16777619);
        h2 = (Math.imul(h2, 33) ^ c) >>> 0;
      }
      return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
    }
    function matchesOfficial80(r) {
      var candidates = [r.display_name, r.profile && r.profile.full_name];
      for (var i = 0; i < candidates.length; i += 1) {
        if (candidates[i] && OFFICIAL_80_HASHES[hashPersonToken(candidates[i])]) return true;
      }
      return false;
    }

    var includeExactMap = {};
    var includeNoTitleMap = {};
    includeLines.forEach(function (line) {
      var n = normalizeNameKey(line);
      if (!n) return;
      includeExactMap[n] = true;
      var nt = stripHonorifics(n);
      if (nt) includeNoTitleMap[nt] = true;
    });
    var hasCustomFilter = Object.keys(includeExactMap).length > 0;

    function matchesIncludeList(r) {
      if (!hasCustomFilter) return true;
      var candidates = [
        r.display_name,
        r.profile && r.profile.full_name,
        r.profile && r.profile.username
      ];
      for (var i = 0; i < candidates.length; i += 1) {
        var n = normalizeNameKey(candidates[i]);
        if (!n) continue;
        if (includeExactMap[n] || includeNoTitleMap[stripHonorifics(n)]) return true;
        if (n.indexOf(' @ ') !== -1) {
          var base = n.split(' @ ')[0].trim();
          if (includeExactMap[base] || includeNoTitleMap[stripHonorifics(base)]) return true;
        }
      }
      return false;
    }

    var allRecords = Array.isArray(records) ? records : [];
    var excludedRegionalCount = 0;
    var excludedInactiveCount = 0;
    var excludedUndeclaredCount = 0;
    var excludedCustomListCount = 0;

    var eligible = allRecords.filter(function (r) {
      if (excludeInactive && r.profile && r.profile.is_active === false) {
        excludedInactiveCount += 1;
        return false;
      }
      if (excludeRegional && isRegionalOffice(r.department)) {
        excludedRegionalCount += 1;
        return false;
      }
      if (onlyDeclared && !r.has_declared) {
        excludedUndeclaredCount += 1;
        return false;
      }
      if (hasCustomFilter && !matchesIncludeList(r)) {
        excludedCustomListCount += 1;
        return false;
      }
      if (!hasCustomFilter && onlyOfficial80 && !matchesOfficial80(r)) {
        excludedCustomListCount += 1;
        return false;
      }
      return true;
    });

    var ageSumTotal = 0;
    var ageCountTotal = 0;
    eligible.forEach(function (r) {
      var a = r.live_age !== null && r.live_age !== undefined && r.live_age !== '' ? Number(r.live_age) : NaN;
      if (Number.isFinite(a)) {
        ageSumTotal += a;
        ageCountTotal += 1;
      }
    });
    var overallAvgAge = ageCountTotal > 0 ? ageSumTotal / ageCountTotal : 38;

    function statusPriority(cls) {
      if (cls === 'sick_condition') return 0;
      if (cls === 'sick_monitoring') return 1;
      if (cls === 'healthy') return 2;
      return 3;
    }

    var sortedCandidates = eligible.slice().sort(function (a, b) {
      var clsA = classifyHealthStatus(a);
      var clsB = classifyHealthStatus(b);
      var pa = statusPriority(clsA);
      var pb = statusPriority(clsB);
      if (pa !== pb) return pa - pb;

      var ageA = Number.isFinite(Number(a.live_age)) ? Number(a.live_age) : -1;
      var ageB = Number.isFinite(Number(b.live_age)) ? Number(b.live_age) : -1;
      var brA = getAgeBracketKey(ageA >= 0 ? ageA : null);
      var brB = getAgeBracketKey(ageB >= 0 ? ageB : null);
      if (brA !== brB) return brA.localeCompare(brB);

      if (seed > 0) {
        var idA = (a.profile && a.profile.id) || a.display_name || '';
        var idB = (b.profile && b.profile.id) || b.display_name || '';
        return hashStringSeed(seed + ':' + idA) - hashStringSeed(seed + ':' + idB);
      }

      if (ageB !== ageA) return ageB - ageA;
      return String(a.display_name || '').localeCompare(String(b.display_name || ''));
    });

    function getMemberId(m) {
      return (m && m.profile && (m.profile.id || m.profile.username)) || '';
    }

    function detectDefaultLeaders(list) {
      var map = {};
      var rules = [
        { idx: 1, match: function (p, d) { return /pengarah ukur bahagian/i.test(p) && !/timbalan/i.test(p); } },
        { idx: 2, match: function (p, d) { return /timbalan pengarah ukur bahagian/i.test(p); } },
        { idx: 3, match: function (p, d) { return /pengarah ukur seksyen/i.test(p) && /penawanan data/i.test(d); } },
        { idx: 4, match: function (p, d) { return /pengarah ukur seksyen/i.test(p) && /pangkalan data/i.test(d); } },
        { idx: 5, match: function (p, d) { return /pengarah ukur seksyen/i.test(p) && /geospatial/i.test(d); } },
        { idx: 6, match: function (p, d) { return /penolong pegawai tadbir/i.test(p) && /pentadbiran/i.test(d); } }
      ];
      rules.forEach(function (rule) {
        var found = list.find(function (m) {
          var pos = String(m.position || (m.profile && m.profile.position) || '').trim();
          var dept = String(m.department || (m.profile && m.profile.department) || '').trim();
          return rule.match(pos, dept);
        });
        if (found) {
          map[rule.idx] = getMemberId(found);
        }
      });
      return map;
    }

    var groups = [];
    for (var gIdx = 0; gIdx < groupCount; gIdx += 1) {
      groups.push({
        index: gIdx + 1,
        name: (lang === 'en' ? 'Group ' : 'Kumpulan ') + (gIdx + 1),
        leaderId: null,
        leaderName: null,
        members: [],
        total: 0,
        male: 0,
        female: 0,
        genderUnknown: 0,
        healthy: 0,
        sick: 0,
        sickCondition: 0,
        sickMonitoring: 0,
        pending: 0,
        ageSum: 0,
        knownAgeCount: 0,
        minAge: null,
        maxAge: null,
        avgAge: null,
        genderCounts: { Lelaki: 0, Perempuan: 0, unknown: 0 },
        ageBracketCounts: {},
        deptCounts: {},
        conditionCounts: {}
      });
    }

    function addMemberToGroupStats(grp, m) {
      var cls = classifyHealthStatus(m);
      var ageVal = m.live_age !== null && m.live_age !== undefined && m.live_age !== '' ? Number(m.live_age) : NaN;
      var hasAge = Number.isFinite(ageVal);
      var ageBracket = getAgeBracketKey(hasAge ? ageVal : null);
      var gKey = m.gender === 'Lelaki' || m.gender === 'Perempuan' ? m.gender : 'unknown';
      var dept = String((m.department && m.department !== '-' ? m.department : '') || '-').trim() || '-';
      var conds = Array.isArray(m.conditions) ? m.conditions : [];

      grp.total += 1;
      grp.genderCounts[gKey] = (grp.genderCounts[gKey] || 0) + 1;
      if (gKey === 'Lelaki') grp.male += 1;
      else if (gKey === 'Perempuan') grp.female += 1;
      else grp.genderUnknown += 1;

      if (cls === 'healthy') grp.healthy += 1;
      else if (cls === 'sick_condition') { grp.sick += 1; grp.sickCondition += 1; }
      else if (cls === 'sick_monitoring') { grp.sick += 1; grp.sickMonitoring += 1; }
      else grp.pending += 1;

      if (hasAge) {
        grp.ageSum += ageVal;
        grp.knownAgeCount += 1;
        if (grp.minAge === null || ageVal < grp.minAge) grp.minAge = ageVal;
        if (grp.maxAge === null || ageVal > grp.maxAge) grp.maxAge = ageVal;
        grp.ageBracketCounts[ageBracket] = (grp.ageBracketCounts[ageBracket] || 0) + 1;
      }

      grp.deptCounts[dept] = (grp.deptCounts[dept] || 0) + 1;
      conds.forEach(function (c) {
        var clean = String(c || '').trim();
        if (clean) grp.conditionCounts[clean] = (grp.conditionCounts[clean] || 0) + 1;
      });
    }

    var leaderMap = opts.useDefaultLeaders === false
      ? {}
      : (groupCount === 6 ? detectDefaultLeaders(sortedCandidates) : {});
    if (opts.leaderOverrides && typeof opts.leaderOverrides === 'object') {
      Object.keys(opts.leaderOverrides).forEach(function (k) {
        var gi = parseInt(k, 10);
        if (gi >= 1 && gi <= groupCount) {
          leaderMap[gi] = opts.leaderOverrides[k];
        }
      });
    }

    var placedLeaderMemberIds = {};
    Object.keys(leaderMap).forEach(function (k) {
      var gi = parseInt(k, 10);
      var targetLid = leaderMap[k];
      if (!(gi >= 1 && gi <= groupCount) || !targetLid) return;
      var found = sortedCandidates.find(function (m) {
        return getMemberId(m) === targetLid || (m.profile && m.profile.username === targetLid);
      });
      if (found) {
        var fid = getMemberId(found);
        placedLeaderMemberIds[fid] = true;
        groups[gi - 1].leaderId = fid;
        groups[gi - 1].leaderName = found.display_name;
        groups[gi - 1].members.push(found);
        addMemberToGroupStats(groups[gi - 1], found);
      }
    });

    sortedCandidates.forEach(function (r) {
      if (placedLeaderMemberIds[getMemberId(r)]) return;
      var cls = classifyHealthStatus(r);
      var ageVal = r.live_age !== null && r.live_age !== undefined && r.live_age !== '' ? Number(r.live_age) : NaN;
      var hasAge = Number.isFinite(ageVal);
      var ageBracket = getAgeBracketKey(hasAge ? ageVal : null);
      var gKey = r.gender === 'Lelaki' || r.gender === 'Perempuan' ? r.gender : 'unknown';
      var dept = String((r.department && r.department !== '-' ? r.department : '') || '-').trim() || '-';
      var conds = Array.isArray(r.conditions) ? r.conditions : [];

      var minSize = groups.reduce(function (m, grp) { return Math.min(m, grp.members.length); }, Infinity);
      var bestGroup = groups[0];
      var bestScore = Infinity;

      for (var i = 0; i < groups.length; i += 1) {
        var grp = groups[i];
        var score = 0;

        score += (grp.members.length - minSize) * 1000;

        if (isSickClass(cls)) {
          score += grp.sick * 160;
          if (cls === 'sick_condition') score += grp.sickCondition * 80;
          if (cls === 'sick_monitoring') score += grp.sickMonitoring * 50;
          for (var cIdx = 0; cIdx < conds.length; cIdx += 1) {
            var cName = String(conds[cIdx] || '').trim();
            if (cName) score += (grp.conditionCounts[cName] || 0) * 40;
          }
        } else if (cls === 'healthy') {
          score += grp.healthy * 12;
        } else {
          score += grp.pending * 25;
        }

        if (gKey === 'Lelaki' || gKey === 'Perempuan') {
          score += (grp.genderCounts[gKey] || 0) * 55;
        }

        if (hasAge) {
          score += (grp.ageBracketCounts[ageBracket] || 0) * 30;
          var projAvg = (grp.ageSum + ageVal) / (grp.knownAgeCount + 1);
          score += Math.abs(projAvg - overallAvgAge) * 10;
        }

        score += (grp.deptCounts[dept] || 0) * 20;

        var tieKey = seed + ':' + i + ':' + ((r.profile && r.profile.id) || r.display_name || '');
        score += (hashStringSeed(tieKey) % 100) * 0.001;

        if (score < bestScore) {
          bestScore = score;
          bestGroup = grp;
        }
      }

      bestGroup.members.push(r);
      addMemberToGroupStats(bestGroup, r);
    });

    function recomputeGroupStats(list) {
      list.forEach(function (grp) {
        grp.total = 0;
        grp.male = 0;
        grp.female = 0;
        grp.genderUnknown = 0;
        grp.healthy = 0;
        grp.sick = 0;
        grp.sickCondition = 0;
        grp.sickMonitoring = 0;
        grp.pending = 0;
        grp.ageSum = 0;
        grp.knownAgeCount = 0;
        grp.minAge = null;
        grp.maxAge = null;
        grp.avgAge = null;
        grp.genderCounts = { Lelaki: 0, Perempuan: 0, unknown: 0 };
        grp.ageBracketCounts = {};
        grp.deptCounts = {};
        grp.conditionCounts = {};

        grp.members.forEach(function (m) {
          addMemberToGroupStats(grp, m);
        });

        grp.avgAge = grp.knownAgeCount > 0 ? Math.round((grp.ageSum / grp.knownAgeCount) * 10) / 10 : null;
        grp.members.sort(function (a, b) {
          var aLead = grp.leaderId && getMemberId(a) === grp.leaderId ? 0 : 1;
          var bLead = grp.leaderId && getMemberId(b) === grp.leaderId ? 0 : 1;
          if (aLead !== bLead) return aLead - bLead;
          return String(a.display_name || '').localeCompare(String(b.display_name || ''));
        });
      });
    }

    var manualMoves = opts.manualMoves && typeof opts.manualMoves === 'object' ? opts.manualMoves : null;
    if (manualMoves) {
      groups.forEach(function (grp) {
        var remaining = [];
        grp.members.forEach(function (m) {
          var uid = (m.profile && m.profile.id) || '';
          var uname = (m.profile && m.profile.username) || '';
          var targetIdx = parseInt(manualMoves[uid] || manualMoves[uname], 10);
          if (targetIdx >= 1 && targetIdx <= groupCount && targetIdx !== grp.index) {
            groups[targetIdx - 1].members.push(m);
          } else {
            remaining.push(m);
          }
        });
        grp.members = remaining;
      });
    }

    recomputeGroupStats(groups);

    return {
      lang: lang,
      groupCount: groupCount,
      excludeRegional: excludeRegional,
      onlyDeclared: onlyDeclared,
      seed: seed,
      totalMembers: eligible.length,
      hasCustomFilter: hasCustomFilter,
      onlyOfficial80: !hasCustomFilter && onlyOfficial80,
      includeNamesCount: includeLines.length,
      excludedRegionalCount: excludedRegionalCount,
      excludedInactiveCount: excludedInactiveCount,
      excludedUndeclaredCount: excludedUndeclaredCount,
      excludedCustomListCount: excludedCustomListCount,
      overallAvgAge: ageCountTotal > 0 ? Math.round(overallAvgAge * 10) / 10 : null,
      groups: groups
    };
  }

  function buildGroupsExcelSheets(groupResult, opts) {
    var cfg = opts || {};
    var lang = groupResult.lang === 'en' ? 'en' : 'ms';
    var L = getLabels(lang);
    var translateStatusFn = cfg.translateStatus || function (s) { return s; };
    var translateGenderFn = cfg.translateGender || function (g) { return g; };
    var translateConditionFn = cfg.translateCondition || function (c) { return c; };
    var formatDateTimeFn = cfg.formatDateTime || function (d) { return String(d || '-'); };

    var titleText = lang === 'en'
      ? 'BALANCED 6-GROUP STAFF ALLOCATION REPORT'
      : 'LAPORAN PEMBAHAGIAN 6 KUMPULAN SEIMBANG KAKITANGAN';
    var scopeText = groupResult.excludeRegional ? L.scopeAllHQ : L.scopeAllInclRegional;

    var sumRows = [];
    sumRows.push({ cells: [{ value: L.agency + ' — ' + L.division, styleId: 'title' }] });
    sumRows.push({ cells: [{ value: titleText, styleId: 'title' }] });
    sumRows.push({
      cells: [{
        value: L.cycleLabel + ': ' + (cfg.cycleCode || '2026') + '  |  ' + L.scopeLabel + ': ' + scopeText + '  |  ' + L.generatedLabel + ': ' + formatDateTimeFn(cfg.generatedAt || new Date().toISOString()),
        styleId: 'meta'
      }]
    });
    if (groupResult.excludeRegional && groupResult.excludedRegionalCount > 0) {
      sumRows.push({ cells: [{ value: formatTemplate(L.excludedNote, { count: groupResult.excludedRegionalCount }), styleId: 'meta' }] });
    }
    sumRows.push({ cells: [''] });
    sumRows.push({
      styleId: 'header',
      cells: lang === 'en'
        ? ['Group', 'Total', 'Male', 'Female', 'Avg Age', 'Age Range', 'Healthy', 'Illness / Monitoring', 'Not Submitted']
        : ['Kumpulan', 'Jumlah Ahli', 'Lelaki', 'Perempuan', 'Purata Umur', 'Julat Umur', 'Sihat', 'Sakit / Pemantauan', 'Belum Isi']
    });

    var totMale = 0;
    var totFemale = 0;
    var totHealthy = 0;
    var totSick = 0;
    var totPending = 0;

    groupResult.groups.forEach(function (g) {
      totMale += g.male;
      totFemale += g.female;
      totHealthy += g.healthy;
      totSick += g.sick;
      totPending += g.pending;
      var rangeTxt = g.minAge !== null ? (g.minAge + ' – ' + g.maxAge) : '-';
      sumRows.push({
        cells: [g.name, g.total, g.male, g.female, g.avgAge !== null ? g.avgAge : '-', rangeTxt, g.healthy, g.sick, g.pending]
      });
    });

    sumRows.push({
      styleId: 'total',
      cells: [
        L.rowGrandTotal,
        groupResult.totalMembers,
        totMale,
        totFemale,
        groupResult.overallAvgAge !== null ? groupResult.overallAvgAge : '-',
        '-',
        totHealthy,
        totSick,
        totPending
      ]
    });

    var memberHeaders = lang === 'en'
      ? ['Group', 'No.', 'Role', 'Full Name', 'Username', 'Division / Section', 'Position', 'Grade', 'Age', 'Gender', 'Health Status', 'Conditions', 'Other Conditions']
      : ['Kumpulan', 'Bil.', 'Peranan', 'Nama Penuh', 'ID Pengguna', 'Bahagian / Seksyen', 'Jawatan', 'Gred', 'Umur', 'Jantina', 'Status Kesihatan', 'Senarai Penyakit', 'Penyakit Lain'];

    var memberRows = [];
    groupResult.groups.forEach(function (g) {
      g.members.forEach(function (r, idx) {
        var d = r.declaration;
        var conds = (r.conditions || []).map(function (c) { return translateConditionFn(c); });
        var isLeader = g.leaderId && ((r.profile && (r.profile.id === g.leaderId || r.profile.username === g.leaderId)));
        var roleLabel = isLeader ? (lang === 'en' ? 'Leader' : 'Ketua Kumpulan') : (lang === 'en' ? 'Member' : 'Ahli');
        memberRows.push([
          g.name,
          idx + 1,
          roleLabel,
          r.display_name,
          r.profile ? r.profile.username : '-',
          r.department || '-',
          r.position || '-',
          r.grade || '-',
          d && r.live_age !== null ? Number(r.live_age) : '-',
          d ? translateGenderFn(r.gender) : '-',
          translateStatusFn(r.health_status),
          conds.length > 0 ? conds.join('; ') : '-',
          d && d.other_conditions ? d.other_conditions : '-'
        ]);
      });
    });

    return [
      {
        name: lang === 'en' ? 'Groups Summary' : 'Ringkasan 6 Kumpulan',
        columnWidths: [140, 90, 80, 90, 95, 95, 80, 125, 95],
        rows: sumRows
      },
      {
        name: lang === 'en' ? 'Group Members' : 'Senarai Ahli Kumpulan',
        headers: memberHeaders,
        rows: memberRows
      }
    ];
  }

  function buildStandaloneGroupsHTML(groupResult, opts) {
    var cfg = opts || {};
    var lang = groupResult.lang === 'en' ? 'en' : 'ms';
    var L = getLabels(lang);
    var translateStatusFn = cfg.translateStatus || function (s) { return s; };
    var translateGenderFn = cfg.translateGender || function (g) { return g; };
    var translateConditionFn = cfg.translateCondition || function (c) { return c; };
    var formatDateTimeFn = cfg.formatDateTime || function (d) { return String(d || '-'); };
    var titleText = lang === 'en'
      ? 'BALANCED 6-GROUP STAFF ALLOCATION'
      : 'SENARAI PEMBAHAGIAN 6 KUMPULAN SEIMBANG KAKITANGAN';
    var scopeText = groupResult.excludeRegional ? L.scopeAllHQ : L.scopeAllInclRegional;

    var sumRowsHtml = groupResult.groups.map(function (g) {
      var rangeTxt = g.minAge !== null ? (g.minAge + '–' + g.maxAge) : '-';
      return (
        '<tr>' +
        '<td><strong>' + escapeHtml(g.name) + '</strong></td>' +
        '<td class="num"><strong>' + g.total + '</strong></td>' +
        '<td class="num">' + g.male + '</td>' +
        '<td class="num">' + g.female + '</td>' +
        '<td class="num">' + (g.avgAge !== null ? g.avgAge : '-') + '</td>' +
        '<td class="num">' + escapeHtml(rangeTxt) + '</td>' +
        '<td class="num text-sihat">' + g.healthy + '</td>' +
        '<td class="num text-sakit">' + g.sick + '</td>' +
        '<td class="num">' + g.pending + '</td>' +
        '</tr>'
      );
    }).join('');

    var cardsHtml = groupResult.groups.map(function (g) {
      var membersHtml = g.members.map(function (r, idx) {
        var d = r.declaration;
        var conds = (r.conditions || []).map(function (c) { return translateConditionFn(c); });
        if (d && d.other_conditions) conds.push(d.other_conditions);
        var ageGender = d && r.live_age !== null ? (r.live_age + ' / ' + translateGenderFn(r.gender)) : '-';
        var isLeader = g.leaderId && ((r.profile && (r.profile.id === g.leaderId || r.profile.username === g.leaderId)));
        var leaderTag = isLeader ? ' <span class="l-tag">' + (lang === 'en' ? 'Leader' : 'Ketua') + '</span>' : '';
        return (
          '<tr>' +
          '<td class="num">' + (idx + 1) + '</td>' +
          '<td><strong>' + escapeHtml(r.display_name) + '</strong>' + leaderTag + '<div class="sub">' + escapeHtml(shortDepartmentLabel(r.department)) + '</div></td>' +
          '<td>' + escapeHtml(ageGender) + '</td>' +
          '<td>' + escapeHtml(translateStatusFn(r.health_status)) + (conds.length > 0 ? '<div class="sub">' + escapeHtml(conds.join('; ')) + '</div>' : '') + '</td>' +
          '</tr>'
        );
      }).join('');

      var leaderBanner = g.leaderName
        ? '<div class="g-leader">' + (lang === 'en' ? 'Leader: ' : 'Ketua: ') + escapeHtml(g.leaderName) + '</div>'
        : '';

      return (
        '<div class="g-card">' +
        '<div class="g-head"><span>' + escapeHtml(g.name) + ' (' + g.total + ')</span><span class="g-meta">L:' + g.male + ' · P:' + g.female + ' · ' + (g.avgAge !== null ? g.avgAge + ' thn' : '-') + ' · Sihat:' + g.healthy + ' · Sakit:' + g.sick + '</span></div>' +
        leaderBanner +
        '<table class="report-table"><thead><tr><th class="num">#</th><th>' + escapeHtml(L.colStaffName) + '</th><th>' + escapeHtml(L.colAgeGender) + '</th><th>' + escapeHtml(L.colStatus) + '</th></tr></thead><tbody>' + membersHtml + '</tbody></table>' +
        '</div>'
      );
    }).join('');

    return (
      '<!DOCTYPE html>\n<html lang="' + lang + '">\n<head>\n<meta charset="UTF-8" />\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
      '<title>' + escapeHtml(titleText) + '</title>\n' +
      '<style>\n' +
      '*,*::before,*::after{box-sizing:border-box}\n' +
      'body{margin:0;padding:20px;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;background:#f1f5f9;color:#0f172a;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n' +
      '.wrap{max-width:1160px;margin:0 auto;background:#fff;padding:24px 28px;border-radius:14px}\n' +
      '.hdr{text-align:center;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:16px}\n' +
      '.hdr .ag{font-size:12px;font-weight:700;color:#475569}.hdr .dv{font-size:14px;font-weight:800;color:#005cb9;margin-top:2px}.hdr h1{font-size:16px;margin:6px 0 4px}\n' +
      '.hdr .mt{font-size:11.5px;color:#475569}.hdr .ex{font-size:11.5px;font-weight:600;color:#0f766e;margin-top:4px}\n' +
      '.report-table{width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:14px}\n' +
      '.report-table th,.report-table td{padding:6px 7px;border-bottom:1px solid #e2e8f0;text-align:left;vertical-align:top}\n' +
      '.report-table th{background:#f8fafc;color:#334155;font-weight:700}.num{text-align:right;font-variant-numeric:tabular-nums}\n' +
      '.text-sihat{color:#047857;font-weight:700}.text-sakit{color:#b91c1c;font-weight:700}\n' +
      '.g-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}\n' +
      '.g-card{border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;break-inside:avoid}\n' +
      '.g-head{background:#005cb9;color:#fff;padding:9px 12px;font-weight:800;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}\n' +
      '.g-meta{font-size:11px;font-weight:600;opacity:.92}\n' +
      '.g-leader{background:#fef3c7;color:#92400e;font-size:11.5px;font-weight:700;padding:5px 12px;border-bottom:1px solid #fde68a}\n' +
      '.l-tag{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;border-radius:999px;padding:0 6px;font-size:10px;font-weight:800;margin-left:4px}\n' +
      '.sub{font-size:10.5px;color:#64748b}\n' +
      '@media(max-width:780px){.g-grid{grid-template-columns:1fr}body{padding:10px}.wrap{padding:14px}}\n' +
      '@media print{@page{size:A4 landscape;margin:10mm}body{background:#fff;padding:0}.wrap{padding:0;max-width:none}}\n' +
      '</style>\n</head>\n<body><div class="wrap">' +
      '<header class="hdr"><div class="ag">' + escapeHtml(L.agency) + '</div><div class="dv">' + escapeHtml(L.division) + '</div><h1>' + escapeHtml(titleText) + '</h1>' +
      '<div class="mt">' + escapeHtml(L.cycleLabel + ': ' + (cfg.cycleCode || '2026') + '  |  ' + L.scopeLabel + ': ' + scopeText + '  |  ' + L.generatedLabel + ': ' + formatDateTimeFn(cfg.generatedAt || new Date().toISOString())) + '</div>' +
      (groupResult.excludeRegional && groupResult.excludedRegionalCount > 0 ? '<div class="ex">' + escapeHtml(formatTemplate(L.excludedNote, { count: groupResult.excludedRegionalCount })) + '</div>' : '') +
      '</header>' +
      '<table class="report-table"><thead><tr><th>Kumpulan</th><th class="num">Jumlah</th><th class="num">Lelaki</th><th class="num">Perempuan</th><th class="num">Purata Umur</th><th class="num">Julat</th><th class="num">Sihat</th><th class="num">Sakit</th><th class="num">Belum Isi</th></tr></thead><tbody>' + sumRowsHtml + '</tbody></table>' +
      '<div class="g-grid">' + cardsHtml + '</div>' +
      '</div></body></html>'
    );
  }

  var api = {
    isRegionalOffice: isRegionalOffice,
    shortDepartmentLabel: shortDepartmentLabel,
    classifyHealthStatus: classifyHealthStatus,
    isSickClass: isSickClass,
    buildExecutiveSummary: buildExecutiveSummary,
    renderTextBar: renderTextBar,
    buildExecutiveReportHTML: buildExecutiveReportHTML,
    buildStandaloneReportHTML: buildStandaloneReportHTML,
    buildExecutiveExcelSheets: buildExecutiveExcelSheets,
    buildBalancedGroups: buildBalancedGroups,
    buildGroupsExcelSheets: buildGroupsExcelSheets,
    buildStandaloneGroupsHTML: buildStandaloneGroupsHTML
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ReportAnalytics = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
