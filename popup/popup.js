// Chrome/Edge API compatibility
const api = globalThis.browser || globalThis.chrome;

// HTML escape utility
function esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }

// ============ Top 3-Scene Switching ============
document.querySelectorAll('.scene-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.scene-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.scene-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = document.getElementById(`scene-${btn.dataset.scene}`);
    if (panel) panel.classList.add('active');
  });
});

// ============ Sub-Tab Switching (inside 我的简历) ============
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
  });
});

// ============ Dynamic Entry Templates ============

const EDU_TEMPLATE = (idx) => `
  <div class="entry-card" data-entry-type="education" data-entry-index="${idx}">
    <div class="entry-card-header">
      <span class="entry-card-title"><span class="entry-card-num">${idx + 1}</span> 教育经历</span>
      <button class="btn-remove-entry" title="删除">&times;</button>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>学校</label>
        <input type="text" data-efield="school" placeholder="学校全称">
      </div>
      <div class="form-group">
        <label>学历</label>
        <select data-efield="degree">
          <option value="">请选择</option>
          <option value="高中">高中</option><option value="中专">中专</option>
          <option value="大专">大专</option><option value="本科">本科</option>
          <option value="硕士">硕士</option><option value="博士">博士</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>专业</label><input type="text" data-efield="major" placeholder="专业名称"></div>
      <div class="form-group form-sm"><label>GPA</label><input type="text" data-efield="gpa" placeholder="3.8/4.0"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>入学时间</label><input type="month" data-efield="startDate"></div>
      <div class="form-group"><label>毕业时间</label>
        <div class="date-with-present">
          <input type="month" data-efield="endDate" class="date-input">
          <label class="present-check"><input type="checkbox" data-present="endDate" class="chk-present"><span>至今</span></label>
        </div>
      </div>
    </div>
    <div class="form-group"><label>在校经历</label><textarea data-efield="description" rows="2" placeholder="奖学金、社团、项目等"></textarea></div>
    <div class="entry-custom-wrap">
      <div class="entry-custom-head">
        <span>自定义补充项（选填）</span>
        <button type="button" class="mini-btn btn-add-ecf">+ 添加字段</button>
      </div>
      <div class="ecf-list"></div>
    </div>
  </div>`;

const WORK_TEMPLATE = (idx) => `
  <div class="entry-card" data-entry-type="work" data-entry-index="${idx}">
    <div class="entry-card-header">
      <div class="entry-card-title"><span class="entry-card-num">${idx + 1}</span> 工作/实习经历</div>
      <div style="display:flex;align-items:center;gap:4px">
        <select data-efield="workType" class="entry-card-type">
          <option value="全职" class="entry-type-fulltime">全职</option>
          <option value="实习" class="entry-type-intern">实习</option>
          <option value="兼职">兼职</option>
        </select>
        <button class="btn-remove-entry" title="删除">&times;</button>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>公司</label><input type="text" data-efield="company" placeholder="公司名称"></div>
      <div class="form-group"><label>职位</label><input type="text" data-efield="jobTitle" placeholder="岗位名称"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>入职时间</label><input type="month" data-efield="startDate"></div>
      <div class="form-group"><label>离职时间</label>
        <div class="date-with-present">
          <input type="month" data-efield="endDate" class="date-input">
          <label class="present-check"><input type="checkbox" data-present="endDate" class="chk-present"><span>至今</span></label>
        </div>
      </div>
    </div>
    <div class="form-group"><label>工作描述</label><textarea data-efield="description" rows="3" placeholder="主要职责与成就"></textarea></div>
    <div class="entry-custom-wrap">
      <div class="entry-custom-head">
        <span>自定义补充项（如：汇报对象、核心业绩）</span>
        <button type="button" class="mini-btn btn-add-ecf">+ 添加字段</button>
      </div>
      <div class="ecf-list"></div>
    </div>
  </div>`;

const PROJECT_TEMPLATE = (idx) => `
  <div class="entry-card" data-entry-type="project" data-entry-index="${idx}">
    <div class="entry-card-header">
      <span class="entry-card-title"><span class="entry-card-num">${idx + 1}</span> 项目经历</span>
      <button class="btn-remove-entry" title="删除">&times;</button>
    </div>
    <div class="form-row">
      <div class="form-group"><label>项目名称</label><input type="text" data-efield="projectName" placeholder="项目名称"></div>
      <div class="form-group"><label>担任角色</label><input type="text" data-efield="role" placeholder="如：前端负责人"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>开始时间</label><input type="month" data-efield="startDate"></div>
      <div class="form-group"><label>结束时间</label>
        <div class="date-with-present">
          <input type="month" data-efield="endDate" class="date-input">
          <label class="present-check"><input type="checkbox" data-present="endDate" class="chk-present"><span>至今</span></label>
        </div>
      </div>
    </div>
    <div class="form-group"><label>项目描述</label><textarea data-efield="description" rows="3" placeholder="项目背景、技术栈、职责"></textarea></div>
    <div class="form-group"><label>项目链接</label><input type="url" data-efield="link" placeholder="https://"></div>
    <div class="entry-custom-wrap">
      <div class="entry-custom-head">
        <span>自定义补充项（如：项目最终结果、量化指标）</span>
        <button type="button" class="mini-btn btn-add-ecf">+ 添加字段</button>
      </div>
      <div class="ecf-list"></div>
    </div>
  </div>`;

const COMPETITION_TEMPLATE = (idx) => `
  <div class="entry-card" data-entry-type="competition" data-entry-index="${idx}">
    <div class="entry-card-header">
      <span class="entry-card-title"><span class="entry-card-num">${idx + 1}</span> 竞赛/荣誉</span>
      <button class="btn-remove-entry" title="删除">&times;</button>
    </div>
    <div class="form-row">
      <div class="form-group"><label>竞赛/荣誉名称</label><input type="text" data-efield="competitionName" placeholder="如：ACM区域赛金奖"></div>
      <div class="form-group">
        <label>获奖等级</label>
        <select data-efield="awardLevel">
          <option value="">请选择</option>
          <option value="国家级">国家级</option><option value="省级">省级</option>
          <option value="市级">市级</option><option value="区级">区级</option>
          <option value="校级">校级</option><option value="院级">院级</option>
          <option value="一等奖">一等奖</option><option value="二等奖">二等奖</option>
          <option value="三等奖">三等奖</option><option value="金奖">金奖</option>
          <option value="银奖">银奖</option><option value="铜奖">铜奖</option>
          <option value="优秀奖">优秀奖</option><option value="特等奖">特等奖</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>获奖时间</label><input type="month" data-efield="awardDate"></div>
      <div class="form-group"><label>颁发机构</label><input type="text" data-efield="issuer" placeholder="如：中国计算机学会"></div>
    </div>
    <div class="form-group"><label>描述</label><textarea data-efield="description" rows="2" placeholder="竞赛内容、个人贡献等"></textarea></div>
  </div>`;

const CERT_TEMPLATE = (idx) => `
  <div class="entry-card" data-entry-type="cert" data-entry-index="${idx}">
    <div class="entry-card-header">
      <span class="entry-card-title"><span class="entry-card-num">${idx + 1}</span> 证书/资质</span>
      <button class="btn-remove-entry" title="删除">&times;</button>
    </div>
    <div class="form-row">
      <div class="form-group"><label>证书名称</label><input type="text" data-efield="certName" placeholder="如：软件设计师、驾照C1"></div>
      <div class="form-group"><label>获取时间</label><input type="month" data-efield="certDate"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>颁发机构</label><input type="text" data-efield="certIssuer" placeholder="如：工信部"></div>
      <div class="form-group"><label>证书编号</label><input type="text" data-efield="certNo" placeholder="选填"></div>
    </div>
  </div>`;

function appendEntryCustomRow(card, label = '', value = '') {
  const list = card.querySelector('.ecf-list');
  if (!list) return;
  const row = document.createElement('div');
  row.className = 'entry-custom-row';
  row.innerHTML = `
    <input type="text" data-ecf-label placeholder="字段名(如:最终结果)" value="${esc(label)}">
    <input type="text" data-ecf-value placeholder="填写内容" value="${esc(value)}">
    <button type="button" class="btn-icon-del btn-del-ecf" title="移除">&times;</button>
  `;
  row.querySelector('.btn-del-ecf').addEventListener('click', () => {
    row.remove();
    persistCurrentResume();
  });
  list.appendChild(row);
}

function appendGlobalCustomRow(label = '', value = '') {
  const list = document.getElementById('globalCustomFieldsList');
  const emptyHint = document.getElementById('globalCustomEmpty');
  if (!list) return;
  if (emptyHint) emptyHint.classList.add('hidden');
  const row = document.createElement('div');
  row.className = 'custom-field-row';
  row.innerHTML = `
    <input type="text" data-cf-label placeholder="字段名(如:小红书账号)" value="${esc(label)}">
    <input type="text" data-cf-value placeholder="填写内容" value="${esc(value)}">
    <button type="button" class="btn-icon-del btn-del-cf" title="移除">&times;</button>
  `;
  row.querySelector('.btn-del-cf').addEventListener('click', () => {
    row.remove();
    if (emptyHint && list.children.length === 0) emptyHint.classList.remove('hidden');
    persistCurrentResume();
  });
  list.appendChild(row);
}

const btnAddGlobalCF = document.getElementById('btnAddGlobalCustomField');
if (btnAddGlobalCF) {
  btnAddGlobalCF.addEventListener('click', () => {
    appendGlobalCustomRow('', '');
  });
}

// ============ Entry Management ============
function addEntry(listId, template) {
  const list = document.getElementById(listId);
  const count = list.children.length;
  const div = document.createElement('div');
  div.innerHTML = template(count);
  const card = div.firstElementChild;
  list.appendChild(card);

  card.querySelector('.btn-remove-entry').addEventListener('click', () => {
    card.style.animation = 'fadeOut 0.2s ease';
    setTimeout(() => {
      card.remove();
      renumberEntries(listId);
      persistCurrentResume();
    }, 200);
  });

  const addEcfBtn = card.querySelector('.btn-add-ecf');
  if (addEcfBtn) {
    addEcfBtn.addEventListener('click', () => appendEntryCustomRow(card, '', ''));
  }

  // "至今" checkbox toggle
  card.querySelectorAll('.chk-present').forEach(chk => {
    chk.addEventListener('change', () => {
      const dateInput = chk.closest('.date-with-present').querySelector('.date-input');
      if (chk.checked) {
        dateInput.classList.add('is-present');
        dateInput.value = '';
      } else {
        dateInput.classList.remove('is-present');
      }
    });
  });

  // Auto-scroll to new card
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  return card;
}

function renumberEntries(listId) {
  const list = document.getElementById(listId);
  Array.from(list.children).forEach((card, i) => {
    card.dataset.entryIndex = i;
    const num = card.querySelector('.entry-card-num');
    if (num) num.textContent = i + 1;
  });
}

document.getElementById('addEdu').addEventListener('click', () => addEntry('eduList', EDU_TEMPLATE));
document.getElementById('addWork').addEventListener('click', () => addEntry('workList', WORK_TEMPLATE));
document.getElementById('addProject').addEventListener('click', () => addEntry('projectList', PROJECT_TEMPLATE));
document.getElementById('addCompetition').addEventListener('click', () => addEntry('competitionList', COMPETITION_TEMPLATE));
document.getElementById('addCert').addEventListener('click', () => addEntry('certList', CERT_TEMPLATE));

// Add fadeOut animation
const style = document.createElement('style');
style.textContent = '@keyframes fadeOut { to { opacity:0; transform:translateY(-8px); } }';
document.head.appendChild(style);

