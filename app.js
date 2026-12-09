const API_BASE = (window.APP_CONFIG?.apiBaseUrl || 'http://localhost:4000/api').replace(/\/$/, '');
const PAGE_SIZE = 8;
const state = {
  token: sessionStorage.getItem('careGuideToken') || '', user: null,
  notesPage: 1, usersPage: 1, allNotesPage: 1, groupsPage: 1, postsPage: 1, postsUserId: ''
};
const $ = (selector) => document.querySelector(selector);

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function showNotice(message, isError = false) {
  const notice = $('#notice');
  notice.textContent = message;
  notice.classList.toggle('error', isError);
  notice.hidden = false;
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => { notice.hidden = true; }, 4200);
}

async function api(path, options = {}) {
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

function formObject(form) { return Object.fromEntries(new FormData(form).entries()); }
function interestsFromText(value) { return value.split(',').map((item) => item.trim()).filter(Boolean); }
function dateLabel(value) { return value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : ''; }

function setPager(element, pagination, page, load) {
  if (!pagination || pagination.pages <= 1) { element.hidden = true; element.innerHTML = ''; return; }
  element.hidden = false;
  element.innerHTML = `<button type="button" data-step="-1" ${page <= 1 ? 'disabled' : ''}>← Previous</button><span>Page ${pagination.page} of ${pagination.pages} · ${pagination.total} total</span><button type="button" data-step="1" ${page >= pagination.pages ? 'disabled' : ''}>Next →</button>`;
  element.onclick = async (event) => {
    const button = event.target.closest('button[data-step]');
    if (!button || button.disabled) return;
    try { await load(Math.max(1, page + Number(button.dataset.step))); } catch (error) { showNotice(error.message, true); }
  };
}

function setSignedIn(user, token) {
  state.user = user;
  state.token = token;
  sessionStorage.setItem('careGuideToken', token);
  $('#auth-view').hidden = true;
  $('#workspace-view').hidden = false;
  $('#session-controls').hidden = false;
  $('#session-label').textContent = `${user.name} · ${user.role}`;
  $('#admin-panel').hidden = user.role !== 'admin';
  $('#post-user-id').value = user.id;
  state.postsUserId = user.id;
  Promise.all([loadNotes(1), loadPosts(1)]).catch((error) => showNotice(error.message, true));
  if (user.role === 'admin') Promise.all([loadUsers(1), loadAllNotes(1), loadGroups(1)]).catch((error) => showNotice(error.message, true));
}

function signOut() {
  state.user = null; state.token = '';
  sessionStorage.removeItem('careGuideToken');
  $('#auth-view').hidden = false; $('#workspace-view').hidden = true; $('#session-controls').hidden = true; $('#admin-panel').hidden = true;
}

async function loadNotes(page = state.notesPage) {
  state.notesPage = page;
  const data = await api(`/notes?page=${page}&limit=${PAGE_SIZE}`);
  $('#notes-count').textContent = `${data.items.length} shown`;
  $('#notes-list').innerHTML = data.items.length ? data.items.map((note) => `<article class="note-card"><h3>${escapeHtml(note.title)}</h3><p>${escapeHtml(note.body)}</p><div class="note-meta"><span>${dateLabel(note.updatedAt || note.createdAt)}</span><span><button class="text-button" type="button" data-edit-note="${escapeHtml(note._id)}">Edit</button> <button class="text-button danger" type="button" data-delete-note="${escapeHtml(note._id)}">Delete</button></span></div></article>`).join('') : '<div class="empty-state">No notes on this page yet. Save your first thought.</div>';
  setPager($('#notes-pager'), data.pagination, page, loadNotes);
}

async function loadPosts(page = state.postsPage, userId = state.postsUserId) {
  if (!userId) return;
  state.postsPage = page; state.postsUserId = userId;
  const data = await api(`/users/${encodeURIComponent(userId)}/posts?page=${page}&limit=${PAGE_SIZE}`);
  const posts = data.user.posts || [];
  $('#posts-list').innerHTML = posts.length ? posts.map((post) => `<article class="post-card"><h3>${escapeHtml(post.title)}</h3><p>${escapeHtml(post.body)}</p><span class="author-label">Published ${dateLabel(post.createdAt)}</span></article>`).join('') : '<div class="empty-state">No public posts found for this user.</div>';
  setPager($('#posts-pager'), data.pagination, page, (next) => loadPosts(next, userId));
}

async function loadUsers(page = state.usersPage) {
  state.usersPage = page;
  const data = await api(`/admin/users?page=${page}&limit=${PAGE_SIZE}`);
  $('#users-count').textContent = `${data.items.length} shown`;
  $('#users-list').innerHTML = data.items.length ? data.items.map((user) => `<div class="admin-row" data-user-row="${escapeHtml(user.id)}"><div><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(user.email)}</small></div><div class="row-controls"><select aria-label="Role for ${escapeHtml(user.name)}"><option value="user" ${user.role === 'user' ? 'selected' : ''}>User</option><option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option></select><button class="text-button" type="button" data-save-user="${escapeHtml(user.id)}">Save</button><button class="text-button danger" type="button" data-delete-user="${escapeHtml(user.id)}">×</button></div></div>`).join('') : '<div class="empty-state">No accounts found.</div>';
  setPager($('#users-pager'), data.pagination, page, loadUsers);
}

async function loadAllNotes(page = state.allNotesPage) {
  state.allNotesPage = page;
  const data = await api(`/admin/notes?page=${page}&limit=${PAGE_SIZE}`);
  $('#all-notes-count').textContent = `${data.pagination.total} total`;
  $('#all-notes-list').innerHTML = data.items.length ? data.items.map((note) => `<div class="admin-note"><span><strong>${escapeHtml(note.title)}</strong><br />${escapeHtml(note.owner?.name || 'Unknown owner')}</span><span>${dateLabel(note.createdAt)}</span></div>`).join('') : '<div class="empty-state">No notes have been created.</div>';
  setPager($('#all-notes-pager'), data.pagination, page, loadAllNotes);
}

async function loadGroups(page = state.groupsPage) {
  state.groupsPage = page;
  const data = await api(`/admin/users/by-interest?page=${page}&limit=${PAGE_SIZE}`);
  $('#groups-list').innerHTML = data.groups.length ? data.groups.map((group) => `<details class="group-card"><summary>${escapeHtml(group._id)} <span>· ${group.userCount} ${group.userCount === 1 ? 'person' : 'people'}</span></summary><ul>${group.users.map((user) => `<li>${escapeHtml(user.name)} <span>(${escapeHtml(user.email)})</span></li>`).join('')}</ul></details>`).join('') : '<div class="empty-state">No interests to group yet.</div>';
  setPager($('#groups-pager'), data.pagination, page, loadGroups);
}

$('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  try { const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(formObject(form)) }); form.reset(); setSignedIn(data.user, data.token); showNotice(`Welcome back, ${data.user.name}.`); }
  catch (error) { showNotice(error.message, true); }
});

