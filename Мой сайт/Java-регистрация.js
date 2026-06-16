const burgerBtn = document.getElementById('burgerBtn');
        const navMenu = document.getElementById('navMenu');
        burgerBtn.addEventListener('click', () => {
            burgerBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.classList.toggle('menu-open');
            burgerBtn.setAttribute('aria-expanded', burgerBtn.classList.contains('active') ? 'true' : 'false');
        });
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('menu-open');
                burgerBtn.setAttribute('aria-expanded', 'false');
            });
        });

        const phoneInput = document.getElementById('phone');
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 0) value = '+7 (' + value;
            if (value.length > 4) value = value.slice(0, 4) + ') ' + value.slice(4);
            if (value.length > 9) value = value.slice(0, 9) + '-' + value.slice(9);
            if (value.length > 12) value = value.slice(0, 12) + '-' + value.slice(12);
            e.target.value = value.slice(0, 18);
        });

        document.getElementById('registerForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const password = document.getElementById('password').value;
            const confirm = document.getElementById('confirmPassword').value;
            const email = document.getElementById('email').value;
            const firstName = document.getElementById('firstName').value;
            
            if (password !== confirm) {
                alert('Пароли не совпадают!');
                return;
            }
            if (password.length < 6) {
                alert('Пароль должен содержать минимум 6 символов');
                return;
            }
            if (!email.includes('@')) {
                alert('Введите корректный email');
                return;
            }
            
            // 🔧 Здесь должна быть отправка на сервер
            // Для демо покажем успех и перенаправим
            try {
                // Пример отправки данных на сервер (раскомментируйте при наличии backend)
                /*
                const response = await fetch('./api/register.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        firstName,
                        lastName: document.getElementById('lastName').value,
                        email,
                        phone: phoneInput.value,
                        password
                    })
                });
                const result = await response.json();
                if (result.success) {
                    alert('✅ Регистрация успешна!');
                    window.location.href = './Вход.html';
                } else {
                    alert('❌ Ошибка: ' + result.message);
                }
                */
                
                alert(`Регистрация успешна!\nДобро пожаловать, ${firstName}!`);
                window.location.href = './Вход.html';
                
            } catch (error) {
                console.error('Ошибка регистрации:', error);
                alert('Ошибка соединения. Попробуйте позже.');
            }
        });

        document.querySelector('.current-year').textContent = new Date().getFullYear();