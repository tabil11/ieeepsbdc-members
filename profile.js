var FIELDS = ['currentPos','prevPos','institution','memberId','memberStatus','award','globalPos'];
var _slug, _defaults, _profile;

function initProfile(slug, defaults) {
  _slug = slug;
  _defaults = defaults;
  _profile = Object.assign({}, defaults);
  try {
    var saved = localStorage.getItem('psbdc_' + slug);
    if (saved) {
      var d = JSON.parse(saved);
      for (var k of Object.keys(defaults)) if (d[k] !== undefined) _profile[k] = d[k];
    }
  } catch(e) {}
  render();
}

function render() {
  document.getElementById('displayName').textContent = _profile.name || _defaults.name;
  document.getElementById('displayPosition').textContent = _profile.currentPos || _defaults.currentPos;
  FIELDS.forEach(function(f) {
    var el = document.getElementById('val' + f.charAt(0).toUpperCase() + f.slice(1));
    if (el) el.textContent = _profile[f] || '';
  });
  var img = document.getElementById('photoImg');
  var ph = document.getElementById('photoPlaceholder');
  if (_profile.photoData) { img.src = _profile.photoData; img.style.display = 'block'; ph.style.display = 'none'; }
  else { img.style.display = 'none'; ph.style.display = 'block'; }
}

function hasPassword() {
  try { return !!localStorage.getItem('psbdc_pw_' + _slug); } catch(e) { return false; }
}

function startEdit() {
  document.getElementById('passwordModal').classList.add('active');
  document.getElementById('passwordInput').value = '';
  document.getElementById('passwordConfirm').value = '';
  document.getElementById('modalError').style.display = 'none';
  if (!hasPassword()) {
    document.getElementById('modalTitle').textContent = 'Set Password';
    document.getElementById('modalDesc').textContent = 'Create a password to protect your profile edits.';
    document.getElementById('passwordConfirm').style.display = 'block';
    document.getElementById('modalSubmit').textContent = 'Set Password';
  } else {
    document.getElementById('modalTitle').textContent = 'Enter Password';
    document.getElementById('modalDesc').textContent = 'Enter your profile password to edit.';
    document.getElementById('passwordConfirm').style.display = 'none';
    document.getElementById('modalSubmit').textContent = 'Enter';
  }
  setTimeout(function() { document.getElementById('passwordInput').focus(); }, 100);
}

async function hashStr(s) {
  var buf = new TextEncoder().encode(s);
  var hb = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hb)).map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
}

async function submitPassword() {
  var pw = document.getElementById('passwordInput').value;
  var err = document.getElementById('modalError');
  if (!pw || pw.length < 4) { err.textContent = 'Password must be at least 4 characters.'; err.style.display = 'block'; return; }
  var h = await hashStr(pw);
  if (!hasPassword()) {
    var c = document.getElementById('passwordConfirm').value;
    if (pw !== c) { err.textContent = 'Passwords do not match.'; err.style.display = 'block'; return; }
    try { localStorage.setItem('psbdc_pw_' + _slug, h); } catch(e) {}
    closeModal(); enterEditMode();
  } else {
    try {
      var stored = localStorage.getItem('psbdc_pw_' + _slug);
      if (h !== stored) { err.textContent = 'Wrong password.'; err.style.display = 'block'; return; }
    } catch(e) {}
    closeModal(); enterEditMode();
  }
}

function closeModal() { document.getElementById('passwordModal').classList.remove('active'); }

function enterEditMode() {
  document.getElementById('profileCard').classList.add('editing');
  document.getElementById('actionBar').style.display = 'none';
  document.getElementById('editActionBar').style.display = 'flex';
  FIELDS.forEach(function(f) {
    var inp = document.getElementById('edit' + f.charAt(0).toUpperCase() + f.slice(1));
    if (inp) inp.value = _profile[f] || '';
  });
  document.getElementById('photoInput').onchange = function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) { _profile.photoData = ev.target.result; render(); };
    reader.readAsDataURL(file);
  };
}

function cancelEdit() {
  document.getElementById('profileCard').classList.remove('editing');
  document.getElementById('actionBar').style.display = 'flex';
  document.getElementById('editActionBar').style.display = 'none';
}

function saveProfile() {
  FIELDS.forEach(function(f) {
    var inp = document.getElementById('edit' + f.charAt(0).toUpperCase() + f.slice(1));
    if (inp) _profile[f] = inp.value.trim();
  });
  try { localStorage.setItem('psbdc_' + _slug, JSON.stringify(_profile)); } catch(e) {}
  render(); cancelEdit();
}

document.getElementById('passwordInput').addEventListener('keydown', function(e) { if (e.key === 'Enter') submitPassword(); });
document.getElementById('passwordConfirm').addEventListener('keydown', function(e) { if (e.key === 'Enter') submitPassword(); });
