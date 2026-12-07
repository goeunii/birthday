const screens = [...document.querySelectorAll('.screen')];
const progressDots = [...document.querySelectorAll('#progress span')];
const backButton = document.querySelector('#backButton');
const soundButton = document.querySelector('#soundButton');
const music = document.querySelector('#birthdayMusic');
const openEnvelope = document.querySelector('#openEnvelope');
const envelopeHint = document.querySelector('#envelopeHint');
const giftButtons = [...document.querySelectorAll('[data-gift]')];
const openLetter = document.querySelector('#openLetter');
const letterState = document.querySelector('#letterState');
const revealScreen = document.querySelector('[data-screen="reveal"]');
const afterGift = document.querySelector('#afterGift');
const blowCandles = document.querySelector('#blowCandles');
const scrollToLetter = document.querySelector('#scrollToLetter');
const finalContent = document.querySelector('.final-content');
const restart = document.querySelector('#restart');

let current = 'welcome';
let envelopeOpened = false;
let opened = new Set();
let soundOn = false;
let revealTimer = null;
const screenOrder = { welcome: 0, gifts: 1, reveal: 1, finale: 2 };

music.volume = 0.58;

function showScreen(name) {
  clearTimeout(revealTimer);
  screens.forEach(screen => screen.classList.toggle('is-active', screen.dataset.screen === name));
  current = name;
  progressDots.forEach((dot, index) => dot.classList.toggle('active', index === screenOrder[name]));
  backButton.hidden = name === 'welcome';
  const target = document.querySelector(`[data-screen="${name}"]`);
  if (target) target.scrollTop = 0;
}

function softHaptic(pattern = 16) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

async function setSound(next) {
  soundOn = next;
  soundButton.setAttribute('aria-pressed', String(next));
  soundButton.setAttribute('aria-label', next ? '배경음악 끄기' : '배경음악 켜기');
  if (next) {
    try { await music.play(); } catch { soundOn = false; soundButton.setAttribute('aria-pressed', 'false'); }
  } else {
    music.pause();
  }
}

soundButton.addEventListener('click', () => setSound(!soundOn));

openEnvelope.addEventListener('click', () => {
  if (!envelopeOpened) {
    envelopeOpened = true;
    openEnvelope.classList.add('opened');
    envelopeHint.textContent = '카드를 눌러 선물을 확인하세요';
    softHaptic([18, 45, 22]);
    if (!soundOn) setSound(true);
    return;
  }
  showScreen('gifts');
});

const giftData = {
  1: {
    photo: 'assets/gift-one.jpg',
    alt: '재순 씨와 가족이 함께 웃고 있는 사진',
    caption: 'OUR MEMORY · 01',
    suspense: '내가 준비한 첫 번째 선물은…',
    title: '쥬얼리 구매 쿠폰 ♡',
    copy: '오늘보다 더 반짝일 재순 씨를 위해,<br>마음에 쏙 드는 것으로 골라보세요!',
    sender: '수민',
    number: 'COUPON NO. 01',
    money: false
  },
  2: {
    photo: 'assets/gift-two-kids.jpg',
    alt: '벚꽃 아래 함께 있는 어린 세 남매의 사진',
    caption: 'OUR MEMORY · 02',
    suspense: '그리고 두 번째 선물은…',
    title: '원하는 선물 쿠폰♡',
    copy: '갖고싶었던 선물이 있다면<br>마음껏 골라주세요!!',
    sender: '가은 · 고은 · 현우',
    number: 'COUPON NO. 02',
    money: true
  }
};

const preloadedImages = [];
function preloadAssets(urls) {
  urls.forEach(url => {
    const img = new Image();
    img.src = url;
    if (img.decode) img.decode().catch(() => {});
    preloadedImages.push(img);
  });
}

if (document.readyState === 'complete') {
  preloadAssets(['assets/gift-one.jpg', 'assets/gift-two-kids.jpg', 'assets/family.jpg']);
} else {
  window.addEventListener('load', () => {
    preloadAssets(['assets/gift-one.jpg', 'assets/gift-two-kids.jpg', 'assets/family.jpg']);
  }, { once: true });
}

