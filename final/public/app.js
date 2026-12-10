// Front-end for the College Registration System
// Talks to the Express REST API with fetch()

// ---------- Configuration for each service ----------
const fullName = (first, last) => `${first} ${last}`;

const ENTITIES = {
  students: {
    label: 'Student',
    plural: 'Students',
    api: '/api/students',
    idKey: 'student_id',
    fields: [
      { name: 'last_name', label: 'Last name', required: true },
      { name: 'first_name', label: 'First name', required: true },
      { name: 'email', label: 'Email', type: 'email' },
    ],
    columns: [
      ['ID', (r) => r.student_id],
      ['Last name', (r) => r.last_name],
      ['First name', (r) => r.first_name],
      ['Email', (r) => r.email || '—'],
    ],
  },

  faculty: {
    label: 'Faculty',
    plural: 'Faculty',
    api: '/api/faculty',
    idKey: 'faculty_id',
    fields: [
      { name: 'last_name', label: 'Last name', required: true },
      { name: 'first_name', label: 'First name', required: true },
      { name: 'email', label: 'Email', type: 'email' },
    ],
    columns: [
      ['ID', (r) => r.faculty_id],
      ['Last name', (r) => r.last_name],
      ['First name', (r) => r.first_name],
      ['Email', (r) => r.email || '—'],
    ],
  },

  courses: {
    label: 'Course',
    plural: 'Courses',
    api: '/api/courses',
    idKey: 'course_id',
    fields: [
      { name: 'course_number', label: 'Course number (e.g. CMP335)', required: true },
      { name: 'course_name', label: 'Course name' },
      { name: 'faculty_id', label: 'Faculty', required: true, type: 'select', source: 'faculty' },
      { name: 'enrollment_limit', label: 'Enrollment limit', type: 'number' },
    ],
    columns: [
      ['ID', (r) => r.course_id],
      ['Number', (r) => r.course_number],
      ['Name', (r) => r.course_name || '—'],
      ['Faculty', (r) => `${fullName(r.faculty_first_name, r.faculty_last_name)} (#${r.faculty_id})`],
      ['Limit', (r) => r.enrollment_limit ?? '—'],
    ],
    views: [
      { label: 'Faculty schedule', source: 'faculty', url: (id) => `/api/courses/faculty/${id}` },
    ],
  },

  enrollments: {
    label: 'Enrollment',
    plural: 'Enrollments',
    api: '/api/enrollments',
    idKey: 'enrollment_id',
    fields: [
      { name: 'student_id', label: 'Student', required: true, type: 'select', source: 'students' },
      { name: 'course_id', label: 'Course', required: true, type: 'select', source: 'courses' },
    ],
    columns: [
      ['ID', (r) => r.enrollment_id],
      ['Student', (r) => `${fullName(r.student_first_name, r.student_last_name)} (#${r.student_id})`],
      ['Course', (r) => `${r.course_number} ${r.course_name || ''}`],
      ['Instructor', (r) => fullName(r.faculty_first_name, r.faculty_last_name)],
    ],
    views: [
      { label: 'Student schedule', source: 'students', url: (id) => `/api/enrollments/student/${id}` },
      { label: 'Course roster', source: 'courses', url: (id) => `/api/enrollments/course/${id}` },
    ],
  },
};

// How to show an item in a dropdown
const OPTION_TEXT = {
  faculty: (r) => `${fullName(r.first_name, r.last_name)} (#${r.faculty_id})`,
  students: (r) => `${fullName(r.first_name, r.last_name)} (#${r.student_id})`,
  courses: (r) => `${r.course_number} — ${r.course_name || ''} (#${r.course_id})`,
};

// Faculty-schedule rows have a different shape than normal course rows
const FACULTY_SCHEDULE_COLUMNS = [
  ['Faculty', (r) => fullName(r.faculty_first_name, r.faculty_last_name)],
  ['Course ID', (r) => r.course_id],
  ['Number', (r) => r.course_number],
  ['Name', (r) => r.course_name || '—'],
  ['Limit', (r) => r.enrollment_limit ?? '—'],
];

// ---------- State ----------
let current = 'students';
let editingId = null;

// ---------- DOM ----------
const $ = (sel) => document.querySelector(sel);
const formFields = $('#form-fields');
const form = $('#entity-form');
const table = $('#data-table');
const messageBox = $('#message');

// ---------- Helpers ----------
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function showMessage(text, type = 'success') {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => messageBox.classList.add('hidden'), 5000);
}

// fetch wrapper: parses JSON and throws on API errors
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// ---------- Rendering ----------
async function buildForm() {
  const cfg = ENTITIES[current];
  let html = '';

  for (const f of cfg.fields) {
    const star = f.required ? ' <span class="req">*</span>' : '';
    if (f.type === 'select') {
      const items = await api(ENTITIES[f.source].api);
      const options = items
        .map((r) => `<option value="${r[ENTITIES[f.source].idKey]}">${escapeHtml(OPTION_TEXT[f.source](r))}</option>`)
        .join('');
      html += `<label>${f.label}${star}
        <select name="${f.name}" ${f.required ? 'required' : ''}>
          <option value="">-- choose --</option>${options}
        </select></label>`;
    } else {
      html += `<label>${f.label}${star}
        <input name="${f.name}" type="${f.type || 'text'}" ${f.type === 'number' ? 'min="1"' : ''}
               ${f.required ? 'required' : ''} /></label>`;
    }
  }
  formFields.innerHTML = html;
}

