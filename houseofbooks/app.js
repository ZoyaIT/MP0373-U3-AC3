// ========== VARIABLES GLOBALS ==========
let userId = null;        // Guarda l'ID de l'usuari logat

// ========== ELEMENTS DEL DOM ==========
// Pantalla de login
const loginScreen = document.getElementById('loginScreen');
const dashboard = document.getElementById('dashboard');
const loginBtn = document.getElementById('loginBtn');
const showRegisterBtn = document.getElementById('showRegisterBtn');
const showLoginBtn = document.getElementById('showLoginBtn');
const loginBox = document.getElementById('loginBox');
const registerBox = document.getElementById('registerBox');
const loginError = document.getElementById('loginError');
const registerError = document.getElementById('registerError');

// Formularis
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const regUsername = document.getElementById('regUsername');
const regPassword = document.getElementById('regPassword');
const regConfirm = document.getElementById('regConfirm');
const registerBtn = document.getElementById('registerBtn');

// Dashboard
const userNameSpan = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');
const booksList = document.getElementById('booksList');
const bookId = document.getElementById('bookId');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const yearInput = document.getElementById('year');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

// ========== CANVIAR ENTRE LOGIN I REGISTRE ==========
showRegisterBtn.addEventListener('click', () => {
    loginBox.style.display = 'none';
    registerBox.style.display = 'block';
    loginError.textContent = '';
});

showLoginBtn.addEventListener('click', () => {
    registerBox.style.display = 'none';
    loginBox.style.display = 'block';
    registerError.textContent = '';
});

// ========== FUNCIÓ PER MOSTRAR MISSATGES ==========
function showMessage(element, text, isError = true) {
    element.textContent = text;
    setTimeout(() => {
        element.textContent = '';
    }, 3000);
}

// ========== REGISTRE D'USUARI ==========
registerBtn.addEventListener('click', async () => {
    const username = regUsername.value.trim();
    const password = regPassword.value;
    const confirm = regConfirm.value;

    // Validar camps
    if (!username || !password || !confirm) {
        showMessage(registerError, 'Omple tots els camps');
        return;
    }

    if (password !== confirm) {
        showMessage(registerError, 'Les contrasenyes no coincideixen');
        return;
    }

    if (password.length < 4) {
        showMessage(registerError, 'La contrasenya ha de tenir almenys 4 caràcters');
        return;
    }

    try {
        const response = await fetch('register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Netejar formularis i mostrar login
            regUsername.value = '';
            regPassword.value = '';
            regConfirm.value = '';
            registerBox.style.display = 'none';
            loginBox.style.display = 'block';
            usernameInput.value = username;
            showMessage(loginError, '✅ Registre exitós! Ara inicia sessió', false);
        } else {
            showMessage(registerError, data.message);
        }
    } catch (error) {
        showMessage(registerError, 'Error de connexió');
    }
});

// ========== LOGIN ==========
loginBtn.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
        showMessage(loginError, 'Omple tots els camps');
        return;
    }

    try {
        const response = await fetch('login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            userId = data.user_id;
            userNameSpan.textContent = data.username;
            showDashboard();
            loadBooks(); // Carregar els llibres de l'usuari
        } else {
            showMessage(loginError, data.message);
        }
    } catch (error) {
        showMessage(loginError, 'Error de connexió');
    }
});

// ========== MOSTRAR DASHBOARD ==========
function showDashboard() {
    loginScreen.style.display = 'none';
    dashboard.style.display = 'block';
}

// ========== TANCAR SESSIÓ ==========
logoutBtn.addEventListener('click', async () => {
    await fetch('logout.php');
    userId = null;
    loginScreen.style.display = 'block';
    dashboard.style.display = 'none';
    usernameInput.value = '';
    passwordInput.value = '';
    loginError.textContent = '';
});

// ========== LLIBRES: OBTENIR DEL SERVIDOR ==========
async function loadBooks() {
    try {
        const response = await fetch(`getBooks.php?user_id=${userId}`);
        const books = await response.json();
        displayBooks(books);
    } catch (error) {
        console.error('Error carregant llibres:', error);
    }
}

// ========== LLIBRES: MOSTRAR EN PANTALLA ==========
function displayBooks(books) {
    if (books.length === 0) {
        booksList.innerHTML = '<div class="empty-message">📖 No tens llibres. Afegeix el teu primer llibre!</div>';
        return;
    }

    booksList.innerHTML = '';
    books.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div class="book-info">
                <h3>📘 ${escapeHtml(book.title)}</h3>
                <p>✍️ ${escapeHtml(book.author)} | 📅 ${book.year}</p>
            </div>
            <div class="book-actions">
                <button class="edit-btn" onclick="editBook(${book.id}, '${escapeHtml(book.title)}', '${escapeHtml(book.author)}', ${book.year})">Editar</button>
                <button class="delete-btn" onclick="deleteBook(${book.id})">Eliminar</button>
            </div>
        `;
        booksList.appendChild(card);
    });
}

// Funció per evitar problemes amb cometes i HTML
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ========== EDITAR LLIBRE (funció global per onclick) ==========
window.editBook = function(id, title, author, year) {
    bookId.value = id;
    titleInput.value = title;
    authorInput.value = author;
    yearInput.value = year;
};

// ========== ELIMINAR LLIBRE ==========
window.deleteBook = async function(id) {
    if (!confirm('Segur que vols eliminar aquest llibre?')) return;
    
    const formData = new FormData();
    formData.append('id', id);
    
    await fetch('deleteBook.php', {
        method: 'POST',
        body: formData
    });
    
    loadBooks(); // Recarregar la llista
};

// ========== GUARDAR LLIBRE (afegir o editar) ==========
saveBtn.addEventListener('click', async () => {
    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const year = yearInput.value;

    if (!title || !author || !year) {
        alert('Omple tots els camps del llibre');
        return;
    }

    const book = {
        id: bookId.value,
        user_id: userId,
        title: title,
        author: author,
        year: year
    };

    let url = 'addBook.php';
    if (book.id) {
        url = 'editBook.php';
    }

    await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book)
    });

    // Netejar formulari i recarregar
    bookId.value = '';
    titleInput.value = '';
    authorInput.value = '';
    yearInput.value = '';
    loadBooks();
});

// ========== CANCEL·LAR EDICIÓ ==========
cancelBtn.addEventListener('click', () => {
    bookId.value = '';
    titleInput.value = '';
    authorInput.value = '';
    yearInput.value = '';
});

// ========== COMPROVAR SI L'USUARI JA TÉ SESSIÓ ==========
async function checkSession() {
    try {
        const response = await fetch('checkSession.php');
        const data = await response.json();
        
        if (data.logged_in) {
            userId = data.user_id;
            userNameSpan.textContent = data.username;
            showDashboard();
            loadBooks();
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Iniciar comprovació de sessió
checkSession();