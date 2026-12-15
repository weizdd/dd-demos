const burger = document.querySelector('.burger');
const nav = document.querySelector('nav');
function setNav(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть навигацию' : 'Открыть навигацию');
}
burger.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  setNav(opening);
  if (opening) nav.querySelector('a').focus({preventScroll:true});
});
nav.addEventListener('focusout', event => {
  if (event.relatedTarget && !nav.contains(event.relatedTarget) && event.relatedTarget !== burger) {
    setNav(false);
  }
});
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setNav(false);
    burger.focus();
  }
});

// Сохраняем доступ к спискам, телефонам и маршрутам и без JavaScript.
const prices = document.querySelector('#prices');
const calls = document.querySelector('#calls');
if (typeof prices.showModal === 'function') {
  document.querySelector('.price-lists').hidden = true;
  document.querySelectorAll('[data-menu]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const list = document.getElementById(link.dataset.menu).cloneNode(true);
      list.removeAttribute('id');
      prices.querySelector('.current-list').replaceChildren(list);
      prices.setAttribute('aria-label', list.querySelector('h3').textContent);
      prices.showModal();
      prices.scrollTop = 0;
    });
  });
  document.querySelectorAll('[data-call]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      if (prices.open) prices.close();
      calls.showModal();
    });
  });
  for (const modal of [prices, calls]) {
    modal.querySelector('.close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const box = modal.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) modal.close();
    });
  }
}

const cafes = [...document.querySelectorAll('.locations article')];
const map = document.querySelector('.locations iframe');
const switches = [...document.querySelectorAll('.switch button')];
const locations = document.querySelectorAll('[data-location]');
function showCafe(index) {
  cafes.forEach((cafe, i) => {
    cafe.hidden = i !== index;
    switches[i].setAttribute('aria-pressed', String(i === index));
  });
  const point = cafes[index].dataset.coords;
  const url = 'https://yandex.ru/map-widget/v1/?ll=' + point + '&z=17&pt=' + point + ',pm2dgm';
  if (map.getAttribute('src') !== url) map.src = url;
  map.title = 'Coffee Green, ' + switches[index].textContent + ' — Яндекс Карты';
}
document.querySelector('.switch').hidden = false;
switches.forEach((button, i) => button.addEventListener('click', () => showCafe(i)));
locations.forEach(link => link.addEventListener('click', () => showCafe(Number(link.dataset.location))));
showCafe(0);

// Часы из таблиц филиалов, всегда по местному времени Димитровграда.
const localDay = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Ulyanovsk' });
function updateHours() {
  const day = localDay.format(new Date());
  const row = day === 'Sat' ? 1 : day === 'Sun' ? 2 : 0;
  locations.forEach((link, index) => {
    const time = cafes[index].querySelectorAll('dd')[row].textContent;
    link.querySelector('span').textContent = time;
    link.setAttribute('aria-description', 'Часы работы на сегодня. Показать на карте');
  });
}
updateHours();
setInterval(updateHours, 60000);