$('#register-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formElement = event.currentTarget;
  const form = formObject(formElement); form.interests = interestsFromText(form.interests || '');
  try { const data = await api('/auth/register', { method: 'POST', body: JSON.stringify(form) }); formElement.reset(); setSignedIn(data.user, data.token); showNotice('Your account is ready.'); }
  catch (error) { showNotice(error.message, true); }
});

$('#logout-button').addEventListener('click', signOut);

$('#note-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  try { await api('/notes', { method: 'POST', body: JSON.stringify(formObject(form)) }); form.reset(); await loadNotes(1); showNotice('Note saved.'); }
  catch (error) { showNotice(error.message, true); }
});

$('#notes-list').addEventListener('click', async (event) => {
  const remove = event.target.closest('[data-delete-note]'); const edit = event.target.closest('[data-edit-note]');
  try {
    if (remove) { await api(`/notes/${remove.dataset.deleteNote}`, { method: 'DELETE' }); await loadNotes(state.notesPage); showNotice('Note deleted.'); }
    if (edit) {
      const card = edit.closest('.note-card'); const title = prompt('Edit note title', card.querySelector('h3').textContent); if (title === null) return;
      const body = prompt('Edit note text', card.querySelector('p').textContent); if (body === null) return;
      await api(`/notes/${edit.dataset.editNote}`, { method: 'PATCH', body: JSON.stringify({ title, body }) }); await loadNotes(state.notesPage); showNotice('Note updated.');
    }
  } catch (error) { showNotice(error.message, true); }
});

$('#post-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  try { await api('/posts', { method: 'POST', body: JSON.stringify(formObject(form)) }); form.reset(); await loadPosts(1, state.user.id); showNotice('Your post is now public.'); }
  catch (error) { showNotice(error.message, true); }
});

$('#load-public-posts').addEventListener('click', async () => {
  try { await loadPosts(1, $('#post-user-id').value.trim()); } catch (error) { showNotice(error.message, true); }
});

$('#admin-user-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const formElement = event.currentTarget; const form = formObject(formElement); form.interests = interestsFromText(form.interests || '');
  try { await api('/admin/users', { method: 'POST', body: JSON.stringify(form) }); formElement.reset(); await Promise.all([loadUsers(1), loadGroups(1)]); showNotice('User added.'); }
  catch (error) { showNotice(error.message, true); }
});

$('#users-list').addEventListener('click', async (event) => {
  const save = event.target.closest('[data-save-user]'); const remove = event.target.closest('[data-delete-user]');
  try {
    if (save) { const row = save.closest('[data-user-row]'); await api(`/admin/users/${save.dataset.saveUser}`, { method: 'PATCH', body: JSON.stringify({ role: row.querySelector('select').value }) }); await loadUsers(state.usersPage); showNotice('User role updated.'); }
    if (remove && confirm('Remove this user and their notes and posts?')) { await api(`/admin/users/${remove.dataset.deleteUser}`, { method: 'DELETE' }); await Promise.all([loadUsers(state.usersPage), loadGroups(state.groupsPage), loadAllNotes(state.allNotesPage)]); showNotice('User removed.'); }
  } catch (error) { showNotice(error.message, true); }
});

$('#refresh-groups').addEventListener('click', () => loadGroups(state.groupsPage).catch((error) => showNotice(error.message, true)));

async function restoreSession() {
  if (!state.token) return;
  try { const data = await api('/auth/me'); setSignedIn(data.user, state.token); } catch { signOut(); }
}
restoreSession();