function renderTable(rows, columns, withActions = true) {
  const cfg = ENTITIES[current];
  if (!rows.length) {
    table.innerHTML = '<tr><td class="empty">No records found.</td></tr>';
    return;
  }
  const head = columns.map(([label]) => `<th>${label}</th>`).join('') + (withActions ? '<th>Actions</th>' : '');
  const body = rows.map((r) => {
    const cells = columns.map(([, fn]) => `<td>${escapeHtml(fn(r))}</td>`).join('');
    const id = r[cfg.idKey];
    const actions = withActions
      ? `<td class="actions">
           <button class="small secondary" data-edit="${id}">Edit</button>
           <button class="small danger" data-delete="${id}">Delete</button>
         </td>`
      : '';
    return `<tr>${cells}${actions}</tr>`;
  }).join('');
  table.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
}

async function buildViews() {
  const cfg = ENTITIES[current];
  const box = $('#extra-views');
  box.innerHTML = '';
  if (!cfg.views) return;

  for (const view of cfg.views) {
    const items = await api(ENTITIES[view.source].api);
    const select = document.createElement('select');
    select.innerHTML = `<option value="">${view.label}: choose…</option>` + items
      .map((r) => `<option value="${r[ENTITIES[view.source].idKey]}">${escapeHtml(OPTION_TEXT[view.source](r))}</option>`)
      .join('');
    select.addEventListener('change', async () => {
      if (!select.value) return loadAll();
      try {
        const rows = await api(view.url(select.value));
        $('#list-title').textContent = `${view.label}: ${select.options[select.selectedIndex].text}`;
        const isFacultySchedule = current === 'courses';
        renderTable(rows, isFacultySchedule ? FACULTY_SCHEDULE_COLUMNS : cfg.columns, !isFacultySchedule);
      } catch (err) {
        showMessage(err.message, 'error');
      }
    });
    box.appendChild(select);
  }
}

async function loadAll() {
  const cfg = ENTITIES[current];
  $('#list-title').textContent = `All ${cfg.plural}`;
  try {
    renderTable(await api(cfg.api), cfg.columns);
  } catch (err) {
    showMessage(err.message, 'error');
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  $('#form-title').textContent = `Add ${ENTITIES[current].label}`;
  $('#cancel-btn').classList.add('hidden');
}

async function switchTab(tab) {
  current = tab;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $('#lookup-id').value = '';
  await buildForm();
  resetForm();
  await buildViews();
  await loadAll();
}

// ---------- Events ----------
$('#tabs').addEventListener('click', (e) => {
  if (e.target.dataset.tab) switchTab(e.target.dataset.tab);
});

// Create or update
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cfg = ENTITIES[current];
  const body = Object.fromEntries(new FormData(form).entries());

  // Client-side required check (server validates too)
  const missing = cfg.fields.filter((f) => f.required && !String(body[f.name] || '').trim());
  if (missing.length) {
    return showMessage(`Required: ${missing.map((f) => f.label).join(', ')}`, 'error');
  }

  try {
    if (editingId) {
      await api(`${cfg.api}/${editingId}`, { method: 'PUT', body: JSON.stringify(body) });
      showMessage(`${cfg.label} ${editingId} updated`);
    } else {
      const created = await api(cfg.api, { method: 'POST', body: JSON.stringify(body) });
      showMessage(`${cfg.label} ${created[cfg.idKey]} created`);
    }
    resetForm();
    await buildViews();
    await loadAll();
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

$('#cancel-btn').addEventListener('click', resetForm);

// Edit / delete buttons in the table
table.addEventListener('click', async (e) => {
  const cfg = ENTITIES[current];
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;

  if (editId) {
    try {
      const record = await api(`${cfg.api}/${editId}`);
      cfg.fields.forEach((f) => { form.elements[f.name].value = record[f.name] ?? ''; });
      editingId = editId;
      $('#form-title').textContent = `Edit ${cfg.label} #${editId}`;
      $('#cancel-btn').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showMessage(err.message, 'error');
    }
  }

  if (deleteId) {
    if (!window.confirm(`Delete ${cfg.label} #${deleteId}?`)) return;
    try {
      const result = await api(`${cfg.api}/${deleteId}`, { method: 'DELETE' });
      showMessage(result.message);
      if (editingId === deleteId) resetForm();
      await buildViews();
      await loadAll();
    } catch (err) {
      showMessage(err.message, 'error');
    }
  }
});

// Read one by ID
$('#lookup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const cfg = ENTITIES[current];
  const id = $('#lookup-id').value;
  if (!id) return;
  try {
    const record = await api(`${cfg.api}/${id}`);
    $('#list-title').textContent = `${cfg.label} #${id}`;
    renderTable([record], cfg.columns);
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

$('#show-all').addEventListener('click', () => {
  $('#lookup-id').value = '';
  loadAll();
});

// Start on the Students tab
switchTab('students');
