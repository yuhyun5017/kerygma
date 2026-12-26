/* Borderless Bible-version picker: hover, click, touch and keyboard support. */
(function () {
  const picker = document.getElementById('bibleVersionPicker');
  const select = document.getElementById('bibleVersionSelect');
  const trigger = document.getElementById('bibleVersionTrigger');
  const menu = document.getElementById('bibleVersionMenu');
  const current = document.getElementById('bibleVersionCurrent');
  if (!picker || !select || !trigger || !menu) return;

  const options = Array.from(select.options).map(option => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'option');
    button.dataset.value = option.value;
    button.textContent = option.text;
    button.tabIndex = -1;
    menu.appendChild(button);
    button.addEventListener('click', () => {
      select.value = option.value;
      syncSelection();
      select.dispatchEvent(new Event('change', { bubbles: true }));
      close();
      trigger.focus({ preventScroll: true });
    });
    return button;
  });

  function syncSelection() {
    current.textContent = select.options[select.selectedIndex].text;
    options.forEach(button => button.setAttribute('aria-selected', String(button.dataset.value === select.value)));
  }
  function open() {
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  }
  function close() {
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  }
  picker.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') open(); });
  picker.addEventListener('pointerleave', close);
  trigger.addEventListener('click', () => { if (menu.hidden) open(); else close(); });
  select.addEventListener('change', syncSelection);
  document.addEventListener('pointerdown', event => { if (!picker.contains(event.target)) close(); });
  picker.addEventListener('focusout', () => {
    queueMicrotask(() => { if (!picker.contains(document.activeElement)) close(); });
  });
  picker.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault(); close(); trigger.focus({ preventScroll: true }); return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); open();
    const index = options.indexOf(document.activeElement);
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else if (index < 0) next = event.key === 'ArrowUp' ? options.length - 1 : Math.max(0, select.selectedIndex);
    else next = (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next].focus({ preventScroll: true });
    options[next].scrollIntoView({ block: 'nearest' });
  });
  syncSelection();
})();
