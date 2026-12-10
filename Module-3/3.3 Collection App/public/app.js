// Front-end for the Band Instrument Inventory
// Talks to the back-end with fetch — all four CRUD operations:
//   Create  -> POST   /api/instruments
//   Read    -> GET    /api/instruments
//   Update  -> PUT    /api/instruments/:id
//   Delete  -> DELETE /api/instruments/:id

const API_URL = '/api/instruments';

const form = document.getElementById('instrumentForm');
const fields = ['instrument', 'brand', 'serialNumber', 'condition', 'checkedOutTo'];

form.addEventListener('submit', saveInstrument);
document.getElementById('cancelButton').addEventListener('click', resetForm);
document.getElementById('showFilter').addEventListener('change', loadInstruments);

// load the table when the page opens
loadInstruments();

// ---------- READ ----------
async function loadInstruments() {
    let url = API_URL;
    let filter = document.getElementById('showFilter').value;
    if (filter === 'available') url += '?available=true';
    if (filter === 'checkedOut') url += '?available=false';

    try {
        let response = await fetch(url);
        if (!response.ok) throw new Error(await response.text());
        let instruments = await response.json();
        drawTable(instruments);
    } catch (error) {
        showMessage('Could not load the inventory: ' + error.message, 'error');
    }
}

function drawTable(instruments) {
    let body = document.getElementById('instrumentRows');
    body.textContent = '';
    document.getElementById('count').textContent = '(' + instruments.length + ')';

    if (instruments.length === 0) {
        let row = body.insertRow();
        let cell = row.insertCell();
        cell.colSpan = 7;
        cell.className = 'shelf';
        cell.textContent = 'No instruments to show.';
        return;
    }

    for (let i = 0; i < instruments.length; i++) {
        let item = instruments[i];
        let row = body.insertRow();

        // textContent everywhere so typed HTML shows as text instead of running
        row.insertCell().textContent = item.id;
        row.insertCell().textContent = item.instrument;
        row.insertCell().textContent = item.brand;
        row.insertCell().textContent = item.serialNumber;

        let badge = document.createElement('span');
        badge.className = 'badge ' + item.condition.split(' ')[0];
        badge.textContent = item.condition;
        row.insertCell().appendChild(badge);

        let outCell = row.insertCell();
        if (item.checkedOutTo === '') {
            outCell.textContent = 'On the shelf';
            outCell.className = 'shelf';
        } else {
            outCell.textContent = item.checkedOutTo;
        }

        let actions = row.insertCell();
        actions.className = 'actions';
        actions.appendChild(makeButton('Edit', 'edit', () => startEdit(item)));
        actions.appendChild(makeButton('Delete', 'delete', () => deleteInstrument(item)));
    }
}

function makeButton(text, style, onClick) {
    let button = document.createElement('button');
    button.type = 'button';
    button.className = 'small ' + style;
    button.textContent = text;
    button.addEventListener('click', onClick);
    return button;
}

// ---------- CREATE and UPDATE ----------
async function saveInstrument(event) {
    event.preventDefault();

    if (!checkForm()) {
        showMessage('Please fill in instrument, brand and serial number.', 'error');
        return;
    }

    // build the object to send from the form fields
    let data = {};
    for (let i = 0; i < fields.length; i++) {
        data[fields[i]] = document.getElementById(fields[i]).value.trim();
    }

    let editId = document.getElementById('editId').value;
    let method = editId ? 'PUT' : 'POST';
    let url = editId ? API_URL + '/' + editId : API_URL;

    try {
        let response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        // the back-end sends a plain-text reason when something is wrong
        if (!response.ok) throw new Error(await response.text());

        let saved = await response.json();
        showMessage((editId ? 'Updated ' : 'Added ') + saved.instrument + ' (ID ' + saved.id + ').', 'success');
        resetForm(false);
        loadInstruments();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// red border on any required box that's empty
function checkForm() {
    let ok = true;
    let required = ['instrument', 'brand', 'serialNumber'];
    for (let i = 0; i < required.length; i++) {
        let input = document.getElementById(required[i]);
        if (input.value.trim() === '') {
            input.classList.add('invalid');
            ok = false;
        } else {
            input.classList.remove('invalid');
        }
    }
    return ok;
}

// fill the form with an instrument so it can be changed
function startEdit(item) {
    document.getElementById('editId').value = item.id;
    for (let i = 0; i < fields.length; i++) {
        document.getElementById(fields[i]).value = item[fields[i]];
    }
    document.getElementById('formTitle').textContent = 'Edit instrument #' + item.id;
    document.getElementById('saveButton').textContent = 'Save changes';
    document.getElementById('cancelButton').classList.remove('hidden');
    showMessage('', '');
    document.getElementById('instrument').focus();
}

function resetForm(clearMessage) {
    form.reset();
    document.getElementById('editId').value = '';
    document.getElementById('formTitle').textContent = 'Add an instrument';
    document.getElementById('saveButton').textContent = 'Add instrument';
    document.getElementById('cancelButton').classList.add('hidden');
    let inputs = form.querySelectorAll('.invalid');
    for (let i = 0; i < inputs.length; i++) inputs[i].classList.remove('invalid');
    if (clearMessage !== false) showMessage('', '');
}

// ---------- DELETE ----------
async function deleteInstrument(item) {
    if (!confirm('Delete the ' + item.instrument + ' (' + item.serialNumber + ')?')) return;

    try {
        let response = await fetch(API_URL + '/' + item.id, { method: 'DELETE' });
        if (!response.ok) throw new Error(await response.text());

        showMessage('Deleted ' + item.instrument + '.', 'success');
        // if we were editing the one we deleted, clear the form
        if (document.getElementById('editId').value == item.id) resetForm(false);
        loadInstruments();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

function showMessage(text, type) {
    let message = document.getElementById('message');
    message.textContent = text;
    message.className = type;
}