// ============ Data Collection & Loading ============
function collectEntryFromCard(card) {
  const entry = {};
  card.querySelectorAll('[data-efield]').forEach(el => {
    const val = el.value.trim();
    if (val) entry[el.dataset.efield] = val;
  });
  // "至今" checkbox overrides endDate
  const presentChk = card.querySelector('.chk-present');
  if (presentChk && presentChk.checked) entry.endDate = '至今';
  // Entry-level custom fields
  const ecf = [];
  card.querySelectorAll('.entry-custom-row').forEach(row => {
    const lbl = row.querySelector('[data-ecf-label]')?.value.trim();
    const val = row.querySelector('[data-ecf-value]')?.value.trim();
    if (lbl && val) ecf.push({ label: lbl, value: val });
  });
  if (ecf.length > 0) entry.customFields = ecf;
  return entry;
}

function collectData() {
  const data = {};

  // Basic fields (data-field)
  document.querySelectorAll('[data-field]').forEach(el => {
    const val = el.value.trim();
    if (val) data[el.dataset.field] = val;
  });

  // Global custom fields
  const cfList = [];
  document.querySelectorAll('#globalCustomFieldsList .custom-field-row').forEach(row => {
    const lbl = row.querySelector('[data-cf-label]')?.value.trim();
    const val = row.querySelector('[data-cf-value]')?.value.trim();
    if (lbl && val) cfList.push({ label: lbl, value: val });
  });
  if (cfList.length > 0) data.customFields = cfList;

  const listMap = {
    educations: 'eduList', works: 'workList', projects: 'projectList',
    competitions: 'competitionList', certificates: 'certList',
  };
  for (const [key, listId] of Object.entries(listMap)) {
    data[key] = [];
    document.querySelectorAll(`#${listId} .entry-card`).forEach(card => {
      const entry = collectEntryFromCard(card);
      if (Object.keys(entry).length > 0) data[key].push(entry);
    });
  }

  return data;
}

function loadData(data) {
  const d = data || {};
  // Basic fields
  document.querySelectorAll('[data-field]').forEach(el => {
    const val = d[el.dataset.field];
    if (val) {
      el.value = val;
      el.classList.add('has-value');
    } else {
      el.value = '';
      el.classList.remove('has-value');
    }
  });

  // Global custom fields
  const gcfWrap = document.getElementById('globalCustomFieldsList');
  const gcfEmpty = document.getElementById('globalCustomEmpty');
  if (gcfWrap) {
    gcfWrap.innerHTML = '';
    const cfs = Array.isArray(d.customFields) ? d.customFields : [];
    cfs.forEach(item => appendGlobalCustomRow(item.label || '', item.value || ''));
    if (gcfEmpty) gcfEmpty.classList.toggle('hidden', cfs.length > 0);
  }

  // Helper: load entries into a list with "至今" & customFields support
  function loadEntries(listId, template, entries) {
    document.getElementById(listId).innerHTML = '';
    if (!entries || entries.length === 0) return;
    entries.forEach(entry => {
      const card = addEntry(listId, template);
      card.querySelectorAll('[data-efield]').forEach(el => {
        const field = el.dataset.efield;
        const val = entry[field];
        if (field === 'endDate' && val === '至今') {
          const chk = card.querySelector('.chk-present');
          if (chk) {
            chk.checked = true;
            el.classList.add('is-present');
          }
        } else if (val) {
          el.value = val;
        }
      });
      if (Array.isArray(entry.customFields)) {
        entry.customFields.forEach(cf => appendEntryCustomRow(card, cf.label || '', cf.value || ''));
      }
    });
  }

  loadEntries('eduList', EDU_TEMPLATE, d.educations);
  loadEntries('workList', WORK_TEMPLATE, d.works);
  loadEntries('projectList', PROJECT_TEMPLATE, d.projects);
  loadEntries('competitionList', COMPETITION_TEMPLATE, d.competitions);
  loadEntries('certList', CERT_TEMPLATE, d.certificates);
}

// ============ ID Card → Birthday/Gender Inference ============
function parseIdCard(idCard) {
  if (!idCard || idCard.length !== 18) return null;
  const info = {};
  // Birthday: positions 6-13 (YYYYMMDD)
  const y = idCard.substring(6, 10), m = idCard.substring(10, 12), d = idCard.substring(12, 14);
  if (+y >= 1900 && +y <= 2100 && +m >= 1 && +m <= 12 && +d >= 1 && +d <= 31) {
    info.birthday = `${y}-${m}-${d}`;
  }
  // Gender: position 16 (odd=male, even=female)
  const genderCode = parseInt(idCard.charAt(16), 10);
  if (!isNaN(genderCode)) info.gender = genderCode % 2 === 1 ? '男' : '女';
  // Province from first 2 digits
  const provinceMap = {
    '11':'北京','12':'天津','13':'河北','14':'山西','15':'内蒙古',
    '21':'辽宁','22':'吉林','23':'黑龙江','31':'上海','32':'江苏',
    '33':'浙江','34':'安徽','35':'福建','36':'江西','37':'山东',
    '41':'河南','42':'湖北','43':'湖南','44':'广东','45':'广西',
    '46':'海南','50':'重庆','51':'四川','52':'贵州','53':'云南',
    '54':'西藏','61':'陕西','62':'甘肃','63':'青海','64':'宁夏','65':'新疆',
    '71':'台湾','81':'香港','82':'澳门',
  };
  const prov = provinceMap[idCard.substring(0, 2)];
  if (prov) info.province = prov;
  return info;
}

