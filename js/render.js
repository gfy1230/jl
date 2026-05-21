/**
 * 简历渲染模块
 *
 * 职责：接收简历数据对象，将数据动态渲染到右侧预览面板的 DOM 中。
 * 本文件不负责数据加载或表单交互，仅处理"数据 → HTML"的单向映射。
 *
 * 支持多模板渲染：通过 templateId 参数切换显示风格，
 * 模板配置在 templates.js 中定义。
 */

function renderResume(data, templateId) {
  templateId = templateId || DEFAULT_TEMPLATE;
  var tpl = TEMPLATES[templateId] || TEMPLATES[DEFAULT_TEMPLATE];

  if (templateId === 'custom') {
    tpl = resolveCustomTemplate();
  }

  setTemplateClass(templateId);
  applyLayout(tpl);

  if (templateId === 'custom') {
    applyCustomStyles(getCustomConfig());
  } else {
    clearCustomStyles();
  }

  renderHeader(data.basics);

  if (tpl.sections.sidebar.indexOf('photo') !== -1) {
    renderPhoto(data.basics.photo);
  }

  renderWork(data.work);
  renderEducation(data.education);
  renderSkills(data.skills);
  renderLanguages(data.languages);
  renderProjects(data.projects);
}

/* ============== 布局切换 ============== */

function setTemplateClass(templateId) {
  var panel = document.getElementById('preview-panel');
  if (!panel) return;
  TEMPLATE_ORDER.forEach(function (id) {
    panel.classList.remove('template-' + id);
  });
  panel.classList.add('template-' + templateId);
}

function applyLayout(tpl) {
  var body = document.querySelector('.preview-body');
  if (!body) return;
  if (body.dataset.layout === tpl.layout) return;
  body.dataset.layout = tpl.layout;

  var allSections = {};
  body.querySelectorAll('section[id]').forEach(function (sec) {
    allSections[sec.id] = sec;
  });

  body.innerHTML = '';

  var mainSections = tpl.sections.main;
  var sidebarSections = tpl.sections.sidebar;

  if (tpl.layout === 'single-column') {
    var main = document.createElement('div');
    main.className = 'main-content';
    mainSections.forEach(function (id) {
      var sec = getOrCreateSection(id, allSections);
      if (sec) main.appendChild(sec);
    });
    body.appendChild(main);
  } else if (tpl.layout === 'two-column-right') {
    var main = document.createElement('div');
    main.className = 'main-content';
    var aside = document.createElement('aside');

    mainSections.forEach(function (id) {
      var sec = getOrCreateSection(id, allSections);
      if (sec) main.appendChild(sec);
    });
    sidebarSections.forEach(function (id) {
      var sec = getOrCreateSection(id, allSections);
      if (sec) aside.appendChild(sec);
    });

    body.appendChild(main);
    body.appendChild(aside);
  } else if (tpl.layout === 'two-column-left') {
    var aside = document.createElement('aside');
    var main = document.createElement('div');
    main.className = 'main-content';

    sidebarSections.forEach(function (id) {
      var sec = getOrCreateSection(id, allSections);
      if (sec) aside.appendChild(sec);
    });
    mainSections.forEach(function (id) {
      var sec = getOrCreateSection(id, allSections);
      if (sec) main.appendChild(sec);
    });

    body.appendChild(aside);
    body.appendChild(main);
  }
}

function getOrCreateSection(id, cache) {
  if (cache[id]) return cache[id];
  return createSectionElement(id);
}

function createSectionElement(id) {
  var titles = {
    work: '工作经历',
    education: '教育经历',
    projects: '项目经验',
    skills: '技能',
    languages: '语言能力',
    photo: ''
  };
  var section = document.createElement('section');
  section.id = id;
  section.innerHTML = (titles[id] ? '<h2>' + titles[id] + '</h2>' : '') + '<div id="' + id + '-list"></div>';
  return section;
}

/* ============== 自定义模板 ============== */

