/**
 * AI 功能模块
 *
 * 未来用途：集成 AI API（如 OpenAI / Claude），对简历文本进行智能润色、
 * 优化表达、生成内容建议。当前为存根实现，所有接口已预留完毕，
 * 只待接入后端 AI 服务。
 *
 * 接入步骤：
 *   1. 在 polishText() 中取消 fetch 调用
 *   2. 配置 API endpoint 和认证密钥
 *   3. 启用编辑器中所有 .btn-ai-polish 按钮
 */

/**
 * AI 润色接口（存根实现）
 *
 * 未来用途：调用 AI API 对指定文本进行润色，根据 type 参数调整润色风格。
 * 当前实现：直接返回原文，保留接口供前端架构验证。
 *
 * 预期 type 参数值及对应的润色策略：
 *   'work-summary'       — 工作经历描述：更专业、更有影响力的动词
 *   'highlight'          — 工作/项目亮点：量化成果，STAR 法则
 *   'project-description'— 项目描述：突出技术栈和创新点
 *   'personal-summary'   — 个人简介：凝练核心竞争力
 *
 * @param {string} originalText - 原始文本
 * @param {string} type - 文本类型，控制润色方向
 * @returns {string} 当前直接返回原文本，未来返回 AI 润色后的文本
 */
function polishText(originalText, type) {
  // 未来实现示例：
  //   const response = await fetch('/api/ai/polish', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({ text: originalText, type: type })
  //   });
  //   const data = await response.json();
  //   return data.result;
  return originalText;
}

/**
 * 初始化 AI 对话面板的折叠/展开交互
 *
 * 未来用途：扩展为完整的聊天系统，支持 WebSocket 实时对话、
 * 上下文管理、多轮对话记忆等。
 */
function initAIChat() {
  var toggleBtn = document.getElementById('ai-chat-toggle');
  var chatBody = document.getElementById('ai-chat-body');

  if (!toggleBtn || !chatBody) {
    return;
  }

  toggleBtn.addEventListener('click', function () {
    var isHidden = chatBody.hasAttribute('hidden');
    if (isHidden) {
      chatBody.removeAttribute('hidden');
      toggleBtn.classList.add('ai-open');
    } else {
      chatBody.setAttribute('hidden', '');
      toggleBtn.classList.remove('ai-open');
    }
  });
}