// Listen for ID card input and auto-fill birthday/gender
const idCardInput = document.querySelector('[data-field="idCard"]');
if (idCardInput) {
  idCardInput.addEventListener('input', () => {
    const val = idCardInput.value.trim();
    if (val.length === 18) {
      const info = parseIdCard(val);
      if (!info) return;
      const bdField = document.querySelector('[data-field="birthday"]');
      const genderField = document.querySelector('[data-field="gender"]');
      const hometownField = document.querySelector('[data-field="hometown"]');
      const hukouField = document.querySelector('[data-field="hukou"]');
      if (info.birthday && bdField && !bdField.value) {
        bdField.value = info.birthday;
        bdField.classList.add('has-value');
        bdField.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (info.gender && genderField && !genderField.value) {
        genderField.value = info.gender;
        genderField.classList.add('has-value');
        genderField.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (info.province) {
        if (hometownField && !hometownField.value) {
          hometownField.value = info.province;
          hometownField.classList.add('has-value');
        }
        if (hukouField && !hukouField.value) {
          hukouField.value = info.province;
          hukouField.classList.add('has-value');
        }
      }
    }
  });
}

const AI_CLIENT = globalThis.__RF_AI_CLIENT__;
let _resumeProfiles = [];
let _activeResumeProfileId = 'default';
let _currentFillMode = 'hybrid';

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function renderTopProfileBar() {
  const html = _resumeProfiles
    .map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`)
    .join('');
  ['fillProfileSelect', 'resumeProfileSelect'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    sel.innerHTML = html;
    sel.value = _activeResumeProfileId;
  });
}

function setAutoSaveStatus(saving) {
  const badge = document.getElementById('autoSaveBadge');
  if (!badge) return;
  badge.textContent = saving ? '保存中...' : '已自动保存';
  badge.classList.toggle('saving', !!saving);
}

function persistCurrentResume(cb) {
  setAutoSaveStatus(true);
  const data = collectData();
  const idx = _resumeProfiles.findIndex(p => p.id === _activeResumeProfileId);
  if (idx >= 0) {
    _resumeProfiles[idx].data = data;
    _resumeProfiles[idx].updatedAt = Date.now();
  } else {
    _resumeProfiles.unshift({ id: _activeResumeProfileId, name: '默认简历', data, updatedAt: Date.now() });
  }
  api.storage.local.set(
    {
      resumeData: data,
      resumeProfilesV2: _resumeProfiles,
      activeResumeProfileId: _activeResumeProfileId,
    },
    () => {
      setAutoSaveStatus(false);
      cb && cb(data);
    }
  );
}

function initResumeProfiles() {
  api.storage.local.get(['resumeProfilesV2', 'activeResumeProfileId', 'resumeData', 'resumeProfiles'], (res) => {
    let profiles = Array.isArray(res.resumeProfilesV2) ? res.resumeProfilesV2 : [];
    if (profiles.length === 0) {
      profiles = [{
        id: 'default',
        name: '默认简历',
        data: res.resumeData || {},
        updatedAt: Date.now(),
      }];
      if (Array.isArray(res.resumeProfiles)) {
        res.resumeProfiles.forEach((legacy) => {
          if (legacy && legacy.data) {
            profiles.push({
              id: genId('prof'),
              name: legacy.name || '导入简历',
              data: legacy.data,
              updatedAt: legacy.savedAt || Date.now(),
            });
          }
        });
      }
      api.storage.local.set({ resumeProfilesV2: profiles, activeResumeProfileId: 'default' });
    }
    _resumeProfiles = profiles;
    const validActive = profiles.find(p => p.id === res.activeResumeProfileId);
    _activeResumeProfileId = validActive ? validActive.id : profiles[0].id;
    renderTopProfileBar();
    const activeObj = profiles.find(p => p.id === _activeResumeProfileId);
    loadData((activeObj && activeObj.data) || res.resumeData || {});
  });
}

function switchActiveProfile(newId) {
  if (!newId || newId === _activeResumeProfileId) return;
  persistCurrentResume(() => {
    _activeResumeProfileId = newId;
    const target = _resumeProfiles.find(p => p.id === _activeResumeProfileId);
    const nextData = (target && target.data) || {};
    loadData(nextData);
    renderTopProfileBar();
    api.storage.local.set({ activeResumeProfileId: _activeResumeProfileId, resumeData: nextData });
    showToast(`已切换至「${target ? target.name : '简历'}」`);
  });
}

// Bidirectional profile selectors (Scene 1 & Scene 2)
document.getElementById('fillProfileSelect').addEventListener('change', (e) => switchActiveProfile(e.target.value));
document.getElementById('resumeProfileSelect').addEventListener('change', (e) => switchActiveProfile(e.target.value));

// More menu popover inside 我的简历
const resumeMoreBtn = document.getElementById('btnResumeMore');
const resumeMoreMenu = document.getElementById('resumeMoreMenu');
if (resumeMoreBtn && resumeMoreMenu) {
  resumeMoreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resumeMoreMenu.classList.toggle('hidden');
  });
  resumeMoreMenu.addEventListener('click', () => {
    resumeMoreMenu.classList.add('hidden');
  });
  document.addEventListener('click', () => {
    resumeMoreMenu.classList.add('hidden');
  });
}

document.getElementById('btnNewProfile').addEventListener('click', () => {
  const name = prompt('请输入新简历档案名称（如：英文简历 / 算法岗）：', `简历版本 ${_resumeProfiles.length + 1}`);
  if (!name || !name.trim()) return;
  persistCurrentResume(() => {
    const id = genId('prof');
    const entry = { id, name: name.trim(), data: {}, updatedAt: Date.now() };
    _resumeProfiles.push(entry);
    _activeResumeProfileId = id;
    loadData({});
    renderTopProfileBar();
    api.storage.local.set({ resumeProfilesV2: _resumeProfiles, activeResumeProfileId: id, resumeData: {} });
    showToast(`已新建「${entry.name}」`);
  });
});

document.getElementById('btnDupProfile').addEventListener('click', () => {
  const cur = _resumeProfiles.find(p => p.id === _activeResumeProfileId);
  const baseName = cur ? cur.name : '简历';
  const name = prompt('请输入复制后的档案名称：', `${baseName} (副本)`);
  if (!name || !name.trim()) return;
  persistCurrentResume((curData) => {
    const id = genId('prof');
    const copyData = JSON.parse(JSON.stringify(curData || {}));
    const entry = { id, name: name.trim(), data: copyData, updatedAt: Date.now() };
    _resumeProfiles.push(entry);
    _activeResumeProfileId = id;
    renderTopProfileBar();
    api.storage.local.set({ resumeProfilesV2: _resumeProfiles, activeResumeProfileId: id, resumeData: copyData });
    showToast(`已复制为「${entry.name}」`);
  });
});

document.getElementById('btnRenameProfile').addEventListener('click', () => {
  const cur = _resumeProfiles.find(p => p.id === _activeResumeProfileId);
  if (!cur) return;
  const name = prompt('请输入新的档案名称：', cur.name);
  if (!name || !name.trim()) return;
  cur.name = name.trim();
  cur.updatedAt = Date.now();
  renderTopProfileBar();
  api.storage.local.set({ resumeProfilesV2: _resumeProfiles });
  showToast('已重命名');
});

document.getElementById('btnDelProfile').addEventListener('click', () => {
  if (_resumeProfiles.length <= 1) {
    showToast('至少保留一份简历档案', 'error');
    return;
  }
  const cur = _resumeProfiles.find(p => p.id === _activeResumeProfileId);
  if (!cur || !confirm(`确定删除档案「${cur.name}」？`)) return;
  _resumeProfiles = _resumeProfiles.filter(p => p.id !== cur.id);
  _activeResumeProfileId = _resumeProfiles[0].id;
  const nextData = _resumeProfiles[0].data || {};
  loadData(nextData);
  renderTopProfileBar();
  api.storage.local.set({
    resumeProfilesV2: _resumeProfiles,
    activeResumeProfileId: _activeResumeProfileId,
    resumeData: nextData,
  });
  showToast(`已删除「${cur.name}」`);
});

// Auto-detect filled fields + auto-save with debounce
let autoSaveTimer = null;
function isTrackedFormEl(el) {
  if (!el || !el.dataset) return false;
  return !!(el.dataset.field || el.dataset.efield || el.dataset.cfLabel !== undefined || el.dataset.cfValue !== undefined || el.dataset.ecfLabel !== undefined || el.dataset.ecfValue !== undefined);
}
document.addEventListener('input', (e) => {
  if (isTrackedFormEl(e.target)) {
    e.target.classList.toggle('has-value', e.target.value.trim() !== '');
    setAutoSaveStatus(true);
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => persistCurrentResume(), 900);
  }
});
document.addEventListener('change', (e) => {
  if (isTrackedFormEl(e.target)) {
    e.target.classList.toggle('has-value', e.target.value.trim() !== '');
    persistCurrentResume();
  }
});

initResumeProfiles();

// ============ Fill Strategy Controls (隐私保护模式 & 复杂页面深度识别) ============
function applyFillModeUI(mode) {
  _currentFillMode = mode === 'pure_ai' ? 'pure_ai' : 'hybrid';
  const deepChk = document.getElementById('deepAiModeToggle');
  if (deepChk) deepChk.checked = _currentFillMode === 'pure_ai';
}

function loadModeAndPiiControls() {
  api.storage.local.get('llmSettings', (r) => {
    const s = (r && r.llmSettings) || {};
    applyFillModeUI(s.fillMode || 'hybrid');
    const piiChk = document.getElementById('piiMaskToggle');
    if (piiChk) piiChk.checked = s.piiMaskingEnabled !== false;
  });
}

document.getElementById('deepAiModeToggle').addEventListener('change', (e) => {
  const mode = e.target.checked ? 'pure_ai' : 'hybrid';
  applyFillModeUI(mode);
  api.storage.local.get('llmSettings', (r) => {
    const s = (r && r.llmSettings) || {};
    s.fillMode = _currentFillMode;
    api.storage.local.set({ llmSettings: s });
    showToast(_currentFillMode === 'pure_ai' ? '已开启：复杂页面深度识别' : '已切换：常规快速识别');
  });
});

document.getElementById('piiMaskToggle').addEventListener('change', (e) => {
  api.storage.local.get('llmSettings', (r) => {
    const s = (r && r.llmSettings) || {};
    s.piiMaskingEnabled = e.target.checked;
    api.storage.local.set({ llmSettings: s });
    showToast(e.target.checked ? '已开启隐私保护模式' : '已关闭隐私保护模式');
  });
});

loadModeAndPiiControls();

// ============ Fill Feedback Area (网申填表结果反馈区) ============
function renderFillFeedback(report) {
  const card = document.getElementById('fillFeedbackCard');
  if (!card) return;
  if (!report) {
    card.innerHTML = `
      <div class="feedback-head"><span class="feedback-title">填写结果反馈</span></div>
      <p class="feedback-idle">打开目标公司网申页面后点击上方「一键填写当前页面」，此处将实时显示已填字段统计与待核对清单。</p>
    `;
    return;
  }

  const okCount = report.okCount || 0;
  const llmItems = Array.isArray(report.llmItems) ? report.llmItems : [];
  const unmatched = Array.isArray(report.unmatched) ? report.unmatched : [];
  const total = report.totalFilled || (okCount + llmItems.length);

  let html = `
    <div class="feedback-head">
      <span class="feedback-title">填写结果反馈 · 共填入 ${total} 项</span>
    </div>
    <div class="feedback-stats">
      <span class="stat-pill stat-ok">已确认 ${okCount}</span>
      <span class="stat-pill stat-warn">需核对 ${llmItems.length}</span>
      <span class="stat-pill stat-miss">未匹配 ${unmatched.length}</span>
    </div>
  `;

  if (report.aiError) {
    html += `<p style="font-size:11px;color:var(--danger);margin-bottom:6px">提示：${esc(report.aiError)}</p>`;
  }

  if (llmItems.length > 0) {
    html += `<div class="feedback-subhead">AI 推理 / 草拟，建议点击定位核对（${llmItems.length}）</div><div class="feedback-list">`;
    llmItems.forEach((it) => {
      html += `<div class="feedback-item" data-bucket="llm" data-idx="${it.idx}">
        <span class="feedback-item-left"><span style="color:var(--warning)">●</span><span class="feedback-item-label">${esc(it.label)}</span></span>
        <span class="feedback-go">定位 →</span>
      </div>`;
    });
    html += `</div>`;
  }

  if (unmatched.length > 0) {
    html += `<div class="feedback-subhead">未匹配字段，需手动补充（${unmatched.length}）</div><div class="feedback-list">`;
    unmatched.forEach((u) => {
      html += `<div class="feedback-item" data-bucket="unmatched" data-idx="${u.idx}">
        <span class="feedback-item-left"><span style="color:var(--danger)">●</span><span class="feedback-item-label">${esc(u.label)}</span></span>
        <span class="feedback-go">定位 →</span>
      </div>`;
    });
    html += `</div>`;
  }

  if (llmItems.length === 0 && unmatched.length === 0 && total > 0) {
    html += `<p class="feedback-idle" style="color:var(--success)">全部可见表单字段已自动填入，请确认无误后手动点击官网提交按钮。</p>`;
  }

  card.innerHTML = html;
  card.querySelectorAll('.feedback-item').forEach((row) => {
    row.addEventListener('click', async () => {
      try {
        const [tab] = await api.tabs.query({ active: true, currentWindow: true });
        if (!tab) return;
        api.tabs.sendMessage(tab.id, {
          action: 'focusReportField',
          bucket: row.dataset.bucket,
          idx: parseInt(row.dataset.idx, 10),
        });
      } catch (e) {}
    });
  });
}

// ============ Toast ============
let toastTimer = null;
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  void toast.offsetWidth;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 2200);
}

// ============ Scan ============
document.getElementById('btnScan').addEventListener('click', async () => {
  const btn = document.getElementById('btnScan');
  btn.classList.add('loading');
  const done = () => btn.classList.remove('loading');
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    if (!tab) { done(); showToast('无法获取标签页', 'error'); return; }
    try { await api.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['content/adapters.js', 'content/primitives.js', 'content/content.js'] }); } catch(e) {}
    api.tabs.sendMessage(tab.id, { action: 'scanForm' }, (response) => {
      done();
      if (api.runtime.lastError || !response) { showToast('扫描失败，请刷新页面后重试', 'error'); return; }
      const panel = document.getElementById('scanResult');
      const count = document.getElementById('scanCount');
      const list = document.getElementById('scanList');
      if (response.fields && response.fields.length > 0) {
        count.textContent = response.fields.length;
        list.innerHTML = response.fields.map(f => {
          return `<span class="scan-tag ${f.matched ? '' : 'unmatched'}" title="${esc(f.identifier)}">${esc(f.label)}</span>`;
        }).join('');
        panel.classList.remove('hidden');
      } else {
        showToast('未检测到表单字段', 'info');
      }
    });
  } catch (err) { done(); showToast('扫描失败', 'error'); }
});
document.getElementById('closeScan').addEventListener('click', () => {
  document.getElementById('scanResult').classList.add('hidden');
});

// ============ Undo (hidden until after fill) ============
document.getElementById('btnUndo').addEventListener('click', async () => {
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    if (!tab) { showToast('无法获取标签页', 'error'); return; }
    api.tabs.sendMessage(tab.id, { action: 'undoFill' }, (response) => {
      if (api.runtime.lastError || !response) {
        showToast('当前页面暂无可撤销的填写记录', 'info');
        return;
      }
      document.getElementById('btnUndo').classList.add('hidden');
      renderFillFeedback(null);
      if (response.reverted > 0) {
        showToast(`已撤销 ${response.reverted} 个字段`, 'success');
      } else {
        showToast('暂无可撤销的填写记录', 'info');
      }
    });
  } catch (err) {
    showToast('撤销失败', 'error');
  }
});

// ============ Fill ============
document.getElementById('btnFill').addEventListener('click', async () => {
  const data = collectData();
  const arrayKeys = ['educations','works','projects','competitions','certificates','customFields'];
  const hasBasicData = Object.keys(data).some(k => !arrayKeys.includes(k));
  const hasEntries = arrayKeys.some(k => data[k]?.length > 0);
  if (!hasBasicData && !hasEntries) { showToast('请先在「我的简历」导入或填写信息', 'error'); return; }

  if (_currentFillMode === 'pure_ai') {
    const store = await new Promise(res => api.storage.local.get(['apiProfiles', 'activeApiProfileId', 'llmSettings'], res));
    const prof = AI_CLIENT ? AI_CLIENT.getActiveProfileFromStorage(store) : null;
    let usable = false;
    try {
      const cfg = prof && AI_CLIENT.resolveProfile(prof);
      usable = !!(cfg && cfg.baseUrl && (cfg.apiKey || cfg.allowEmptyKey));
    } catch (e) {}
    if (!usable) {
      showToast('复杂页面深度识别需先配置 AI 接口', 'error');
      openSettingsDrawer();
      return;
    }
  }

  const btn = document.getElementById('btnFill');
  btn.classList.add('loading');
  const done = () => btn.classList.remove('loading');
  persistCurrentResume();

  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    if (!tab) { done(); showToast('无法获取标签页', 'error'); return; }
    try { await api.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['content/adapters.js', 'content/primitives.js', 'content/content.js'] }); } catch(e) {}

    api.tabs.sendMessage(tab.id, { action: 'fillForm', data, fillMode: _currentFillMode }, (response) => {
      done();
      if (api.runtime.lastError) { showToast('填写失败，请刷新页面后重试', 'error'); return; }
      if (response && response.report) {
        renderFillFeedback(response.report);
      }
      if (response && response.success) {
        document.getElementById('btnUndo').classList.remove('hidden');
        showToast(`已填写 ${response.filledCount} 个字段`, 'success');
        const recordBtn = document.getElementById('btnRecord');
        recordBtn.style.animation = 'pulse 0.5s ease 2';
        setTimeout(() => recordBtn.style.animation = '', 1200);
      } else {
        showToast('未找到匹配字段，可尝试开启「复杂页面深度识别」', 'info');
      }
    });
  } catch (err) { done(); showToast('填写失败', 'error'); }
});

// ============ Clear ============
document.getElementById('btnClear').addEventListener('click', () => {
  if (!confirm('确定清除当前档案所有数据？')) return;
  loadData({});
  persistCurrentResume(() => showToast('当前档案已清空'));
});

// ============ Import / Export ============
document.getElementById('btnExport').addEventListener('click', () => {
  const data = collectData();
  if (Object.keys(data).length === 0) { showToast('暂无数据', 'info'); return; }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resume-data-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('数据已导出');
});

// ============ Application History ============
let historyData = [];

function loadHistory() {
  api.storage.local.get('applicationHistory', (result) => {
    historyData = result.applicationHistory || [];
    renderHistory();
  });
}

function saveHistory() {
  api.storage.local.set({ applicationHistory: historyData });
}

function renderHistory(filter = 'all') {
  const list = document.getElementById('historyList');
  const empty = document.getElementById('historyEmpty');
  const tableWrap = document.getElementById('historyTableWrap');
  const countEl = document.getElementById('historyCount');

  const filtered = filter === 'all' ? historyData : historyData.filter(h => h.status === filter);
  countEl.textContent = historyData.length;

  if (filtered.length === 0) {
    list.innerHTML = '';
    tableWrap.style.display = 'none';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  tableWrap.style.display = 'block';

  list.innerHTML = filtered.map((item) => {
    const idx = historyData.indexOf(item);
    const date = new Date(item.date).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
    const safeCompany = (item.company || '未知').replace(/</g, '&lt;');
    const safeJob = (item.job || '').replace(/</g, '&lt;');
    const safeNote = (item.note || '').replace(/</g, '&lt;');
    const safeUrl = (item.url || '').replace(/</g, '&lt;');
    return `<tr data-idx="${idx}">
      <td class="td-company">
        <div class="td-company-name" title="${safeUrl}">${safeCompany}</div>
        ${safeJob ? `<div class="td-job">${safeJob}</div>` : ''}
      </td>
      <td class="td-date">${date}</td>
      <td><button class="history-status" data-status="${item.status}" data-idx="${idx}">${item.status}</button></td>
      <td class="td-note"><input class="note-input" data-idx="${idx}" value="${safeNote}" placeholder="添加备注..." maxlength="50"></td>
      <td><button class="history-delete" data-idx="${idx}" title="删除">&times;</button></td>
    </tr>`;
  }).join('');
}

// Status cycle on click
const STATUS_CYCLE = ['已投递', '已面试', '已录用', '已拒绝', '待投递'];

document.getElementById('historyList').addEventListener('click', (e) => {
  const statusBtn = e.target.closest('.history-status');
  if (statusBtn) {
    const idx = parseInt(statusBtn.dataset.idx);
    const cur = historyData[idx].status;
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(cur) + 1) % STATUS_CYCLE.length];
    historyData[idx].status = next;
    saveHistory();
    renderHistory(document.getElementById('historyFilter').value);
    return;
  }
  const delBtn = e.target.closest('.history-delete');
  if (delBtn) {
    const idx = parseInt(delBtn.dataset.idx);
    historyData.splice(idx, 1);
    saveHistory();
    renderHistory(document.getElementById('historyFilter').value);
  }
});

// Note inline editing
document.getElementById('historyList').addEventListener('input', (e) => {
  if (e.target.classList.contains('note-input')) {
    const idx = parseInt(e.target.dataset.idx);
    historyData[idx].note = e.target.value;
    saveHistory();
  }
});

// Export history as CSV
document.getElementById('exportHistory').addEventListener('click', () => {
  if (historyData.length === 0) { showToast('暂无记录可导出', 'info'); return; }
  const header = '公司,职位,日期,状态,备注,链接\n';
  const rows = historyData.map(h => {
    const date = new Date(h.date).toLocaleDateString('zh-CN');
    return [h.company, h.job, date, h.status, h.note || '', h.url || '']
      .map(v => `"${(v || '').replace(/"/g, '""')}"`)
      .join(',');
  }).join('\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + header + rows], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `投递记录_${new Date().toISOString().slice(0,10)}.csv`;
  a.click(); URL.revokeObjectURL(url);
  showToast('已导出CSV文件');
});

