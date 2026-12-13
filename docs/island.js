(() => {
  'use strict';

  const sky = document.querySelector('.sky');
  const choices = document.getElementById('scene-switch');
  if (sky && choices) {
    const picture = sky.querySelector('picture');
    const landscape = picture.querySelector('img');
    const source = picture.querySelector('source');
    const night = window.matchMedia(source.media);

    function showScene(dark) {
      const time = dark ? 'night' : 'day';
      sky.dataset.sky = time;
      source.media = dark ? 'all' : 'not all';
      landscape.alt = dark
        ? '모닥불 옆에 농부가 앉아 있고 별자리 고래가 밤하늘을 헤엄쳐요.'
        : '통나무집과 연못이 있는 농장에서 과수원과 등대 섬으로 다리가 이어져요.';
      for (const button of choices.children) {
        button.setAttribute('aria-pressed', String(button.dataset.time === time));
      }
    }

    for (const button of choices.children) {
      button.addEventListener('click', () => showScene(button.dataset.time === 'night'));
    }
    night.addEventListener('change', event => showScene(event.matches));
    showScene(night.matches);
    choices.hidden = false;
  }

  const tabs = document.getElementById('showcase-tabs');
  const img = document.getElementById('showcase-img');
  const cap = document.getElementById('showcase-cap');
  if (tabs && img && cap) {
    const shots = [
      {
        src: 'images/residents.png',
        alt: '농부와 정원사 로봇, 부엉이와 동물들',
        cap: '농부, 정원사 로봇, 부엉이와 동물들이 섬에서 함께 지내요.'
      },
      {
        src: 'images/hero.png',
        alt: '낮 시간대의 하늘 농장과 다리로 이어진 확장 섬',
        cap: '통나무집과 밭, 연못이 있는 낮의 하늘섬이에요.'
      },
      {
        src: 'images/night.png',
        alt: '밤 시간대 모닥불 옆에 앉은 농부와 밤하늘',
        cap: '저녁이 되면 모닥불이 켜지고 밤하늘에 별자리 고래가 지나가요.'
      },
      {
        src: 'images/ui_shop.png',
        alt: '하늘 농장 상점과 섬 꾸미기 화면',
        cap: '양털과 우유, 수확물로 상점에서 장식과 씨앗을 골라요.'
      }
    ];
    for (const btn of tabs.querySelectorAll('[data-shot]')) {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.shot);
        const item = shots[idx];
        if (!item) return;
        img.src = item.src;
        img.alt = item.alt;
        cap.textContent = item.cap;
        for (const other of tabs.querySelectorAll('[data-shot]')) {
          other.setAttribute('aria-selected', String(other === btn));
        }
      });
    }
  }
})();
