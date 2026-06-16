const burgerBtn = document.getElementById('burgerBtn');
        const navMenu = document.getElementById('navMenu');
        
        burgerBtn.addEventListener('click', () => {
            burgerBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.classList.toggle('menu-open');
            burgerBtn.setAttribute('aria-expanded', 
                burgerBtn.classList.contains('active') ? 'true' : 'false');
        });
        
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('menu-open');
                burgerBtn.setAttribute('aria-expanded', 'false');
            });
        });
        
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            if (email && password.length >= 6) {
                alert('Успешный вход!\nДобро пожаловать в Book Corner, ' + email.split('@')[0] + '!');
            } else {
                alert('Проверьте данные:\n• Email должен содержать @\n• Пароль — минимум 6 символов');
            }
        });
        
        document.querySelector('.current-year').textContent = new Date().getFullYear();