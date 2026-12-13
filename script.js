(() => {
  const giftButton = document.querySelector('#gift-button');
  const gift = document.querySelector('.gift');
  const giftBox = document.querySelector('.gift__box');
  const experience = document.querySelector('#experience');
  const landing = document.querySelector('#landing');
  const field = document.querySelector('#flower-field');
  const reveal = document.querySelector('#reveal');
  const curtain = document.querySelector('#curtain');
  const status = document.querySelector('#status');
  const moveAhead = document.querySelector('#move-ahead');
  const cakePage = document.querySelector('#cake-page');
  const cakeContent = document.querySelector('.cake-content');
  const knife = document.querySelector('#knife');
  const cake = document.querySelector('#cake');
  const knifePopup = document.querySelector('#knife-popup');
  const birthdaySong = document.querySelector('#birthday-song');
  const cakeMessage = document.querySelector('#cake-message');
  let knifeActive = false;
  let dragOrigin = null;

  async function showCakePage() {
    curtain.classList.add('is-closing');
    await wait(150);
    reveal.classList.remove('is-visible');
    reveal.setAttribute('aria-hidden', 'true');
    cakePage.classList.add('is-visible');
    cakePage.setAttribute('aria-hidden', 'false');
    await wait(200);
    curtain.classList.add('is-open');
    await wait(1700);
    curtain.classList.remove('is-closing', 'is-open');
    knifePopup.classList.add('is-open');
  }

  moveAhead.addEventListener('click', showCakePage);

  knife.addEventListener('pointerdown', (event) => {
    if (cake.classList.contains('is-cut')) return;
    event.preventDefault();
    knifeActive = true;
    knife.classList.add('is-active');
    knifePopup.classList.remove('is-open');
    dragOrigin = { x: event.clientX, y: event.clientY, blade: knife.querySelector(".knife__blade").getBoundingClientRect() };
    knife.setPointerCapture(event.pointerId);
  });

  knife.addEventListener('pointermove', (event) => {
    if (!knifeActive || !dragOrigin) return;
    const dx = event.clientX - dragOrigin.x;
    const dy = event.clientY - dragOrigin.y;
    knife.style.transform = `translate(${dx}px, calc(-50% + ${dy}px)) rotate(-20deg)`;
    const blade = dragOrigin.blade;
    const art = cake.querySelector(".cake-art").getBoundingClientRect();
    const target = { left: art.left + art.width * .2, right: art.left + art.width * .8,
      top: art.top + art.height * .32, bottom: art.top + art.height * .62 };
    if (blade.left + dx < target.right && blade.right + dx > target.left &&
        blade.top + dy < target.bottom && blade.bottom + dy > target.top) {
      cutCake();
    }
  });

  function releaseKnife() {
    dragOrigin = null;
    knife.style.transform = '';
  }

  knife.addEventListener('pointerup', releaseKnife);
  knife.addEventListener('pointercancel', releaseKnife);
  knife.addEventListener('click', () => {
    if (knifeActive && !cake.classList.contains('is-cut')) {
      cakeMessage.textContent = 'Now drag the knife to the cake.';
    }
  });

  function celebrateWithFireworks() {
    if (reducedMotion) return;
    const sky = cakePage.querySelector('.birthday-fireworks');
    const sparks = document.createDocumentFragment();
    const colors = ['#bd5168', '#ce923c', '#a26db4', '#528e85'];
    [18, 76, 43, 85, 26, 58].forEach((x, burst) => {
      for (let i = 0; i < 26; i++) {
        const angle = i * Math.PI * 2 / 26;
        const radius = (i % 2 ? 46 : 68) * (0.8 + Math.random() * 0.4);
        const spark = document.createElement('i');
        spark.style.left = x + '%';
        spark.style.top = (30 + (burst % 3) * 15) + '%';
        spark.style.color = colors[(burst + i % 2) % colors.length];
        spark.style.setProperty('--dx', Math.cos(angle) * radius + 'px');
        spark.style.setProperty('--dy', (Math.sin(angle) * radius + 9) + 'px');
        spark.style.setProperty('--delay', burst * 0.4 + 's');
        sparks.append(spark);
      }
    });
    sky.replaceChildren(sparks);
    window.setTimeout(() => sky.replaceChildren(), 3200);
  }

  const balloonGame = cakePage.querySelector('.balloon-game');
  const balloons = Array.from(balloonGame.querySelectorAll('button'));
  const popCount = balloonGame.querySelector('.pop-count');
  let popAudio;

  async function playPop() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    popAudio ??= new Context();
    if (popAudio.state !== 'running') await popAudio.resume();
    const duration = .13;
    const buffer = popAudio.createBuffer(1, Math.ceil(popAudio.sampleRate * duration), popAudio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / popAudio.sampleRate;
      samples[i] = (.45 * Math.sin(2 * Math.PI * 130 * t) + .55 * (Math.random() * 2 - 1)) * Math.exp(-48 * t) * .65;
    }
    const burst = popAudio.createBufferSource();
    burst.buffer = buffer;
    burst.connect(popAudio.destination);
    burst.onended = () => burst.disconnect();
    burst.start();
  }

  balloons.forEach(balloon => balloon.addEventListener('click', () => {
    balloon.disabled = true;
    playPop().catch(() => {});
    for (let i = 0; i < 10; i++) {
      const bit = document.createElement('i');
      const angle = i * Math.PI / 5;
      bit.style.setProperty('--dx', Math.cos(angle) * 48 + 'px');
      bit.style.setProperty('--dy', Math.sin(angle) * 48 + 'px');
      balloon.append(bit);
    }
    const left = balloons.filter(item => !item.disabled);
    popCount.textContent = balloon.querySelector('.heart-letter').textContent + ' revealed. ' + left.length + ' left';
    if (left.length) {
      left[0].focus({preventScroll: true});
    } else {
      balloonGame.querySelector('.hina-wish').hidden = false;
      balloonGame.querySelector('h2').textContent = 'Hina';
      popCount.textContent = 'Scroll down for a letter ↓';
      document.body.classList.add('letter-ready');
      document.querySelector('#letter-stop').hidden = false;
      drawEnvelope();
    }
  }));

  function drawEnvelope() {
    const ctx = document.querySelector('#envelope-art').getContext('2d');
    const paper = ctx.createLinearGradient(0, 0, 720, 460);
    paper.addColorStop(0, '#fff3d8');
    paper.addColorStop(1, '#dcbfa1');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 720, 460);
    ctx.strokeStyle = '#ba9a7b';
    ctx.lineWidth = 2;
    for (const y of [460, 0]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(360, 244);
      ctx.lineTo(720, y);
      if (!y) { ctx.fillStyle = '#f6e5cb'; ctx.fill(); }
      ctx.stroke();
    }
    for (let i = 0; i < 13500; i++) {
      ctx.fillStyle = 'rgba(113,74,53,.07)';
      ctx.fillRect(Math.random()*720, Math.random()*460, 2, 1);
    }
    const wax = ctx.createRadialGradient(350,230,4,360,244,38);
    wax.addColorStop(0,'#cb7580'); wax.addColorStop(.8,'#983d52'); wax.addColorStop(1,'#ba6271');
    ctx.fillStyle = wax; ctx.beginPath(); ctx.arc(360,244,38,0,Math.PI*2); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd6bf'; ctx.font = 'italic 37px Georgia'; ctx.fillText('W',360,256);
    ctx.fillStyle = '#714850'; ctx.font = 'italic 36px Georgia'; ctx.fillText('From Weird',360,362);
  }

  document.querySelector('#open-letter').addEventListener('click', () => {
    document.querySelector('.mail-card').hidden = true;
    const note = document.querySelector('#birthday-letter');
    note.hidden = false;
    forYouButton.hidden = false;
    note.focus({preventScroll:true});
    note.scrollIntoView({block:'center', behavior: reducedMotion ? 'instant' : 'smooth'});
  });

  const forYouButton = document.querySelector('#for-you-button');
  forYouButton.addEventListener('click', () => {
    const card = document.querySelector('#for-you-card');
    document.querySelector('.mail-card').hidden = true;
    document.querySelector('#birthday-letter').hidden = true;
    forYouButton.hidden = true;
    card.hidden = false;
    card.querySelector('figcaption').focus({ preventScroll: true });
    card.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' });
  });

  function showBalloons() {
    cakeContent.classList.add('popping-balloons');
    balloonGame.hidden = false;
    balloonGame.querySelector('h2').focus({preventScroll: true});
    popCount.textContent = balloons.length + ' left';
    if (birthdaySong.paused) {
      balloonGame.addEventListener('click', () => birthdaySong.play().catch(() => {}), {once: true});
    }
  }

  function cutCake() {
    window.setTimeout(showBalloons, 4400);
    celebrateWithFireworks();
    cake.classList.add('is-cut');
    knifeActive = false;
    dragOrigin = null;
    knife.disabled = true;
    knife.classList.add('is-finished');
    cakeMessage.textContent = '';
    status.textContent = 'Happy Birthday! Cake cut.';
    birthdaySong.play().catch(() => {
      cakeMessage.textContent = 'Tap here for your birthday song.';
      cakeMessage.addEventListener('click', () => birthdaySong.play(), { once: true });
    });
  }
  // Watercolor rose artwork sampled from the reference.

  const referenceFlower = 'flower-reference.png';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fieldBounds = field.getBoundingClientRect();
  const flowerSize = window.innerWidth <= 600
    ? Math.min(147.84, Math.max(102.96, window.innerWidth * 0.33))
    : Math.min(191.4, Math.max(121.44, window.innerWidth * 0.1056));
  // Pack flower centers closer than the bloom diameter so there are no open
  // gaps between petals; calculate the count from the actual viewport size.
  const cellSize = flowerSize * 0.42;
  const columns = Math.max(1, Math.ceil(fieldBounds.width / cellSize));
  const rows = Math.max(1, Math.ceil(fieldBounds.height / cellSize));
  const flowerCount = columns * rows;
  const colors = ['cream', 'pink-reference', 'peach-reference', 'lilac', 'apricot', 'berry', 'sky'];

  // A fixed seed keeps every flower on the exact same path when it returns.
  function randomFor(index, salt) {
    const value = Math.sin((index + 1) * 127.1 + salt * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function createFlower(index) {
    const image = document.createElement('img');
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = ((column + 0.5 + (randomFor(index, 1) - 0.5) * 0.7) / columns) * 100;
    const y = ((row + 0.5 + (randomFor(index, 2) - 0.5) * 0.7) / rows) * 100;
    const angle = randomFor(index, 3) * Math.PI * 2;
    const distance = 55 + randomFor(index, 4) * 48;
    const delay = reducedMotion ? 0 : Math.round(randomFor(index, 7) * 580);
    const size = 0.78 + randomFor(index, 5) * 0.48;

    image.className = `flower flower--${colors[Math.floor(randomFor(index, 9) * colors.length)]}`;
    image.alt = '';
    image.draggable = false;
    image.src = referenceFlower;
    image.style.left = `${x}%`;
    image.style.top = `${y}%`;
    image.style.setProperty('--delay', `${delay}ms`);
    image.style.setProperty('--exit-delay', `${reducedMotion ? 0 : Math.round(randomFor(index, 8) * 240)}ms`);
    image.style.setProperty('--tilt', `${(randomFor(index, 6) - 0.5) * 42}deg`);
    image.style.setProperty('--size', size.toFixed(2));
    image.dataset.targetX = `${x}%`;
    image.dataset.targetY = `${y}%`;
    image.dataset.angle = `${angle}`;
    image.dataset.distance = `${distance}`;
    field.append(image);
  }

  for (let i = 0; i < flowerCount; i += 1) createFlower(i);

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 20 : ms));
  }

  function showerFromHands() {
    if (reducedMotion || !reveal.classList.contains('is-visible')) return;
    const photo = reveal.querySelector('.birthday-picture').getBoundingClientRect();
    const layer = reveal.querySelector('.birthday-content');
    const bounds = layer.getBoundingClientRect();
    reveal.querySelectorAll('.boy-arm i').forEach((hand, side) => {
      const palm = hand.getBoundingClientRect();
      const x = palm.left + palm.width / 2;
      const y = palm.top + palm.height / 2;
      for (let i = 0; i < 9; i++) {
        const bloom = document.createElement('span');
        bloom.className = 'thrown-bloom';
        bloom.setAttribute('aria-hidden', 'true');
        bloom.textContent = ['🌹', '🌸', '🌼', '🌷'][i % 4];
        bloom.style.left = (x - bounds.left) + 'px';
        bloom.style.top = (y - bounds.top) + 'px';
        layer.append(bloom);
        const dx = photo.left + photo.width * Math.random() - x;
        const dy = photo.top + photo.height * (.45 + .55 * Math.random()) - y;
        const outward = (side ? 1 : -1) * (14 + Math.random() * 50);
        const arc = bloom.animate([
          {transform: 'translate(-50%, -50%) scale(.45)', opacity: 1},
          {transform: `translate(${outward}px, ${-10 - Math.random()*45}px) rotate(35deg)`, offset: .22},
          {transform: `translate(${dx}px, ${dy}px) rotate(${outward*4}deg)`, opacity: 0}
        ], {duration: 1550 + Math.random()*800, easing: 'ease-in'});
        arc.onfinish = () => bloom.remove();
      }
    });
    window.setTimeout(showerFromHands, 1800);
  }

  async function openGift() {
    if (giftButton.disabled) return;
    giftButton.disabled = true;
    gift.classList.add('is-opening');
    status.textContent = 'The gift is opening.';

    // Open the lid first, then launch all flowers out from the box opening.
    await wait(reducedMotion ? 20 : 750);
    const stageRect = experience.getBoundingClientRect();
    const boxRect = giftBox.getBoundingClientRect();
    const originX = boxRect.left + boxRect.width / 2 - stageRect.left;
    const originY = boxRect.top + 4 - stageRect.top;
    field.querySelectorAll('.flower').forEach((flower, index) => {
      const targetX = parseFloat(flower.dataset.targetX) / 100 * stageRect.width;
      const targetY = parseFloat(flower.dataset.targetY) / 100 * stageRect.height;
      const angle = Number(flower.dataset.angle);
      const distance = Number(flower.dataset.distance);
      flower.style.setProperty('--from-x', `${originX + (randomFor(index, 10) - .5) * boxRect.width * .85 - targetX}px`);
      flower.style.setProperty('--from-y', `${originY - targetY}px`);
      flower.style.setProperty('--tilt', `${(Math.random() - 0.5) * 42}deg`);
      flower.style.setProperty('--drift-x', `${Math.cos(angle) * distance * 0.012}vw`);
      flower.style.setProperty('--drift-y', `${Math.sin(angle) * distance * 0.012}vh`);
    });
    status.textContent = 'Your flowers are arriving.';
    landing.classList.add('is-flowering');
    field.classList.add('is-blooming');

    await wait(580 + 1080);
    await new Promise(resolve => window.setTimeout(resolve, 2000));
    curtain.classList.add('is-closing');
    landing.classList.add('is-leaving');
    field.classList.replace('is-blooming', 'is-retreating');
    await wait(240 + 720);
    field.classList.remove('is-retreating');
    reveal.classList.add('is-visible');
    reveal.setAttribute('aria-hidden', 'false');
    await wait(100);
    curtain.classList.add('is-open');
    await wait(1700);
    curtain.classList.remove('is-closing', 'is-open');
    reveal.classList.add('is-tossing');
    window.setTimeout(showerFromHands, 540);
    status.textContent = 'The curtain opens to reveal your surprise.';
  }

  giftButton.addEventListener('click', openGift);
})();












