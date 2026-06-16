        /* ==========================================
   ФОРМА ОБРАТНОЙ СВЯЗИ (Formspree)
   ========================================== */
const feedbackForm = document.getElementById('feedbackForm');
const formMessage = document.getElementById('formMessage');
const submitBtn = feedbackForm?.querySelector('.submit-btn');

if (feedbackForm) {
    feedbackForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Останавливаем стандартную отправку
        
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            message: document.getElementById('message').value.trim()
        };
        
        // Очистка предыдущих сообщений
        formMessage.className = 'form-message';
        formMessage.textContent = '';
        
        // Валидация
        if (!formData.name || !formData.email || !formData.message) {
            showMessage('⚠️ Пожалуйста, заполните все поля', 'error');
            return;
        }
        
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            showMessage('⚠️ Введите корректный email', 'error');
            return;
        }
        
        // Блокировка кнопки и показ статуса
        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';
        
        try {
            // Отправка на Formspree через fetch (AJAX)
            const response = await fetch(feedbackForm.action, {
                method: 'POST',
                body: JSON.stringify(formData),
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // ✅ Успех
                showMessage('✅ Спасибо за сообщение! Мы ответим вам в ближайшее время.', 'success');
                feedbackForm.reset(); // Очистить форму
            } else {
                // ❌ Ошибка от Formspree
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Ошибка сервера');
            }
        } catch (error) {
            console.error('Formspree error:', error);
            showMessage('⚠️ Ошибка отправки. Попробуйте позже или напишите нам напрямую на почту.', 'error');
        } finally {
            // Возврат кнопки в исходное состояние
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
            
            // Скрыть сообщение через 8 секунд
            setTimeout(() => {
                if (formMessage.textContent) {
                    formMessage.textContent = '';
                    formMessage.className = 'form-message';
                }
            }, 8000);
        }
    });
}

// Вспомогательная функция для показа сообщений
function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.classList.add('visible', type === 'success' ? 'success' : 'error');
    // Прокрутка к форме для мобильных
    if (window.innerWidth <= 768) {
        formMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}
