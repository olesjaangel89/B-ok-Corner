/* ==========================================
   1. СЛАЙДЕР НА ГЛАВНОЙ
   ========================================== */
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
let slideInterval;

// Функция переключения слайда (используется в HTML onclick)
window.changeSlide = function(direction) {
    if (slides.length === 0) return;
    
    slides[currentSlide].classList.remove('active');
    // Вычисляем новый индекс с учетом зацикливания
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    
    // Сбрасываем таймер при ручном переключении
    resetInterval();
};

function resetInterval() {
    clearInterval(slideInterval);
    startSlider();
}

/* ==========================================
   2. БУРГЕР-МЕНЮ
   ========================================== */
const burgerBtn = document.getElementById('burgerBtn');
const navMenu = document.getElementById('navMenu');

if (burgerBtn && navMenu) {
    burgerBtn.addEventListener('click', function() {
        this.classList.toggle('active');
        navMenu.classList.toggle('active');
        const isExpanded = this.classList.contains('active');
        this.setAttribute('aria-expanded', isExpanded);
        document.body.classList.toggle('menu-open', isExpanded);
    });

    // Закрытие меню при клике на ссылку
    navMenu.querySelectorAll('a, input').forEach(el => {
        el.addEventListener('click', () => {
            if (window.innerWidth <= 767) {
                burgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                burgerBtn.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('menu-open');
            }
        });
    });

    // Сброс меню при изменении размера окна
    window.addEventListener('resize', () => {
        if (window.innerWidth > 767 && navMenu?.classList.contains('active')) {
            burgerBtn.classList.remove('active');
            navMenu.classList.remove('active');
            burgerBtn.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('menu-open');
        }
    });
}

/* ==========================================
   3. ПОДПИСКА НА РАССЫЛКУ
   ========================================== */
/* ==========================================
   ПОДПИСКА НА РАССЫЛКУ (Formspree)
   ========================================== */
const subscribeForm = document.getElementById('subscribeForm');
const formMessage = document.getElementById('formMessage');
const submitBtn = subscribeForm?.querySelector('.subscribe-btn');

if (subscribeForm) {
    subscribeForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Останавливаем стандартную отправку
        
        const emailInput = document.getElementById('email');
        const emailValue = emailInput.value.trim();
        const originalBtnText = submitBtn.textContent;
        
        // Очистка предыдущих сообщений
        formMessage.className = 'form-message';
        formMessage.textContent = '';
        
        // Валидация на клиенте
        if (!emailValue) {
            showMessage('⚠️ Пожалуйста, введите email', 'error');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
            showMessage('⚠️ Введите корректный email (например: name@mail.ru)', 'error');
            return;
        }
        
        // Блокировка кнопки и показ статуса
        submitBtn.disabled = true;
        
        try {
            // Отправка на Formspree через fetch (AJAX)
            const response = await fetch(subscribeForm.action, {
                method: 'POST',
                body: JSON.stringify({ email: emailValue }),
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // Успех
                showMessage('Вы успешно подписались! Ждите скидку 10% на почту ', 'success');
                subscribeForm.reset(); // Очистить поле
            } else {
                // Ошибка от Formspree
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Ошибка сервера');
            }
        } catch (error) {
            console.error('Formspree error:', error);
            showMessage('Ошибка отправки. Попробуйте позже или напишите нам напрямую.', 'error');
        } finally {
            // Возврат кнопки в исходное состояние
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
            
            // Скрыть сообщение через 6 секунд
            setTimeout(() => {
                if (formMessage.textContent) {
                    formMessage.textContent = '';
                    formMessage.className = 'form-message';
                }
            }, 6000);
        }
    });
}

// Вспомогательная функция для показа сообщений
function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.classList.add(type === 'success' ? 'msg-success' : 'msg-error');
    // Прокрутка к форме для мобильных
    if (window.innerWidth <= 768) {
        formMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

/* ==========================================
   4. КОРЗИНА И УВЕДОМЛЕНИЯ
   ========================================== */
let cart = JSON.parse(localStorage.getItem('bookCornerCart')) || [];
const cartModal = document.getElementById('cartModal');
const cartOverlay = document.getElementById('cartOverlay');
const cartCloseBtn = document.getElementById('cartCloseBtn');
const cartTriggerDesktop = document.getElementById('cartTrigger');
const cartTriggerMobile = document.getElementById('cartTriggerMobile');
const cartItemsEl = document.getElementById('cartItemsList');
const cartTotalEl = document.getElementById('cartTotal');
const cartCountEls = document.querySelectorAll('.cart-count');

function openCart() {
    if (!cartModal) return;
    cartModal.classList.add('open');
    cartModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderCart();
}

function closeCart() {
    if (!cartModal) return;
    cartModal.classList.remove('open');
    cartModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

// Обработчики открытия/закрытия
if (cartTriggerDesktop) cartTriggerDesktop.addEventListener('click', openCart);

if (cartTriggerMobile) {
    cartTriggerMobile.addEventListener('click', (e) => {
        e.preventDefault();
        if (navMenu?.classList.contains('active')) {
            burgerBtn?.classList.remove('active');
            navMenu.classList.remove('active');
            burgerBtn?.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('menu-open');
        }
        openCart();
    });
}

if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cartModal?.classList.contains('open')) closeCart();
});

