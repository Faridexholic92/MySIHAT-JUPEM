(function (root) {
  'use strict';

  var COMMON_CONDITIONS = [
    'Asma / Lelah',
    'Darah Tinggi (Hipertensi)',
    'Kencing Manis (Diabetes)',
    'Penyakit Jantung',
    'Alahan (Ubat / Makanan / Persekitaran)',
    'Kolesterol Tinggi',
    'Migrain / Sakit Kepala Kronik',
    'Gastric / GERD',
    'Masalah Buah Pinggang',
    'Masalah Tulang Belakang / Sendi',
    'Masalah Penglihatan / Pendengaran'
  ];

  var RING_CIRCUMFERENCE = 113.1;
  var DONUT_CIRCUMFERENCE = 276.46;
  var ADMIN_WHATSAPP_NUMBER = '60168681143';
  var GROUP_MOVES_STORAGE_KEY = 'mysihat_group_moves_v1';
  var GROUP_INCLUDE_NAMES_STORAGE_KEY = 'mysihat_group_include_names_v1';
  var COOKIE_CONSENT_STORAGE_KEY = 'mysihat_cookie_consent_v1';

  function loadGroupIncludeNames() {
    try {
      return (root.localStorage && root.localStorage.getItem(GROUP_INCLUDE_NAMES_STORAGE_KEY)) || '';
    } catch (e) {
      return '';
    }
  }

  function saveGroupIncludeNames(text) {
    try {
      if (root.localStorage) {
        if (text && text.trim()) {
          root.localStorage.setItem(GROUP_INCLUDE_NAMES_STORAGE_KEY, text);
        } else {
          root.localStorage.removeItem(GROUP_INCLUDE_NAMES_STORAGE_KEY);
        }
      }
    } catch (e) {
      // Ignore storage errors
    }
  }

  var state = {
    session: null,
    activeView: 'login',
    activeAdminTab: 'declarations',
    currentFormStep: 1,
    cycles: [],
    activeCycleCode: '2026',
    selectedAdminCycleCode: '2026',
    myDeclaration: null,
    myHistory: [],
    adminRecords: [],
    announcements: [],
    publicAnnouncements: [],
    forcedPasswordLock: false,
    lastCreatedCredentials: '',
    lastValidICDigits: '',
    detailModalUserId: null,
    groupSeed: 0,
    groupManualMoves: loadGroupManualMoves(),
    groupIncludeNamesText: loadGroupIncludeNames()
  };

  function loadGroupManualMoves() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(GROUP_MOVES_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {

    }
    return {};
  }

  function saveGroupManualMoves(moves) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(GROUP_MOVES_STORAGE_KEY, JSON.stringify(moves || {}));
      }
    } catch (e) {

    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function t(key, params) {
    return root.AppI18n.t(key, params);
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

  function replayAnimation(el, className) {
    if (!el) return;
    var cls = className || 'view-animate';
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function formatDateTime(isoStr) {
    return root.AppI18n.formatDateTime(isoStr);
  }

  function formatISODate(isoDate) {
    if (!isoDate) return '-';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate));
    if (!m) return isoDate;
    return m[3] + '/' + m[2] + '/' + m[1];
  }

  function getInitials(name) {
    var clean = String(name || '')
      .replace(/\b(Sr|Dr|bin|binti|bte|a\/l|a\/p|anak)\b\.?/gi, ' ')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim();
    if (!clean) return 'JK';
    var parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getAvatarColorClass(seedText) {
    var sum = 0;
    var str = String(seedText || '');
    for (var i = 0; i < str.length; i += 1) {
      sum += str.charCodeAt(i);
    }
    return 'av-' + (sum % 4);
  }

  function shortSectionLabel(sectionName) {
    var s = String(sectionName || '').trim();
    if (!s || s === '-') return '-';
    return s
      .replace(/^Cawangan\s+/i, '')
      .replace(/^Seksyen\s+/i, '')
      .replace(/^Pejabat\s+Topografi\s+/i, '');
  }

  function showToast(message, type) {
    var container = $('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' toast-' + type : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      el.classList.add('toast-leaving');
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 240);
    }, 3500);
  }

  function setAlert(elId, message) {
    var el = $(elId);
    if (!el) return;
    if (!message) {
      el.textContent = '';
      el.classList.add('hidden');
    } else {
      el.textContent = message;
      el.classList.remove('hidden');
    }
  }

  function statusBadgeHTML(canonicalStatus) {
    var label = escapeHtml(root.AppI18n.translateStatus(canonicalStatus));
    if (canonicalStatus === 'Sihat') {
      return '<span class="badge badge-emerald">' + label + '</span>';
    }
    if (canonicalStatus === 'Dalam Pemantauan / Rawatan') {
      return '<span class="badge badge-amber">' + label + '</span>';
    }
    if (canonicalStatus === 'Mempunyai Masalah Kesihatan') {
      return '<span class="badge badge-rose">' + label + '</span>';
    }
    return '<span class="badge badge-slate">' + label + '</span>';
  }

  function openModal(modalId) {
    var el = $(modalId);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(modalId) {
    var el = $(modalId);
    if (el) el.classList.add('hidden');
    if (modalId === 'modal-detail') {
      state.detailModalUserId = null;
    }
  }

  function suggestUsernameFromName(fullName) {
    var cleaned = String(fullName || '')
      .toLowerCase()
      .replace(/\b(bin|binti|bte|a\/l|a\/p|anak)\b/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (cleaned.length === 0) return '';
    if (cleaned.length === 1) return cleaned[0].slice(0, 24);
    return (cleaned[0] + '.' + cleaned[1]).slice(0, 28);
  }

  function generateRandomPassword(length) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$';
    var out = '';
    var arr = new Uint32Array(length || 10);
    if (root.crypto && root.crypto.getRandomValues) {
      root.crypto.getRandomValues(arr);
      for (var i = 0; i < arr.length; i += 1) {
        out += chars[arr[i] % chars.length];
      }
    } else {
      for (var j = 0; j < (length || 10); j += 1) {
        out += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    return out;
  }

  function renderConditionsGrid(preserveChecked) {
    var checkedSet = {};
    if (preserveChecked) {
      document.querySelectorAll('#conditions-grid input[name="conditions"]:checked').forEach(function (cb) {
        checkedSet[cb.value] = true;
      });
    }

    var grid = $('conditions-grid');
    grid.innerHTML = COMMON_CONDITIONS.map(function (cond) {
      var safeVal = escapeHtml(cond);
      var label = escapeHtml(root.AppI18n.translateCondition(cond));
      var isChecked = Boolean(checkedSet[cond]);
      return (
        '<label class="condition-chip' + (isChecked ? ' checked' : '') + '">' +
        '<input type="checkbox" name="conditions" value="' + safeVal + '"' + (isChecked ? ' checked' : '') + ' />' +
        '<span class="switch-pill" aria-hidden="true"></span>' +
        '<span>' + label + '</span>' +
        '</label>'
      );
    }).join('');
  }

  function renderSelectOptions() {
    var statusSelect = $('admin-filter-status');
    var currentStatus = statusSelect.value || 'ALL';
    var statusOptions = [
      { value: 'ALL', label: t('filterAllStatus') },
      { value: 'Sihat', label: root.AppI18n.translateStatus('Sihat') },
      { value: 'Dalam Pemantauan / Rawatan', label: root.AppI18n.translateStatus('Dalam Pemantauan / Rawatan') },
      { value: 'Mempunyai Masalah Kesihatan', label: root.AppI18n.translateStatus('Mempunyai Masalah Kesihatan') },
      { value: 'Belum Mengisi', label: root.AppI18n.translateStatus('Belum Mengisi') }
    ];
    statusSelect.innerHTML = statusOptions
      .map(function (o) {
        return '<option value="' + escapeHtml(o.value) + '">' + escapeHtml(o.label) + '</option>';
      })
      .join('');
    statusSelect.value = currentStatus;

    var condSelect = $('admin-filter-condition');
    var currentCond = condSelect.value || 'ALL';
    condSelect.innerHTML =
      '<option value="ALL">' + escapeHtml(t('filterAllConditions')) + '</option>' +
      COMMON_CONDITIONS.map(function (c) {
        return '<option value="' + escapeHtml(c) + '">' + escapeHtml(root.AppI18n.translateCondition(c)) + '</option>';
      }).join('');
    condSelect.value = currentCond;

    var roleHtml =
      '<option value="staff">' + escapeHtml(t('cuRoleStaff')) + '</option>' +
      '<option value="admin">' + escapeHtml(t('cuRoleAdmin')) + '</option>';

    var roleSelect = $('cu-role');
    var currentRole = roleSelect.value || 'staff';
    roleSelect.innerHTML = roleHtml;
    roleSelect.value = currentRole;

    var editRoleSelect = $('eu-role');
    if (editRoleSelect) {
      var currentEditRole = editRoleSelect.value || 'staff';
      editRoleSelect.innerHTML = roleHtml;
      editRoleSelect.value = currentEditRole;
    }
  }

  function updatePasswordToggleLabels() {
    document.querySelectorAll('.toggle-pw-btn').forEach(function (btn) {
      var input = $(btn.dataset.target);
      var isHidden = !input || input.type === 'password';
      btn.textContent = isHidden ? t('showPw') : t('hidePw');
    });
  }

  function formatCycleOptionLabel(c) {
    if (!c) return '2026';
    return c.is_active ? c.cycle_code + ' (' + t('cycleActiveLabel') + ')' : c.cycle_code;
  }

  function updateStaffStatusBanner() {
    if (!state.session) return;
    var banner = $('staff-status-banner');
    var badgeEl = $('staff-submission-badge');
    var cycleBadgeEl = $('staff-cycle-badge');
    var saveBtn = $('btn-save-declaration');
    var decl = state.myDeclaration;
    var cycleLabel = state.activeCycleCode || '2026';

    if (cycleBadgeEl) {
      cycleBadgeEl.textContent = t('cycleActiveLabel') + ': ' + cycleLabel;
      cycleBadgeEl.classList.remove('hidden');
    }

    if (decl) {
      badgeEl.innerHTML = statusBadgeHTML(decl.health_status);
      banner.className = 'alert alert-success';
      banner.textContent = t('staffBannerRecorded', {
        cycle: cycleLabel,
        time: formatDateTime(decl.updated_at || decl.submitted_at)
      });
      banner.classList.remove('hidden');
      saveBtn.textContent = t('updateDeclBtn');
    } else {
      badgeEl.innerHTML = statusBadgeHTML('Belum Mengisi');
      banner.className = 'alert alert-info';
      banner.textContent = t('staffBannerPending', { cycle: cycleLabel });
      banner.classList.remove('hidden');
      saveBtn.textContent = t('submitDeclBtn');
    }
  }

  function renderHistoryListHtml(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return '<div class="muted-sm">' + escapeHtml(t('historyEmptyText')) + '</div>';
    }
    return items
      .map(function (h) {
        var condList = Array.isArray(h.conditions) ? h.conditions.map(function (c) {
          return root.AppI18n.translateCondition(c);
        }) : [];
        var extraParts = [];
        if (condList.length > 0) extraParts.push(condList.join(', '));
        if (h.other_conditions) extraParts.push(h.other_conditions);
        if (h.medications) extraParts.push(t('medsShort') + ' ' + h.medications);
        var summaryText = extraParts.length > 0 ? extraParts.join(' • ') : t('noConditionsReported');
        var roleGradeParts = [];
        if (h.department) roleGradeParts.push(h.department);
        if (h.position) roleGradeParts.push(h.position + (h.grade ? ' (' + h.grade + ')' : ''));
        else if (h.grade) roleGradeParts.push(h.grade);

        return (
          '<div class="history-item">' +
          '<div class="history-item-top">' +
          '<div><span class="badge badge-slate mono">' + escapeHtml(h.cycle_code || '2026') + '</span> ' + statusBadgeHTML(h.health_status) + '</div>' +
          '<span class="history-item-meta">' + escapeHtml(formatDateTime(h.recorded_at || h.updated_at || h.submitted_at)) + '</span>' +
          '</div>' +
          (roleGradeParts.length ? '<div class="history-item-meta">' + escapeHtml(roleGradeParts.join(' • ')) + '</div>' : '') +
          '<div class="cell-sub">' + escapeHtml(summaryText) + '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderStaffHistoryCard() {
    var card = $('staff-history-card');
    var list = $('staff-history-list');
    if (!card || !list) return;
    var history = state.myHistory || [];
    if (history.length === 0) {
      card.classList.add('hidden');
      list.innerHTML = '';
      return;
    }
    list.innerHTML = renderHistoryListHtml(history);
    card.classList.remove('hidden');
  }

  function applyLanguage() {
    var lang = root.AppI18n.getLanguage();
    document.documentElement.lang = lang;

    var cfg = root.APP_CONFIG || {};
    var titleText = lang === 'ms' && cfg.APP_NAME ? cfg.APP_NAME : t('appTitle');
    document.title = 'MySIHAT-JUPEM — ' + titleText;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.dataset.i18n;
      if (key === 'loginHeading') {
        el.textContent = titleText;
      } else if (key === 'appSubtitle' && lang === 'ms' && cfg.ORG_NAME) {
        el.textContent = cfg.ORG_NAME;
      } else {
        el.textContent = t(key);
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    updatePasswordToggleLabels();
    renderConditionsGrid(true);
    renderSelectOptions();
    renderAnnouncementTicker(state.publicAnnouncements);

    if (state.session) {
      renderTopbar();
      if (state.activeView === 'staff-form') {
        updateStaffStatusBanner();
        renderStaffHistoryCard();
        var prefillNotice = $('staff-prefill-notice');
        if (prefillNotice && !prefillNotice.classList.contains('hidden')) {
          prefillNotice.textContent = t('cycleStaffPrefillNotice', { cycle: state.activeCycleCode || '2026' });
        }
        updateICPreview($('hf-ic').value, false);
        if (state.currentFormStep === 3) {
          renderStep3Summary();
        }
      } else if (state.activeView === 'admin') {
        renderAdminCycleSelector();
        renderAdminAllSections();
        renderAdminAnnouncementsTable();
        if (state.detailModalUserId && !$('modal-detail').classList.contains('hidden')) {
          showDeclarationDetailModal(state.detailModalUserId);
        }
        if ($('modal-executive-report') && !$('modal-executive-report').classList.contains('hidden')) {
          populateReportSectionFilter();
          renderExecutiveReportModal();
        }
      }
    }
  }

  function levelBadgeMeta(level) {
    if (level === 'urgent') {
      return { badgeClass: 'badge-rose', text: t('annLevelUrgent'), tickerText: t('tickerBadgeUrgent') };
    }
    if (level === 'warning') {
      return { badgeClass: 'badge-amber', text: t('annLevelWarning'), tickerText: t('tickerBadgeWarning') };
    }
    return { badgeClass: 'badge-teal', text: t('annLevelInfo'), tickerText: t('tickerBadgeInfo') };
  }

  function renderAnnouncementTicker(items) {
    var tickerEl = $('announcement-ticker');
    var trackEl = $('ticker-track');
    var badgeLabelEl = $('ticker-badge-label');
    var readBodyEl = $('modal-ann-read-body');
    if (!tickerEl || !trackEl) return;

    var activeItems = Array.isArray(items) ? items.filter(function (item) { return item && item.is_active; }) : [];
    if (activeItems.length === 0) {
      tickerEl.classList.add('hidden');
      trackEl.innerHTML = '';
      if (readBodyEl) readBodyEl.innerHTML = '';
      return;
    }

    var topLevel = 'info';
    if (activeItems.some(function (a) { return a.level === 'urgent'; })) {
      topLevel = 'urgent';
    } else if (activeItems.some(function (a) { return a.level === 'warning'; })) {
      topLevel = 'warning';
    }

    tickerEl.className = 'ticker-bar level-' + topLevel;
    badgeLabelEl.textContent = levelBadgeMeta(topLevel).tickerText;

    var joinedLength = 0;
    var parts = activeItems.map(function (a) {
      var prefix = a.title ? '<strong>' + escapeHtml(a.title) + ':</strong> ' : '';
      var text = prefix + escapeHtml(a.message);
      joinedLength += (a.title ? a.title.length : 0) + (a.message ? a.message.length : 0);
      return '<span class="ticker-item">' + text + '</span>';
    });

    trackEl.innerHTML = parts.join('<span class="ticker-sep" aria-hidden="true">&bull;</span>');
    trackEl.classList.remove('ticker-slow', 'ticker-fast');
    if (joinedLength > 180) {
      trackEl.classList.add('ticker-slow');
    } else if (joinedLength < 70) {
      trackEl.classList.add('ticker-fast');
    }

    if (readBodyEl) {
      readBodyEl.innerHTML = activeItems
        .map(function (a) {
          var meta = levelBadgeMeta(a.level);
          return (
            '<div class="ann-modal-item">' +
            '<div class="ann-modal-head">' +
            '<span class="ann-modal-title">' + escapeHtml(a.title || meta.text) + '</span>' +
            '<span class="badge ' + meta.badgeClass + '">' + escapeHtml(meta.text) + '</span>' +
            '</div>' +
            '<div class="ann-modal-msg">' + escapeHtml(a.message) + '</div>' +
            '<div class="ann-modal-date">' + escapeHtml(formatDateTime(a.updated_at || a.created_at)) + '</div>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  async function loadPublicAnnouncements() {
    try {
      state.publicAnnouncements = await root.AppStore.getPublicAnnouncements();
      renderAnnouncementTicker(state.publicAnnouncements);
    } catch (err) {
      state.publicAnnouncements = [];
      renderAnnouncementTicker([]);
    }
  }

  function initStaticUI() {
    if ($('demo-banner')) {
      $('demo-banner').classList.add('hidden');
    }
    if ($('demo-quick-login')) {
      $('demo-quick-login').classList.add('hidden');
    }

    renderConditionsGrid(false);
    renderSelectOptions();
    applyLanguage();
  }

  function renderTopbar() {
    var profile = state.session ? state.session.profile : null;
    if (!profile) {
      $('topbar').classList.add('hidden');
      return;
    }
    $('topbar').classList.remove('hidden');
    $('user-display-name').textContent = profile.full_name || profile.username;
    $('sidebar-user-name').textContent = profile.full_name || profile.username;

    var roleBadge = $('user-role-badge');
    if (profile.role === 'admin') {
      roleBadge.textContent = t('roleAdmin');
      roleBadge.className = 'badge badge-teal';
    } else {
      roleBadge.textContent = t('roleStaff');
      roleBadge.className = 'badge badge-slate';
    }

    var nav = $('topbar-nav');
    if (profile.role === 'admin') {
      nav.innerHTML =
        '<button type="button" class="nav-tab ' +
        (state.activeView === 'admin' ? 'active' : '') +
        '" data-nav="admin">' + escapeHtml(t('navAdmin')) + '</button>' +
        '<button type="button" class="nav-tab ' +
        (state.activeView === 'staff-form' ? 'active' : '') +
        '" data-nav="staff-form">' + escapeHtml(t('navMyDeclAdmin')) + '</button>';
    } else {
      nav.innerHTML =
        '<button type="button" class="nav-tab active" data-nav="staff-form">' +
        escapeHtml(t('navMyDeclStaff')) +
        '</button>';
    }
  }

  async function switchView(viewName) {
    var profile = state.session ? state.session.profile : null;
    if (!profile) {
      state.activeView = 'login';
      state.forcedPasswordLock = false;
    } else if (profile.must_change_password) {
      state.activeView = 'login';
      state.forcedPasswordLock = true;
    } else if (viewName === 'admin' && profile.role !== 'admin') {
      state.activeView = 'staff-form';
      state.forcedPasswordLock = false;
    } else {
      state.activeView = viewName;
      state.forcedPasswordLock = false;
    }

    document.body.classList.toggle('in-admin-view', state.activeView === 'admin');

    var loginEl = $('view-login');
    var staffEl = $('view-staff-form');
    var adminEl = $('view-admin');

    loginEl.classList.toggle('hidden', state.activeView !== 'login');
    staffEl.classList.toggle('hidden', state.activeView !== 'staff-form');
    adminEl.classList.toggle('hidden', state.activeView !== 'admin');

    renderTopbar();

    if (profile && profile.must_change_password) {
      $('form-force-change-pw').reset();
      setAlert('fpw-error', '');
      openModal('modal-force-change-pw');
      return;
    }

    if (state.activeView === 'login') {
      replayAnimation(loginEl.querySelector('.login-card'), 'view-animate');
    } else if (state.activeView === 'staff-form') {
      replayAnimation(staffEl, 'view-animate');
      await loadStaffForm();
    } else if (state.activeView === 'admin') {
      replayAnimation(adminEl.querySelector('.admin-main'), 'view-animate');
      await loadAdminView();
    }
  }

  function validateStep1() {
    setAlert('hf-step1-error', '');
    var fullName = ($('hf-full-name').value || '').trim();
    var parsedIC = updateICPreview($('hf-ic').value, true);
    if (!fullName || fullName.length < 2 || !parsedIC.valid) {
      setAlert('hf-step1-error', t('errStep1Incomplete'));
      return false;
    }
    return true;
  }

  function validateStep2() {
    setAlert('hf-step2-error', '');
    var form = $('health-form');
    var statusRadio = form.querySelector('input[name="health_status"]:checked');
    if (!statusRadio) {
      setAlert('hf-step2-error', t('errStep2Incomplete'));
      return false;
    }
    var selectedConditions = form.querySelectorAll('input[name="conditions"]:checked');
    var otherConditions = ($('hf-other-conditions').value || '').trim();
    if (
      (statusRadio.value === 'Mempunyai Masalah Kesihatan' ||
        statusRadio.value === 'Dalam Pemantauan / Rawatan') &&
      selectedConditions.length === 0 &&
      !otherConditions
    ) {
      setAlert('hf-step2-error', t('errNeedConditionDetails'));
      return false;
    }
    return true;
  }

  function renderStep3Summary() {
    var form = $('health-form');
    var parsed = root.ICParser.parseMalaysianIC($('hf-ic').value);
    var statusRadio = form.querySelector('input[name="health_status"]:checked');
    var statusVal = statusRadio ? statusRadio.value : '';
    var selectedConditions = Array.prototype.slice
      .call(form.querySelectorAll('input[name="conditions"]:checked'))
      .map(function (cb) { return root.AppI18n.translateCondition(cb.value); });
    var otherCond = ($('hf-other-conditions').value || '').trim();

    var ageGenderText = parsed.valid
      ? t('ageUnit', { age: parsed.age }) + ' • ' + root.AppI18n.translateGender(parsed.gender)
      : '-';

    var condSummary = selectedConditions.length > 0
      ? selectedConditions.join(', ') + (otherCond ? ' (' + otherCond + ')' : '')
      : (otherCond || t('noConditionsReported'));

    $('hf-summary-grid').innerHTML =
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryName')) + '</div><div class="detail-value">' + escapeHtml($('hf-full-name').value.trim() || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryIC')) + '</div><div class="detail-value mono">' + escapeHtml(parsed.valid ? parsed.formatted : '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryAgeGender')) + '</div><div class="detail-value">' + escapeHtml(ageGenderText) + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryDept')) + '</div><div class="detail-value">' + escapeHtml($('hf-department').value.trim() || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryPosition')) + '</div><div class="detail-value">' + escapeHtml($('hf-position').value.trim() || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryGrade')) + '</div><div class="detail-value">' + escapeHtml($('hf-grade').value.trim() || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryStatus')) + '</div><div class="detail-value">' + (statusVal ? statusBadgeHTML(statusVal) : '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('summaryConditions')) + '</div><div class="detail-value">' + escapeHtml(condSummary) + '</div></div>';
  }

  function setFormStep(stepNum) {
    state.currentFormStep = stepNum;
    [1, 2, 3].forEach(function (n) {
      var panel = $('form-step-' + n);
      panel.classList.toggle('hidden', n !== stepNum);
      if (n === stepNum) replayAnimation(panel, 'view-animate');
    });

    document.querySelectorAll('#staff-stepper .stepper-btn').forEach(function (btn) {
      var s = Number(btn.dataset.step);
      btn.classList.toggle('active', s === stepNum);
      btn.classList.toggle('completed', s < stepNum);
      btn.setAttribute('aria-selected', s === stepNum ? 'true' : 'false');
    });

    var fill = $('stepper-track-fill');
    if (fill) {
      fill.setAttribute('width', String(stepNum * 100));
    }

    if (stepNum === 3) {
      renderStep3Summary();
    }
  }

  function updateICPreview(rawValue, showInvalidError) {
    var parsed = root.ICParser.parseMalaysianIC(rawValue);
    var card = $('ic-preview-card');
    var hint = $('hf-ic-hint');
    var warn = $('ic-warning');

    if (parsed.valid) {
      var justValidated = state.lastValidICDigits !== parsed.digits;
      state.lastValidICDigits = parsed.digits;

      card.classList.add('valid');
      $('ic-out-age').textContent = t('ageUnit', { age: parsed.age });
      $('ic-out-dob').textContent = root.AppI18n.formatBirthDate(parsed.year, parsed.month, parsed.day);
      $('ic-out-gender').textContent = root.AppI18n.translateGender(parsed.gender);
      $('ic-out-state').textContent = root.AppI18n.translateBirthState(parsed.birthState);

      if (justValidated) {
        ['ic-out-age', 'ic-out-dob', 'ic-out-gender', 'ic-out-state'].forEach(function (id) {
          replayAnimation($(id), 'pop-value');
        });
      }

      hint.textContent = t('icHintValid', { formatted: parsed.formatted });
      hint.className = 'field-hint success-text';

      if (parsed.warning) {
        warn.textContent =
          root.AppI18n.getLanguage() === 'en'
            ? 'Please double-check NRIC: calculated age is under 15 years.'
            : parsed.warning;
        warn.classList.remove('hidden');
      } else {
        warn.classList.add('hidden');
      }
      return parsed;
    }

    state.lastValidICDigits = '';
    card.classList.remove('valid');
    $('ic-out-age').textContent = '-';
    $('ic-out-dob').textContent = '-';
    $('ic-out-gender').textContent = '-';
    $('ic-out-state').textContent = '-';
    warn.classList.add('hidden');

    var hasNonDigit = parsed.digits && !/^\d+$/.test(parsed.digits);
    var tooLong = parsed.digits && parsed.digits.length > 12;
    if (showInvalidError || hasNonDigit || tooLong || (parsed.digits && parsed.digits.length === 12)) {
      hint.textContent = root.AppI18n.translateICError(parsed);
      hint.className = 'field-hint error-text';
    } else {
      hint.textContent = t('icHintDefault');
      hint.className = 'field-hint';
    }
    return parsed;
  }

  function syncStatusRadioVisuals() {
    document.querySelectorAll('.status-card').forEach(function (card) {
      var radio = card.querySelector('input[type="radio"]');
      card.classList.toggle('selected', Boolean(radio && radio.checked));
    });
  }

  function syncConditionChipsVisuals() {
    document.querySelectorAll('#conditions-grid .condition-chip').forEach(function (chip) {
      var cb = chip.querySelector('input[type="checkbox"]');
      chip.classList.toggle('checked', Boolean(cb && cb.checked));
    });
  }

  function populateStaffForm(profile, declaration, previousTemplate) {
    var form = $('health-form');
    form.reset();
    state.lastValidICDigits = '';
    setAlert('hf-error', '');
    setAlert('hf-step1-error', '');
    setAlert('hf-step2-error', '');
    var prefillEl = $('staff-prefill-notice');
    if (prefillEl) prefillEl.classList.add('hidden');

    if (declaration) {
      $('hf-full-name').value = declaration.full_name || profile.full_name || '';
      $('hf-ic').value = root.ICParser.formatIC(declaration.ic_number || '');
      $('hf-department').value = declaration.department || profile.department || '';
      $('hf-position').value = declaration.position || profile.position || '';
      $('hf-grade').value = declaration.grade || profile.grade || '';
      $('hf-phone').value = declaration.phone || '';
      $('hf-other-conditions').value = declaration.other_conditions || '';
      $('hf-medications').value = declaration.medications || '';
      $('hf-emergency').value = declaration.emergency_contact || '';
      $('hf-notes').value = declaration.notes || '';
      $('hf-confirm').checked = Boolean(declaration.confirmed_accurate);

      form.querySelectorAll('input[name="health_status"]').forEach(function (r) {
        r.checked = r.value === declaration.health_status;
      });

      var selectedConds = Array.isArray(declaration.conditions) ? declaration.conditions : [];
      form.querySelectorAll('input[name="conditions"]').forEach(function (cb) {
        cb.checked = selectedConds.indexOf(cb.value) !== -1;
      });
    } else if (previousTemplate) {
      $('hf-full-name').value = previousTemplate.full_name || profile.full_name || '';
      $('hf-ic').value = root.ICParser.formatIC(previousTemplate.ic_number || '');
      $('hf-department').value = previousTemplate.department || profile.department || '';
      $('hf-position').value = previousTemplate.position || profile.position || '';
      $('hf-grade').value = previousTemplate.grade || profile.grade || '';
      $('hf-phone').value = previousTemplate.phone || '';
      $('hf-emergency').value = previousTemplate.emergency_contact || '';
      if (prefillEl) {
        prefillEl.textContent = t('cycleStaffPrefillNotice', { cycle: state.activeCycleCode || '2026' });
        prefillEl.classList.remove('hidden');
      }
    } else {
      $('hf-full-name').value = profile.full_name || '';
      $('hf-department').value = profile.department || '';
      $('hf-position').value = profile.position || '';
      $('hf-grade').value = profile.grade || '';
    }

    updateStaffStatusBanner();
    syncStatusRadioVisuals();
    syncConditionChipsVisuals();
    updateICPreview($('hf-ic').value, false);
    setFormStep(1);
  }

  async function loadStaffForm() {
    var profile = state.session.profile;
    try {
      var cycles = await root.AppStore.getDeclarationCycles();
      state.cycles = cycles;
      var activeCycle = cycles.find(function (c) { return c.is_active; }) || cycles[0];
      state.activeCycleCode = activeCycle ? activeCycle.cycle_code : '2026';

      var results = await Promise.all([
        root.AppStore.getMyDeclaration(profile.id, state.activeCycleCode),
        root.AppStore.getUserDeclarationHistory(profile.id)
      ]);
      var declaration = results[0];
      state.myDeclaration = declaration;
      state.myHistory = results[1] || [];

      var previousTemplate = null;
      if (!declaration) {
        previousTemplate = await root.AppStore.getMyLatestDeclaration(profile.id);
      }

      populateStaffForm(profile, declaration, previousTemplate);
      renderStaffHistoryCard();
    } catch (err) {
      setAlert('hf-error', root.AppI18n.translateStoreError(err));
    }
  }

  function computeSectionBreakdown(records) {
    var map = {};
    records.forEach(function (r) {
      var sec = (r.department && r.department !== '-' ? r.department : '').trim() || '-';
      if (!map[sec]) {
        map[sec] = { name: sec, total: 0, declared: 0, pending: 0 };
      }
      map[sec].total += 1;
      if (r.has_declared) {
        map[sec].declared += 1;
      } else {
        map[sec].pending += 1;
      }
    });

    return Object.keys(map)
      .map(function (k) {
        var item = map[k];
        item.pct = item.total > 0 ? Math.round((item.declared / item.total) * 100) : 0;
        return item;
      })
      .sort(function (a, b) {
        if (a.name === '-') return 1;
        if (b.name === '-') return -1;
        return b.total - a.total;
      });
  }

  function renderSectionFilterControls(sections) {
    var secSelect = $('admin-filter-section');
    var currentVal = secSelect.value || 'ALL';

    secSelect.innerHTML =
      '<option value="ALL">' + escapeHtml(t('filterAllSections')) + '</option>' +
      sections
        .filter(function (s) { return s.name !== '-'; })
        .map(function (s) {
          return '<option value="' + escapeHtml(s.name) + '">' + escapeHtml(s.name) + ' (' + s.declared + '/' + s.total + ')</option>';
        })
        .join('');

    var exists = currentVal === 'ALL' || sections.some(function (s) { return s.name === currentVal; });
    secSelect.value = exists ? currentVal : 'ALL';

    var activeSection = secSelect.value;
    var pillBar = $('section-pill-bar');
    var pillsHtml =
      '<button type="button" class="sec-pill' + (activeSection === 'ALL' ? ' active' : '') + '" data-section-pill="ALL">' +
      escapeHtml(t('filterAllSections')) +
      '</button>';

    sections
      .filter(function (s) { return s.name !== '-'; })
      .forEach(function (s) {
        pillsHtml +=
          '<button type="button" class="sec-pill' + (activeSection === s.name ? ' active' : '') + '" data-section-pill="' + escapeHtml(s.name) + '">' +
          escapeHtml(shortSectionLabel(s.name)) +
          '</button>';
      });
    pillBar.innerHTML = pillsHtml;
  }

  function renderPositionFilterControl(records) {
    var posSelect = $('admin-filter-position');
    if (!posSelect) return;
    var currentVal = posSelect.value || 'ALL';
    var counts = {};
    records.forEach(function (r) {
      var pos = (r.position && r.position !== '-' ? r.position : '').trim();
      if (!pos) return;
      counts[pos] = (counts[pos] || 0) + 1;
    });

    var sortedPositions = Object.keys(counts).sort(function (a, b) {
      if (counts[b] !== counts[a]) return counts[b] - counts[a];
      return a.localeCompare(b);
    });

    posSelect.innerHTML =
      '<option value="ALL">' + escapeHtml(t('filterAllPositions')) + '</option>' +
      sortedPositions
        .map(function (pos) {
          return '<option value="' + escapeHtml(pos) + '">' + escapeHtml(pos) + ' (' + counts[pos] + ')</option>';
        })
        .join('');

    posSelect.value = currentVal === 'ALL' || counts[currentVal] ? currentVal : 'ALL';
  }

  function renderAdminAnalytics(sections) {
    var total = state.adminRecords.length;
    var activeCount = state.adminRecords.filter(function (r) { return r.profile.is_active; }).length;
    var declared = state.adminRecords.filter(function (r) { return r.has_declared; }).length;
    var undeclared = total - declared;
    var healthy = state.adminRecords.filter(function (r) { return r.health_status === 'Sihat'; }).length;
    var attention = state.adminRecords.filter(function (r) {
      return (
        r.health_status === 'Mempunyai Masalah Kesihatan' ||
        r.health_status === 'Dalam Pemantauan / Rawatan'
      );
    }).length;

    var declaredPct = total > 0 ? Math.round((declared / total) * 100) : 0;
    var healthyPct = total > 0 ? healthy / total : 0;
    var attentionPct = total > 0 ? attention / total : 0;

    $('kpi-total-staff').textContent = String(total);
    $('kpi-active-sub').textContent = t('kpiActiveSub', { count: activeCount });
    $('kpi-total-ring').setAttribute('stroke-dashoffset', String(total > 0 ? 0 : RING_CIRCUMFERENCE));

    $('kpi-declared').textContent = declared + ' / ' + total;
    $('kpi-declared-sub').textContent = t('kpiDeclaredSub', { pct: declaredPct });
    $('kpi-declared-pct').textContent = declaredPct + '%';
    $('kpi-declared-ring').setAttribute(
      'stroke-dashoffset',
      (RING_CIRCUMFERENCE * (1 - (total > 0 ? declared / total : 0))).toFixed(2)
    );

    $('kpi-healthy').textContent = String(healthy);
    $('kpi-healthy-ring').setAttribute(
      'stroke-dashoffset',
      (RING_CIRCUMFERENCE * (1 - healthyPct)).toFixed(2)
    );

    $('kpi-attention').textContent = String(attention);
    $('kpi-undeclared-sub').textContent = t('kpiUndeclaredSub', { count: undeclared });
    $('kpi-attention-ring').setAttribute(
      'stroke-dashoffset',
      (RING_CIRCUMFERENCE * (1 - attentionPct)).toFixed(2)
    );

    var activeSec = $('admin-filter-section').value || 'ALL';
    var barsList = $('section-compliance-list');
    var visibleSections = sections.filter(function (s) { return s.name !== '-'; });
    if (visibleSections.length === 0) {
      visibleSections = sections;
    }

    barsList.innerHTML = visibleSections
      .map(function (sec) {
        var isSelected = activeSec === sec.name;
        var barWidth = Math.max(0, Math.min(200, Math.round(sec.pct * 2)));
        return (
          '<button type="button" class="section-bar-btn' +
          (isSelected ? ' active' : '') +
          (sec.pct >= 70 ? ' has-good' : '') +
          '" data-section-bar="' + escapeHtml(sec.name) + '" title="' + escapeHtml(sec.name) + '">' +
          '<span class="section-bar-name">' + escapeHtml(shortSectionLabel(sec.name)) + '</span>' +
          '<svg class="bar-svg" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">' +
          '<rect class="bar-track" x="0" y="0" width="200" height="10" rx="5" />' +
          '<rect class="bar-fill" x="0" y="0" width="' + barWidth + '" height="10" rx="5" />' +
          '</svg>' +
          '<span class="section-bar-stat">' + sec.pct + '% (' + sec.declared + '/' + sec.total + ')</span>' +
          '</button>'
        );
      })
      .join('');

    $('donut-total-center').textContent = String(total);
    if (total > 0) {
      var lenHealthy = (healthy / total) * DONUT_CIRCUMFERENCE;
      var lenAttention = (attention / total) * DONUT_CIRCUMFERENCE;
      var lenPending = (undeclared / total) * DONUT_CIRCUMFERENCE;

      $('donut-seg-healthy').setAttribute('stroke-dasharray', lenHealthy.toFixed(2) + ' ' + DONUT_CIRCUMFERENCE);
      $('donut-seg-healthy').setAttribute('stroke-dashoffset', '0');

      $('donut-seg-attention').setAttribute('stroke-dasharray', lenAttention.toFixed(2) + ' ' + DONUT_CIRCUMFERENCE);
      $('donut-seg-attention').setAttribute('stroke-dashoffset', (-lenHealthy).toFixed(2));

      $('donut-seg-pending').setAttribute('stroke-dasharray', lenPending.toFixed(2) + ' ' + DONUT_CIRCUMFERENCE);
      $('donut-seg-pending').setAttribute('stroke-dashoffset', (-(lenHealthy + lenAttention)).toFixed(2));
    } else {
      ['donut-seg-healthy', 'donut-seg-attention', 'donut-seg-pending'].forEach(function (id) {
        $(id).setAttribute('stroke-dasharray', '0 ' + DONUT_CIRCUMFERENCE);
      });
    }

    $('donut-legend').innerHTML =
      '<div class="legend-item"><span class="legend-left"><span class="legend-dot dot-emerald"></span>' + escapeHtml(t('chartLegendHealthy')) + '</span><strong>' + healthy + '</strong></div>' +
      '<div class="legend-item"><span class="legend-left"><span class="legend-dot dot-amber"></span>' + escapeHtml(t('chartLegendAttention')) + '</span><strong>' + attention + '</strong></div>' +
      '<div class="legend-item"><span class="legend-left"><span class="legend-dot dot-rose"></span>' + escapeHtml(t('chartLegendPending')) + '</span><strong>' + undeclared + '</strong></div>';
  }

  function getFilteredDeclarations() {
    var search = ($('admin-search').value || '').trim().toLowerCase();
    var sectionFilter = $('admin-filter-section').value || 'ALL';
    var posFilterEl = $('admin-filter-position');
    var positionFilter = posFilterEl ? (posFilterEl.value || 'ALL') : 'ALL';
    var statusFilter = $('admin-filter-status').value || 'ALL';
    var condFilter = $('admin-filter-condition').value || 'ALL';

    return state.adminRecords.filter(function (row) {
      if (sectionFilter !== 'ALL' && row.department !== sectionFilter) {
        return false;
      }
      if (positionFilter !== 'ALL' && row.position !== positionFilter) {
        return false;
      }
      if (statusFilter !== 'ALL' && row.health_status !== statusFilter) {
        return false;
      }
      if (condFilter !== 'ALL') {
        if (row.conditions.indexOf(condFilter) === -1) return false;
      }
      if (search) {
        var decl = row.declaration;
        var translatedConds = row.conditions.map(function (c) {
          return root.AppI18n.translateCondition(c, 'ms') + ' ' + root.AppI18n.translateCondition(c, 'en');
        }).join(' ');
        var haystack = [
          row.display_name,
          row.profile.username,
          row.profile.email || '',
          row.department,
          row.position || '',
          row.grade || '',
          row.formatted_ic,
          decl ? decl.ic_number : '',
          row.health_status,
          root.AppI18n.translateStatus(row.health_status),
          row.conditions.join(' '),
          translatedConds,
          decl && decl.other_conditions ? decl.other_conditions : '',
          decl && decl.medications ? decl.medications : ''
        ]
          .join(' ')
          .toLowerCase();
        if (haystack.indexOf(search) === -1) return false;
      }
      return true;
    });
  }

  function updatePrintReportMeta(rowCount) {
    var metaEl = $('print-report-meta');
    if (!metaEl) return;
    var secEl = $('admin-filter-section');
    var secLabel = secEl && secEl.value !== 'ALL' ? secEl.value : t('filterAllSections');
    metaEl.textContent = t('printMetaText', {
      cycle: state.selectedAdminCycleCode || state.activeCycleCode || '2026',
      section: secLabel,
      count: rowCount,
      time: formatDateTime(new Date().toISOString())
    });
  }

  function renderAdminDeclarationsTable() {
    var rows = getFilteredDeclarations();
    var tbody = $('admin-declarations-tbody');
    var empty = $('admin-declarations-empty');
    var statusFilter = $('admin-filter-status').value || 'ALL';
    updatePrintReportMeta(rows.length);

    var badgeEl = $('admin-result-badge');
    if (statusFilter === 'Belum Mengisi') {
      badgeEl.className = 'badge badge-rose';
      badgeEl.textContent = t('badgeUndeclaredCount', { count: rows.length });
    } else {
      var pendingInView = rows.filter(function (r) { return !r.has_declared; }).length;
      if (pendingInView > 0 && $('admin-filter-section').value !== 'ALL') {
        badgeEl.className = 'badge badge-amber';
        badgeEl.textContent =
          t('badgeMatchedCount', { count: rows.length }) + ' • ' + t('badgeUndeclaredCount', { count: pendingInView });
      } else {
        badgeEl.className = 'badge badge-slate';
        badgeEl.textContent = t('badgeMatchedCount', { count: rows.length });
      }
    }

    if (rows.length === 0) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    tbody.innerHTML = rows
      .map(function (row, idx) {
        var decl = row.declaration;
        var condHTML = '-';
        if (decl) {
          var chips = row.conditions.map(function (c) {
            return '<span class="mini-chip">' + escapeHtml(root.AppI18n.translateCondition(c)) + '</span>';
          });
          var extraParts = [];
          if (decl.other_conditions) {
            extraParts.push(
              '<div class="cell-sub"><strong>' + escapeHtml(t('otherShort')) + '</strong> ' + escapeHtml(decl.other_conditions) + '</div>'
            );
          }
          if (decl.medications) {
            extraParts.push(
              '<div class="cell-sub"><strong>' + escapeHtml(t('medsShort')) + '</strong> ' + escapeHtml(decl.medications) + '</div>'
            );
          }
          if (chips.length > 0 || extraParts.length > 0) {
            condHTML =
              (chips.length ? '<div class="chip-list">' + chips.join('') + '</div>' : '') +
              extraParts.join('');
          } else {
            condHTML = '<span class="muted-sm">' + escapeHtml(t('noConditionsReported')) + '</span>';
          }
        }

        var ageHTML = decl
          ? '<span class="badge badge-slate">' + escapeHtml(t('ageShort', { age: row.live_age })) + '</span>'
          : '<span class="muted-sm">-</span>';

        var actionsHTML = decl
          ? '<div class="action-group">' +
            '<button type="button" class="btn btn-xs btn-outline" data-action="view-detail" data-userid="' + escapeHtml(row.profile.id) + '">' + escapeHtml(t('btnDetails')) + '</button>' +
            '<button type="button" class="btn btn-xs btn-danger-outline" data-action="delete-declaration" data-declid="' + escapeHtml(decl.id) + '" data-name="' + escapeHtml(row.display_name) + '">' + escapeHtml(t('btnDelete')) + '</button>' +
            '</div>'
          : '<span class="muted-sm">' + escapeHtml(t('waitingSubmission')) + '</span>';

        var initials = getInitials(row.display_name);
        var avClass = getAvatarColorClass(row.profile.username);

        var posGrade = '';
        if (row.position && row.position !== '-') {
          posGrade = row.position + (row.grade && row.grade !== '-' ? ' (' + row.grade + ')' : '');
        } else if (row.grade && row.grade !== '-') {
          posGrade = row.grade;
        }

        return (
          '<tr>' +
          '<td class="print-only-col">' + (idx + 1) + '</td>' +
          '<td class="td-staff">' +
          '<div class="staff-cell-wrap">' +
          '<span class="avatar-circle ' + avClass + '">' + escapeHtml(initials) + '</span>' +
          '<div>' +
          '<div class="cell-main">' + escapeHtml(row.display_name) + '</div>' +
          '<div class="cell-sub mono">' + escapeHtml(row.profile.email || '@' + row.profile.username) + '</div>' +
          '</div>' +
          '</div>' +
          '</td>' +
          '<td data-label="' + escapeHtml(t('thSection')) + '">' +
          '<div class="td-stack">' +
          '<div class="cell-main">' + escapeHtml(row.department) + '</div>' +
          (posGrade ? '<div class="cell-sub">' + escapeHtml(posGrade) + '</div>' : '') +
          '</div>' +
          '</td>' +
          '<td class="mono" data-label="' + escapeHtml(t('thIC')) + '">' + escapeHtml(row.formatted_ic) + '</td>' +
          '<td data-label="' + escapeHtml(t('thAgeGender')) + '">' + ageHTML + '</td>' +
          '<td data-label="' + escapeHtml(t('thHealthStatus')) + '">' + statusBadgeHTML(row.health_status) + '</td>' +
          '<td data-label="' + escapeHtml(t('thConditionsMeds')) + '">' + condHTML + '</td>' +
          '<td data-label="' + escapeHtml(t('thUpdatedAt')) + '">' + (decl ? escapeHtml(formatDateTime(decl.updated_at || decl.submitted_at)) : '<span class="muted-sm">-</span>') + '</td>' +
          '<td class="td-actions no-print" data-label="' + escapeHtml(t('thActions')) + '">' + actionsHTML + '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function renderAdminUsersTable() {
    var search = ($('admin-user-search').value || '').trim().toLowerCase();
    var currentId = state.session.profile.id;

    var users = state.adminRecords.filter(function (row) {
      if (!search) return true;
      var text = [
        row.profile.full_name,
        row.profile.username,
        row.profile.email || '',
        row.profile.department,
        row.profile.position || '',
        row.profile.grade || '',
        row.profile.role
      ]
        .join(' ')
        .toLowerCase();
      return text.indexOf(search) !== -1;
    });

    var tbody = $('admin-users-tbody');
    var empty = $('admin-users-empty');

    if (users.length === 0) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    tbody.innerHTML = users
      .map(function (row) {
        var p = row.profile;
        var isSelf = p.id === currentId;
        var roleBadge =
          p.role === 'admin'
            ? '<span class="badge badge-teal">' + escapeHtml(t('roleAdmin')) + '</span>'
            : '<span class="badge badge-slate">' + escapeHtml(t('roleStaff')) + '</span>';
        var activeBadge = p.is_active
          ? '<span class="badge badge-emerald">' + escapeHtml(t('badgeActive')) + '</span>'
          : '<span class="badge badge-rose">' + escapeHtml(t('badgeInactive')) + '</span>';
        var declBadge = row.has_declared
          ? '<span class="badge badge-emerald">' + escapeHtml(t('badgeDeclared')) + '</span>'
          : '<span class="badge badge-amber">' + escapeHtml(t('badgeNotDeclared')) + '</span>';

        var toggleLabel = p.is_active ? t('btnDeactivate') : t('btnActivate');
        var initials = getInitials(p.full_name || p.username);
        var avClass = getAvatarColorClass(p.username);

        var userPosGrade = '';
        if (p.position) {
          userPosGrade = p.position + (p.grade ? ' (' + p.grade + ')' : '');
        } else if (p.grade) {
          userPosGrade = p.grade;
        }

        return (
          '<tr>' +
          '<td class="td-staff">' +
          '<div class="staff-cell-wrap">' +
          '<span class="avatar-circle ' + avClass + '">' + escapeHtml(initials) + '</span>' +
          '<div>' +
          '<div class="cell-main">' + escapeHtml(p.full_name || p.username) + (isSelf ? ' <span class="muted-sm">' + escapeHtml(t('youTag')) + '</span>' : '') + '</div>' +
          '<div class="cell-sub mono">@' + escapeHtml(p.username) + (p.email ? ' &bull; ' + escapeHtml(p.email) : '') + '</div>' +
          '</div>' +
          '</div>' +
          '</td>' +
          '<td data-label="' + escapeHtml(t('thDept')) + '">' +
          '<div class="td-stack">' +
          '<div class="cell-main">' + escapeHtml(p.department || '-') + '</div>' +
          (userPosGrade ? '<div class="cell-sub">' + escapeHtml(userPosGrade) + '</div>' : '') +
          '</div>' +
          '</td>' +
          '<td data-label="' + escapeHtml(t('thRole')) + '">' + roleBadge + '</td>' +
          '<td data-label="' + escapeHtml(t('thAccountStatus')) + '">' + activeBadge + '</td>' +
          '<td data-label="' + escapeHtml(t('thDeclStatus')) + '">' + declBadge + '</td>' +
          '<td class="td-actions no-print" data-label="' + escapeHtml(t('thActions')) + '">' +
          '<div class="action-group">' +
          '<button type="button" class="btn btn-xs btn-outline" data-action="edit-user" data-userid="' + escapeHtml(p.id) + '">' + escapeHtml(t('btnEditUser')) + '</button>' +
          '<button type="button" class="btn btn-xs btn-outline" data-action="reset-password" data-userid="' + escapeHtml(p.id) + '" data-label="' + escapeHtml(p.full_name || p.username) + '">' + escapeHtml(t('btnResetPw')) + '</button>' +
          (isSelf
            ? ''
            : '<button type="button" class="btn btn-xs btn-outline" data-action="toggle-active" data-userid="' + escapeHtml(p.id) + '" data-nextactive="' + (!p.is_active) + '">' + escapeHtml(toggleLabel) + '</button>' +
              '<button type="button" class="btn btn-xs btn-danger-outline" data-action="delete-user" data-userid="' + escapeHtml(p.id) + '" data-label="' + escapeHtml(p.full_name || p.username) + '">' + escapeHtml(t('btnDelete')) + '</button>') +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function renderAdminAnnouncementsTable() {
    var tbody = $('admin-announcements-tbody');
    var empty = $('admin-announcements-empty');
    if (!tbody || !empty) return;

    var items = state.announcements || [];
    if (items.length === 0) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    var nowMs = Date.now();
    tbody.innerHTML = items
      .map(function (a) {
        var meta = levelBadgeMeta(a.level);
        var isExpired = Boolean(a.expires_at && !Number.isNaN(Date.parse(a.expires_at)) && Date.parse(a.expires_at) <= nowMs);
        var activeBadge;
        if (!a.is_active) {
          activeBadge = '<span class="badge badge-slate">' + escapeHtml(t('badgeInactive')) + '</span>';
        } else if (isExpired) {
          activeBadge = '<span class="badge badge-amber">' + escapeHtml(t('badgeExpired')) + '</span>';
        } else {
          activeBadge = '<span class="badge badge-emerald">' + escapeHtml(t('badgeActive')) + '</span>';
        }
        var expiryText = a.expires_at ? formatDateTime(a.expires_at) : t('annNoExpiry');
        var toggleLabel = a.is_active ? t('annHideTickerBtn') : t('annShowTickerBtn');

        return (
          '<tr>' +
          '<td class="td-staff">' +
          '<div class="cell-main">' + escapeHtml(a.title || meta.text) + '</div>' +
          '<div class="cell-sub">' + escapeHtml(a.message) + '</div>' +
          '</td>' +
          '<td data-label="' + escapeHtml(t('thAnnLevel')) + '"><span class="badge ' + meta.badgeClass + '">' + escapeHtml(meta.text) + '</span></td>' +
          '<td data-label="' + escapeHtml(t('thAnnStatus')) + '">' + activeBadge + '</td>' +
          '<td data-label="' + escapeHtml(t('thAnnExpiry')) + '">' + escapeHtml(expiryText) + '</td>' +
          '<td data-label="' + escapeHtml(t('thUpdatedAt')) + '">' + escapeHtml(formatDateTime(a.updated_at || a.created_at)) + '</td>' +
          '<td class="td-actions no-print" data-label="' + escapeHtml(t('thActions')) + '">' +
          '<div class="action-group">' +
          '<button type="button" class="btn btn-xs btn-outline" data-action="toggle-ann" data-annid="' + escapeHtml(a.id) + '" data-nextactive="' + (!a.is_active) + '">' + escapeHtml(toggleLabel) + '</button>' +
          '<button type="button" class="btn btn-xs btn-danger-outline" data-action="delete-ann" data-annid="' + escapeHtml(a.id) + '">' + escapeHtml(t('btnDelete')) + '</button>' +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function renderAdminCycleSelector() {
    var sel = $('admin-cycle-select');
    if (!sel) return;
    var cycles = state.cycles && state.cycles.length > 0
      ? state.cycles
      : [{ cycle_code: '2026', title: 'Kitaran 2026', is_active: true }];
    sel.innerHTML = cycles
      .map(function (c) {
        return '<option value="' + escapeHtml(c.cycle_code) + '">' + escapeHtml(formatCycleOptionLabel(c)) + '</option>';
      })
      .join('');
    var hasSelected = cycles.some(function (c) { return c.cycle_code === state.selectedAdminCycleCode; });
    sel.value = hasSelected ? state.selectedAdminCycleCode : (state.activeCycleCode || cycles[0].cycle_code);
    state.selectedAdminCycleCode = sel.value;
  }

  function renderAdminAllSections() {
    var sections = computeSectionBreakdown(state.adminRecords);
    renderSectionFilterControls(sections);
    renderPositionFilterControl(state.adminRecords);
    renderAdminAnalytics(sections);
    renderAdminDeclarationsTable();
    renderAdminUsersTable();
    renderAdminGroupsTab();
  }

  async function loadAdminView() {
    try {
      var cycles = await root.AppStore.getDeclarationCycles();
      state.cycles = cycles;
      var activeCycle = cycles.find(function (c) { return c.is_active; }) || cycles[0];
      state.activeCycleCode = activeCycle ? activeCycle.cycle_code : '2026';
      if (!state.selectedAdminCycleCode || !cycles.some(function (c) { return c.cycle_code === state.selectedAdminCycleCode; })) {
        state.selectedAdminCycleCode = state.activeCycleCode;
      }
      renderAdminCycleSelector();

      var results = await Promise.all([
        root.AppStore.getAdminDashboardData(state.selectedAdminCycleCode),
        root.AppStore.getAllAnnouncements()
      ]);
      state.adminRecords = results[0];
      state.announcements = results[1];
      renderAdminAllSections();
      renderAdminAnnouncementsTable();
      var nowMs = Date.now();
      state.publicAnnouncements = state.announcements.filter(function (a) {
        if (!a || !a.is_active) return false;
        if (!a.expires_at) return true;
        var exp = Date.parse(a.expires_at);
        return Number.isNaN(exp) || exp > nowMs;
      });
      renderAnnouncementTicker(state.publicAnnouncements);
    } catch (err) {
      showToast(root.AppI18n.translateStoreError(err), 'error');
    }
  }

  function switchAdminTab(tabName) {
    state.activeAdminTab = tabName;
    document.querySelectorAll('.subtab[data-admin-tab], .sidebar-link[data-admin-tab]').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.adminTab === tabName);
    });
    var declTab = $('admin-tab-declarations');
    var usersTab = $('admin-tab-users');
    var annTab = $('admin-tab-announcements');
    var groupsTab = $('admin-tab-groups');
    declTab.classList.toggle('hidden', tabName !== 'declarations');
    usersTab.classList.toggle('hidden', tabName !== 'users');
    if (annTab) annTab.classList.toggle('hidden', tabName !== 'announcements');
    if (groupsTab) groupsTab.classList.toggle('hidden', tabName !== 'groups');
    var activeEl = tabName === 'declarations'
      ? declTab
      : (tabName === 'users' ? usersTab : (tabName === 'groups' ? groupsTab : annTab));
    replayAnimation(activeEl, 'view-animate');
  }

  function selectAdminSectionFilter(sectionName) {
    var secSelect = $('admin-filter-section');
    secSelect.value = sectionName;
    var sections = computeSectionBreakdown(state.adminRecords);
    renderSectionFilterControls(sections);
    renderAdminAnalytics(sections);
    renderAdminDeclarationsTable();
  }

  function showDeclarationDetailModal(userId) {
    var row = state.adminRecords.find(function (r) { return r.profile.id === userId; });
    if (!row || !row.declaration) return;
    var decl = row.declaration;
    state.detailModalUserId = userId;

    var condHtml =
      row.conditions.length > 0
        ? '<div class="chip-list">' +
          row.conditions
            .map(function (c) {
              return '<span class="mini-chip">' + escapeHtml(root.AppI18n.translateCondition(c)) + '</span>';
            })
            .join('') +
          '</div>'
        : escapeHtml(t('detailNoConditions'));

    $('modal-detail-title').textContent = t('modalDetailTitle', { name: row.display_name });
    $('modal-detail-body').innerHTML =
      '<div class="detail-grid">' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailFullName')) + '</div><div class="detail-value">' + escapeHtml(row.display_name) + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailUserDept')) + '</div><div class="detail-value">' + escapeHtml(row.profile.email || '@' + row.profile.username) + ' &bull; ' + escapeHtml(row.department) + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailPosition')) + '</div><div class="detail-value">' + escapeHtml(row.position || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailGrade')) + '</div><div class="detail-value">' + escapeHtml(row.grade || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailIC')) + '</div><div class="detail-value mono">' + escapeHtml(row.formatted_ic) + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailAgeGenderDob')) + '</div><div class="detail-value"><strong>' + escapeHtml(t('ageUnit', { age: row.live_age })) + '</strong> &bull; ' + escapeHtml(root.AppI18n.translateGender(row.gender)) + ' &bull; ' + escapeHtml(formatISODate(row.birth_date)) + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailBirthState')) + '</div><div class="detail-value">' + escapeHtml(root.AppI18n.translateBirthState(row.birth_state)) + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailPhone')) + '</div><div class="detail-value">' + escapeHtml(decl.phone || '-') + '</div></div>' +
      '<div class="detail-item full"><div class="detail-label">' + escapeHtml(t('detailStatus')) + '</div><div class="detail-value">' + statusBadgeHTML(row.health_status) + '</div></div>' +
      '<div class="detail-item full"><div class="detail-label">' + escapeHtml(t('detailConditions')) + '</div><div class="detail-value">' + condHtml + '</div></div>' +
      '<div class="detail-item full"><div class="detail-label">' + escapeHtml(t('detailOtherConditions')) + '</div><div class="detail-value">' + escapeHtml(decl.other_conditions || '-') + '</div></div>' +
      '<div class="detail-item full"><div class="detail-label">' + escapeHtml(t('detailMedications')) + '</div><div class="detail-value">' + escapeHtml(decl.medications || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailEmergency')) + '</div><div class="detail-value">' + escapeHtml(decl.emergency_contact || '-') + '</div></div>' +
      '<div class="detail-item"><div class="detail-label">' + escapeHtml(t('detailUpdated')) + '</div><div class="detail-value">' + escapeHtml(formatDateTime(decl.updated_at || decl.submitted_at)) + '</div></div>' +
      '<div class="detail-item full"><div class="detail-label">' + escapeHtml(t('detailNotes')) + '</div><div class="detail-value">' + escapeHtml(decl.notes || '-') + '</div></div>' +
      '</div>' +
      '<div id="detail-history-section" class="detail-history-section hidden"></div>';

    openModal('modal-detail');

    root.AppStore.getUserDeclarationHistory(userId)
      .then(function (hist) {
        if (state.detailModalUserId !== userId) return;
        var container = $('detail-history-section');
        if (!container) return;
        container.innerHTML =
          '<h4 class="detail-history-heading">' + escapeHtml(t('detailHistoryHeading', { count: hist.length })) + '</h4>' +
          '<div class="history-list">' + renderHistoryListHtml(hist) + '</div>';
        container.classList.remove('hidden');
      })
      .catch(function () {});
  }

  function buildExportRows(records) {
    return (records || []).map(function (r, idx) {
      var d = r.declaration;
      var translatedConds = r.conditions.map(function (c) {
        return root.AppI18n.translateCondition(c);
      });
      return [
        idx + 1,
        r.display_name,
        r.profile.username,
        r.profile.email || '-',
        r.department,
        r.position || '-',
        r.grade || '-',
        d ? r.formatted_ic : '-',
        d ? formatISODate(r.birth_date) : '-',
        d && r.live_age !== null ? Number(r.live_age) : '-',
        d ? root.AppI18n.translateGender(r.gender) : '-',
        d ? root.AppI18n.translateBirthState(r.birth_state) : '-',
        d && d.phone ? d.phone : '-',
        root.AppI18n.translateStatus(r.health_status),
        translatedConds.length > 0 ? translatedConds.join('; ') : '-',
        d && d.other_conditions ? d.other_conditions : '-',
        d && d.medications ? d.medications : '-',
        d && d.emergency_contact ? d.emergency_contact : '-',
        d && d.notes ? d.notes : '-',
        d ? formatDateTime(d.updated_at || d.submitted_at) : '-'
      ];
    });
  }

  function buildExportDataset() {
    var rows = getFilteredDeclarations();
    return { headers: t('exportHeaders'), rows: buildExportRows(rows) };
  }

  function buildExecutiveReportContext(excludeRegional, section, includeAppendix) {
    var lang = root.AppI18n.getLanguage();
    var summary = root.ReportAnalytics.buildExecutiveSummary(state.adminRecords, {
      excludeRegionalOffices: excludeRegional,
      section: section || 'ALL',
      lang: lang
    });
    var opts = {
      cycleCode: state.selectedAdminCycleCode || state.activeCycleCode || '2026',
      generatedAt: new Date().toISOString(),
      includeAppendix: Boolean(includeAppendix),
      staffSheetName: t('exportSheetName'),
      translateStatus: function (s) { return root.AppI18n.translateStatus(s); },
      translateGender: function (g) { return root.AppI18n.translateGender(g); },
      translateCondition: function (c) { return root.AppI18n.translateCondition(c); },
      formatDateTime: formatDateTime
    };
    return { summary: summary, opts: opts };
  }

  function populateReportSectionFilter() {
    var sel = $('rep-section-filter');
    var exclEl = $('rep-exclude-regional');
    if (!sel) return;
    var excludeReg = exclEl ? exclEl.checked : true;
    var currentVal = sel.value || 'ALL';
    var seen = {};
    var names = [];

    (state.adminRecords || []).forEach(function (r) {
      var dept = (r.department && r.department !== '-' ? r.department : '').trim();
      if (!dept || seen[dept]) return;
      if (excludeReg && root.ReportAnalytics.isRegionalOffice(dept)) return;
      seen[dept] = true;
      names.push(dept);
    });
    names.sort(function (a, b) { return a.localeCompare(b); });

    sel.innerHTML =
      '<option value="ALL">' + escapeHtml(t('repAllSectionsOpt')) + '</option>' +
      names.map(function (name) {
        return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + '</option>';
      }).join('');

    sel.value = currentVal !== 'ALL' && seen[currentVal] ? currentVal : 'ALL';
  }

  function renderExecutiveReportModal() {
    var sheetEl = $('executive-report-sheet');
    if (!sheetEl || !root.ReportAnalytics) return;
    var exclEl = $('rep-exclude-regional');
    var appEl = $('rep-include-appendix');
    var secEl = $('rep-section-filter');
    var excludeReg = exclEl ? exclEl.checked : true;
    var includeApp = appEl ? appEl.checked : false;
    var section = secEl ? (secEl.value || 'ALL') : 'ALL';

    var ctx = buildExecutiveReportContext(excludeReg, section, includeApp);
    sheetEl.innerHTML = root.ReportAnalytics.buildExecutiveReportHTML(ctx.summary, ctx.opts);
  }

  function openExecutiveReportModal() {
    var exclEl = $('rep-exclude-regional');
    var secEl = $('rep-section-filter');
    var tableSection = ($('admin-filter-section') && $('admin-filter-section').value) || 'ALL';
    if (exclEl) exclEl.checked = true;
    populateReportSectionFilter();
    if (secEl) {
      var canUseTableSec = tableSection !== 'ALL' && !root.ReportAnalytics.isRegionalOffice(tableSection);
      secEl.value = canUseTableSec ? tableSection : 'ALL';
    }
    renderExecutiveReportModal();
    openModal('modal-executive-report');
  }

  function getCurrentGroupsResult() {
    if (!root.ReportAnalytics) return null;
    var exclEl = $('groups-exclude-regional');
    var onlyDeclEl = $('groups-only-declared');
    var official80El = $('groups-only-official-80');
    return root.ReportAnalytics.buildBalancedGroups(state.adminRecords, {
      groupCount: 6,
      excludeRegionalOffices: exclEl ? exclEl.checked : true,
      onlyDeclared: onlyDeclEl ? onlyDeclEl.checked : false,
      onlyOfficial80: official80El ? official80El.checked : true,
      includeNames: state.groupIncludeNamesText || '',
      seed: state.groupSeed || 0,
      manualMoves: state.groupManualMoves || {},
      lang: root.AppI18n.getLanguage()
    });
  }

  function renderAdminGroupsTab() {
    var summaryTbody = $('groups-summary-tbody');
    var gridEl = $('groups-cards-grid');
    var badgeEl = $('groups-scope-badge');
    var printMetaEl = $('print-groups-meta');
    if (!summaryTbody || !gridEl || !root.ReportAnalytics) return;

    var res = getCurrentGroupsResult();
    if (!res) return;

    var namesInput = $('groups-include-names');
    if (namesInput && namesInput.value !== (state.groupIncludeNamesText || '')) {
      namesInput.value = state.groupIncludeNamesText || '';
    }
    var clearNamesBtn = $('btn-groups-clear-names');
    if (clearNamesBtn) {
      clearNamesBtn.classList.toggle('hidden', !res.hasCustomFilter);
    }
    var filterStatusEl = $('groups-custom-filter-status');
    if (filterStatusEl) {
      filterStatusEl.textContent = res.hasCustomFilter
        ? t('groupsCustomFilterStatus', {
            matched: res.totalMembers,
            requested: res.includeNamesCount,
            excluded: res.excludedCustomListCount || 0
          })
        : '';
    }

    if (badgeEl) {
      badgeEl.textContent = res.excludeRegional && res.excludedRegionalCount > 0
        ? t('groupsScopeBadge', { count: res.totalMembers, excluded: res.excludedRegionalCount })
        : t('groupsScopeAllBadge', { count: res.totalMembers });
    }
    if (printMetaEl) {
      printMetaEl.textContent =
        (state.selectedAdminCycleCode || state.activeCycleCode || '2026') + '  |  ' +
        (badgeEl ? badgeEl.textContent : '') + '  |  ' +
        formatDateTime(new Date().toISOString());
    }

    if (res.totalMembers === 0) {
      summaryTbody.innerHTML = '<tr><td colspan="9" class="muted-sm">' + escapeHtml(t('groupsEmptyMsg')) + '</td></tr>';
      gridEl.innerHTML = '<div class="card empty-state">' + escapeHtml(t('groupsEmptyMsg')) + '</div>';
      return;
    }

    var totM = 0;
    var totF = 0;
    var totH = 0;
    var totS = 0;
    var totP = 0;

    summaryTbody.innerHTML = res.groups.map(function (g) {
      totM += g.male;
      totF += g.female;
      totH += g.healthy;
      totS += g.sick;
      totP += g.pending;
      var rangeTxt = g.minAge !== null ? (g.minAge + '–' + g.maxAge) : '-';
      return (
        '<tr>' +
        '<td data-label="' + escapeHtml(t('thGroup')) + '"><strong>' + escapeHtml(g.name) + '</strong></td>' +
        '<td data-label="' + escapeHtml(t('thMembersCount')) + '"><strong>' + g.total + '</strong></td>' +
        '<td data-label="' + escapeHtml(t('thMale')) + '">' + g.male + '</td>' +
        '<td data-label="' + escapeHtml(t('thFemale')) + '">' + g.female + '</td>' +
        '<td data-label="' + escapeHtml(t('thAvgAge')) + '">' + (g.avgAge !== null ? g.avgAge : '-') + '</td>' +
        '<td data-label="' + escapeHtml(t('thAgeRange')) + '">' + escapeHtml(rangeTxt) + '</td>' +
        '<td data-label="' + escapeHtml(t('thSihatShort')) + '" class="text-sihat">' + g.healthy + '</td>' +
        '<td data-label="' + escapeHtml(t('thSakitShort')) + '" class="text-sakit">' + g.sick + '</td>' +
        '<td data-label="' + escapeHtml(t('thPendingShort')) + '">' + g.pending + '</td>' +
        '</tr>'
      );
    }).join('') +
    '<tr class="report-row-total">' +
    '<td><strong>' + escapeHtml(t('thGroup') === 'Group' ? 'Total' : 'Jumlah') + '</strong></td>' +
    '<td><strong>' + res.totalMembers + '</strong></td>' +
    '<td>' + totM + '</td>' +
    '<td>' + totF + '</td>' +
    '<td>' + (res.overallAvgAge !== null ? res.overallAvgAge : '-') + '</td>' +
    '<td>-</td>' +
    '<td class="text-sihat">' + totH + '</td>' +
    '<td class="text-sakit">' + totS + '</td>' +
    '<td>' + totP + '</td>' +
    '</tr>';

    gridEl.innerHTML = res.groups.map(function (g) {
      var membersHtml = g.members.map(function (r, idx) {
        var d = r.declaration;
        var conds = (r.conditions || []).map(function (c) { return root.AppI18n.translateCondition(c); });
        if (d && d.other_conditions) conds.push(d.other_conditions);
        var ageGender = d && r.live_age !== null
          ? r.live_age + ' / ' + root.AppI18n.translateGender(r.gender)
          : '-';
        var memberId = (r.profile && r.profile.id) || (r.profile && r.profile.username) || '';
        var isLeader = g.leaderId && (memberId === g.leaderId || (r.profile && r.profile.username === g.leaderId));
        var leaderTag = isLeader ? ' <span class="badge-leader">' + escapeHtml(t('groupLeaderBadge')) + '</span>' : '';
        var moveOpts = res.groups.map(function (optGrp) {
          return '<option value="' + optGrp.index + '"' + (optGrp.index === g.index ? ' selected' : '') + '>K' + optGrp.index + '</option>';
        }).join('');
        return (
          '<tr>' +
          '<td class="num">' + (idx + 1) + '</td>' +
          '<td><div class="cell-main">' + escapeHtml(r.display_name) + leaderTag + '</div><div class="cell-sub">' + escapeHtml(root.ReportAnalytics.shortDepartmentLabel(r.department)) + '</div></td>' +
          '<td>' + escapeHtml(ageGender) + '</td>' +
          '<td>' + statusBadgeHTML(r.health_status) + (conds.length > 0 ? '<div class="cell-sub">' + escapeHtml(conds.join('; ')) + '</div>' : '') + '</td>' +
          '<td class="no-print"><select class="group-move-select" data-move-userid="' + escapeHtml(memberId) + '" aria-label="' + escapeHtml(r.display_name) + '">' + moveOpts + '</select></td>' +
          '</tr>'
        );
      }).join('');

      var avgTxt = g.avgAge !== null ? g.avgAge + (res.lang === 'en' ? ' yrs' : ' thn') : '-';
      var leaderBanner = g.leaderName
        ? '<div class="group-card-leader">&#9733; ' + escapeHtml(t('groupLeaderPrefix')) + ' ' + escapeHtml(g.leaderName) + '</div>'
        : '';
      return (
        '<div class="group-card group-accent-' + ((g.index - 1) % 6 + 1) + '">' +
        '<div class="group-card-head">' +
        '<span class="group-card-title">' + escapeHtml(g.name) + '</span>' +
        '<span class="group-card-count">' + g.total + (res.lang === 'en' ? ' staff' : ' orang') + '</span>' +
        '</div>' +
        leaderBanner +
        '<div class="group-card-stats">' +
        '<span class="group-stat-pill">L: ' + g.male + ' · P: ' + g.female + '</span>' +
        '<span class="group-stat-pill">' + escapeHtml(t('thAvgAge')) + ': ' + escapeHtml(avgTxt) + '</span>' +
        '<span class="group-stat-pill text-sihat">' + escapeHtml(t('thSihatShort')) + ': ' + g.healthy + '</span>' +
        '<span class="group-stat-pill text-sakit">' + escapeHtml(t('thSakitShort')) + ': ' + g.sick + '</span>' +
        '</div>' +
        '<div class="table-responsive">' +
        '<table class="group-member-table"><thead><tr>' +
        '<th class="num">#</th>' +
        '<th>' + escapeHtml(t('thStaff')) + '</th>' +
        '<th>' + escapeHtml(t('thAgeGender')) + '</th>' +
        '<th>' + escapeHtml(t('thHealthStatus')) + '</th>' +
        '<th class="no-print">' + escapeHtml(t('thMoveGroup')) + '</th>' +
        '</tr></thead><tbody>' + membersHtml + '</tbody></table>' +
        '</div>' +
        '</div>'
      );
    }).join('');

    var swapA = $('groups-swap-a');
    var swapB = $('groups-swap-b');
    var resetBtn = $('btn-groups-reset-moves');
    if (swapA && swapB) {
      var prevA = swapA.value;
      var prevB = swapB.value;
      var allChoices = [];
      res.groups.forEach(function (g) {
        g.members.forEach(function (m) {
          var id = (m.profile && m.profile.id) || (m.profile && m.profile.username) || '';
          if (id) allChoices.push({ id: id, name: m.display_name, groupIndex: g.index });
        });
      });
      allChoices.sort(function (a, b) { return a.name.localeCompare(b.name); });
      var optsHtml = allChoices.map(function (c) {
        return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name + ' (K' + c.groupIndex + ')') + '</option>';
      }).join('');
      swapA.innerHTML = optsHtml;
      swapB.innerHTML = optsHtml;
      if (prevA && allChoices.some(function (c) { return c.id === prevA; })) swapA.value = prevA;
      if (prevB && allChoices.some(function (c) { return c.id === prevB; })) {
        swapB.value = prevB;
      } else if (allChoices.length > 1) {
        swapB.value = allChoices[1].id;
      }
    }
    if (resetBtn) {
      var hasMoves = Object.keys(state.groupManualMoves || {}).length > 0;
      resetBtn.classList.toggle('hidden', !hasMoves);
    }
  }

  function downloadExecutiveExcelWorkbook(summary, opts) {
    if (!summary || summary.total === 0) {
      showToast(t('noExportRowsToast'), 'error');
      return;
    }
    var staffHeaders = t('exportHeaders');
    var staffRows = buildExportRows(summary.scopedRecords);
    var sheets = root.ReportAnalytics.buildExecutiveExcelSheets(summary, staffHeaders, staffRows, opts);
    var xml = root.CSVExport.buildWorkbookXML(sheets);
    var dateStamp = new Date().toISOString().slice(0, 10);
    root.CSVExport.triggerDownload(
      'laporan-kesihatan-jupem-sabah-' + dateStamp + '.xls',
      xml,
      'application/vnd.ms-excel;charset=utf-8;'
    );
    showToast(summary.excludeRegional && summary.excludedRegionalCount > 0 ? t('excelNoRegionalToast') : t('excelDownloadedToast'), 'success');
  }

  function bindEvents() {
    document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextLang = btn.dataset.lang;
        if (nextLang === root.AppI18n.getLanguage()) return;
        root.AppI18n.setLanguage(nextLang);
        applyLanguage();
      });
    });

    document.querySelectorAll('.toggle-pw-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var input = $(btn.dataset.target);
        if (!input) return;
        var isPass = input.type === 'password';
        input.type = isPass ? 'text' : 'password';
        btn.textContent = isPass ? t('hidePw') : t('showPw');
      });
    });

    $('login-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('login-error', '');
      var btn = $('btn-login-submit');
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.textContent = t('loginSubmittingBtn');

      try {
        var session = await root.AppStore.signIn(
          $('login-username').value,
          $('login-password').value
        );
        state.session = session;
        $('login-password').value = '';
        if (!session.profile.must_change_password) {
          showToast(
            t('welcomeToast', { name: session.profile.full_name || session.profile.username }),
            'success'
          );
        }
        await switchView(session.profile.role === 'admin' ? 'admin' : 'staff-form');
      } catch (err) {
        setAlert('login-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        btn.textContent = t('loginSubmitBtn');
      }
    });

    $('btn-forgot-password').addEventListener('click', function () {
      $('form-forgot-password').reset();
      setAlert('fp-error', '');
      var typedId = ($('login-username').value || '').trim();
      if (typedId) {
        $('fp-identifier').value = typedId;
      }
      openModal('modal-forgot-password');
    });

    $('form-forgot-password').addEventListener('submit', function (e) {
      e.preventDefault();
      setAlert('fp-error', '');
      var fullName = ($('fp-full-name').value || '').trim();
      var identifier = ($('fp-identifier').value || '').trim();
      var dept = ($('fp-department').value || '').trim();
      if (!fullName || !identifier) {
        setAlert('fp-error', t('fpValidationErr'));
        return;
      }
      var deptPart = dept ? ', ' + dept : '';
      var msg = t('fpWaTemplate', {
        name: fullName,
        identifier: identifier,
        deptPart: deptPart
      });
      var waUrl = 'https://wa.me/' + ADMIN_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
      root.open(waUrl, '_blank', 'noopener,noreferrer');
      closeModal('modal-forgot-password');
    });

    async function handleLogout() {
      await root.AppStore.signOut();
      state.session = null;
      state.myDeclaration = null;
      state.myHistory = [];
      state.cycles = [];
      state.activeCycleCode = '2026';
      state.selectedAdminCycleCode = '2026';
      state.adminRecords = [];
      showToast(t('loggedOutToast'));
      await switchView('login');
    }

    $('btn-logout').addEventListener('click', handleLogout);
    $('btn-sidebar-logout').addEventListener('click', handleLogout);

    function openOwnPasswordModal() {
      $('form-change-own-pw').reset();
      setAlert('op-error', '');
      openModal('modal-change-own-pw');
    }

    $('btn-open-change-pw').addEventListener('click', openOwnPasswordModal);
    $('btn-sidebar-change-pw').addEventListener('click', openOwnPasswordModal);

    $('topbar-nav').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-nav]');
      if (!btn) return;
      switchView(btn.dataset.nav);
    });

    $('form-change-own-pw').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('op-error', '');
      var pw1 = $('op-new-password').value;
      var pw2 = $('op-confirm-password').value;
      if (pw1 !== pw2) {
        setAlert('op-error', t('opMismatchErr'));
        return;
      }
      var btn = $('btn-submit-own-pw');
      btn.disabled = true;
      btn.classList.add('is-loading');
      try {
        await root.AppStore.changeOwnPassword(pw1);
        closeModal('modal-change-own-pw');
        showToast(t('opUpdatedToast'), 'success');
      } catch (err) {
        setAlert('op-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
      }
    });

    $('btn-step1-next').addEventListener('click', function () {
      if (validateStep1()) setFormStep(2);
    });
    $('btn-step2-prev').addEventListener('click', function () {
      setFormStep(1);
    });
    $('btn-step2-next').addEventListener('click', function () {
      if (validateStep2()) setFormStep(3);
    });
    $('btn-step3-prev').addEventListener('click', function () {
      setFormStep(2);
    });

    document.querySelectorAll('#staff-stepper .stepper-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetStep = Number(btn.dataset.step);
        if (targetStep === state.currentFormStep) return;
        if (targetStep === 1) {
          setFormStep(1);
        } else if (targetStep === 2) {
          if (validateStep1()) setFormStep(2);
        } else if (targetStep === 3) {
          if (validateStep1() && validateStep2()) setFormStep(3);
        }
      });
    });

    $('hf-ic').addEventListener('input', function (e) {
      updateICPreview(e.target.value, false);
    });

    $('hf-ic').addEventListener('blur', function (e) {
      var parsed = updateICPreview(e.target.value, Boolean(e.target.value.trim()));
      if (parsed.valid) {
        e.target.value = parsed.formatted;
      }
    });

    $('health-form').addEventListener('change', function (e) {
      if (e.target.name === 'health_status') {
        syncStatusRadioVisuals();
      } else if (e.target.name === 'conditions') {
        syncConditionChipsVisuals();
      }
    });

    $('btn-clear-conditions').addEventListener('click', function () {
      document.querySelectorAll('#conditions-grid input[name="conditions"]').forEach(function (cb) {
        cb.checked = false;
      });
      syncConditionChipsVisuals();
    });

    $('health-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('hf-error', '');

      if (!validateStep1()) {
        setFormStep(1);
        return;
      }
      if (!validateStep2()) {
        setFormStep(2);
        return;
      }

      var form = e.target;
      var statusRadio = form.querySelector('input[name="health_status"]:checked');
      var healthStatus = statusRadio ? statusRadio.value : '';
      var selectedConditions = Array.prototype.slice
        .call(form.querySelectorAll('input[name="conditions"]:checked'))
        .map(function (cb) { return cb.value; });
      var otherConditions = $('hf-other-conditions').value.trim();

      var btn = $('btn-save-declaration');
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.textContent = t('savingDeclBtn');

      try {
        var saved = await root.AppStore.upsertMyDeclaration(state.session.profile.id, {
          full_name: $('hf-full-name').value,
          ic_number: $('hf-ic').value,
          department: $('hf-department').value,
          position: $('hf-position').value,
          grade: $('hf-grade').value,
          phone: $('hf-phone').value,
          health_status: healthStatus,
          conditions: selectedConditions,
          other_conditions: otherConditions,
          medications: $('hf-medications').value,
          emergency_contact: $('hf-emergency').value,
          notes: $('hf-notes').value,
          confirmed_accurate: $('hf-confirm').checked
        }, state.activeCycleCode);
        state.myDeclaration = saved;
        state.myHistory = await root.AppStore.getUserDeclarationHistory(state.session.profile.id);
        populateStaffForm(state.session.profile, saved, null);
        renderStaffHistoryCard();
        showToast(t('declSavedToast'), 'success');
      } catch (err) {
        setAlert('hf-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        btn.textContent = state.myDeclaration ? t('updateDeclBtn') : t('submitDeclBtn');
      }
    });

    document.querySelectorAll('.subtab[data-admin-tab], .sidebar-link[data-admin-tab]').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        switchAdminTab(tabBtn.dataset.adminTab);
      });
    });

    document.querySelectorAll('.sidebar-link[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchView(btn.dataset.nav);
      });
    });

    $('btn-refresh-admin').addEventListener('click', async function () {
      await loadAdminView();
      showToast(t('refreshDoneToast'));
    });

    $('admin-cycle-select').addEventListener('change', async function (e) {
      state.selectedAdminCycleCode = e.target.value || state.activeCycleCode || '2026';
      await loadAdminView();
    });

    $('btn-open-new-cycle').addEventListener('click', function () {
      $('form-new-cycle').reset();
      setAlert('nc-error', '');
      var activeNum = parseInt(state.activeCycleCode, 10);
      var nextCode = !Number.isNaN(activeNum) ? String(activeNum + 1) : String(new Date().getFullYear() + 1);
      $('nc-code').value = nextCode;
      $('nc-title').value = (root.AppI18n.getLanguage() === 'en' ? 'Health Declaration Cycle ' : 'Kitaran Pengisytiharan ') + nextCode;
      openModal('modal-new-cycle');
    });

    $('form-new-cycle').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('nc-error', '');
      var btn = $('btn-submit-new-cycle');
      btn.disabled = true;
      btn.classList.add('is-loading');
      try {
        var createdCycle = await root.AppStore.adminStartNewCycle($('nc-code').value, $('nc-title').value);
        state.activeCycleCode = createdCycle.cycle_code;
        state.selectedAdminCycleCode = createdCycle.cycle_code;
        closeModal('modal-new-cycle');
        await loadAdminView();
        showToast(t('ncStartedToast', { title: createdCycle.title || createdCycle.cycle_code }), 'success');
      } catch (err) {
        setAlert('nc-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
      }
    });

    $('btn-copy-pending-emails').addEventListener('click', async function () {
      var rows = getFilteredDeclarations();
      var seen = {};
      var emails = [];
      rows.forEach(function (r) {
        if (!r.profile.is_active || r.has_declared) return;
        var em = (r.profile.email || root.AppStore.resolveAuthEmail(r.profile.username) || '').trim().toLowerCase();
        if (em && !seen[em]) {
          seen[em] = true;
          emails.push(em);
        }
      });
      if (emails.length === 0) {
        showToast(t('noPendingEmailsToast'), 'info');
        return;
      }
      var joined = emails.join(', ');
      try {
        await navigator.clipboard.writeText(joined);
        showToast(t('copiedPendingEmailsToast', { count: emails.length }), 'success');
      } catch (err) {
        root.prompt(t('copyPendingFallbackPrompt'), joined);
      }
    });

    $('admin-search').addEventListener('input', renderAdminDeclarationsTable);
    $('admin-filter-status').addEventListener('change', renderAdminDeclarationsTable);
    $('admin-filter-condition').addEventListener('change', renderAdminDeclarationsTable);
    $('admin-filter-position').addEventListener('change', renderAdminDeclarationsTable);
    $('admin-filter-section').addEventListener('change', function (e) {
      selectAdminSectionFilter(e.target.value);
    });
    $('admin-user-search').addEventListener('input', renderAdminUsersTable);

    $('section-compliance-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-section-bar]');
      if (!btn) return;
      var clicked = btn.dataset.sectionBar;
      var current = $('admin-filter-section').value;
      selectAdminSectionFilter(current === clicked ? 'ALL' : clicked);
      switchAdminTab('declarations');
    });

    $('section-pill-bar').addEventListener('click', function (e) {
      var pill = e.target.closest('[data-section-pill]');
      if (!pill) return;
      selectAdminSectionFilter(pill.dataset.sectionPill);
    });

    $('btn-export-csv').addEventListener('click', function () {
      var ds = buildExportDataset();
      if (ds.rows.length === 0) {
        showToast(t('noExportRowsToast'), 'error');
        return;
      }
      var csv = root.CSVExport.buildCSV(ds.headers, ds.rows);
      var dateStamp = new Date().toISOString().slice(0, 10);
      root.CSVExport.triggerDownload(
        'pengisytiharan-kesihatan-kakitangan-' + dateStamp + '.csv',
        csv,
        'text/csv;charset=utf-8;'
      );
      showToast(t('csvDownloadedToast'), 'success');
    });

    $('btn-export-excel').addEventListener('click', function () {
      var activeSec = ($('admin-filter-section') && $('admin-filter-section').value) || 'ALL';
      var isRegionalSelected = activeSec !== 'ALL' && root.ReportAnalytics.isRegionalOffice(activeSec);
      var ctx = buildExecutiveReportContext(!isRegionalSelected, activeSec, false);
      downloadExecutiveExcelWorkbook(ctx.summary, ctx.opts);
    });

    if ($('btn-open-report')) {
      $('btn-open-report').addEventListener('click', openExecutiveReportModal);
    }
    if ($('btn-open-report-toolbar')) {
      $('btn-open-report-toolbar').addEventListener('click', openExecutiveReportModal);
    }
    if ($('rep-exclude-regional')) {
      $('rep-exclude-regional').addEventListener('change', function () {
        populateReportSectionFilter();
        renderExecutiveReportModal();
      });
    }
    if ($('rep-include-appendix')) {
      $('rep-include-appendix').addEventListener('change', renderExecutiveReportModal);
    }
    if ($('rep-section-filter')) {
      $('rep-section-filter').addEventListener('change', renderExecutiveReportModal);
    }
    if ($('btn-rep-export-excel')) {
      $('btn-rep-export-excel').addEventListener('click', function () {
        var exclEl = $('rep-exclude-regional');
        var secEl = $('rep-section-filter');
        var ctx = buildExecutiveReportContext(
          exclEl ? exclEl.checked : true,
          secEl ? (secEl.value || 'ALL') : 'ALL',
          false
        );
        downloadExecutiveExcelWorkbook(ctx.summary, ctx.opts);
      });
    }
    if ($('btn-rep-download-html')) {
      $('btn-rep-download-html').addEventListener('click', function () {
        var exclEl = $('rep-exclude-regional');
        var appEl = $('rep-include-appendix');
        var secEl = $('rep-section-filter');
        var ctx = buildExecutiveReportContext(
          exclEl ? exclEl.checked : true,
          secEl ? (secEl.value || 'ALL') : 'ALL',
          appEl ? appEl.checked : false
        );
        if (ctx.summary.total === 0) {
          showToast(t('noExportRowsToast'), 'error');
          return;
        }
        var htmlDoc = root.ReportAnalytics.buildStandaloneReportHTML(ctx.summary, ctx.opts);
        var dateStamp = new Date().toISOString().slice(0, 10);
        root.CSVExport.triggerDownload(
          'laporan-graf-kesihatan-jupem-sabah-' + dateStamp + '.html',
          htmlDoc,
          'text/html;charset=utf-8;'
        );
        showToast(t('reportHtmlDownloadedToast'), 'success');
      });
    }
    if ($('btn-rep-print-pdf')) {
      $('btn-rep-print-pdf').addEventListener('click', function () {
        document.body.classList.add('printing-executive-report');
        root.print();
        setTimeout(function () {
          document.body.classList.remove('printing-executive-report');
        }, 1200);
      });
    }
    if (root.addEventListener) {
      root.addEventListener('afterprint', function () {
        document.body.classList.remove('printing-executive-report');
      });
    }

    $('btn-print-report').addEventListener('click', function () {
      document.body.classList.remove('printing-executive-report');
      updatePrintReportMeta(getFilteredDeclarations().length);
      root.print();
    });

    if ($('groups-exclude-regional')) {
      $('groups-exclude-regional').addEventListener('change', renderAdminGroupsTab);
    }
    if ($('groups-only-declared')) {
      $('groups-only-declared').addEventListener('change', renderAdminGroupsTab);
    }
    if ($('groups-only-official-80')) {
      $('groups-only-official-80').addEventListener('change', renderAdminGroupsTab);
    }
    if ($('btn-groups-reshuffle')) {
      $('btn-groups-reshuffle').addEventListener('click', function () {
        state.groupSeed = (state.groupSeed || 0) + 1;
        state.groupManualMoves = {};
        saveGroupManualMoves(state.groupManualMoves);
        renderAdminGroupsTab();
        showToast(t('groupsReshuffledToast'), 'success');
      });
    }
    if ($('btn-groups-apply-names')) {
      $('btn-groups-apply-names').addEventListener('click', function () {
        var ta = $('groups-include-names');
        var val = ta ? ta.value : '';
        state.groupIncludeNamesText = val;
        saveGroupIncludeNames(val);
        renderAdminGroupsTab();
        var res = getCurrentGroupsResult();
        showToast(
          res && res.hasCustomFilter
            ? t('groupsCustomAppliedToast', { matched: res.totalMembers })
            : t('groupsCustomClearedToast'),
          'success'
        );
      });
    }
    if ($('btn-groups-clear-names')) {
      $('btn-groups-clear-names').addEventListener('click', function () {
        state.groupIncludeNamesText = '';
        saveGroupIncludeNames('');
        if ($('groups-include-names')) $('groups-include-names').value = '';
        renderAdminGroupsTab();
        showToast(t('groupsCustomClearedToast'), 'success');
      });
    }

    // Cookie consent & PDPA modal
    function hasCookieConsent() {
      try {
        return Boolean(root.localStorage && root.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
      } catch (e) {
        return false;
      }
    }
    function acceptCookieConsent(silent) {
      try {
        if (root.localStorage) {
          root.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify({
            essential: true,
            pdpaAck: true,
            acceptedAt: new Date().toISOString()
          }));
        }
      } catch (e) {
        // Ignore storage errors
      }
      var banner = $('cookie-consent-banner');
      if (banner) banner.classList.add('hidden');
      if (!silent) showToast(t('cookieAcceptedToast'), 'success');
    }
    var cookieBanner = $('cookie-consent-banner');
    if (cookieBanner && !hasCookieConsent()) {
      cookieBanner.classList.remove('hidden');
    }
    if ($('btn-cookie-accept')) {
      $('btn-cookie-accept').addEventListener('click', function () {
        acceptCookieConsent(false);
      });
    }
    if ($('btn-cookie-read-pdpa')) {
      $('btn-cookie-read-pdpa').addEventListener('click', function () {
        openModal('modal-pdpa-disclaimer');
      });
    }
    if ($('btn-open-pdpa')) {
      $('btn-open-pdpa').addEventListener('click', function () {
        openModal('modal-pdpa-disclaimer');
      });
    }
    if ($('btn-open-cookie-prefs')) {
      $('btn-open-cookie-prefs').addEventListener('click', function () {
        if (cookieBanner) cookieBanner.classList.remove('hidden');
      });
    }
    if ($('btn-pdpa-acknowledge')) {
      $('btn-pdpa-acknowledge').addEventListener('click', function () {
        acceptCookieConsent(true);
        closeModal('modal-pdpa-disclaimer');
        showToast(t('cookieAcceptedToast'), 'success');
      });
    }
    if ($('groups-cards-grid')) {
      $('groups-cards-grid').addEventListener('change', function (e) {
        var sel = e.target.closest('.group-move-select');
        if (!sel) return;
        var uid = sel.dataset.moveUserid;
        var targetGrp = parseInt(sel.value, 10);
        if (!uid || !(targetGrp >= 1 && targetGrp <= 6)) return;
        state.groupManualMoves = Object.assign({}, state.groupManualMoves || {});
        state.groupManualMoves[uid] = targetGrp;
        saveGroupManualMoves(state.groupManualMoves);
        var rec = (state.adminRecords || []).find(function (r) {
          return (r.profile && r.profile.id === uid) || (r.profile && r.profile.username === uid);
        });
        renderAdminGroupsTab();
        showToast(t('groupsMovedToast', { name: rec ? rec.display_name : uid, group: targetGrp }), 'success');
      });
    }
    if ($('btn-groups-swap')) {
      $('btn-groups-swap').addEventListener('click', function () {
        var idA = $('groups-swap-a') ? $('groups-swap-a').value : '';
        var idB = $('groups-swap-b') ? $('groups-swap-b').value : '';
        if (!idA || !idB || idA === idB) {
          showToast(t('groupsSwapSameErr'), 'error');
          return;
        }
        var res = getCurrentGroupsResult();
        if (!res) return;
        var grpA = null;
        var grpB = null;
        var nameA = idA;
        var nameB = idB;
        res.groups.forEach(function (g) {
          g.members.forEach(function (m) {
            var mid = (m.profile && m.profile.id) || (m.profile && m.profile.username) || '';
            if (mid === idA) { grpA = g.index; nameA = m.display_name; }
            if (mid === idB) { grpB = g.index; nameB = m.display_name; }
          });
        });
        if (!grpA || !grpB) return;
        state.groupManualMoves = Object.assign({}, state.groupManualMoves || {});
        state.groupManualMoves[idA] = grpB;
        state.groupManualMoves[idB] = grpA;
        saveGroupManualMoves(state.groupManualMoves);
        renderAdminGroupsTab();
        showToast(t('groupsSwappedToast', { a: nameA, b: nameB }), 'success');
      });
    }
    if ($('btn-groups-reset-moves')) {
      $('btn-groups-reset-moves').addEventListener('click', function () {
        state.groupManualMoves = {};
        saveGroupManualMoves(state.groupManualMoves);
        renderAdminGroupsTab();
        showToast(t('groupsMovesResetToast'), 'info');
      });
    }
    if ($('btn-groups-export-excel')) {
      $('btn-groups-export-excel').addEventListener('click', function () {
        var res = getCurrentGroupsResult();
        if (!res || res.totalMembers === 0) {
          showToast(t('noExportRowsToast'), 'error');
          return;
        }
        var sheets = root.ReportAnalytics.buildGroupsExcelSheets(res, {
          cycleCode: state.selectedAdminCycleCode || state.activeCycleCode || '2026',
          generatedAt: new Date().toISOString(),
          translateStatus: function (s) { return root.AppI18n.translateStatus(s); },
          translateGender: function (g) { return root.AppI18n.translateGender(g); },
          translateCondition: function (c) { return root.AppI18n.translateCondition(c); },
          formatDateTime: formatDateTime
        });
        var xml = root.CSVExport.buildWorkbookXML(sheets);
        var dateStamp = new Date().toISOString().slice(0, 10);
        root.CSVExport.triggerDownload(
          'pembahagian-6-kumpulan-jupem-sabah-' + dateStamp + '.xls',
          xml,
          'application/vnd.ms-excel;charset=utf-8;'
        );
        showToast(t('groupsExcelToast'), 'success');
      });
    }
    if ($('btn-groups-download-html')) {
      $('btn-groups-download-html').addEventListener('click', function () {
        var res = getCurrentGroupsResult();
        if (!res || res.totalMembers === 0) {
          showToast(t('noExportRowsToast'), 'error');
          return;
        }
        var htmlDoc = root.ReportAnalytics.buildStandaloneGroupsHTML(res, {
          cycleCode: state.selectedAdminCycleCode || state.activeCycleCode || '2026',
          generatedAt: new Date().toISOString(),
          translateStatus: function (s) { return root.AppI18n.translateStatus(s); },
          translateGender: function (g) { return root.AppI18n.translateGender(g); },
          translateCondition: function (c) { return root.AppI18n.translateCondition(c); },
          formatDateTime: formatDateTime
        });
        var dateStamp = new Date().toISOString().slice(0, 10);
        root.CSVExport.triggerDownload(
          'pembahagian-6-kumpulan-jupem-sabah-' + dateStamp + '.html',
          htmlDoc,
          'text/html;charset=utf-8;'
        );
        showToast(t('groupsHtmlToast'), 'success');
      });
    }
    if ($('btn-groups-print')) {
      $('btn-groups-print').addEventListener('click', function () {
        document.body.classList.remove('printing-executive-report');
        renderAdminGroupsTab();
        root.print();
      });
    }

    function syncAutoEmailFromUsername() {
      var emailInput = $('cu-email');
      if (!emailInput || emailInput.dataset.manual === 'true') return;
      var uname = ($('cu-username').value || '').trim().toLowerCase();
      if (!uname) {
        emailInput.value = '';
        return;
      }
      if (uname.indexOf('@') !== -1) {
        emailInput.value = uname;
      } else {
        var domain = ((root.APP_CONFIG && root.APP_CONFIG.AUTH_EMAIL_DOMAIN) || 'jupem.gov.my').trim().toLowerCase();
        emailInput.value = uname + '@' + domain;
      }
    }

    function openCreateUserModal() {
      $('form-create-user').reset();
      $('cu-username').dataset.manual = 'false';
      $('cu-email').dataset.manual = 'false';
      $('cu-password').value = generateRandomPassword(10);
      setAlert('cu-error', '');
      $('cu-success-box').classList.add('hidden');
      state.lastCreatedCredentials = '';
      openModal('modal-create-user');
    }

    $('btn-open-create-user').addEventListener('click', openCreateUserModal);
    $('btn-open-create-user-2').addEventListener('click', openCreateUserModal);

    $('cu-fullname').addEventListener('input', function (e) {
      var usernameInput = $('cu-username');
      if (usernameInput.dataset.manual !== 'true') {
        usernameInput.value = suggestUsernameFromName(e.target.value);
        syncAutoEmailFromUsername();
      }
    });

    $('cu-username').addEventListener('input', function (e) {
      e.target.dataset.manual = e.target.value.trim() ? 'true' : 'false';
      syncAutoEmailFromUsername();
    });

    $('cu-email').addEventListener('input', function (e) {
      e.target.dataset.manual = e.target.value.trim() ? 'true' : 'false';
    });

    $('btn-gen-password').addEventListener('click', function () {
      $('cu-password').value = generateRandomPassword(10);
    });

    $('btn-copy-credentials').addEventListener('click', async function () {
      if (!state.lastCreatedCredentials) return;
      try {
        await navigator.clipboard.writeText(state.lastCreatedCredentials);
        showToast(t('copiedToast'), 'success');
      } catch (e) {
        showToast(t('copyFallbackToast'), 'error');
      }
    });

    $('form-create-user').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('cu-error', '');
      $('cu-success-box').classList.add('hidden');

      var btn = $('btn-submit-create-user');
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.textContent = t('cuSubmittingBtn');

      var rawUsername = $('cu-username').value.trim().toLowerCase();
      var username = rawUsername.indexOf('@') !== -1 ? rawUsername.split('@')[0] : rawUsername;
      var email = $('cu-email').value.trim().toLowerCase();
      var password = $('cu-password').value;
      var fullName = $('cu-fullname').value.trim();

      try {
        var created = await root.AppStore.adminCreateUser({
          full_name: fullName,
          username: rawUsername,
          email: email,
          department: $('cu-department').value,
          position: $('cu-position').value,
          grade: $('cu-grade').value,
          role: $('cu-role').value,
          password: password
        });

        var finalEmail = (created && created.email) || email || root.AppStore.resolveAuthEmail(username);
        state.lastCreatedCredentials =
          t('detailFullName') + ': ' + fullName +
          '\nID: ' + username + ' (' + finalEmail + ')' +
          '\n' + t('loginPasswordLabel') + ': ' + password;
        $('cu-credentials-text').textContent = finalEmail + '  |  ' + t('loginPasswordLabel') + ': ' + password;
        $('cu-success-box').classList.remove('hidden');

        $('cu-fullname').value = '';
        $('cu-username').value = '';
        $('cu-username').dataset.manual = 'false';
        $('cu-email').value = '';
        $('cu-email').dataset.manual = 'false';
        $('cu-department').value = '';
        $('cu-position').value = '';
        $('cu-grade').value = '';
        $('cu-password').value = generateRandomPassword(10);

        await loadAdminView();
        showToast(t('cuCreatedToast', { username: username }), 'success');
      } catch (err) {
        setAlert('cu-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        btn.textContent = t('cuSubmitBtn');
      }
    });

    $('admin-declarations-tbody').addEventListener('click', async function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.dataset.action;

      if (action === 'view-detail') {
        showDeclarationDetailModal(btn.dataset.userid);
      } else if (action === 'delete-declaration') {
        var name = btn.dataset.name || '-';
        if (!root.confirm(t('confirmDeleteDecl', { name: name }))) return;
        try {
          await root.AppStore.adminDeleteDeclaration(btn.dataset.declid);
          await loadAdminView();
          showToast(t('declDeletedToast'), 'success');
        } catch (err) {
          showToast(root.AppI18n.translateStoreError(err), 'error');
        }
      }
    });

    $('admin-users-tbody').addEventListener('click', async function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.dataset.action;
      var userId = btn.dataset.userid;

      if (action === 'edit-user') {
        var targetRow = state.adminRecords.find(function (r) { return r.profile.id === userId; });
        if (!targetRow) return;
        var targetProfile = targetRow.profile;
        $('eu-user-id').value = targetProfile.id;
        $('eu-username-display').textContent = '@' + targetProfile.username + (targetProfile.email ? ' • ' + targetProfile.email : '');
        $('eu-fullname').value = targetProfile.full_name || '';
        $('eu-department').value = targetProfile.department || '';
        $('eu-position').value = targetProfile.position || '';
        $('eu-grade').value = targetProfile.grade || '';
        $('eu-role').value = targetProfile.role === 'admin' ? 'admin' : 'staff';
        $('eu-role').disabled = targetProfile.id === state.session.profile.id;
        setAlert('eu-error', '');
        openModal('modal-edit-user');
      } else if (action === 'reset-password') {
        $('rp-user-id').value = userId;
        $('rp-user-label').textContent = btn.dataset.label || '-';
        $('rp-new-password').value = generateRandomPassword(10);
        setAlert('rp-error', '');
        openModal('modal-reset-pw');
      } else if (action === 'toggle-active') {
        var nextActive = btn.dataset.nextactive === 'true';
        var confirmMsg = nextActive ? t('confirmActivateUser') : t('confirmDeactivateUser');
        if (!root.confirm(confirmMsg)) return;
        try {
          await root.AppStore.adminToggleActive(userId, nextActive, state.session.profile.id);
          await loadAdminView();
          showToast(nextActive ? t('userActivatedToast') : t('userDeactivatedToast'), 'success');
        } catch (err) {
          showToast(root.AppI18n.translateStoreError(err), 'error');
        }
      } else if (action === 'delete-user') {
        var label = btn.dataset.label || '-';
        if (!root.confirm(t('confirmDeleteUser', { label: label }))) return;
        try {
          await root.AppStore.adminDeleteUser(userId, state.session.profile.id);
          await loadAdminView();
          showToast(t('userDeletedToast'), 'success');
        } catch (err) {
          showToast(root.AppI18n.translateStoreError(err), 'error');
        }
      }
    });

    $('form-edit-user').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('eu-error', '');
      var btn = $('btn-submit-edit-user');
      btn.disabled = true;
      btn.classList.add('is-loading');
      try {
        await root.AppStore.adminUpdateUser({
          user_id: $('eu-user-id').value,
          full_name: $('eu-fullname').value,
          department: $('eu-department').value,
          position: $('eu-position').value,
          grade: $('eu-grade').value,
          role: $('eu-role').value
        }, state.session.profile.id);
        closeModal('modal-edit-user');
        await loadAdminView();
        showToast(t('euSavedToast'), 'success');
      } catch (err) {
        setAlert('eu-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
      }
    });

    $('form-reset-pw').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('rp-error', '');
      var btn = $('btn-submit-reset-pw');
      btn.disabled = true;
      btn.classList.add('is-loading');
      try {
        await root.AppStore.adminResetPassword($('rp-user-id').value, $('rp-new-password').value);
        closeModal('modal-reset-pw');
        showToast(t('rpSavedToast'), 'success');
      } catch (err) {
        setAlert('rp-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
      }
    });

    $('btn-read-announcements').addEventListener('click', function () {
      if ((state.publicAnnouncements || []).length > 0) {
        openModal('modal-announcement-read');
      }
    });

    $('form-force-change-pw').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('fpw-error', '');
      var pw1 = $('fpw-new-password').value;
      var pw2 = $('fpw-confirm-password').value;
      if (pw1 !== pw2) {
        setAlert('fpw-error', t('opMismatchErr'));
        return;
      }
      var btn = $('btn-submit-force-pw');
      btn.disabled = true;
      btn.classList.add('is-loading');
      try {
        await root.AppStore.changeOwnPassword(pw1);
        if (state.session && state.session.profile) {
          state.session.profile.must_change_password = false;
        }
        state.forcedPasswordLock = false;
        closeModal('modal-force-change-pw');
        showToast(t('forcePwUpdatedToast'), 'success');
        await switchView(state.session.profile.role === 'admin' ? 'admin' : 'staff-form');
      } catch (err) {
        setAlert('fpw-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
      }
    });

    $('btn-force-logout').addEventListener('click', async function () {
      closeModal('modal-force-change-pw');
      await handleLogout();
    });

    $('form-create-announcement').addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('ann-error', '');
      var btn = $('btn-publish-announcement');
      btn.disabled = true;
      btn.classList.add('is-loading');
      try {
        await root.AppStore.adminCreateAnnouncement({
          title: $('ann-title').value,
          level: $('ann-level').value,
          message: $('ann-message').value,
          expires_at: $('ann-expires-at').value,
          is_active: $('ann-active-check').checked
        }, state.session.profile.id);
        $('ann-title').value = '';
        $('ann-message').value = '';
        $('ann-expires-at').value = '';
        await loadAdminView();
        showToast(t('annPublishedToast'), 'success');
      } catch (err) {
        setAlert('ann-error', root.AppI18n.translateStoreError(err));
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
      }
    });

    $('admin-announcements-tbody').addEventListener('click', async function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.dataset.action;
      var annId = btn.dataset.annid;
      if (action === 'toggle-ann') {
        var nextActive = btn.dataset.nextactive === 'true';
        try {
          await root.AppStore.adminToggleAnnouncement(annId, nextActive);
          await loadAdminView();
          showToast(t('annUpdatedToast'), 'success');
        } catch (err) {
          showToast(root.AppI18n.translateStoreError(err), 'error');
        }
      } else if (action === 'delete-ann') {
        if (!root.confirm(t('annConfirmDelete'))) return;
        try {
          await root.AppStore.adminDeleteAnnouncement(annId);
          await loadAdminView();
          showToast(t('annDeletedToast'), 'success');
        } catch (err) {
          showToast(root.AppI18n.translateStoreError(err), 'error');
        }
      }
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.dataset.closeModal);
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop && backdrop.dataset.locked !== 'true') {
          backdrop.classList.add('hidden');
          if (backdrop.id === 'modal-detail') {
            state.detailModalUserId = null;
          }
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !state.forcedPasswordLock) {
        document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(function (m) {
          if (m.dataset.locked !== 'true') {
            m.classList.add('hidden');
          }
        });
      }
    });
  }

  async function bootstrap() {
    initStaticUI();
    await loadPublicAnnouncements();

    bindEvents();

    try {
      var session = await root.AppStore.getCurrentSession();
      state.session = session;
      if (session) {
        await switchView(session.profile.role === 'admin' ? 'admin' : 'staff-form');
      } else {
        await switchView('login');
      }
    } catch (err) {
      showToast(root.AppI18n.translateStoreError(err), 'error');
      await switchView('login');
    }
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(typeof globalThis !== 'undefined' ? globalThis : window);
