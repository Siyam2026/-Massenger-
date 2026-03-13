const registerForm = document.getElementById('register-form');
const errorMessage = document.getElementById('error-message');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        errorMessage.textContent = '';

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, username, password })
            });

            const data = await res.json();

            if (res.ok) {
                alert('Registration successful! Please login.');
                window.location.href = '/chat1.html';
            } else {
                errorMessage.textContent = data.message || 'Registration failed';
            }

        } catch (err) {
            errorMessage.textContent = 'Connection error. Please try again later.';
        }
    });
}