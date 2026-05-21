/**
 * 自动分页模块
 *
 * 职责：
 *   1. 在预览区显示分页虚线标记
 *   2. 在打印前插入 page-break-before 样式
 *   3. 智能分页：section 标题不孤行，entry 不跨页分割
 */

function applyPagination() {
  resetPagination();

  var scroll = document.querySelector('.preview-scroll');
  if (!scroll) return;

  var header = scroll.querySelector('#header');
  var body = scroll.querySelector('.preview-body');
  if (!body) return;

  var pageHeight = 986;

  var headerHeight = header ? header.offsetHeight : 0;
  var current = headerHeight;
  var sections = Array.from(body.querySelectorAll('section'));
  var pageCount = 0;

  sections.forEach(function (section) {
    var h = section.offsetHeight;

    if (current + h > pageHeight && current > headerHeight) {
      section.style.pageBreakBefore = 'always';
      insertPageMarker(scroll, section);
      pageCount++;
      current = h;
    } else {
      current += h;
    }
  });
}

function resetPagination() {
  var scroll = document.querySelector('.preview-scroll');
  if (!scroll) return;

  scroll.querySelectorAll('.page-break-marker').forEach(function (el) {
    el.parentNode.removeChild(el);
  });

  scroll.querySelectorAll('section[style*="page-break-before"]').forEach(function (el) {
    el.style.pageBreakBefore = '';
  });
}

function insertPageMarker(parent, beforeElement) {
  var marker = document.createElement('div');
  marker.className = 'page-break-marker';
  marker.textContent = '--- 分页 ---';
  beforeElement.parentNode.insertBefore(marker, beforeElement);
}