function getCustomConfig() {
  try {
    var raw = localStorage.getItem('resume-custom-config');
    if (raw) {
      var saved = JSON.parse(raw);
      return mergeConfig(CUSTOM_DEFAULTS, saved);
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(CUSTOM_DEFAULTS));
}

function saveCustomConfig(config) {
  try {
    localStorage.setItem('resume-custom-config', JSON.stringify(config));
  } catch (e) {}
}

function mergeConfig(defaults, saved) {
  var merged = JSON.parse(JSON.stringify(defaults));
  for (var key in saved) {
    if (saved.hasOwnProperty(key) && merged.hasOwnProperty(key)) {
      if (typeof saved[key] === 'object' && !Array.isArray(saved[key])) {
        for (var sub in saved[key]) {
          if (saved[key].hasOwnProperty(sub)) {
            merged[key][sub] = saved[key][sub];
          }
        }
      } else {
        merged[key] = saved[key];
      }
    }
  }
  return merged;
}

function resolveCustomTemplate() {
  var config = getCustomConfig();
  return {
    id: 'custom',
    name: '自定义',
    layout: config.layout,
    sections: config.sections
  };
}

function applyCustomStyles(config) {
  var panel = document.getElementById('preview-panel');
  if (!panel) return;

  panel.style.setProperty('--color-primary', config.colors.primary);
  panel.style.setProperty('--color-bg', config.colors.bg);
  panel.style.setProperty('--color-card', config.colors.card);
  panel.style.setProperty('--color-text', config.colors.text);
  panel.style.setProperty('--color-text-secondary', config.colors.textSecondary);
  panel.style.setProperty('--color-tag-bg', config.colors.tagBg);
  panel.style.setProperty('--color-tag-text', config.colors.tagText);
  panel.style.setProperty('--radius', config.borderRadius + 'px');

  panel.dataset.headerStyle = config.headerStyle;
  panel.dataset.tagStyle = config.tagStyle;
  panel.dataset.fontScale = config.fontSizeScale;

  panel.style.setProperty('--font-scale', config.fontSizeScale === 'small' ? '0.9' : config.fontSizeScale === 'large' ? '1.1' : '1');
}

function clearCustomStyles() {
  var panel = document.getElementById('preview-panel');
  if (!panel) return;

  var vars = ['--color-primary','--color-bg','--color-card','--color-text',
    '--color-text-secondary','--color-tag-bg','--color-tag-text','--radius','--font-scale'];
  vars.forEach(function (v) { panel.style.removeProperty(v); });

  delete panel.dataset.headerStyle;
  delete panel.dataset.tagStyle;
  delete panel.dataset.fontScale;
}

/* ===================== Header ===================== */

function renderHeader(basics) {
  setText('name', basics.name);
  setText('label', basics.label);
  setText('summary', basics.summary);
  renderContact(basics);
}

function renderContact(basics) {
  var el = document.getElementById('contact');
  var items = [];

  if (basics.email) {
    items.push('<a href="mailto:' + escapeHtml(basics.email) + '">' + escapeHtml(basics.email) + '</a>');
  }
  if (basics.phone) {
    items.push('<span>' + escapeHtml(basics.phone) + '</span>');
  }
  if (basics.location) {
    items.push('<span>' + escapeHtml(basics.location.city) + ' \u00B7 ' + escapeHtml(basics.location.region) + '</span>');
  }
  if (basics.profiles) {
    basics.profiles.forEach(function (p) {
      items.push('<a href="' + escapeHtml(p.url) + '" target="_blank" rel="noopener">' + escapeHtml(p.network) + '</a>');
    });
  }

  el.innerHTML = items.join('<span class="contact-sep" aria-hidden="true">|</span>');
}

/* ============== Photo (现代模板) ============== */

function renderPhoto(photoUrl) {
  var container = document.getElementById('photo-list');
  if (!container) return;
  var src = photoUrl || '';
  if (src) {
    container.innerHTML = '<div class="photo-wrap"><img src="' + escapeHtml(src) + '" alt="头像" class="photo-img"></div>';
  } else {
    container.innerHTML = '<div class="photo-wrap"><div class="photo-placeholder">&#x1F464;</div></div>';
  }
}

/* ===================== Work ===================== */

function renderWork(works) {
  var container = document.getElementById('work-list');
  if (!works || !works.length) {
    container.innerHTML = '<p class="empty">暂无工作经历</p>';
    return;
  }

  container.innerHTML = works.map(function (job) {
    var dateStr = formatDateRange(job.startDate, job.endDate);
    var highlights = '';
    if (job.highlights && job.highlights.length) {
      highlights = '<ul>' + job.highlights.map(function (h) {
        return '<li>' + escapeHtml(h) + '</li>';
      }).join('') + '</ul>';
    }

    return '<article class="entry">'
      + '<div class="entry-header">'
      + '<h3>' + escapeHtml(job.position) + '</h3>'
      + '<span class="entry-meta">' + escapeHtml(dateStr) + '</span>'
      + '</div>'
      + '<p class="entry-subtitle">' + escapeHtml(job.company) + '</p>'
      + (job.summary ? '<p class="entry-summary">' + escapeHtml(job.summary) + '</p>' : '')
      + highlights
      + '</article>';
  }).join('');
}

/* ===================== Education ===================== */

function renderEducation(eduList) {
  var container = document.getElementById('education-list');
  if (!eduList || !eduList.length) {
    container.innerHTML = '<p class="empty">暂无教育经历</p>';
    return;
  }

  container.innerHTML = eduList.map(function (edu) {
    var dateStr = formatDateRange(edu.startDate, edu.endDate);
    return '<article class="entry">'
      + '<div class="entry-header">'
      + '<h3>' + escapeHtml(edu.institution) + '</h3>'
      + '<span class="entry-meta">' + escapeHtml(dateStr) + '</span>'
      + '</div>'
      + '<p class="entry-subtitle">' + escapeHtml(edu.degree) + ' \u00B7 ' + escapeHtml(edu.area) + '</p>'
      + (edu.gpa ? '<p class="entry-gpa">GPA: ' + escapeHtml(edu.gpa) + '</p>' : '')
      + '</article>';
  }).join('');
}

/* ===================== Skills ===================== */

function renderSkills(skills) {
  var container = document.getElementById('skills-list');
  if (!skills || !skills.length) {
    container.innerHTML = '<p class="empty">暂无技能信息</p>';
    return;
  }

  container.innerHTML = skills.map(function (skill) {
    var tags = '';
    if (skill.keywords && skill.keywords.length) {
      tags = '<div class="tags">' + skill.keywords.map(function (k) {
        return '<span class="tag">' + escapeHtml(k) + '</span>';
      }).join('') + '</div>';
    }

    return '<div class="skill-group">'
      + '<h4>' + escapeHtml(skill.name) + ' <small>' + escapeHtml(skill.level) + '</small></h4>'
      + tags
      + '</div>';
  }).join('');
}

/* ===================== Languages ===================== */

function renderLanguages(langs) {
  var container = document.getElementById('languages-list');
  if (!langs || !langs.length) {
    container.innerHTML = '<p class="empty">暂无语言信息</p>';
    return;
  }

  container.innerHTML = langs.map(function (lang) {
    return '<p class="lang-item"><strong>' + escapeHtml(lang.name) + '</strong> — ' + escapeHtml(lang.proficiency) + '</p>';
  }).join('');
}

/* ===================== Projects ===================== */

function renderProjects(projects) {
  var container = document.getElementById('projects-list');
  if (!projects || !projects.length) {
    container.innerHTML = '<p class="empty">暂无项目经验</p>';
    return;
  }

  container.innerHTML = projects.map(function (proj) {
    var highlights = '';
    if (proj.highlights && proj.highlights.length) {
      highlights = '<ul>' + proj.highlights.map(function (h) {
        return '<li>' + escapeHtml(h) + '</li>';
      }).join('') + '</ul>';
    }

    var titleHtml = '<h3>' + escapeHtml(proj.name) + '</h3>';
    if (proj.url) {
      titleHtml = '<h3><a href="' + escapeHtml(proj.url) + '" target="_blank" rel="noopener">' + escapeHtml(proj.name) + '</a></h3>';
    }

    return '<article class="entry">'
      + '<div class="entry-header">'
      + titleHtml
      + '<span class="entry-meta">' + escapeHtml(proj.role) + '</span>'
      + '</div>'
      + '<p class="entry-summary">' + escapeHtml(proj.description) + '</p>'
      + highlights
      + '</article>';
  }).join('');
}

/* ===================== Utilities ===================== */

function setText(id, text) {
  var el = document.getElementById(id);
  if (el) {
    el.textContent = text || '';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateRange(start, end) {
  var s = start || '';
  var e = end || '';
  if (s && e) {
    return s + ' — ' + e;
  }
  return s || e;
}
