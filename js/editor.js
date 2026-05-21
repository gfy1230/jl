/**
 * 编辑器模块
 *
 * 职责：根据简历数据对象动态生成左侧图形化编辑表单。
 * 支持工作经历、教育经历、技能、语言、项目经验的动态增删。
 *
 * 数据绑定策略：
 *   - 简单字段（姓名、邮箱等）：data-path="basics.name"
 *   - 列表条目容器：data-entity="work" data-index="0"
 *   - 条目内字段：data-field="company"
 *   - 亮点数组：每行 data-field="highlight" 自动收集为 highlights[]
 *   - 技能关键词：逗号分隔的文本框，读取时 split(',') 转为数组
 *
 * 所有表单控件的 oninput 事件通过事件委托统一绑定，
 * 变更后自动触发 app.updateResume() 实现实时预览。
 */

/* ===================== 主入口 ===================== */

function buildForm(data) {
  buildBasicsSection(data.basics);
  buildWorkSection(data.work);
  buildEducationSection(data.education);
  buildSkillsSection(data.skills);
  buildLanguagesSection(data.languages);
  buildProjectsSection(data.projects);
  bindEditorEvents();
}

/* ===================== 基本信息 ===================== */

function buildBasicsSection(basics) {
  var el = document.getElementById('editor-basics');
  if (!el || !basics) return;

  var city = (basics.location && basics.location.city) ? basics.location.city : '';
  var region = (basics.location && basics.location.region) ? basics.location.region : '';

  el.innerHTML =
    '<div class="editor-field">' +
      '<label for="f-name">姓名</label>' +
      '<input type="text" id="f-name" data-path="basics.name" value="' + escapeAttr(basics.name) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label for="f-label">职位</label>' +
      '<input type="text" id="f-label" data-path="basics.label" value="' + escapeAttr(basics.label) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label for="f-photo">头像URL（用于现代模板）</label>' +
      '<input type="text" id="f-photo" data-path="basics.photo" value="' + escapeAttr(basics.photo || '') + '" placeholder="https://... 留空则显示占位图">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label for="f-email">邮箱</label>' +
      '<input type="email" id="f-email" data-path="basics.email" value="' + escapeAttr(basics.email) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label for="f-phone">手机</label>' +
      '<input type="text" id="f-phone" data-path="basics.phone" value="' + escapeAttr(basics.phone) + '">' +
    '</div>' +
    '<div class="editor-field-row">' +
      '<div class="editor-field">' +
        '<label for="f-city">城市</label>' +
        '<input type="text" id="f-city" data-path="basics.location.city" value="' + escapeAttr(city) + '">' +
      '</div>' +
      '<div class="editor-field">' +
        '<label for="f-region">省份</label>' +
        '<input type="text" id="f-region" data-path="basics.location.region" value="' + escapeAttr(region) + '">' +
      '</div>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label for="f-summary">个人简介</label>' +
      '<textarea id="f-summary" data-path="basics.summary" rows="3">' + escapeHtml(basics.summary) + '</textarea>' +
      // 未来用途：点击后调用 AI API 对个人简介进行智能凝练
      '<button type="button" class="btn-ai-polish" disabled title="AI 润色功能即将上线">&sparkles; AI 润色</button>' +
    '</div>';
}

/* ===================== 工作经历 ===================== */

