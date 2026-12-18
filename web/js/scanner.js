const $ = id => document.getElementById(id),
  drop = $('drop'),
  file = $('file'),
  preview = $('preview')
const names = ['Leaf blast', 'Brown spot', 'Hispa damage', 'Healthy']
drop.onclick = () => file.click()
drop.ondragover = e => {
  e.preventDefault();
  drop.classList.add('over')
}
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = e => {
  e.preventDefault();
  drop.ondragleave();
  upload(e.dataTransfer.files[0])
}
$('camera').onchange = () => {
  upload($('camera').files[0]);
  $('camera').value = ''
}
file.onchange = () => {
  upload(file.files[0]);
  file.value = ''
}

function upload(f) {
  if (!f) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 10485760) return $('error').textContent = 'Choose a JPG, PNG or WebP up to 10 MB.'
  scan(URL.createObjectURL(f), false)
}
for (let i of [1, 7, 3, 11, 9, 5]) {
  const btn = document.createElement('button')
  btn.innerHTML = '<img src="assets/samples/' + i + '.jpg" alt="Analyze rice sample ' + i + '">'
  btn.onclick = () => scan('assets/samples/' + i + '.jpg', true)
  document.querySelector('.images').append(btn)
}
let busy = false
async function scan(src, sample) {
  if (busy) return
  busy = true
  $('error').textContent = 'Analyzing…'
  try {
    preview.src = src
    await preview.decode()
    if (Math.min(preview.naturalWidth, preview.naturalHeight) < 32 || preview.naturalWidth * preview.naturalHeight > 32000000) throw Error('size')
    const values = await infer(preview)
    $('caption').textContent = (sample ? 'Sample photo' : 'Your photo') + ' · Closest CNN match'
    $('label').textContent = names[values.indexOf(Math.max(...values))]
    $('scores').innerHTML = values.map((v, i) => '<div class="line"><span>' + names[i] + '</span><b>' + (v < .001 ? '&lt;0.1' : (100 * v).toFixed(1)) + '%</b></div><meter aria-label="' + names[i] + '" value="' + v + '"></meter>').join('')
    document.dispatchEvent(new CustomEvent('paddy:scan', { detail: {
      kind: values.indexOf(Math.max(...values)), score: Math.round(100 * Math.max(...values)), sample
    }}))
    $('start').hidden = true;
    $('result').hidden = false;
    $('error').textContent = ''
    $('careLang').focus({
      preventScroll: true
    });
    $('result').scrollIntoView({
      block: 'start'
    })
  } catch (e) {
    $('error').textContent = e.message === 'size' ? 'Use a photo at least 32 pixels on each side and up to 32 megapixels.' : 'Unable to analyze. Check the image and your connection, then try again.'
  } finally {
    busy = false;
    if (!sample) URL.revokeObjectURL(src)
  }
}
$('reset').onclick = () => {
  $('result').hidden = true;
  $('start').hidden = false;
  preview.removeAttribute('src');
  drop.focus()
}
