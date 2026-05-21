# 简历编辑器

一个纯前端的所见即所得简历编辑器，左侧表单编辑，右侧实时预览。

## 功能

- **实时预览** — 编辑表单，右侧即时渲染
- **4 套模板** — 经典 / 简约 / 现代，外加自定义配色与布局
- **自定义模板** — 主题色、页头风格、布局、圆角、字体大小自由调整
- **PDF 导出** — 一键调用浏览器打印为 PDF，自动分页
- **AI 助手接口** — UI 已预留，待接入 AI 后端
- **零依赖** — 纯 HTML/CSS/JS，无需安装任何工具

## 使用方式

用任意 HTTP 服务器打开项目目录：

```bash
npx serve .
# 或
python -m http.server 8000
```

然后在浏览器访问 `http://localhost:8000`（或 serve 给出的地址）。

## 文件结构

```
├── index.html        # 主页面
├── css/
│   └── style.css     # 全部样式（含 4 套模板 + 打印样式）
├── js/
│   ├── templates.js  # 模板配置
│   ├── render.js     # 数据 → 预览渲染
│   ├── pagination.js # 自动分页
│   ├── editor.js     # 动态表单生成
│   ├── ai.js         # AI 助手面板
│   └── app.js        # 主控制器
└── data/
    └── data.json     # 示例简历数据
```

## 技术栈

HTML5 + CSS3 + Vanilla JavaScript，无框架，无构建工具，无运行时依赖。
