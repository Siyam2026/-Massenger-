const registerForm = document.getElementById('register-form');
const errorMessage = document.getElementById('error-message');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        errorMessage.textContent = '';

        // FormData তৈরি
        const formData = new FormData(registerForm);

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                body: formData, // FormData পাঠাচ্ছি
            });

            const data = await res.json();

            if (res.ok) {
                alert('Registration successful! Please login.');
                window.location.href = '/login2.html'; // হোমে না গিয়ে লগইন পেজে
            } else {
                errorMessage.textContent = data.message || 'Registration failed';
            }

        } catch (err) {
            console.log(err);
            errorMessage.textContent = 'Connection error. Please try again later.';
        }
    });
}