document.getElementById('historyFilter').addEventListener('change', (e) => {
  renderHistory(e.target.value);
});

// Record current page
document.getElementById('btnRecord').addEventListener('click', async () => {
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    if (!tab) { showToast('无法获取页面信息', 'error'); return; }

    const url = tab.url || '';

    // Check for duplicate (same URL within last hour)
    const oneHourAgo = Date.now() - 3600000;
    const dup = historyData.find(h => h.url === url && h.date > oneHourAgo);
    if (dup) {
      showToast('该页面已记录过', 'info');
      return;
    }

    // Inject content script and extract page info
    let company = '', job = '';
    try {
      await api.scripting.executeScript({ target: { tabId: tab.id }, files: ['content/adapters.js', 'content/primitives.js', 'content/content.js'] });
    } catch(e) {}

    const pageInfo = await new Promise((resolve) => {
      api.tabs.sendMessage(tab.id, { action: 'extractPageInfo' }, (response) => {
        if (api.runtime.lastError || !response || !response.success) {
          resolve(null);
        } else {
          resolve(response.info);
        }
      });
    });

    if (pageInfo) {
      company = pageInfo.company;
      job = pageInfo.job;
    }

    // Fallback: parse from tab title
    if (!company && !job) {
      const title = tab.title || '';
      const parts = title.split(/[-–—|_]/);
      if (parts.length >= 2) {
        job = parts[0].trim().substring(0, 40);
        company = parts[1].trim().substring(0, 40);
      } else {
        company = title.substring(0, 40);
      }
    }

    historyData.unshift({
      company: company || '未知公司',
      job, url,
      date: Date.now(),
      status: '已投递',
      note: ''
    });
    saveHistory();
    renderHistory();
    showToast('已记录投递');

    // Switch to history scene
    document.querySelectorAll('.scene-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.scene-panel').forEach(p => p.classList.remove('active'));
    document.querySelector('.scene-tab[data-scene="history"]').classList.add('active');
    document.getElementById('scene-history').classList.add('active');
  } catch (err) { showToast('记录失败', 'error'); }
});

// Add history manually
document.getElementById('addHistory').addEventListener('click', async () => {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true }).catch(() => [null]);
  const company = prompt('公司名称：');
  if (!company) return;
  const job = prompt('投递职位（可选）：') || '';

  historyData.unshift({
    company: company.substring(0, 30),
    job: job.substring(0, 30),
    url: tab?.url || '',
    date: Date.now(),
    status: '已投递',
    note: ''
  });
  saveHistory();
  renderHistory();
  showToast('已添加记录');
});

loadHistory();

// ============ Sync & Detection Settings ============
function toggleSyncUI() {
  const type = document.getElementById('syncType').value;
  document.getElementById('bitableConfig').classList.toggle('hidden', type !== 'feishu_bitable');
  document.getElementById('wecomSheetConfig').classList.toggle('hidden', type !== 'wecom_sheet');
  document.getElementById('webhookConfig').classList.toggle('hidden', type === 'feishu_bitable' || type === 'wecom_sheet');
}

function loadSyncSettings() {
  api.storage.local.get(['syncSettings', 'submitKeywords'], (result) => {
    const s = result.syncSettings || {};
    document.getElementById('syncType').value = s.type || 'feishu_bitable';
    document.getElementById('syncWebhookUrl').value = s.webhookUrl || '';
    document.getElementById('syncEnabled').checked = !!s.enabled;
    document.getElementById('feishuAppId').value = s.feishuAppId || '';
    document.getElementById('feishuAppSecret').value = s.feishuAppSecret || '';
    document.getElementById('feishuBitableUrl').value = s.feishuBitableUrl || '';
    document.getElementById('wecomCorpId').value = s.wecomCorpId || '';
    document.getElementById('wecomCorpSecret').value = s.wecomCorpSecret || '';
    document.getElementById('wecomDocUrl').value = s.wecomDocUrl || '';
    document.getElementById('wecomSheetId').value = s.wecomSheetId || '';
    document.getElementById('customSubmitKeywords').value = (result.submitKeywords || []).join(',');
    toggleSyncUI();
  });
}

function saveSyncSettings() {
  // Read existing settings first to preserve table IDs etc.
  api.storage.local.get('syncSettings', (result) => {
    const prev = result.syncSettings || {};
    const settings = {
      ...prev,
      type: document.getElementById('syncType').value,
      webhookUrl: document.getElementById('syncWebhookUrl').value.trim(),
      enabled: document.getElementById('syncEnabled').checked,
      feishuAppId: document.getElementById('feishuAppId').value.trim(),
      feishuAppSecret: document.getElementById('feishuAppSecret').value.trim(),
      feishuBitableUrl: document.getElementById('feishuBitableUrl').value.trim(),
      wecomCorpId: document.getElementById('wecomCorpId').value.trim(),
      wecomCorpSecret: document.getElementById('wecomCorpSecret').value.trim(),
      wecomDocUrl: document.getElementById('wecomDocUrl').value.trim(),
      wecomSheetId: document.getElementById('wecomSheetId').value.trim(),
    };
    const bitableMatch = settings.feishuBitableUrl.match(/\/base\/([A-Za-z0-9]+)/);
    if (bitableMatch) settings.bitableAppToken = bitableMatch[1];
    // Parse wecom doc URL
    const wecomMatch = settings.wecomDocUrl.match(/smartsheet\/([A-Za-z0-9_-]+)/);
    if (wecomMatch) settings.wecomDocId = wecomMatch[1];
    api.storage.local.set({ syncSettings: settings });
  });
}

document.getElementById('syncType').addEventListener('change', () => { toggleSyncUI(); saveSyncSettings(); });
document.getElementById('syncWebhookUrl').addEventListener('change', saveSyncSettings);
document.getElementById('syncEnabled').addEventListener('change', saveSyncSettings);
document.getElementById('feishuAppId').addEventListener('change', saveSyncSettings);
document.getElementById('feishuAppSecret').addEventListener('change', saveSyncSettings);
document.getElementById('feishuBitableUrl').addEventListener('change', saveSyncSettings);
document.getElementById('wecomCorpId').addEventListener('change', saveSyncSettings);
document.getElementById('wecomCorpSecret').addEventListener('change', saveSyncSettings);
document.getElementById('wecomDocUrl').addEventListener('change', saveSyncSettings);
document.getElementById('wecomSheetId').addEventListener('change', saveSyncSettings);

// Custom submit keywords
document.getElementById('customSubmitKeywords').addEventListener('change', (e) => {
  const keywords = e.target.value.split(/[,，]/).map(s => s.trim().toLowerCase()).filter(Boolean);
  api.storage.local.set({ submitKeywords: keywords });
  api.tabs.query({}, (tabs) => {
    tabs.forEach(tab => {
      api.tabs.sendMessage(tab.id, { action: 'updateSubmitKeywords', keywords }).catch(() => {});
    });
  });
});

// ============ Smart Fill (L2 LLM mapping) toggle ============
function loadSmartFillToggle() {
  api.storage.local.get('llmSettings', (r) => {
    const s = r && r.llmSettings;
    // default ON — but meaningless until an API key is configured
    document.getElementById('smartFillToggle').checked = s ? s.smartFill !== false : true;
    document.getElementById('aiDraftToggle').checked = !!(s && s.aiDraft);
  });
}
document.getElementById('smartFillToggle').addEventListener('change', (e) => {
  api.storage.local.get('llmSettings', (r) => {
    const s = (r && r.llmSettings) || {};
    s.smartFill = e.target.checked;
    api.storage.local.set({ llmSettings: s });
    showToast(e.target.checked ? 'LLM 智能识别已开启' : 'LLM 智能识别已关闭(仅使用规则+已学习适配)');
  });
});
document.getElementById('aiDraftToggle').addEventListener('change', (e) => {
  api.storage.local.get('llmSettings', (r) => {
    const s = (r && r.llmSettings) || {};
    s.aiDraft = e.target.checked;
    api.storage.local.set({ llmSettings: s });
    showToast(e.target.checked ? 'AI 起草已开启(开放题将发送题目与意向摘要)' : 'AI 起草已关闭');
  });
});

