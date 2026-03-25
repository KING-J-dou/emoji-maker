const canvas = document.getElementById('emojiCanvas');
const ctx = canvas.getContext('2d');

// 状态
let state = {
  mode: 'image',       // 'image' | 'text'
  image: null,
  imageScale: 100,
  imagePosX: 0,
  imagePosY: 0,
  text: '😊',
  fontSize: 140,
  textColor: '#ffffff',
  fontFamily: 'Arial',
  bgColor: '#FF6B6B',
  transparentBg: false,
  borderRadius: 50,
  borderWidth: 0,
  borderColor: '#ffffff',
};

// 渲染
function render() {
  const size = 512;
  ctx.clearRect(0, 0, size, size);

  // 圆角裁剪路径
  const r = (state.borderRadius / 100) * (size / 2);
  ctx.save();
  roundedRect(ctx, 0, 0, size, size, r);
  ctx.clip();

  // 背景
  if (!state.transparentBg) {
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, size, size);
  }

  // 内容
  if (state.mode === 'image' && state.image) {
    drawImage();
  } else if (state.mode === 'text') {
    drawText();
  }

  ctx.restore();

  // 边框（在裁剪外绘制）
  if (state.borderWidth > 0) {
    ctx.save();
    roundedRect(ctx, 0, 0, size, size, r);
    ctx.strokeStyle = state.borderColor;
    ctx.lineWidth = state.borderWidth * 2;
    ctx.stroke();
    ctx.restore();
  }
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawImage() {
  const size = 512;
  const scale = state.imageScale / 100;
  const img = state.image;
  const aspect = img.width / img.height;

  let sw, sh;
  if (aspect > 1) {
    sh = size / scale;
    sw = sh * aspect;
  } else {
    sw = size / scale;
    sh = sw / aspect;
  }

  const dx = (size - sw) / 2 + state.imagePosX * 2;
  const dy = (size - sh) / 2 + state.imagePosY * 2;
  ctx.drawImage(img, dx, dy, sw, sh);
}

function drawText() {
  const size = 512;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = state.textColor;
  ctx.font = `${state.fontSize}px ${state.fontFamily}`;
  ctx.fillText(state.text, size / 2, size / 2);
}

// 下载
document.getElementById('btnDownload').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'emoji.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// 复制到剪贴板
document.getElementById('btnCopy').addEventListener('click', async () => {
  try {
    canvas.toBlob(async (blob) => {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      showToast('✅ 已复制到剪贴板！');
    });
  } catch {
    showToast('❌ 复制失败，请手动下载');
  }
});

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2500);
}

// 模式切换
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    state.mode = tab.dataset.mode;
    document.getElementById('panel-image').classList.toggle('hidden', state.mode !== 'image');
    document.getElementById('panel-text').classList.toggle('hidden', state.mode !== 'text');
    render();
  });
});

// 图片上传
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');

uploadArea.addEventListener('click', () => fileInput.click());

uploadArea.addEventListener('dragover', e => {
  e.preventDefault();
  uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));

uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) loadImage(file);
});

fileInput.addEventListener('change', e => {
  if (e.target.files[0]) loadImage(e.target.files[0]);
});

function loadImage(file) {
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      state.image = img;
      uploadArea.querySelector('p').textContent = file.name;
      render();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// 图片控制
bind('imageScale', v => { state.imageScale = +v; document.getElementById('imageScaleVal').textContent = v + '%'; });
bind('imagePosX', v => { state.imagePosX = +v; });
bind('imagePosY', v => { state.imagePosY = +v; });

// 文字控制
bind('textInput', v => { state.text = v || '😊'; });
bind('fontSize', v => { state.fontSize = +v; document.getElementById('fontSizeVal').textContent = v + 'px'; });
bind('textColor', v => { state.textColor = v; });
bind('fontFamily', v => { state.fontFamily = v; });

// 公共控制
bind('bgColor', v => {
  state.bgColor = v;
  document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
});

bind('borderRadius', v => {
  state.borderRadius = +v;
  document.getElementById('borderRadiusVal').textContent =
    v == 50 ? '50%（圆形）' : v == 0 ? '0%（方形）' : v + '%';
});

bind('borderWidth', v => { state.borderWidth = +v; document.getElementById('borderWidthVal').textContent = v + 'px'; });
bind('borderColor', v => { state.borderColor = v; });

document.getElementById('transparentBg').addEventListener('change', e => {
  state.transparentBg = e.target.checked;
  render();
});

// 颜色预设
document.querySelectorAll('.color-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.bgColor = btn.dataset.color;
    document.getElementById('bgColor').value = btn.dataset.color;
    render();
  });
});

function bind(id, fn) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('input', e => { fn(e.target.value); render(); });
}

// 初始渲染
render();
