document.addEventListener('DOMContentLoaded', async () => {
  const wrap = document.getElementById('courseCatalog');
  if (!wrap) return;
  const data = await loadCourseData();
  wrap.innerHTML = data.courses.map(renderCourseCard).join('');
});