function openGift(index) {
  const data = giftData[index];
  clearTimeout(revealTimer);
  revealScreen.classList.remove('revealed');
  afterGift.disabled = true;
  document.querySelector('#giftPhoto').src = data.photo;
  document.querySelector('#giftPhoto').alt = data.alt;
  document.querySelector('#photoCaption').textContent = data.caption;
  document.querySelector('#suspenseCopy').textContent = data.suspense;
  document.querySelector('#reveal-heading').textContent = data.title;
  document.querySelector('#couponCopy').innerHTML = data.copy;
  document.querySelector('#couponSender').textContent = data.sender;
  document.querySelector('#couponNumber').textContent = data.number;
  document.querySelector('#coupon').classList.toggle('money', data.money);
  document.querySelector('#jewelryIcons').hidden = data.money;
  document.querySelector('#amountMark').hidden = !data.money;
  showScreen('reveal');
  softHaptic(18);
  revealTimer = setTimeout(() => {
    revealScreen.classList.add('revealed');
    opened.add(index);
    afterGift.disabled = false;
    updateGiftStates();
    softHaptic([12, 45, 12]);
  }, 2000);
}

function updateGiftStates() {
  giftButtons.forEach(button => {
    const done = opened.has(Number(button.dataset.gift));
    button.classList.toggle('opened', done);
    button.querySelector('.gift-state').textContent = done ? '열어본 선물' : '터치해서 열기';
  });
  const unlocked = opened.size === 2;
  openLetter.disabled = !unlocked;
  openLetter.classList.toggle('unlocked', unlocked);
  openLetter.setAttribute('aria-label', unlocked ? '마지막 편지 열기' : '마지막 편지, 선물을 모두 열면 확인할 수 있습니다');
  letterState.textContent = unlocked ? '편지가 도착했어요 · 터치해서 열기' : `선물 ${2 - opened.size}개를 더 열어주세요`;
}

giftButtons.forEach(button => button.addEventListener('click', () => openGift(Number(button.dataset.gift))));
afterGift.addEventListener('click', () => showScreen('gifts'));
openLetter.addEventListener('click', () => { if (opened.size === 2) showScreen('finale'); });

blowCandles.addEventListener('click', () => {
  const candles = blowCandles.querySelector('.candles');
  if (candles.classList.contains('blown')) return;
  candles.classList.add('blown');
  blowCandles.querySelector('.cake-hint').textContent = '소원이 이루어지길 바라요 ♡';
  softHaptic([12, 35, 12]);
  burstConfetti();
});

scrollToLetter.addEventListener('click', () => {
  finalContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

function burstConfetti() {
  const holder = document.querySelector('#birthdayConfetti');
  holder.innerHTML = '';
  const colors = ['#c73545','#f4c544','#659fce','#b9a5dc','#33725c','#f4a6bc'];
  for (let i = 0; i < 30; i++) {
    const bit = document.createElement('i');
    bit.style.background = colors[i % colors.length];
    bit.style.setProperty('--x', `${(Math.random() - .5) * 420}px`);
    bit.style.setProperty('--y', `${(Math.random() - .45) * 560}px`);
    holder.append(bit);
  }
}

backButton.addEventListener('click', () => {
  if (current === 'reveal' || current === 'finale') showScreen('gifts');
  else if (current === 'gifts') showScreen('welcome');
});

restart.addEventListener('click', () => {
  opened = new Set();
  envelopeOpened = false;
  updateGiftStates();
  openEnvelope.classList.remove('opened');
  envelopeHint.textContent = '봉투를 눌러보세요';
  revealScreen.classList.remove('revealed');
  blowCandles.querySelector('.candles').classList.remove('blown');
  blowCandles.querySelector('.cake-hint').textContent = '초를 눌러 소원을 빌어보세요';
  music.currentTime = 0;
  showScreen('welcome');
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause();
  else if (soundOn) music.play().catch(() => {});
});

updateGiftStates();
showScreen('welcome');
