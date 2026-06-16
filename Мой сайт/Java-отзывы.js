// Бургер-меню
        const burgerBtn = document.getElementById('burgerBtn');
        const navMenu = document.getElementById('navMenu');
        burgerBtn.addEventListener('click', () => {
            burgerBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        });
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('menu-open');
            });
        });
/* ==========================================
   ФОРМА ОТЗЫВОВ (Formspree)
   ========================================== */
const reviewForm = document.getElementById('reviewForm');
const reviewMessage = document.getElementById('formMessage');
const reviewSubmitBtn = reviewForm?.querySelector('.submit-btn');
const starRating = document.getElementById('starRating');
const selectedRating = document.getElementById('selectedRating');
const ratingError = document.querySelector('.rating-error');

// Обработка звёздного рейтинга
if (starRating) {
    const stars = starRating.querySelectorAll('.rating-star');
    
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const value = parseInt(this.dataset.value);
            selectedRating.value = value;
            
            // Обновляем активные звёзды
            stars.forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.value) <= value);
            });
            
            // Скрываем ошибку если была
            if (ratingError) ratingError.style.display = 'none';
        });
        
        // Эффект при наведении
        star.addEventListener('mouseenter', function() {
            const value = parseInt(this.dataset.value);
            stars.forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.value) <= value);
            });
        });
    });
    
    // Сброс при уходе мыши
    starRating.addEventListener('mouseleave', () => {
        const currentValue = parseInt(selectedRating.value);
        stars.forEach(s => {
            s.classList.toggle('active', parseInt(s.dataset.value) <= currentValue);
        });
    });
}

// Обработка отправки формы
if (reviewForm) {
    reviewForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Проверка рейтинга
        if (!selectedRating.value || selectedRating.value === '0') {
            if (ratingError) {
                ratingError.style.display = 'block';
                ratingError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        
        // Проверка чекбокса согласия
        const consentCheckbox = document.getElementById('consent');
        if (!consentCheckbox.checked) {
            showMessage('⚠️ Необходимо согласие на обработку персональных данных', 'error');
            return;
        }
        
        const formData = {
            name: document.getElementById('reviewerName').value.trim(),
            email: document.getElementById('reviewEmail').value.trim(),
            book: document.getElementById('bookTitle').value.trim(),
            rating: selectedRating.value,
            message: document.getElementById('reviewText').value.trim(),
            form_type: 'review' // Чтобы отличать от других форм
        };
        
        // Очистка предыдущих сообщений
        reviewMessage.className = 'form-message';
        reviewMessage.textContent = '';
        
        // Валидация
        if (!formData.name || !formData.email || !formData.message) {
            showMessage('⚠️ Пожалуйста, заполните все обязательные поля', 'error');
            return;
        }
        
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            showMessage('⚠️ Введите корректный email', 'error');
            return;
        }
        
        // Блокировка кнопки и показ статуса
        const originalBtnText = reviewSubmitBtn.textContent;
        reviewSubmitBtn.disabled = true;
        reviewSubmitBtn.textContent = 'Отправка...';
        
        try {
            // Отправка на Formspree через fetch (AJAX)
            const response = await fetch(reviewForm.action, {
                method: 'POST',
                body: JSON.stringify(formData),
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // ✅ Успех
                showMessage('✅ Спасибо за отзыв! Он появится на сайте после модерации.', 'success');
                reviewForm.reset();
                
                // Сброс звёзд
                selectedRating.value = '0';
                stars.forEach(s => s.classList.remove('active'));
                
                // Скролл к сообщению
                reviewMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                // ❌ Ошибка от Formspree
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Ошибка сервера');
            }
        } catch (error) {
            console.error('Formspree error:', error);
            showMessage('⚠️ Ошибка отправки. Попробуйте позже.', 'error');
        } finally {
            // Возврат кнопки в исходное состояние
            reviewSubmitBtn.disabled = false;
            reviewSubmitBtn.textContent = originalBtnText;
            
            // Скрыть сообщение через 8 секунд
            setTimeout(() => {
                if (reviewMessage.textContent) {
                    reviewMessage.textContent = '';
                    reviewMessage.className = 'form-message';
                }
            }, 8000);
        }
    });
}

// Вспомогательная функция для показа сообщений
function showMessage(text, type) {
    reviewMessage.textContent = text;
    reviewMessage.classList.add('visible', type === 'success' ? 'success' : 'error');
    
    // Прокрутка к сообщению для мобильных
    if (window.innerWidth <= 768) {
        reviewMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}
        // Звёздный рейтинг
        const stars = document.querySelectorAll('.rating-star');
        const ratingInput = document.getElementById('selectedRating');
        stars.forEach(star => {
            star.addEventListener('click', () => {
                const value = parseInt(star.dataset.value);
                ratingInput.value = value;
                stars.forEach(s => {
                    s.classList.toggle('active', parseInt(s.dataset.value) <= value);
                });
            });
        });

        // Отправка формы (демо)
        document.getElementById('reviewForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const rating = parseInt(ratingInput.value);
            if (rating === 0) {
                alert('Пожалуйста, поставьте оценку (от 1 до 5 звёзд)');
                return;
            }
            const name = document.getElementById('reviewerName').value;
            const book = document.getElementById('bookTitle').value || 'Не указана';
            const text = document.getElementById('reviewText').value;
            const today = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
            
            // Создаём новый отзыв в DOM
            const newReview = document.createElement('article');
            newReview.className = 'review-card';
            newReview.innerHTML = `
                <div class="review-header">
                    <div class="reviewer-info">
                        <span class="reviewer-name">${name}</span>
                        <span class="review-date">${today}</span>
                    </div>
                    <div class="review-rating">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</div>
                </div>
                <span class="review-book">«${book}»</span>
                <p class="review-text">${text}</p>
            `;
            document.querySelector('.reviews-grid').prepend(newReview);
            
            alert('Спасибо! Ваш отзыв успешно отправлен на модерацию и скоро появится на сайте.');
            this.reset();
            stars.forEach(s => s.classList.remove('active'));
            ratingInput.value = 0;
        });

        // Текущий год
        document.getElementById('currentYear').textContent = new Date().getFullYear();