/**
 * 应用主控制器
 *
 * 职责：
 *   1. 页面初始化：加载 data.json，构建编辑表单，渲染预览
 *   2. readFormData()：从编辑器表单中读取当前所有字段值，重建完整数据对象
 *   3. updateResume()：readFormData → renderResume，实现"表单编辑 → 预览刷新"闭环
 *   4. 防抖调度：表单连续输入时不立即渲染，200ms 无新输入后再执行
 *
 * 数据流：
 *   data.json (初始) → buildForm(左侧) + renderResume(右侧)
 *   用户编辑表单 → debounce → readFormData → renderResume
 */

/* 存储从 JSON 加载的原始数据，用于保留不可编辑字段（如 profiles） */
var storedData = null;

/* 防抖计时器 */
var updateTimer = null;

/* 当前选中的模板 ID，优先从 localStorage 恢复 */
var currentTemplate = (function () {
  try {
    var saved = localStorage.getItem('resume-template');
    if (saved && TEMPLATES[saved]) return saved;
  } catch (e) { /* 静默降级 */ }
  return DEFAULT_TEMPLATE;
})();

/**
 * 页面初始化入口
 *
 * 加载 data.json 作为初始数据，同时构建编辑器表单和渲染预览。
 * profiles 字段在表单中不可编辑，但需要从原始 JSON 中保留并传递到渲染层。
 */
