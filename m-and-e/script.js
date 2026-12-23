document.getElementById('year').textContent = new Date().getFullYear();
let products = [];
const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const select = document.getElementById('productSelect');

function render(filter = 'الكل') {
  const list = products.filter(p => filter === 'الكل' || p.category === filter);
  grid.innerHTML = list.map(p => `
    <article class="product">
      <img src="${p.image || ''}" alt="${p.title}" loading="lazy" data-id="${p.id}">
      <div class="body">
        <span class="badge">${p.category}</span>
        <h3>${p.title}</h3>
        <p>${p.description || ''}</p>
        <button class="btn" data-order="${p.id}">اطلب أوردر</button>
      </div>
    </article>`).join('');
  empty.hidden = list.length > 0;
  grid.querySelectorAll('img').forEach(img => img.onclick = () => openModal(img.dataset.id));
  grid.querySelectorAll('[data-order]').forEach(b => b.onclick = () => chooseProduct(b.dataset.order));
}
function chooseProduct(id) {
  select.value = id;
  document.getElementById('order').scrollIntoView({behavior:'smooth'});
}
function openModal(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  document.getElementById('modalImg').src = p.image || '';
  document.getElementById('modalTitle').textContent = p.title;
  document.getElementById('modalDesc').textContent = p.description || '';
  document.getElementById('modalLink').href = p.link || '#';
  document.getElementById('modalOrder').onclick = () => { closeModal(); chooseProduct(p.id); };
  document.getElementById('modal').hidden = false;
}
function closeModal(){ document.getElementById('modal').hidden = true; }
document.getElementById('modalClose').onclick = closeModal;
document.getElementById('modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };

document.querySelectorAll('.filter').forEach(btn => btn.onclick = () => {
  document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render(btn.dataset.filter);
});

fetch('products.json?v=' + Date.now())
  .then(r => r.json())
  .then(data => {
    products = data.products || [];
    select.innerHTML = products.map(p => `<option value="${p.id}">${p.title} (${p.category})</option>`).join('');
    render();
  })
  .catch(() => { empty.hidden = false; empty.textContent = 'تعذر تحميل الموديلات حاليًا.'; });

document.getElementById('orderForm').onsubmit = async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const p = products.find(x => x.id === f.get('product'));
  const text = [
    'طلب أوردر جديد من موقع M&E',
    'الاسم: ' + f.get('name'),
    'الموبايل: ' + f.get('phone'),
    'المحافظة: ' + f.get('gov'),
    'العنوان: ' + f.get('address'),
    'الموديل: ' + (p ? p.title : ''),
    'المقاس: ' + (f.get('size') || '-'),
    'الكمية: ' + f.get('qty'),
    'ملاحظات: ' + (f.get('notes') || '-'),
    p && p.link ? 'رابط الموديل: ' + p.link : ''
  ].join('\n');
  try { await navigator.clipboard.writeText(text); } catch (_) {}
  const msg = document.getElementById('orderMsg');
  msg.hidden = false;
  msg.textContent = 'تم تجهيز الأوردر ونسخه. هنفتحلك ماسنجر الصفحة، الصق الأوردر هناك وابعت.';
  window.open('https://m.me/ELGEN.E.M', '_blank');
};
