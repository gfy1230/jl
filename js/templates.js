/**
 * 简历模板配置模块
 *
 * 每个模板定义：
 *   - id / name: 标识与显示名称
 *   - layout: CSS 布局类型（single-column | two-column-right | two-column-left）
 *   - sections: 各列包含的 section id 列表
 *
 * 模板切换仅改变布局与 CSS 类，不影响数据模型与编辑器。
 *
 * 自定义模板：用户可通过配置面板调整颜色、布局、排版等，
 * 配置通过 localStorage 持久化，实时预览。
 */
var TEMPLATES = {
  classic: {
    id: 'classic',
    name: '经典',
    layout: 'two-column-right',
    sections: {
      main: ['work', 'education', 'projects'],
      sidebar: ['skills', 'languages']
    }
  },
  minimalist: {
    id: 'minimalist',
    name: '简约',
    layout: 'single-column',
    sections: {
      main: ['work', 'education', 'projects', 'skills', 'languages'],
      sidebar: []
    }
  },
  modern: {
    id: 'modern',
    name: '现代',
    layout: 'two-column-left',
    sections: {
      sidebar: ['photo', 'skills', 'languages'],
      main: ['work', 'education', 'projects']
    }
  },
  custom: {
    id: 'custom',
    name: '自定义',
    layout: 'two-column-right',
    sections: {
      main: ['work', 'education', 'projects'],
      sidebar: ['skills', 'languages']
    }
  }
};

var CUSTOM_DEFAULTS = {
  layout: 'two-column-right',
  colors: {
    primary: '#2563eb',
    bg: '#f8fafc',
    card: '#ffffff',
    text: '#1e293b',
    textSecondary: '#64748b',
    tagBg: '#eff6ff',
    tagText: '#1d4ed8'
  },
  headerStyle: 'gradient',
  borderRadius: 8,
  fontSizeScale: 'normal',
  tagStyle: 'filled',
  sections: {
    main: ['work', 'education', 'projects'],
    sidebar: ['skills', 'languages']
  }
};

var DEFAULT_TEMPLATE = 'classic';

var TEMPLATE_ORDER = ['classic', 'minimalist', 'modern', 'custom'];
