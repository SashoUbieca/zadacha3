const productIdInput = document.getElementById('productId');
const apiUrl = 'https://api.escuelajs.co/api/v1/products';
const tableBody = document.getElementById('productsTable');
const message = document.getElementById('message');

function showMessage(text, type = 'success') {
    message.textContent = text;
    message.className = type;
}

// Валидация
function validateInputs() {
    const title = document.getElementById('title').value.trim();
    const price = document.getElementById('price').value;
    const description = document.getElementById('description').value.trim();

    if (!title || !price || !description) {
        showMessage('❌ Всички полета са задължителни!', 'error');
        return null;
    }

    if (price <= 0) {
        showMessage('❌ Цената трябва да е положително число!', 'error');
        return null;
    }

    return { title, price, description };
}

// Зареждане на всички продукти
function getProducts() {
    fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
            tableBody.innerHTML = '';
            data.forEach(product => {
                const row = `
                    <tr>
                        <td>${product.id}</td>
                        <td><img src="${product.images[0]}" alt=""></td>
                        <td>${product.title}</td>
                        <td>${product.price} лв.</td>
                        <td>${product.category?.name || ''}</td>
                    </tr>
                `;
                tableBody.innerHTML += row;
            });
            showMessage('✅ Продуктите са заредени успешно');
        })
        .catch(() => showMessage('❌ Грешка при зареждане', 'error'));
}

// Добавяне
function createProduct() {
    const data = validateInputs();
    if (!data) return;

    fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ...data,
            categoryId: 1,
            images: ['https://placeimg.com/640/480/tech']
        })
    })
    .then(res => res.json())
    .then(() => {
        showMessage('✅ Продуктът е добавен');
        getProducts();
    });
}

// Обновяване (ID: 1)
function updateProduct() {
    const id = productIdInput.value;
    if (!id) {
        showMessage('❌ Въведи ID за редакция', 'error');
        return;
    }

    const data = validateInputs();
    if (!data) return;

    fetch(apiUrl + '/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(() => {
        showMessage('✅ Продуктът е обновен');
        getProducts();
    })
    .catch(() => showMessage('❌ Грешка при обновяване', 'error'));
}


// Изтриване (ID: 1)
function deleteProduct() {
    const id = productIdInput.value;

    if (!id) {
        showMessage('❌ Въведи ID за изтриване', 'error');
        return;
    }

    if (!confirm('Сигурен ли си, че искаш да изтриеш продукта?')) return;

    fetch(apiUrl + '/' + id, { method: 'DELETE' })
        .then(() => {
            showMessage('🗑 Продуктът е изтрит');
            getProducts();
        })
        .catch(() => showMessage('❌ Грешка при изтриване', 'error'));
}


function getProductById() {
    const id = productIdInput.value;

    if (!id) {
        showMessage('❌ Моля, въведи ID', 'error');
        return;
    }

    fetch(apiUrl + '/' + id)
        .then(res => {
            if (!res.ok) throw new Error('Продуктът не е намерен');
            return res.json();
        })
        .then(product => {
            // Попълване на формата за EDIT
            document.getElementById('title').value = product.title;
            document.getElementById('price').value = product.price;
            document.getElementById('description').value = product.description;

            // Показване само на този продукт в таблицата
            tableBody.innerHTML = `
                <tr>
                    <td>${product.id}</td>
                    <td><img src="${product.images[0]}" /></td>
                    <td>${product.title}</td>
                    <td>${product.price} лв.</td>
                    <td>${product.category?.name || ''}</td>
                </tr>
            `;

            showMessage('✅ Продуктът е зареден за редакция');
        })
        .catch(() => showMessage('❌ Няма продукт с това ID', 'error'));
}