function init() {
  fetch('./data/data.json')
    .then(function (response) {
      if (!response.ok) {
        throw new Error('网络请求失败，状态码: ' + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      storedData = data;
      buildForm(data);
      renderResume(data, currentTemplate);
      applyPagination();
      updateFooter('数据加载完成');
    })
    .catch(function (error) {
      console.error('简历数据加载失败:', error);
      updateFooter('数据加载失败，请确保通过本地服务器访问此页面。');
    });
}

/**
 * 从编辑表单中读取全部字段值，重建完整的简历数据对象
 *
 * 读取策略：
 *   - 简单字段（data-path）：直接取值
 *   - 列表条目（data-entity + data-field）：遍历每个 .editor-entry 容器
 *   - 亮点数组（data-field="highlight"）：收集同一容器内所有亮点输入值
 *   - 技能关键词（data-field="keywords"）：按逗号拆分 → trim → 过滤空字符串
 *
 * @returns {Object} 与 data.json 结构一致的简历数据对象
 */
function readFormData() {
  var data = {
    basics: readBasics(),
    work: readEntries('work'),
    education: readEntries('education'),
    skills: readEntries('skills'),
    languages: readEntries('languages'),
    projects: readEntries('projects')
  };

  /* profiles 在表单中不可编辑，从原始数据中保留 */
  if (storedData && storedData.basics && storedData.basics.profiles) {
    data.basics.profiles = storedData.basics.profiles;
  } else {
    data.basics.profiles = [];
  }

  return data;
}

/**
 * 读取基本信息字段
 */
function readBasics() {
  return {
    name: getByPath('basics.name'),
    label: getByPath('basics.label'),
    photo: getByPath('basics.photo'),
    email: getByPath('basics.email'),
    phone: getByPath('basics.phone'),
    location: {
      city: getByPath('basics.location.city'),
      region: getByPath('basics.location.region')
    },
    summary: getByPath('basics.summary')
  };
}

/**
 * 读取列表类字段（work / education / skills / languages / projects）
 *
 * @param {string} type - 实体类型，对应 data-entity 属性值
 * @returns {Array} 条目数组
 */
function readEntries(type) {
  var entries = [];
  var containers = document.querySelectorAll('.editor-entry[data-entity="' + type + '"]');

  containers.forEach(function (container) {
    var entry = {};
    var fields = container.querySelectorAll('[data-field]');

    fields.forEach(function (field) {
      var fieldName = field.getAttribute('data-field');
      var rawValue = field.value || '';

      if (fieldName === 'highlight') {
        /* 亮点字段：多个 input 收集为数组 */
        var val = rawValue.trim();
        if (val) {
          if (!entry.highlights) {
            entry.highlights = [];
          }
          entry.highlights.push(val);
        }
      } else if (fieldName === 'keywords') {
        /* 技能关键词：逗号分隔字符串 → 数组 */
        entry.keywords = rawValue
          .split(',')
          .map(function (s) { return s.trim(); })
          .filter(Boolean);
      } else {
        entry[fieldName] = rawValue.trim();
      }
    });

    entries.push(entry);
  });

  return entries;
}

/**
 * 通过 data-path 属性查找元素并取值
 */
function getByPath(path) {
  var el = document.querySelector('[data-path="' + path + '"]');
  if (el) {
    return el.value || '';
  }
  return '';
}

/**
 * 核心更新函数：从表单读取数据 → 渲染预览
 *
 * 此函数是"数据与视图分离"架构的唯一桥梁。
 * 任何表单变更最终都通过此函数反映到预览面板。
 */
function updateResume() {
  var data = readFormData();
  renderResume(data, currentTemplate);
  applyPagination();
  updateFooter('预览已更新');
}

/**
 * 防抖调度：延迟 200ms 执行 updateResume
 *
 * 表单连续输入时避免频繁调用 renderResume 造成性能抖动。
 */
function scheduleUpdate() {
  if (updateTimer) {
    clearTimeout(updateTimer);
  }
  updateTimer = setTimeout(function () {
    updateResume();
  }, 200);
}

/**
 * 更新页脚状态文本
 */
function updateFooter(msg) {
  var el = document.getElementById('load-status');
  if (el) {
    el.textContent = '\u00A9 ' + new Date().getFullYear() + ' | ' + msg;
  }
}

/* ===================== 页面启动 ===================== */
document.addEventListener('DOMContentLoaded', function () {
  init();
  if (typeof initAIChat === 'function') {
    initAIChat();
  }

  /*
   * 模板切换按钮
   */
  TEMPLATE_ORDER.forEach(function (id) {
    var btn = document.getElementById('btn-template-' + id);
    if (!btn) return;
    if (id === currentTemplate) {
      btn.classList.add('active');
    }
    btn.addEventListener('click', function () {
      if (id === currentTemplate) return;
      currentTemplate = id;
      try { localStorage.setItem('resume-template', id); } catch (e) {}

      document.querySelectorAll('.btn-template').forEach(function (b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');

      toggleCustomPanel();

      var data = readFormData();
      renderResume(data, currentTemplate);
      applyPagination();
      updateFooter('已切换至「' + TEMPLATES[id].name + '」模板');
    });
  });

  /*
   * 自定义模板配置面板
   */
  toggleCustomPanel();
  bindCustomPanelEvents();

  /*
   * 绑定"导出PDF / 打印"按钮的点击事件
   *
   * 点击后调用浏览器原生 window.print() 打开打印对话框。
   * 用户可在对话框中选择"另存为 PDF"导出 PDF 文件，
   * 或直接选择打印机进行物理打印。
   *
   * 打印样式由 @media print 块自动生效：
   *   - 隐藏编辑器面板、所有按钮、AI 面板
   *   - 简历预览撑满 A4 纸面（210mm x 297mm）
   *   - 使用高对比度黑白配色，适合纸质阅读
   *   - 自动分页处理多页内容
   */
  var exportBtn = document.getElementById('btn-export-pdf');
  if (exportBtn) {
    exportBtn.addEventListener('click', function () {
      applyPagination();
      window.print();
    });
  }
});

/* ===================== 自定义模板面板 ===================== */

function toggleCustomPanel() {
  var panel = document.getElementById('custom-panel');
  if (!panel) return;
  if (currentTemplate === 'custom') {
    panel.removeAttribute('hidden');
    populateCustomPanel();
  } else {
    panel.setAttribute('hidden', '');
  }
}

function populateCustomPanel() {
  var config = getCustomConfig();

  setCfgValue('cfg-primary', config.colors.primary);
  setCfgValue('cfg-bg', config.colors.bg);
  setCfgValue('cfg-header-style', config.headerStyle);
  setCfgValue('cfg-layout', config.layout);
  setCfgValue('cfg-radius', String(config.borderRadius));
  setCfgValue('cfg-font-size', config.fontSizeScale);
  setCfgValue('cfg-tag-style', config.tagStyle);
}

function setCfgValue(id, value) {
  var el = document.getElementById(id);
  if (!el) return;
  el.value = value;
}

function readCustomPanel() {
  var config = getCustomConfig();

  config.colors.primary = getCfgValue('cfg-primary');
  config.colors.bg = getCfgValue('cfg-bg');
  config.headerStyle = getCfgValue('cfg-header-style');
  config.layout = getCfgValue('cfg-layout');
  config.borderRadius = parseInt(getCfgValue('cfg-radius'), 10) || 8;
  config.fontSizeScale = getCfgValue('cfg-font-size');
  config.tagStyle = getCfgValue('cfg-tag-style');

  var sections = {
    'two-column-right': { main: ['work','education','projects'], sidebar: ['skills','languages'] },
    'single-column':    { main: ['work','education','projects','skills','languages'], sidebar: [] },
    'two-column-left':  { main: ['work','education','projects'], sidebar: ['skills','languages'] }
  };
  config.sections = sections[config.layout] || config.sections;

  return config;
}

function getCfgValue(id) {
  var el = document.getElementById(id);
  return el ? el.value : '';
}

function bindCustomPanelEvents() {
  var panel = document.getElementById('custom-panel');
  if (!panel) return;

  var timer = null;
  panel.addEventListener('input', function () {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      if (currentTemplate !== 'custom') return;
      var config = readCustomPanel();
      saveCustomConfig(config);

      var tpl = resolveCustomTemplate();
      applyLayout(tpl);
      applyCustomStyles(config);

      var data = readFormData();
      renderResume(data, 'custom');
      applyPagination();
      updateFooter('自定义样式已更新');
    }, 200);
  });

  panel.addEventListener('change', function () {
    if (timer) clearTimeout(timer);
    if (currentTemplate !== 'custom') return;
    var config = readCustomPanel();
    saveCustomConfig(config);

    var tpl = resolveCustomTemplate();
    applyLayout(tpl);
    applyCustomStyles(config);

    var data = readFormData();
    renderResume(data, 'custom');
    applyPagination();
    updateFooter('自定义样式已更新');
  });
}