// ============ Answer Bank (网申自定义题题库) ============
function renderAnswerBank(list) {
  const wrap = document.getElementById('answerBankList');
  if (!list.length) {
    wrap.innerHTML = '<p style="font-size:10px;color:var(--text-3)">暂无条目。示例:问题"是否服从调剂" 答案"是";问题"为什么选择我们公司" 答案(你的模板)。</p>';
    return;
  }
  wrap.innerHTML = '';
  list.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'form-row';
    row.style.cssText = 'gap:6px;align-items:flex-start;margin-bottom:6px';
    row.innerHTML = `
      <div class="form-group" style="flex:0 0 38%;min-width:0">
        <input type="text" placeholder="问题(如:是否服从调剂)" value="${esc(item.q)}" data-abq="${idx}">
      </div>
      <div class="form-group" style="flex:1;min-width:0">
        <textarea placeholder="标准答案" rows="2" data-aba="${idx}">${esc(item.a)}</textarea>
      </div>
      <button type="button" class="btn-icon-del" data-abdel="${idx}" title="移除" style="margin-top:2px">&times;</button>`;
    wrap.appendChild(row);
  });
}

function loadAnswerBank() {
  api.storage.local.get('answerBank', (r) => renderAnswerBank((r && r.answerBank) || []));
}

function saveAnswerBank(cb) {
  const items = [];
  document.querySelectorAll('[data-abq]').forEach(qInput => {
    const idx = qInput.getAttribute('data-abq');
    const aInput = document.querySelector(`[data-aba="${idx}"]`);
    const q = qInput.value.trim(), a = aInput ? aInput.value.trim() : '';
    if (q && a) items.push({ q, a });
  });
  api.storage.local.set({ answerBank: items }, () => cb && cb(items.length));
}

document.getElementById('btnAddAnswer').addEventListener('click', () => {
  saveAnswerBank(() => {
    api.storage.local.get('answerBank', (r) => {
      const list = (r && r.answerBank) || [];
      list.push({ q: '', a: '' });
      api.storage.local.set({ answerBank: list }, () => renderAnswerBank(list));
    });
  });
});
document.getElementById('answerBankList').addEventListener('change', () => saveAnswerBank());
document.getElementById('answerBankList').addEventListener('click', (e) => {
  const del = e.target.getAttribute && e.target.getAttribute('data-abdel');
  if (del === null || del === undefined) return;
  saveAnswerBank(() => {
    api.storage.local.get('answerBank', (r) => {
      const list = (r && r.answerBank) || [];
      list.splice(+del, 1);
      api.storage.local.set({ answerBank: list }, () => renderAnswerBank(list));
    });
  });
});

// ============ Attachments (证件照/身份证/简历) ============
function compressImage(file, maxDim = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        let q = 0.85, out = canvas.toDataURL('image/jpeg', q);
        while (out.length * 0.75 > 200 * 1024 && q > 0.45) {
          q -= 0.15;
          out = canvas.toDataURL('image/jpeg', q);
        }
        resolve({ base64: out, mime: 'image/jpeg' });
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const ATT_KIND_NAMES = { photo: '证件照', idcard: '身份证', resume: '简历附件' };

function renderAttachments(list) {
  const wrap = document.getElementById('attList');
  if (!list.length) { wrap.innerHTML = ''; return; }
  wrap.innerHTML = list.map((a, i) =>
    `<div style="display:flex;align-items:center;gap:8px;font-size:11px;color:var(--text-2);margin:4px 0">
      <span style="color:var(--primary)">●</span> ${esc(ATT_KIND_NAMES[a.kind] || a.kind)} · ${esc(a.name)} · ${(a.size / 1024).toFixed(0)}KB
      <button type="button" class="btn btn-outline btn-xs danger" data-attdel="${i}" style="margin-left:auto">删除</button>
    </div>`).join('');
}

function loadAttachments() {
  api.storage.local.get('attachments', (r) => renderAttachments((r && r.attachments) || []));
}

function upsertAttachment(kind, file) {
  const guard = 3 * 1024 * 1024;
  if (file.size > guard) { showToast('文件过大(>3MB),请先压缩', 'error'); return; }
  const finish = (base64, mime) => {
    api.storage.local.get('attachments', (r) => {
      const list = ((r && r.attachments) || []).filter(a => a.kind !== kind);
      list.push({ kind, name: file.name, base64, mime, size: Math.round(base64.length * 0.75) });
      api.storage.local.set({ attachments: list }, () => {
        renderAttachments(list);
        showToast(`${ATT_KIND_NAMES[kind]}已保存`);
      });
    });
  };
  if (/^image\//.test(file.type)) {
    compressImage(file).then(c => finish(c.base64, c.mime)).catch(() => showToast('图片处理失败', 'error'));
  } else {
    fileToBase64(file).then(b64 => finish(b64, file.type || 'application/octet-stream'));
  }
}

[['attPhoto', 'photo'], ['attIdcard', 'idcard'], ['attResume', 'resume']].forEach(([id, kind]) => {
  document.getElementById(id).addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (f) upsertAttachment(kind, f);
    e.target.value = '';
  });
});
document.getElementById('attList').addEventListener('click', (e) => {
  const del = e.target.getAttribute && e.target.getAttribute('data-attdel');
  if (del === null || del === undefined) return;
  api.storage.local.get('attachments', (r) => {
    const list = (r && r.attachments) || [];
    list.splice(+del, 1);
    api.storage.local.set({ attachments: list }, () => renderAttachments(list));
  });
});

// ============ Adapter Pack (rfCorrections) export / import ============
document.getElementById('btnExportPack').addEventListener('click', () => {
  api.storage.local.get('rfCorrections', (r) => {
    const pack = {
      type: 'rf-adapter-pack',
      version: 1,
      exportedAt: new Date().toISOString(),
      corrections: (r && r.rfCorrections) || {},
    };
    const sites = Object.keys(pack.corrections).length;
    const total = Object.values(pack.corrections).reduce((n, s) => n + Object.keys(s || {}).length, 0);
    if (total === 0) { showToast('还没有已学习的适配数据,先填写并修正几个字段吧', 'error'); return; }
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rf-adapter-pack-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已导出 ${sites} 个站点 / ${total} 条适配`);
  });
});

document.getElementById('btnImportPack').addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const pack = JSON.parse(reader.result);
        if (pack.type !== 'rf-adapter-pack') { showToast('不是有效的适配包文件', 'error'); return; }
        const incoming = pack.corrections || {};
        api.storage.local.get('rfCorrections', (r) => {
          const existing = (r && r.rfCorrections) || {};
          let added = 0;
          for (const [site, sigs] of Object.entries(incoming)) {
            const target = existing[site] || {};
            for (const [sig, rec] of Object.entries(sigs || {})) {
              if (!target[sig]) { target[sig] = rec; added++; }
            }
            existing[site] = target;
          }
          api.storage.local.set({ rfCorrections: existing }, () => {
            showToast(`适配包已导入,新增 ${added} 条适配`);
          });
        });
      } catch (err) {
        showToast('适配包解析失败', 'error');
      }
    };
    reader.readAsText(file);
  };
  input.click();
});

// Bitable help
document.getElementById('bitableHelp').addEventListener('click', (e) => {
  e.preventDefault();
  alert('飞书多维表格配置步骤：\n\n' +
    '1. 打开 open.feishu.cn/app → 创建企业自建应用\n' +
    '2. 在应用权限中添加: bitable:app, bitable:record\n' +
    '3. 发布应用并获取 App ID 和 App Secret\n' +
    '4. 在飞书中创建一个多维表格\n' +
    '5. 将应用添加为表格协作者（右上角分享→添加）\n' +
    '6. 复制多维表格的浏览器地址粘贴到下方\n' +
    '7. 点击"初始化表格结构"自动创建字段\n' +
    '8. 勾选"启用自动同步"即可');
});

// Init bitable structure
document.getElementById('bitableInit').addEventListener('click', async () => {
  saveSyncSettings();
  const { syncSettings } = await new Promise(r => api.storage.local.get('syncSettings', r));
  if (!syncSettings?.feishuAppId || !syncSettings?.feishuAppSecret || !syncSettings?.bitableAppToken) {
    showToast('请先填写 App ID、Secret 和表格链接', 'error');
    return;
  }
  try {
    // Get tenant token
    const tokenResp = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ app_id: syncSettings.feishuAppId, app_secret: syncSettings.feishuAppSecret }),
    });
    const tokenData = await tokenResp.json();
    if (tokenData.code !== 0) throw new Error(tokenData.msg);
    const token = tokenData.tenant_access_token;

    // List existing tables
    const tablesResp = await fetch(`https://open.feishu.cn/open-apis/bitable/v1/apps/${syncSettings.bitableAppToken}/tables`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const tablesData = await tablesResp.json();
    let tableId = '';

    // Check if our table exists
    const existing = tablesData.data?.items?.find(t => t.name === '投递记录');
    if (existing) {
      tableId = existing.table_id;
    } else {
      // Create table with fields
      const createResp = await fetch(`https://open.feishu.cn/open-apis/bitable/v1/apps/${syncSettings.bitableAppToken}/tables`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: {
            name: '投递记录',
            default_view_name: '全部记录',
            fields: [
              { field_name: '公司', type: 1 },
              { field_name: '职位', type: 1 },
              { field_name: '投递时间', type: 5 },
              { field_name: '状态', type: 3, property: { options: [
                { name: '已投递', color: 0 }, { name: '已面试', color: 1 },
                { name: '已录用', color: 2 }, { name: '已拒绝', color: 3 },
                { name: '待投递', color: 4 },
              ]}},
              { field_name: '备注', type: 1 },
              { field_name: '链接', type: 15 },
            ],
          },
        }),
      });
      const createData = await createResp.json();
      if (createData.code !== 0) throw new Error(createData.msg);
      tableId = createData.data.table_id;
    }

    // Save table ID
    syncSettings.bitableTableId = tableId;
    api.storage.local.set({ syncSettings });
    showToast('表格初始化成功！已创建"投递记录"表', 'success');
  } catch (e) {
    showToast('初始化失败: ' + e.message, 'error');
  }
});

// WeCom Sheet help
document.getElementById('wecomSheetHelp').addEventListener('click', (e) => {
  e.preventDefault();
  alert('企微文档表格配置步骤：\n\n' +
    '1. 企业微信管理后台 → 应用管理 → 创建自建应用\n' +
    '2. 获取 Corp ID（企业信息页）和应用 Secret\n' +
    '3. 应用权限中添加"文档"相关权限\n' +
    '4. 在企业微信中创建一个智能表格\n' +
    '5. 复制表格浏览器地址粘贴到下方\n' +
    '6. 填入 Sheet ID（表格内工作表的标识）\n' +
    '7. 勾选"启用自动同步"即可');
});

// WeCom Sheet init — add header row
document.getElementById('wecomSheetInit').addEventListener('click', async () => {
  saveSyncSettings();
  // Wait a tick for saveSyncSettings callback
  await new Promise(r => setTimeout(r, 200));
  const { syncSettings } = await new Promise(r => api.storage.local.get('syncSettings', r));
  if (!syncSettings?.wecomCorpId || !syncSettings?.wecomCorpSecret) {
    showToast('请先填写 Corp ID 和 Secret', 'error'); return;
  }
  try {
    // Get access token
    const tokenResp = await fetch(`https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${encodeURIComponent(syncSettings.wecomCorpId)}&corpsecret=${encodeURIComponent(syncSettings.wecomCorpSecret)}`);
    const tokenData = await tokenResp.json();
    if (tokenData.errcode !== 0) throw new Error(tokenData.errmsg);
    showToast('企微认证成功！请手动在表格首行添加表头：公司、职位、日期、状态、备注、链接', 'success');
    // Note: 企微文档 API 较复杂，需要手动创建表头
    // 自动写入会追加行数据
  } catch (e) {
    showToast('认证失败: ' + e.message, 'error');
  }
});