function buildWorkSection(workArray) {
  var container = document.getElementById('editor-work-list');
  if (!container) return;

  if (!workArray || !workArray.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = workArray.map(function (job, index) {
    return buildWorkEntry(job, index);
  }).join('');
}

function buildWorkEntry(job, index) {
  var highlightsHtml = '';
  if (job.highlights && job.highlights.length) {
    highlightsHtml = job.highlights.map(function (h) {
      return buildHighlightRow(h);
    }).join('');
  } else {
    highlightsHtml = buildHighlightRow('');
  }

  return '<div class="editor-entry" data-entity="work" data-index="' + index + '">' +
    '<div class="editor-entry-header">' +
      '<span class="editor-entry-label">工作经历 #' + (index + 1) + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove-work" data-index="' + index + '">' +
        '&times; 删除' +
      '</button>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>公司名称</label>' +
      '<input type="text" data-field="company" value="' + escapeAttr(job.company) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>职位</label>' +
      '<input type="text" data-field="position" value="' + escapeAttr(job.position) + '">' +
    '</div>' +
    '<div class="editor-field-row">' +
      '<div class="editor-field">' +
        '<label>开始时间</label>' +
        '<input type="text" data-field="startDate" placeholder="YYYY-MM" value="' + escapeAttr(job.startDate) + '">' +
      '</div>' +
      '<div class="editor-field">' +
        '<label>结束时间</label>' +
        '<input type="text" data-field="endDate" placeholder="YYYY-MM 或 至今" value="' + escapeAttr(job.endDate) + '">' +
      '</div>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>工作描述</label>' +
      '<textarea data-field="summary" rows="2">' + escapeHtml(job.summary) + '</textarea>' +
      // 未来用途：点击后调用 AI API 对工作描述进行智能润色
      '<button type="button" class="btn-ai-polish" disabled title="AI 润色功能即将上线">&sparkles; AI 润色</button>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>工作亮点</label>' +
      '<div class="highlights-container">' + highlightsHtml + '</div>' +
      '<button type="button" class="btn-add-inline" data-action="add-highlight">+ 添加亮点</button>' +
    '</div>' +
  '</div>';
}

/* ===================== 教育经历 ===================== */

function buildEducationSection(eduArray) {
  var container = document.getElementById('editor-education-list');
  if (!container) return;

  if (!eduArray || !eduArray.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = eduArray.map(function (edu, index) {
    return buildEduEntry(edu, index);
  }).join('');
}

function buildEduEntry(edu, index) {
  return '<div class="editor-entry" data-entity="education" data-index="' + index + '">' +
    '<div class="editor-entry-header">' +
      '<span class="editor-entry-label">教育经历 #' + (index + 1) + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove-education" data-index="' + index + '">' +
        '&times; 删除' +
      '</button>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>学校名称</label>' +
      '<input type="text" data-field="institution" value="' + escapeAttr(edu.institution) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>专业</label>' +
      '<input type="text" data-field="area" value="' + escapeAttr(edu.area) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>学位</label>' +
      '<input type="text" data-field="degree" value="' + escapeAttr(edu.degree) + '">' +
    '</div>' +
    '<div class="editor-field-row">' +
      '<div class="editor-field">' +
        '<label>开始时间</label>' +
        '<input type="text" data-field="startDate" placeholder="YYYY-MM" value="' + escapeAttr(edu.startDate) + '">' +
      '</div>' +
      '<div class="editor-field">' +
        '<label>结束时间</label>' +
        '<input type="text" data-field="endDate" placeholder="YYYY-MM" value="' + escapeAttr(edu.endDate) + '">' +
      '</div>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>GPA</label>' +
      '<input type="text" data-field="gpa" value="' + escapeAttr(edu.gpa) + '">' +
    '</div>' +
  '</div>';
}

/* ===================== 技能 ===================== */

function buildSkillsSection(skills) {
  var container = document.getElementById('editor-skills-list');
  if (!container) return;

  if (!skills || !skills.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = skills.map(function (skill, index) {
    var keywords = skill.keywords ? skill.keywords.join(', ') : '';
    return buildSkillEntry(skill, index, keywords);
  }).join('');
}

function buildSkillEntry(skill, index, keywordsStr) {
  return '<div class="editor-entry" data-entity="skills" data-index="' + index + '">' +
    '<div class="editor-entry-header">' +
      '<span class="editor-entry-label">技能组 #' + (index + 1) + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove-skill" data-index="' + index + '">' +
        '&times; 删除' +
      '</button>' +
    '</div>' +
    '<div class="editor-field-row">' +
      '<div class="editor-field">' +
        '<label>类别名称</label>' +
        '<input type="text" data-field="name" value="' + escapeAttr(skill.name) + '">' +
      '</div>' +
      '<div class="editor-field">' +
        '<label>掌握程度</label>' +
        '<input type="text" data-field="level" placeholder="精通 / 熟练 / 了解" value="' + escapeAttr(skill.level) + '">' +
      '</div>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>技能标签（逗号分隔）</label>' +
      '<input type="text" data-field="keywords" value="' + escapeAttr(keywordsStr) + '" placeholder="JavaScript, TypeScript, React">' +
    '</div>' +
  '</div>';
}

/* ===================== 语言能力 ===================== */

function buildLanguagesSection(langs) {
  var container = document.getElementById('editor-languages-list');
  if (!container) return;

  if (!langs || !langs.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = langs.map(function (lang, index) {
    return buildLangEntry(lang, index);
  }).join('');
}

function buildLangEntry(lang, index) {
  return '<div class="editor-entry" data-entity="languages" data-index="' + index + '">' +
    '<div class="editor-entry-header">' +
      '<span class="editor-entry-label">语言 #' + (index + 1) + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove-language" data-index="' + index + '">' +
        '&times; 删除' +
      '</button>' +
    '</div>' +
    '<div class="editor-field-row">' +
      '<div class="editor-field">' +
        '<label>语言</label>' +
        '<input type="text" data-field="name" value="' + escapeAttr(lang.name) + '">' +
      '</div>' +
      '<div class="editor-field">' +
        '<label>熟练程度</label>' +
        '<input type="text" data-field="proficiency" value="' + escapeAttr(lang.proficiency) + '">' +
      '</div>' +
    '</div>' +
  '</div>';
}

/* ===================== 项目经验 ===================== */

function buildProjectsSection(projects) {
  var container = document.getElementById('editor-projects-list');
  if (!container) return;

  if (!projects || !projects.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = projects.map(function (proj, index) {
    return buildProjectEntry(proj, index);
  }).join('');
}

function buildProjectEntry(proj, index) {
  var highlightsHtml = '';
  if (proj.highlights && proj.highlights.length) {
    highlightsHtml = proj.highlights.map(function (h) {
      return buildHighlightRow(h);
    }).join('');
  } else {
    highlightsHtml = buildHighlightRow('');
  }

  return '<div class="editor-entry" data-entity="projects" data-index="' + index + '">' +
    '<div class="editor-entry-header">' +
      '<span class="editor-entry-label">项目 #' + (index + 1) + '</span>' +
      '<button type="button" class="btn-remove" data-action="remove-project" data-index="' + index + '">' +
        '&times; 删除' +
      '</button>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>项目名称</label>' +
      '<input type="text" data-field="name" value="' + escapeAttr(proj.name) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>担任角色</label>' +
      '<input type="text" data-field="role" value="' + escapeAttr(proj.role) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>项目链接</label>' +
      '<input type="url" data-field="url" placeholder="https://..." value="' + escapeAttr(proj.url) + '">' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>项目描述</label>' +
      '<textarea data-field="description" rows="2">' + escapeHtml(proj.description) + '</textarea>' +
      // 未来用途：点击后调用 AI API 对项目描述进行智能润色
      '<button type="button" class="btn-ai-polish" disabled title="AI 润色功能即将上线">&sparkles; AI 润色</button>' +
    '</div>' +
    '<div class="editor-field">' +
      '<label>项目亮点</label>' +
      '<div class="highlights-container">' + highlightsHtml + '</div>' +
      '<button type="button" class="btn-add-inline" data-action="add-highlight">+ 添加亮点</button>' +
    '</div>' +
  '</div>';
}

/* ===================== 亮点行 ===================== */

function buildHighlightRow(text) {
  return '<div class="highlight-row">' +
    '<input type="text" data-field="highlight" value="' + escapeAttr(text) + '" placeholder="描述一条亮点或成就">' +
    '<button type="button" class="btn-remove-highlight">&times;</button>' +
    // 未来用途：点击后调用 AI API 对该亮点进行智能润色
    '<button type="button" class="btn-ai-polish btn-ai-polish-sm" disabled title="AI 润色功能即将上线">&sparkles;</button>' +
  '</div>';
}

/* ===================== 动态增删 ===================== */

function addEntry(type) {
  var containerId, buildFn, emptyData;

  /* Map entity type to its container and default data */
  switch (type) {
    case 'work':
      containerId = 'editor-work-list';
      buildFn = buildWorkEntry;
      emptyData = { company: '', position: '', startDate: '', endDate: '', summary: '', highlights: [''] };
      break;
    case 'education':
      containerId = 'editor-education-list';
      buildFn = buildEduEntry;
      emptyData = { institution: '', area: '', degree: '', startDate: '', endDate: '', gpa: '' };
      break;
    case 'skill':
      containerId = 'editor-skills-list';
      buildFn = buildSkillEntry;
      emptyData = { name: '', level: '' };
      break;
    case 'language':
      containerId = 'editor-languages-list';
      buildFn = buildLangEntry;
      emptyData = { name: '', proficiency: '' };
      break;
    case 'project':
      containerId = 'editor-projects-list';
      buildFn = buildProjectEntry;
      emptyData = { name: '', role: '', url: '', description: '', highlights: [''] };
      break;
    default:
      return;
  }

  var container = document.getElementById(containerId);
  if (!container) return;

  /* Count existing entries to determine new index */
  var existing = container.querySelectorAll('.editor-entry');
  var newIndex = existing.length;

  var html;
  if (type === 'skill') {
    html = buildFn(emptyData, newIndex, '');
  } else {
    html = buildFn(emptyData, newIndex);
  }

  container.insertAdjacentHTML('beforeend', html);

  /* After adding, trigger a full preview update */
  if (typeof updateResume === 'function') {
    updateResume();
  }
}

function removeEntry(type, index) {
  var containerId;

  switch (type) {
    case 'work': containerId = 'editor-work-list'; break;
    case 'education': containerId = 'editor-education-list'; break;
    case 'skill': containerId = 'editor-skills-list'; break;
    case 'language': containerId = 'editor-languages-list'; break;
    case 'project': containerId = 'editor-projects-list'; break;
    default: return;
  }

  var container = document.getElementById(containerId);
  if (!container) return;

  /* Find the entry element by data-index */
  var entry = container.querySelector('.editor-entry[data-index="' + index + '"]');
  if (!entry) return;

  /* Prevent removing the last entry — at least one must remain */
  var all = container.querySelectorAll('.editor-entry');
  if (all.length <= 1) return;

  entry.remove();

  /* Re-index remaining entries so data-index stays sequential */
  reindexEntries(container, type);

  /* Trigger preview update */
  if (typeof updateResume === 'function') {
    updateResume();
  }
}

function reindexEntries(container, type) {
  var entries = container.querySelectorAll('.editor-entry');
  entries.forEach(function (entry, i) {
    entry.setAttribute('data-index', i);
    var header = entry.querySelector('.editor-entry-label');
    if (header) {
      /* Update visible label */
      var names = { work: '工作经历', education: '教育经历', skill: '技能组', language: '语言', project: '项目' };
      header.textContent = (names[type] || '条目') + ' #' + (i + 1);
    }
    /* Update remove button data-index */
    var removeBtn = entry.querySelector('.btn-remove');
    if (removeBtn) {
      removeBtn.setAttribute('data-index', i);
    }
  });
}

function addHighlight(entryEl) {
  if (!entryEl) return;

  var highlightsContainer = entryEl.querySelector('.highlights-container');
  if (!highlightsContainer) return;

  highlightsContainer.insertAdjacentHTML('beforeend', buildHighlightRow(''));

  if (typeof updateResume === 'function') {
    updateResume();
  }
}

function removeHighlight(btn) {
  if (!btn) return;

  var row = btn.closest('.highlight-row');
  if (!row) return;

  var container = row.parentNode;
  /* Prevent removing the last highlight — at least one must remain */
  var allRows = container.querySelectorAll('.highlight-row');
  if (allRows.length <= 1) return;

  row.remove();

  if (typeof updateResume === 'function') {
    updateResume();
  }
}

/* ===================== 事件绑定 ===================== */

function bindEditorEvents() {
  var form = document.getElementById('resume-form');
  if (!form) return;

  /* Event delegation: all input/change events inside the form trigger updateResume */
  form.addEventListener('input', function () {
    // 任何表单输入变化都触发实时预览更新
    if (typeof scheduleUpdate === 'function') {
      scheduleUpdate();
    }
  });

  /* Event delegation: button clicks for add/remove operations */
  form.addEventListener('click', function (e) {
    var target = e.target;

    /* Remove entry button */
    var removeBtn = target.closest('.btn-remove');
    if (removeBtn) {
      var type = removeBtn.getAttribute('data-action');
      var index = parseInt(removeBtn.getAttribute('data-index'), 10);
      if (type && type.startsWith('remove-') && !isNaN(index)) {
        var entityType = type.replace('remove-', '');
        removeEntry(entityType, index);
      }
      return;
    }

    /* Add entry button at fieldset level */
    var addBtn = target.closest('[data-action]');
    if (addBtn && addBtn.getAttribute('data-action').startsWith('add-')) {
      var addType = addBtn.getAttribute('data-action').replace('add-', '');
      addEntry(addType);
      return;
    }

    /* Remove highlight button */
    var removeHlBtn = target.closest('.btn-remove-highlight');
    if (removeHlBtn) {
      removeHighlight(removeHlBtn);
      return;
    }
  });
}

/* ===================== 工具 ===================== */

function escapeAttr(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
