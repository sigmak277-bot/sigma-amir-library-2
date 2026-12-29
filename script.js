const $ = id => document.getElementById(id);

// Animated name, one letter at a time
$('name').innerHTML = [...'Σ-AMIR']
  .map((c, i) => `<span style="animation-delay:${i * 0.09}s">${c}</span>`).join('');

const docs = [...DOCUMENTS].sort((a, b) => b.date.localeCompare(a.date));
let category = 'All';

function el(tag, text, className) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (className) e.className = className;
  return e;
}

function card(d) {
  const box = el('article', '', 'card');
  const type = d.file.split('.').pop().toUpperCase();
  const date = new Date(d.date + 'T00:00').toLocaleDateString('en-GB', { dateStyle: 'medium' });
  const actions = el('div', '', 'actions');
  const view = el('button', 'View online', 'btn');
  view.onclick = () => openViewer(d);
  const download = el('a', 'Download ' + type, 'btn gold');
  download.href = d.file;
  download.download = '';
  actions.append(view, download);
  box.append(el('h3', d.title), el('small', `${d.category}, ${date}`), el('p', d.description), actions);
  return box;
}

function openViewer(d) {

    const url = new URL(d.file, location.href).href;
    const isPdf = /\.pdf$/i.test(d.file);

    const local = location.protocol === 'file:' ||
        ['localhost', '127.0.0.1'].includes(location.hostname);

    if (!isPdf && local) {
        alert('Word and PowerPoint viewing works after the site is online. You can download the file now.');
        return;
    }

    const src = isPdf
        ? url
        : 'https://view.officeapps.live.com/op/view.aspx?src=' +
          encodeURIComponent(url);

    // Create the antique treasure chest animation
    const intro = document.createElement('div');
    intro.id = 'treasure-intro';

    intro.innerHTML = `
        <div class="treasure-chest">
            <div class="chest-glow"></div>
            <div class="chest-base"></div>
            <div class="chest-lid"></div>
            <div class="chest-lock"></div>
        </div>
    `;

    document.body.appendChild(intro);

    // Open the selected document after the chest animation
    setTimeout(() => {

        intro.remove();

        $('vtitle').textContent = d.title;
        $('vframe').src = src;
        $('vopen').href = src;

        $('viewer').showModal();

    }, 1800);

}

function render() {
  const q = $('search').value.trim().toLowerCase();
  const found = docs.filter(d =>
    (category === 'All' || d.category === category) &&
    (d.title + ' ' + d.description).toLowerCase().includes(q));
  $('all').replaceChildren(...found.map(card));
  $('empty').hidden = found.length > 0;
}

['All', 'ECD', 'HFP', 'English', 'Stats', 'Rest'].forEach(name => {
  const b = el('button', name, 'btn');
  b.setAttribute('aria-pressed', name === category);
  b.onclick = () => {
    category = name;
    [...$('filters').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  };
  $('filters').append(b);
});

$('latest').replaceChildren(...docs.slice(0, 3).map(card));
$('search').oninput = render;
render();

// Scroll reveal (threshold 0 so very tall sections still appear)
const watcher = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); watcher.unobserve(e.target); }
}), { threshold: 0 });
document.querySelectorAll('.reveal').forEach(s => watcher.observe(s));