// Test sync
document.getElementById('syncTest').addEventListener('click', async () => {
  saveSyncSettings();
  await new Promise(r => setTimeout(r, 200));
  const { syncSettings } = await new Promise(r => api.storage.local.get('syncSettings', r));
  const type = syncSettings?.type;

  if (type === 'feishu_bitable') {
    // Test bitable write
    if (!syncSettings?.feishuAppId || !syncSettings?.bitableTableId) {
      showToast('请先完成配置并初始化表格', 'error'); return;
    }
    try {
      const tokenResp = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app_id: syncSettings.feishuAppId, app_secret: syncSettings.feishuAppSecret }),
      });
      const tokenData = await tokenResp.json();
      if (tokenData.code !== 0) throw new Error(tokenData.msg);

      const resp = await fetch(`https://open.feishu.cn/open-apis/bitable/v1/apps/${syncSettings.bitableAppToken}/tables/${syncSettings.bitableTableId}/records`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${tokenData.tenant_access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { '公司': '测试公司', '职位': '测试职位', '投递时间': Date.now(), '状态': '已投递', '备注': '同步测试', '链接': { link: 'https://example.com', text: '查看' } } }),
      });
      const data = await resp.json();
      if (data.code === 0) showToast('测试成功！请查看飞书表格', 'success');
      else throw new Error(data.msg);
    } catch(e) { showToast('测试失败: ' + e.message, 'error'); }
  } else if (type === 'wecom_sheet') {
    if (!syncSettings?.wecomCorpId || !syncSettings?.wecomCorpSecret) {
      showToast('请先填写 Corp ID 和 Secret', 'error'); return;
    }
    try {
      const tokenResp = await fetch(`https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${encodeURIComponent(syncSettings.wecomCorpId)}&corpsecret=${encodeURIComponent(syncSettings.wecomCorpSecret)}`);
      const tokenData = await tokenResp.json();
      if (tokenData.errcode !== 0) throw new Error(tokenData.errmsg);
      showToast('企微认证成功！token有效', 'success');
    } catch(e) { showToast('测试失败: ' + e.message, 'error'); }
  } else {
    // Webhook test
    const url = syncSettings?.webhookUrl;
    if (!url) { showToast('请填写 Webhook URL', 'error'); return; }
    try {
      let body;
      if (type === 'feishu') {
        body = JSON.stringify({ msg_type: 'text', content: { text: '📋 投递同步测试\n公司: 测试公司\n职位: 测试职位' } });
      } else if (type === 'dingtalk') {
        body = JSON.stringify({ msgtype: 'text', text: { content: '📋 投递同步测试\n公司: 测试公司\n职位: 测试职位' } });
      } else if (type === 'wecom') {
        body = JSON.stringify({ msgtype: 'text', text: { content: '📋 投递同步测试\n公司: 测试公司\n职位: 测试职位' } });
      } else {
        body = JSON.stringify({ company: '测试公司', job: '测试职位', status: '已投递' });
      }
      const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
      if (resp.ok) showToast('测试成功', 'success');
      else showToast(`测试失败: HTTP ${resp.status}`, 'error');
    } catch (e) { showToast('测试失败: ' + e.message, 'error'); }
  }
});

loadSyncSettings();
loadSmartFillToggle();
loadAnswerBank();
loadAttachments();

// ============ AI API Profile Manager ============
let _apiProfiles = [];
let _activeApiProfileId = '';

function updateAiStatusBadge() {
  const dot = document.getElementById('aiStatusDot');
  const parseSum = document.getElementById('parseAiSummary');
  const active = _apiProfiles.find(p => p.id === _activeApiProfileId) || _apiProfiles[0];
  let usable = false;
  if (active && AI_CLIENT) {
    try {
      const cfg = AI_CLIENT.resolveProfile(active);
      usable = !!(cfg.baseUrl && (cfg.apiKey || cfg.allowEmptyKey));
    } catch (e) {}
  }
  if (dot) dot.classList.toggle('ready', usable);
  const label = active ? (active.name || (AI_CLIENT?.AI_PRESETS[active.provider]?.name) || active.provider) : '未配置';
  if (parseSum) parseSum.textContent = usable ? `${label} (${active.model || '默认模型'})` : '未配置（点右侧配置）';
}

function renderApiProfileSelect() {
  const sel = document.getElementById('apiProfileSelect');
  if (!sel) return;
  sel.innerHTML = _apiProfiles
    .map(p => `<option value="${esc(p.id)}">${esc(p.name || p.provider)}</option>`)
    .join('');
  if (_activeApiProfileId) sel.value = _activeApiProfileId;
}

function fillAiFormFromProfile(prof) {
  const p = prof || {};
  const preset = (AI_CLIENT && AI_CLIENT.AI_PRESETS[p.provider || 'deepseek']) || {};
  document.getElementById('apiProfileName').value = p.name || '我的API key';
  document.getElementById('llmProvider').value = p.provider || 'deepseek';
  document.getElementById('llmProtocol').value = p.protocol || preset.protocol || 'openai';
  document.getElementById('llmCustomUrl').value = p.baseUrl || preset.baseUrl || '';
  document.getElementById('llmModel').value = p.model || '';
  document.getElementById('llmApiKey').value = p.apiKey || '';
  clearApiValidationErrors();
  updateProviderHints(false);
}

function updateProviderHints(applyDefaults = false) {
  const provider = document.getElementById('llmProvider').value;
  const preset = AI_CLIENT && AI_CLIENT.AI_PRESETS ? AI_CLIENT.AI_PRESETS[provider] : null;
  const hintEl = document.getElementById('llmKeyHint');
  const linkEl = document.getElementById('llmKeyLink');
  const modelInput = document.getElementById('llmModel');
  const protoEl = document.getElementById('llmProtocol');
  const urlEl = document.getElementById('llmCustomUrl');

  if (preset) {
    hintEl.textContent = preset.keyHint || '';
    if (preset.keyUrl) { linkEl.href = preset.keyUrl; linkEl.classList.remove('hidden'); }
    else { linkEl.classList.add('hidden'); }
    modelInput.placeholder = preset.defaultModel
      ? `例如：${preset.defaultModel}`
      : '例如：deepseek-chat / mimo-v2.6-flash / gpt-4o-mini';
    if (applyDefaults) {
      protoEl.value = preset.protocol || 'openai';
      urlEl.value = preset.baseUrl || '';
      if (!document.getElementById('apiProfileName').value.trim()) {
        document.getElementById('apiProfileName').value = '我的API key';
      }
    }
  }
}

function clearApiValidationErrors() {
  ['apiProfileName', 'llmProvider', 'llmProtocol', 'llmModel', 'llmCustomUrl', 'llmApiKey'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('input-error');
  });
  const errBox = document.getElementById('apiValidationError');
  if (errBox) {
    errBox.textContent = '';
    errBox.classList.add('hidden');
  }
}

function validateApiForm() {
  clearApiValidationErrors();
  const nameEl = document.getElementById('apiProfileName');
  const providerEl = document.getElementById('llmProvider');
  const protocolEl = document.getElementById('llmProtocol');
  const modelEl = document.getElementById('llmModel');
  const urlEl = document.getElementById('llmCustomUrl');
  const keyEl = document.getElementById('llmApiKey');

  const missing = [];
  if (!nameEl.value.trim()) { nameEl.classList.add('input-error'); missing.push('配置名称'); }
  if (!providerEl.value.trim()) { providerEl.classList.add('input-error'); missing.push('快速预设'); }
  if (!protocolEl.value.trim()) { protocolEl.classList.add('input-error'); missing.push('接口协议'); }
  if (!modelEl.value.trim()) { modelEl.classList.add('input-error'); missing.push('模型名称 (Model ID)'); }
  if (!urlEl.value.trim()) { urlEl.classList.add('input-error'); missing.push('API Base URL'); }

  const isLocal = providerEl.value === 'ollama' || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(urlEl.value.trim());
  if (!isLocal && !keyEl.value.trim()) {
    keyEl.classList.add('input-error');
    missing.push('API Key');
  }

  if (missing.length > 0) {
    const errBox = document.getElementById('apiValidationError');
    if (errBox) {
      errBox.textContent = `请先完整填写必填项：${missing.join('、')}`;
      errBox.classList.remove('hidden');
    }
    return false;
  }
  return true;
}

function initApiProfiles() {
  api.storage.local.get(['apiProfiles', 'activeApiProfileId', 'llmSettings'], (res) => {
    let list = Array.isArray(res.apiProfiles) ? res.apiProfiles : [];
    if (list.length === 0) {
      const leg = res.llmSettings || {};
      const prov = leg.provider || 'deepseek';
      const preset = (AI_CLIENT && AI_CLIENT.AI_PRESETS[prov]) || {};
      list = [{
        id: 'api_default',
        name: '我的API key',
        provider: prov,
        protocol: leg.protocol || preset.protocol || 'openai',
        baseUrl: leg.customUrl || preset.baseUrl || '',
        model: leg.model || '',
        apiKey: leg.apiKey || '',
      }];
      api.storage.local.set({ apiProfiles: list, activeApiProfileId: 'api_default' });
    }
    _apiProfiles = list;
    const found = list.find(p => p.id === res.activeApiProfileId);
    _activeApiProfileId = found ? found.id : list[0].id;
    renderApiProfileSelect();
    updateAiStatusBadge();
  });
}

function openSettingsDrawer() {
  document.getElementById('llmTestResult').textContent = '';
  clearApiValidationErrors();
  renderApiProfileSelect();
  const active = _apiProfiles.find(p => p.id === _activeApiProfileId) || _apiProfiles[0];
  fillAiFormFromProfile(active);
  document.getElementById('settingsDrawer').classList.remove('hidden');
}

function closeSettingsDrawer() {
  document.getElementById('settingsDrawer').classList.add('hidden');
}

function readAiFormProfile() {
  const provider = document.getElementById('llmProvider').value;
  return {
    id: _activeApiProfileId || genId('api'),
    name: document.getElementById('apiProfileName').value.trim() || '我的API key',
    provider,
    protocol: document.getElementById('llmProtocol').value,
    baseUrl: document.getElementById('llmCustomUrl').value.trim(),
    model: document.getElementById('llmModel').value.trim(),
    apiKey: document.getElementById('llmApiKey').value.trim(),
  };
}

function saveActiveApiProfile(cb) {
  const prof = readAiFormProfile();
  const idx = _apiProfiles.findIndex(p => p.id === _activeApiProfileId);
  if (idx >= 0) _apiProfiles[idx] = prof;
  else {
    prof.id = genId('api');
    _apiProfiles.push(prof);
    _activeApiProfileId = prof.id;
  }
  api.storage.local.get('llmSettings', (r) => {
    const s = (r && r.llmSettings) || {};
    const mergedLlm = {
      ...s,
      provider: prof.provider,
      protocol: prof.protocol,
      apiKey: prof.apiKey,
      model: prof.model,
      customUrl: prof.baseUrl,
    };
    api.storage.local.set({
      apiProfiles: _apiProfiles,
      activeApiProfileId: _activeApiProfileId,
      llmSettings: mergedLlm,
    }, () => {
      renderApiProfileSelect();
      updateAiStatusBadge();
      cb && cb(prof);
    });
  });
}

document.getElementById('btnGlobalSettings').addEventListener('click', openSettingsDrawer);
document.getElementById('btnOpenAiFromParse').addEventListener('click', openSettingsDrawer);
document.getElementById('closeSettingsDrawer').addEventListener('click', closeSettingsDrawer);
document.getElementById('settingsDrawerBackdrop').addEventListener('click', closeSettingsDrawer);

document.getElementById('apiProfileSelect').addEventListener('change', (e) => {
  _activeApiProfileId = e.target.value;
  const prof = _apiProfiles.find(p => p.id === _activeApiProfileId);
  fillAiFormFromProfile(prof);
  saveActiveApiProfile();
});

document.getElementById('btnNewApiProfile').addEventListener('click', () => {
  const id = genId('api');
  const entry = {
    id,
    name: `我的API key (${_apiProfiles.length + 1})`,
    provider: 'custom',
    protocol: 'openai',
    baseUrl: '',
    model: '',
    apiKey: '',
  };
  _apiProfiles.push(entry);
  _activeApiProfileId = id;
  renderApiProfileSelect();
  fillAiFormFromProfile(entry);
});