function updateCartCount() {
    const count = cart.reduce((acc, item) => acc + (item.qty || 0), 0);
    cartCountEls.forEach(el => { if (el) el.textContent = count; });
}

function saveCart() {
    localStorage.setItem('bookCornerCart', JSON.stringify(cart));
    updateCartCount();
}

function renderCart() {
    if (!cartItemsEl || !cartTotalEl) return;
    
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Корзина пуста</p>';
        cartTotalEl.textContent = '0';
        return;
    }

    let html = '';
    let total = 0;

    cart.forEach((item, index) => {
        const price = Number(item.price) || 0;
        const qty = Number(item.qty) || 1;
        total += price * qty;

        html += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.title}</h4>
                    <p>${price} ₽ × ${qty}</p>
                </div>
                <div class="cart-controls">
                    <button onclick="window.changeQty(${index}, -1)" aria-label="Меньше">−</button>
                    <span>${qty}</span>
                    <button onclick="window.changeQty(${index}, 1)" aria-label="Больше">+</button>
                    <button onclick="window.removeFromCart(${index})" aria-label="Удалить" style="margin-left:5px;color:#C44536;background:none;border:none;font-size:18px;cursor:pointer;">×</button>
                </div>
            </div>`;
    });

    cartItemsEl.innerHTML = html;
    cartTotalEl.textContent = total.toLocaleString('ru-RU');
}

// Функции управления корзиной (доступны из HTML через onclick)
window.changeQty = function(index, delta) {
    if (cart[index]) {
        cart[index].qty = (Number(cart[index].qty) || 1) + delta;
        if (cart[index].qty <= 0) cart.splice(index, 1);
    }
    saveCart();
    renderCart();
};

window.removeFromCart = function(index) {
    if (cart[index]) {
        const removedTitle = cart[index].title;
        cart.splice(index, 1);
        saveCart();
        renderCart();
        showNotification(`«${removedTitle}» удалён из корзины`);
    }
};

// Добавление в корзину с поддержкой версий
function addToCart(id, title, price, image, version) {
    price = Number(price) || 0;
    version = version || 'printed';
    
    const displayTitle = version === 'electronic' 
        ? `${title} (Электронная версия)` 
        : `${title} (Печатная версия)`;
    
    const uniqueId = `${id}-${version}`;
    const existing = cart.find(i => i.uniqueId === uniqueId);
    
    if (existing) {
        existing.qty = (Number(existing.qty) || 0) + 1;
    } else {
        cart.push({ 
            id, 
            uniqueId, 
            title: displayTitle, 
            version, 
            price, 
            image: image || '', 
            qty: 1 
        });
    }
    
    saveCart();
    renderCart();
    openCart();
    showNotification(`«${displayTitle}» добавлен в корзину`);
}

// Обработчики кнопок в карточках (печатная/электронная)
document.querySelectorAll('.btn-printed, .btn-electronic').forEach(btn => {
    btn.addEventListener('click', function() {
        const card = this.closest('.book-card');
        if (!card) return;
        
        const id = this.dataset.id;
        const title = this.dataset.title;
        const price = this.dataset.price;
        const version = this.dataset.version;
        const image = card.querySelector('.book-cover')?.src || '';
        
        addToCart(id, title, price, image, version);
        
        // Визуальный фидбек
        const originalText = this.textContent;
        this.textContent = 'Добавлено';
        this.style.pointerEvents = 'none';
        setTimeout(() => {
            this.textContent = originalText;
            this.style.pointerEvents = 'auto';
        }, 1200);
    });
});

// Оформление заказа
document.getElementById('checkoutBtn')?.addEventListener('click', () => {
    if (cart.length === 0) return alert('Корзина пуста!');
    const total = cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.qty)), 0);
    if (confirm(`Оформить заказ на сумму ${total.toLocaleString('ru-RU')} ₽?`)) {
        alert('Спасибо за заказ!\n\nМы свяжемся с вами для подтверждения.');
        cart = [];
        saveCart();
        renderCart();
        closeCart();
    }
});

// Уведомления (Toast)
function showNotification(msg) {
    const n = document.createElement('div');
    n.style.cssText = `position:fixed;top:80px;right:20px;background:#2C1810;
    color:#fff;padding:12px 20px;border-radius:8px;font-family:Arial,sans-serif;
    font-size:14px;z-index:3000;box-shadow:0 4px 15px rgba(0,0,0,0.3);
    animation:slideIn 0.3s,fadeOut 0.3s 2.7s forwards;`;
    n.textContent = '✓ ' + msg;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 3000);
}

if (!document.getElementById('cart-notif-style')) {
    const s = document.createElement('style');
    s.id = 'cart-notif-style';
    s.textContent = `@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}@keyframes fadeOut{from{opacity:1}to{opacity:0}}`;
    document.head.appendChild(s);
}

// Обновляем год в футере
document.addEventListener('DOMContentLoaded', () => {
    const yearSpan = document.querySelector('.current-year');
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();
});

updateCartCount();