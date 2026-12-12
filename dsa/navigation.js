(() => {
  const shell = document.querySelector('.shell');
  const button = document.querySelector('.sidebar-toggle');
  const headerButton = document.querySelector('.header-toggle');
  const nav = document.getElementById('guide-navigation');
  if (!shell || !button || !nav) return;
  const prefix = 'dsa-guide:navigation:v1:';
  function read(key) { try { return localStorage.getItem(prefix + key); } catch { return null; } }
  function save(key, value) { try { localStorage.setItem(prefix + key, value); } catch {} }
  function setCollapsed(collapsed) {
    shell.classList.toggle('sidebar-collapsed', collapsed);
    nav.hidden = collapsed;
    button.setAttribute('aria-expanded', String(!collapsed));
    button.textContent = collapsed ? '»' : '« Hide navigation';
    button.setAttribute('aria-label', collapsed ? 'Show navigation' : 'Hide navigation');
    button.title = collapsed ? 'Show navigation' : 'Hide navigation';
    if (headerButton) {
      headerButton.setAttribute('aria-expanded', String(!collapsed));
      headerButton.textContent = collapsed ? 'Show navigation' : 'Hide navigation';
    }
  }
  setCollapsed(read('sidebar') === 'closed');
  button.hidden = false;
  function toggleNavigation() {
    const collapsed = !nav.hidden;
    setCollapsed(collapsed);
    save('sidebar', collapsed ? 'closed' : 'open');
  }
  button.addEventListener('click', toggleNavigation);
  if (headerButton) {
    headerButton.hidden = false;
    headerButton.addEventListener('click', toggleNavigation);
  }
  for (const section of nav.querySelectorAll('details[data-nav-key]')) {
    const key = section.dataset.navKey;
    section.open = read(key) !== 'closed';
    section.addEventListener('toggle', () => save(key, section.open ? 'open' : 'closed'));
  }
})();