document.getElementById('btnDelApiProfile').addEventListener('click', () => {
  if (_apiProfiles.length <= 1) {
    showToast('至少保留一个 AI 接口配置', 'error');
    return;
  }
  _apiProfiles = _apiProfiles.filter(p => p.id !== _activeApiProfileId);
  _activeApiProfileId = _apiProfiles[0].id;
  renderApiProfileSelect();
  fillAiFormFromProfile(_apiProfiles[0]);
  saveActiveApiProfile(() => showToast('已删除接口配置'));
});

document.getElementById('llmProvider').addEventListener('change', () => {
  clearApiValidationErrors();
  updateProviderHints(true);
});

document.getElementById('btnSaveApiProfile').addEventListener('click', () => {
  if (!validateApiForm()) return;
  saveActiveApiProfile(() => {
    showToast('AI 接口配置已保存并启用');
    closeSettingsDrawer();
  });
});

document.getElementById('btnTestLLM').addEventListener('click', async () => {
  const resultEl = document.getElementById('llmTestResult');
  if (!validateApiForm()) {
    resultEl.innerHTML = '';
    return;
  }
  const prof = readAiFormProfile();
  resultEl.innerHTML = '<span style="color:#64748B">正在发送测试请求...</span>';

  try {
    let res = null;
    if (api && api.runtime && api.runtime.sendMessage) {
      res = await new Promise((resolve) => {
        api.runtime.sendMessage({ action: 'testAIConnection', profile: prof }, (r) => {
          if (api.runtime.lastError || !r) resolve(null);
          else resolve(r);
        });
      });
    }
    if (!res && AI_CLIENT) {
      res = await AI_CLIENT.testConnection(prof);
    }
    if (res && res.ok) {
      resultEl.innerHTML = `<span style="color:var(--success)">✓ 连接成功 (${res.latencyMs}ms) · 协议: ${esc(res.protocol)} · 模型: ${esc(res.model || prof.model)}</span>`;
      saveActiveApiProfile();
    } else {
      resultEl.innerHTML = `<span style="color:var(--danger)">✗ ${esc((res && res.error) || '连接失败')}</span>`;
    }
  } catch (e) {
    resultEl.innerHTML = `<span style="color:var(--danger)">✗ ${esc(e.message)}</span>`;
  }
});

initApiProfiles();

// ============ Resume Upload & AI Parse ============
let parsedResumeData = null;

let parseMode = 'local'; // 'local' or 'ai'

// Parse mode toggle
document.querySelectorAll('.parse-mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.parse-mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    parseMode = tab.dataset.mode;
    document.getElementById('aiSettings').classList.toggle('hidden', parseMode !== 'ai');
    updateAiStatusBadge();
  });
});

// Open modal
document.getElementById('btnUploadResume').addEventListener('click', () => {
  document.getElementById('resumeModal').classList.remove('hidden');
  document.getElementById('resumeStep1').classList.remove('hidden');
  document.getElementById('resumeStep2').classList.add('hidden');
  document.getElementById('resumeStepMissing').classList.add('hidden');
  document.getElementById('resumeStepCompare').classList.add('hidden');
  document.getElementById('resumeLoading').classList.add('hidden');
  updateAiStatusBadge();
});

// Close modal
document.getElementById('closeResumeModal').addEventListener('click', () => {
  document.getElementById('resumeModal').classList.add('hidden');
});
document.querySelector('#resumeModal .modal-backdrop').addEventListener('click', () => {
  document.getElementById('resumeModal').classList.add('hidden');
});

// Upload zone interactions
const uploadZone = document.getElementById('uploadZone');
const resumeFileInput = document.getElementById('resumeFile');

uploadZone.addEventListener('click', () => resumeFileInput.click());
uploadZone.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('dragover'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
uploadZone.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadZone.classList.remove('dragover');
  if (e.dataTransfer.files.length > 0) {
    resumeFileInput.files = e.dataTransfer.files;
    handleResumeFile(e.dataTransfer.files[0]);
  }
});
resumeFileInput.addEventListener('change', () => {
  if (resumeFileInput.files.length > 0) handleResumeFile(resumeFileInput.files[0]);
});

function handleResumeFile(file) {
  uploadZone.classList.add('has-file');
  uploadZone.querySelector('p').textContent = file.name;
  uploadZone.querySelector('.hint').textContent = `${(file.size / 1024).toFixed(1)} KB`;
}

let _parseElapsedTimer = null;
function startParseTimer() {
  stopParseTimer();
  const el = document.getElementById('parseElapsed');
  const start = Date.now();
  if (el) el.textContent = '0s';
  _parseElapsedTimer = setInterval(() => {
    if (el) el.textContent = `${Math.floor((Date.now() - start) / 1000)}s`;
  }, 1000);
}
function stopParseTimer() {
  if (_parseElapsedTimer) {
    clearInterval(_parseElapsedTimer);
    _parseElapsedTimer = null;
  }
}

// Parse button
document.getElementById('btnParseResume').addEventListener('click', async () => {
  let text = '';
  const file = resumeFileInput.files[0];
  const pastedText = document.getElementById('resumeText').value.trim();

  if (file) {
    try {
      document.getElementById('resumeStep1').classList.add('hidden');
      document.getElementById('resumeLoading').classList.remove('hidden');
      document.getElementById('resumeLoadingTitle').textContent = '正在读取简历文件...';
      startParseTimer();
      text = await extractTextFromFile(file);
    } catch (err) {
      stopParseTimer();
      document.getElementById('resumeLoading').classList.add('hidden');
      document.getElementById('resumeStep1').classList.remove('hidden');
      showToast(err.message, 'error');
      return;
    }
  } else if (pastedText) {
    text = pastedText;
  } else {
    showToast('请上传简历文件或粘贴简历文本', 'error');
    return;
  }

  if (text.length < 20) {
    stopParseTimer();
    document.getElementById('resumeLoading').classList.add('hidden');
    document.getElementById('resumeStep1').classList.remove('hidden');
    showToast('简历内容太少，请检查文件（若是扫描件 PDF 请改贴文本）', 'error');
    return;
  }

  document.getElementById('resumeStep1').classList.add('hidden');
  document.getElementById('resumeLoading').classList.remove('hidden');
  startParseTimer();

  try {
    if (parseMode === 'local') {
      document.getElementById('resumeLoadingTitle').textContent = '本地解析中...';
      parsedResumeData = parseResumeLocal(text);
      renderParsePreview(parsedResumeData);
      document.getElementById('resumeLoading').classList.add('hidden');
      document.getElementById('resumeStep2').classList.remove('hidden');
    } else {
      const store = await new Promise(res => api.storage.local.get(['apiProfiles', 'activeApiProfileId', 'llmSettings'], res));
      const activeProf = AI_CLIENT ? AI_CLIENT.getActiveProfileFromStorage(store) : null;
      let usable = false;
      try {
        const cfg = activeProf && AI_CLIENT.resolveProfile(activeProf);
        usable = !!(cfg && cfg.baseUrl && (cfg.apiKey || cfg.allowEmptyKey));
      } catch (e) {}
      if (!usable) {
        document.getElementById('resumeLoading').classList.add('hidden');
        document.getElementById('resumeStep1').classList.remove('hidden');
        showToast('请先配置可用的 AI API 接口', 'error');
        openSettingsDrawer();
        return;
      }

      document.getElementById('resumeLoadingTitle').textContent = '本地预解析中...';
      const localData = parseResumeLocal(text);
      document.getElementById('resumeLoadingTitle').textContent = 'AI 正在深度解析简历...';
      const aiData = await parseResumeWithLLM(text, activeProf);

      const { merged, conflicts } = smartMergeResume(localData, aiData);
      parsedResumeData = merged;
      _compareLocalData = localData;
      _compareAiData = aiData;

      document.getElementById('resumeLoading').classList.add('hidden');
      if (conflicts.length > 0) {
        renderConflictCompare(conflicts, localData, aiData, merged);
        document.getElementById('resumeStepCompare').classList.remove('hidden');
      } else {
        renderParsePreview(parsedResumeData);
        document.getElementById('resumeStep2').classList.remove('hidden');
      }
    }
  } catch (err) {
    document.getElementById('resumeLoading').classList.add('hidden');
    document.getElementById('resumeStep1').classList.remove('hidden');
    showToast('解析失败: ' + err.message, 'error');
  } finally {
    stopParseTimer();
  }
});

let _compareLocalData = null, _compareAiData = null;

// Back button
document.getElementById('btnParseBack').addEventListener('click', () => {
  document.getElementById('resumeStep2').classList.add('hidden');
  document.getElementById('resumeStep1').classList.remove('hidden');
});

const KEY_CHECK_FIELDS = [
  { key: 'name', label: '姓名', type: 'text', placeholder: '真实姓名' },
  { key: 'gender', label: '性别', type: 'select', options: ['', '男', '女'] },
  { key: 'phone', label: '手机号', type: 'tel', placeholder: '11位手机号' },
  { key: 'email', label: '邮箱', type: 'email', placeholder: 'name@example.com' },
  { key: 'city', label: '现居城市', type: 'text', placeholder: '如：上海市 / 北京市' },
  { key: 'birthday', label: '出生日期', type: 'date', placeholder: '' },
  { key: 'expectedJob', label: '期望职位', type: 'text', placeholder: '如：产品经理 / 视觉策划' },
  { key: 'expectedSalary', label: '期望薪资', type: 'text', placeholder: '如：18k-25k' },
  { key: 'workYears', label: '工作年限', type: 'text', placeholder: '如：3年 / 应届生' },
  { key: 'skills', label: '技能特长', type: 'text', placeholder: '如：Figma, Python, 数据分析' },
  { key: 'selfEvaluation', label: '自我评价', type: 'textarea', placeholder: '简要概括个人核心竞争力' },
];

function findMissingKeyFields(data) {
  const d = data || {};
  const missingBasic = KEY_CHECK_FIELDS.filter(f => !d[f.key] || !String(d[f.key]).trim());
  const missingSections = [];
  if (!Array.isArray(d.educations) || d.educations.length === 0) missingSections.push('教育经历');
  if (!Array.isArray(d.works) || d.works.length === 0) missingSections.push('工作/实习经历');
  return { missingBasic, missingSections };
}

function renderMissingFieldsStep(data) {
  const { missingBasic, missingSections } = findMissingKeyFields(data);
  if (missingBasic.length === 0 && missingSections.length === 0) return false;

  const banner = document.getElementById('missingBanner');
  const list = document.getElementById('missingFieldsList');
  const parts = [];
  if (missingBasic.length > 0) parts.push(`<strong>${missingBasic.length}</strong> 项常用基础字段为空`);
  if (missingSections.length > 0) parts.push(`未检测到：<strong>${missingSections.join('、')}</strong>（保存后可在对应标签页补充）`);
  banner.innerHTML = `解析已填入！系统检查发现 ${parts.join('，')}，可直接在此一次性补齐：`;

  list.innerHTML = missingBasic.map(f => {
    if (f.type === 'select') {
      return `<div class="form-group"><label>${esc(f.label)}</label><select data-missing-key="${f.key}">${f.options.map(o => `<option value="${o}">${o || '请选择'}</option>`).join('')}</select></div>`;
    }
    if (f.type === 'textarea') {
      return `<div class="form-group"><label>${esc(f.label)}</label><textarea data-missing-key="${f.key}" rows="2" placeholder="${esc(f.placeholder)}"></textarea></div>`;
    }
    return `<div class="form-group"><label>${esc(f.label)}</label><input type="${f.type}" data-missing-key="${f.key}" placeholder="${esc(f.placeholder)}"></div>`;
  }).join('');

  return true;
}

