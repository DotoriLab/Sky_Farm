// 떠 있는 하늘섬: 밭 키우기, 끌어 옮기기, 숨기기
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var CROPS = ['밀', '당근', '호박'];
  var STAGE_NAMES = ['빈 밭', '새싹', '자라는 중', '다 자람'];
  var RIPE = 3;
  var PLOTS = [
    [62, 64], [90, 64], [118, 64],
    [66, 84], [94, 84], [122, 84]
  ];

  var island = document.getElementById('island');
  var plotLayer = document.getElementById('plots');
  var countText = island.querySelector('.count');
  var status = document.getElementById('island-status');
  var harvested = 0;

  // 작물 그림: 단계와 종류에 따라 SVG 조각을 돌려준다 (그리기만 한다)
  function cropShapes(kind, stage) {
    if (stage === 0) return '';
    if (stage === 1) return '<ellipse class="sprout" cx="9" cy="3" rx="3" ry="2"/><ellipse class="sprout" cx="15" cy="3" rx="3" ry="2"/>';
    if (stage === 2) return '<polygon class="sprout" points="5,6 8,-4 11,6"/><polygon class="sprout" points="11,6 14,-6 17,6"/><polygon class="sprout" points="17,6 20,-3 23,6"/>';
    if (kind === '밀') return '<rect class="wheat" x="4" y="-8" width="3" height="14"/><rect class="wheat" x="10.5" y="-10" width="3" height="16"/><rect class="wheat" x="17" y="-8" width="3" height="14"/>';
    if (kind === '당근') return '<polygon class="sprout" points="8,0 12,-9 16,0"/><polygon class="carrot" points="7,1 17,1 12,10"/>';
    return '<polygon class="sprout" points="11,-4 13,-10 15,-4"/><circle class="pumpkin" cx="12" cy="2" r="7"/>';
  }

  function label(plot) {
    return '밭 ' + plot.index + ': ' + plot.kind + ', ' + STAGE_NAMES[plot.stage];
  }

  function render(plot) {
    plot.crop.innerHTML = cropShapes(plot.kind, plot.stage);
    plot.group.setAttribute('aria-label', label(plot));
  }

  function grow(plot) {
    if (plot.stage === RIPE) {
      plot.stage = 0;
      harvested += 1;
      countText.textContent = '수확 ' + harvested;
      status.textContent = plot.kind + '을(를) 거뒀어요. 수확 ' + harvested;
    } else {
      plot.stage += 1;
      status.textContent = label(plot);
    }
    render(plot);
    // 방문자가 누른 밭만 짧게 튄다
    plot.crop.classList.remove('pop');
    void plot.crop.getBBox();
    plot.crop.classList.add('pop');
  }

  PLOTS.forEach(function (pos, i) {
    var group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('class', 'plot');
    group.setAttribute('transform', 'translate(' + pos[0] + ' ' + pos[1] + ')');
    group.setAttribute('tabindex', '0');
    group.setAttribute('role', 'button');
    var soil = document.createElementNS(SVG_NS, 'rect');
    soil.setAttribute('class', 'soil');
    soil.setAttribute('width', '24');
    soil.setAttribute('height', '13');
    soil.setAttribute('rx', '3');
    var crop = document.createElementNS(SVG_NS, 'g');
    crop.setAttribute('class', 'crop');
    group.appendChild(soil);
    group.appendChild(crop);
    plotLayer.appendChild(group);

    var plot = { index: i + 1, kind: CROPS[i % CROPS.length], stage: i % 3 === 0 ? 1 : 0, group: group, crop: crop };
    render(plot);
    group.addEventListener('click', function () { grow(plot); });
    group.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); grow(plot); }
    });
  });

  // 끌어 옮기기: 실제 앱의 점무늬 손잡이(⠿)와 같다
  var handle = island.querySelector('.handle');
  var start = null;

  function place(left, top) {
    var maxLeft = window.innerWidth - island.offsetWidth;
    var maxTop = window.innerHeight - island.offsetHeight;
    island.style.left = Math.max(0, Math.min(left, maxLeft)) + 'px';
    island.style.top = Math.max(0, Math.min(top, maxTop)) + 'px';
    island.style.right = 'auto';
    island.style.bottom = 'auto';
  }

  handle.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var box = island.getBoundingClientRect();
    start = { x: e.clientX - box.left, y: e.clientY - box.top };
    handle.setPointerCapture(e.pointerId);
    island.classList.add('dragging');
  });
  handle.addEventListener('pointermove', function (e) {
    if (start) place(e.clientX - start.x, e.clientY - start.y);
  });
  function stopDrag() { start = null; island.classList.remove('dragging'); }
  handle.addEventListener('pointerup', stopDrag);
  handle.addEventListener('pointercancel', stopDrag);

  var STEP = 24;
  var MOVES = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
  handle.addEventListener('keydown', function (e) {
    var move = MOVES[e.key];
    if (!move) return;
    e.preventDefault();
    var box = island.getBoundingClientRect();
    place(box.left + move[0], box.top + move[1]);
  });

  // 창 크기가 바뀌면 옮겨 둔 섬을 화면 안으로 되돌린다
  window.addEventListener('resize', function () {
    if (island.style.left) {
      var box = island.getBoundingClientRect();
      place(box.left, box.top);
    }
  });

  // 숨기기: 실제 앱의 트레이 아이콘 왼쪽 클릭과 같다
  var toggle = document.getElementById('island-toggle');
  toggle.addEventListener('click', function () {
    var hide = !island.hidden;
    island.hidden = hide;
    toggle.setAttribute('aria-pressed', String(hide));
    toggle.textContent = hide ? '섬 보이기' : '섬 숨기기';
  });
})();