// Confirm button - fill data + optionally save as profile + show missing-fields guide
document.getElementById('btnParseConfirm').addEventListener('click', () => {
  if (!parsedResumeData) return;
  loadData(parsedResumeData);

  const currentCollected = collectData();
  const saveProfile = document.getElementById('chkSaveProfile').checked;
  if (saveProfile) {
    const profileName = document.getElementById('profileName').value.trim() ||
      (parsedResumeData.name ? `${parsedResumeData.name}的简历` : `简历 ${new Date().toLocaleDateString('zh-CN')}`);
    saveResumeProfile(profileName, currentCollected);
  } else {
    persistCurrentResume();
  }

  document.getElementById('resumeStep2').classList.add('hidden');
  if (renderMissingFieldsStep(currentCollected)) {
    document.getElementById('resumeStepMissing').classList.remove('hidden');
  } else {
    document.getElementById('resumeModal').classList.add('hidden');
    document.getElementById('resumeStep1').classList.remove('hidden');
    showToast('简历数据已全部填入', 'success');
  }
});

document.getElementById('btnMissingSkip').addEventListener('click', () => {
  document.getElementById('resumeStepMissing').classList.add('hidden');
  document.getElementById('resumeStep1').classList.remove('hidden');
  document.getElementById('resumeModal').classList.add('hidden');
  showToast('简历数据已填入', 'success');
});

document.getElementById('btnMissingSave').addEventListener('click', () => {
  document.querySelectorAll('#missingFieldsList [data-missing-key]').forEach(input => {
    const key = input.dataset.missingKey;
    const val = input.value.trim();
    if (!val) return;
    const target = document.querySelector(`[data-field="${key}"]`);
    if (target) {
      target.value = val;
      target.classList.add('has-value');
    }
  });
  persistCurrentResume(() => {
    document.getElementById('resumeStepMissing').classList.add('hidden');
    document.getElementById('resumeStep1').classList.remove('hidden');
    document.getElementById('resumeModal').classList.add('hidden');
    showToast('补充信息已保存', 'success');
  });
});

// ============ Resume Profiles ============
function saveResumeProfile(name, data) {
  const idx = _resumeProfiles.findIndex(p => p.name === name);
  if (idx >= 0) {
    _resumeProfiles[idx].data = data;
    _resumeProfiles[idx].updatedAt = Date.now();
    _activeResumeProfileId = _resumeProfiles[idx].id;
  } else {
    const id = genId('prof');
    _resumeProfiles.unshift({ id, name, data, updatedAt: Date.now() });
    _activeResumeProfileId = id;
  }
  if (_resumeProfiles.length > 15) _resumeProfiles.length = 15;
  renderTopProfileBar();
  api.storage.local.set({
    resumeProfilesV2: _resumeProfiles,
    activeResumeProfileId: _activeResumeProfileId,
    resumeData: data,
  });
}

// Compare back
document.getElementById('btnCompareBack').addEventListener('click', () => {
  document.getElementById('resumeStepCompare').classList.add('hidden');
  document.getElementById('resumeStep1').classList.remove('hidden');
});

// Compare confirm — apply user choices then go to preview
document.getElementById('btnCompareConfirm').addEventListener('click', () => {
  if (!parsedResumeData || !_compareLocalData || !_compareAiData) return;
  document.querySelectorAll('.compare-section').forEach(section => {
    const key = section.dataset.key;
    const choice = section.querySelector('input[type="radio"]:checked')?.value;
    if (choice === 'local') {
      parsedResumeData[key] = _compareLocalData[key] || [];
    } else {
      parsedResumeData[key] = _compareAiData[key] || [];
    }
  });
  document.getElementById('resumeStepCompare').classList.add('hidden');
  renderParsePreview(parsedResumeData);
  document.getElementById('resumeStep2').classList.remove('hidden');
});

// ============ Smart Merge ============
const ENTRY_KEYS = ['educations', 'works', 'projects', 'competitions', 'certificates'];
const ENTRY_LABELS = { educations: '教育经历', works: '工作/实习经历', projects: '项目经历', competitions: '竞赛/荣誉', certificates: '证书' };

function smartMergeResume(localData, aiData) {
  const merged = {};
  const conflicts = [];

  // Basic fields: prefer non-empty, if both exist prefer AI
  const allKeys = new Set([...Object.keys(localData), ...Object.keys(aiData)]);
  for (const key of allKeys) {
    if (ENTRY_KEYS.includes(key)) continue;
    const lv = localData[key], av = aiData[key];
    merged[key] = av || lv || '';
  }

  // Entry arrays: compare by count and content
  for (const key of ENTRY_KEYS) {
    const localArr = localData[key] || [];
    const aiArr = aiData[key] || [];
    if (localArr.length === 0 && aiArr.length === 0) {
      merged[key] = [];
    } else if (localArr.length === 0) {
      merged[key] = aiArr;
    } else if (aiArr.length === 0) {
      merged[key] = localArr;
    } else if (localArr.length === aiArr.length && entriesLookSame(localArr, aiArr, key)) {
      merged[key] = aiArr; // Same structure, prefer AI (richer descriptions)
    } else {
      // Conflict: different count or content
      conflicts.push(key);
      merged[key] = aiArr; // Default to AI, user can switch
    }
  }
  return { merged, conflicts };
}

function entriesLookSame(a, b, key) {
  const titleKey = { educations: 'school', works: 'company', projects: 'projectName', competitions: 'competitionName', certificates: 'certName' }[key];
  if (!titleKey) return false;
  const aTitles = a.map(e => (e[titleKey] || '').trim()).sort();
  const bTitles = b.map(e => (e[titleKey] || '').trim()).sort();
  return aTitles.join('|') === bTitles.join('|');
}

function renderConflictCompare(conflicts, localData, aiData, merged) {
  const container = document.getElementById('compareContent');
  let html = '<div style="font-size:11px;color:#91959a;margin-bottom:8px">以下经历两种解析结果不同，请选择更准确的版本：</div>';

  for (const key of conflicts) {
    const label = ENTRY_LABELS[key] || key;
    const localArr = localData[key] || [];
    const aiArr = aiData[key] || [];
    html += `<div class="compare-section" data-key="${key}">
      <div class="compare-title">${label}</div>
      <div class="compare-options">
        <label class="compare-option">
          <input type="radio" name="compare_${key}" value="local">
          <div class="compare-card">
            <div class="compare-card-header">本地解析 <span class="compare-count">${localArr.length} 条</span></div>
            ${renderEntryBrief(localArr, key)}
          </div>
        </label>
        <label class="compare-option">
          <input type="radio" name="compare_${key}" value="ai" checked>
          <div class="compare-card selected">
            <div class="compare-card-header">AI 解析 <span class="compare-count">${aiArr.length} 条</span></div>
            ${renderEntryBrief(aiArr, key)}
          </div>
        </label>
      </div>
    </div>`;
  }
  container.innerHTML = html;

  // Radio toggle styling
  container.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const section = radio.closest('.compare-section');
      section.querySelectorAll('.compare-card').forEach(c => c.classList.remove('selected'));
      radio.closest('.compare-option').querySelector('.compare-card').classList.add('selected');
    });
  });
}

function renderEntryBrief(arr, key) {
  const titleKey = { educations: 'school', works: 'company', projects: 'projectName', competitions: 'competitionName', certificates: 'certName' }[key];
  const subKey = { educations: 'major', works: 'jobTitle', projects: 'role', competitions: 'awardLevel', certificates: 'certDate' }[key];
  return arr.map(e => {
    const title = esc(e[titleKey] || '?');
    const sub = e[subKey] ? ` · ${esc(e[subKey])}` : '';
    const dates = e.startDate ? ` (${esc(e.startDate)}~${esc(e.endDate || '')})` : '';
    return `<div class="compare-entry">${title}${sub}${dates}</div>`;
  }).join('');
}

// Render preview
function renderParsePreview(data) {
  const preview = document.getElementById('parsePreview');
  let html = '';

  // Basic info
  const basicFields = [
    ['姓名', data.name], ['性别', data.gender], ['手机', data.phone], ['邮箱', data.email],
    ['城市', data.city], ['学历', data.educations?.[0]?.degree], ['期望职位', data.expectedJob],
  ];
  const basicHtml = basicFields
    .filter(([,v]) => v)
    .map(([k,v]) => `<div class="parse-field"><span class="parse-field-key">${k}</span><span class="parse-field-val">${esc(v)}</span></div>`)
    .join('');
  if (basicHtml) {
    html += `<div class="parse-section"><div class="parse-section-title">基本信息</div>${basicHtml}</div>`;
  }

  // Education
  if (data.educations?.length > 0) {
    html += `<div class="parse-section"><div class="parse-section-title">教育经历 (${data.educations.length})</div>`;
    data.educations.forEach(e => {
      html += `<div class="parse-entry"><div class="parse-entry-title">${esc(e.school || '?')} · ${esc(e.major)} · ${esc(e.degree)}</div>
        <div style="font-size:10px;color:#999">${esc(e.startDate)} ~ ${esc(e.endDate)}</div></div>`;
    });
    html += '</div>';
  }

  // Work
  if (data.works?.length > 0) {
    html += `<div class="parse-section"><div class="parse-section-title">工作/实习经历 (${data.works.length})</div>`;
    data.works.forEach(w => {
      const tag = w.workType === '实习' ? '<span style="color:#e65100;font-size:10px;background:#fff3e0;padding:0 4px;border-radius:3px;margin-left:4px">实习</span>' : '';
      html += `<div class="parse-entry"><div class="parse-entry-title">${esc(w.company || '?')} · ${esc(w.jobTitle)}${tag}</div>
        <div style="font-size:10px;color:#999">${esc(w.startDate)} ~ ${esc(w.endDate)}</div>
        ${w.description ? `<div style="font-size:11px;color:#666;margin-top:2px">${esc(w.description.substring(0, 80))}${w.description.length > 80 ? '...' : ''}</div>` : ''}</div>`;
    });
    html += '</div>';
  }

  // Projects
  if (data.projects?.length > 0) {
    html += `<div class="parse-section"><div class="parse-section-title">项目经历 (${data.projects.length})</div>`;
    data.projects.forEach(p => {
      html += `<div class="parse-entry"><div class="parse-entry-title">${esc(p.projectName || '?')} · ${esc(p.role)}</div>
        <div style="font-size:10px;color:#999">${esc(p.startDate)} ~ ${esc(p.endDate)}</div></div>`;
    });
    html += '</div>';
  }

  // Competitions
  if (data.competitions?.length > 0) {
    html += `<div class="parse-section"><div class="parse-section-title">竞赛/荣誉 (${data.competitions.length})</div>`;
    data.competitions.forEach(c => {
      html += `<div class="parse-entry"><div class="parse-entry-title">${esc(c.competitionName || '?')} · ${esc(c.awardLevel)}</div></div>`;
    });
    html += '</div>';
  }

  // Certificates
  if (data.certificates?.length > 0) {
    html += `<div class="parse-section"><div class="parse-section-title">证书 (${data.certificates.length})</div>`;
    data.certificates.forEach(c => {
      html += `<div class="parse-entry"><div class="parse-entry-title">${esc(c.certName || '?')}</div></div>`;
    });
    html += '</div>';
  }

  // Skills & Self evaluation
  const extras = [];
  if (data.skills) extras.push(`<div class="parse-field"><span class="parse-field-key">技能</span><span class="parse-field-val">${esc(data.skills)}</span></div>`);
  if (data.selfEvaluation) extras.push(`<div class="parse-field"><span class="parse-field-key">自评</span><span class="parse-field-val">${esc(data.selfEvaluation.substring(0, 60))}...</span></div>`);
  if (extras.length > 0) {
    html += `<div class="parse-section"><div class="parse-section-title">其他</div>${extras.join('')}</div>`;
  }

  preview.innerHTML = html || '<p style="text-align:center;color:#ccc">未解析到有效信息</p>';
}

// ============ Import / Export ============
document.getElementById('btnImport').addEventListener('click', () => document.getElementById('importFile').click());
document.getElementById('importFile').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      loadData(data);
      persistCurrentResume();
      showToast('数据已导入');
    } catch { showToast('导入失败：格式不正确', 'error'); }
  };
  reader.readAsText(file);
  e.target.value = '';
});