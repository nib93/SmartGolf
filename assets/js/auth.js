function showNotice(targetId, type, message) {
  const box = document.getElementById(targetId);
  if (!box) return;
  box.innerHTML = `<div class="notice ${type}">${message}</div>`;
}

function switchAuthTab(tab) {
  const signinPanel = document.getElementById('signinPanel');
  const signupPanel = document.getElementById('signupPanel');
  document.querySelectorAll('[data-auth-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.authTab === tab);
  });
  if (signinPanel) signinPanel.classList.toggle('hidden', tab !== 'signin');
  if (signupPanel) signupPanel.classList.toggle('hidden', tab !== 'signup');
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-auth-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', event => {
      event.preventDefault();
      const formData = new FormData(signupForm);
      const user = {
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim().toLowerCase(),
        password: String(formData.get('password') || '')
      };

      const saved = getRegisteredUser();
      if (!user.name) {
        showNotice('signupNotice', 'error', 'Please enter your name.');
        alert('Sign-up failed: name is required.');
        return;
      }
      if (user.password.length < 6) {
        showNotice('signupNotice', 'error', 'Password must be at least 6 characters.');
        alert('Sign-up failed: password must be at least 6 characters.');
        return;
      }
      if (saved && saved.email === user.email) {
        showNotice('signupNotice', 'warn', 'An account with this email already exists. Please sign in instead.');
        alert('Account already exists. Please sign in.');
        switchAuthTab('signin');
        return;
      }

      setRegisteredUser(user);
      setStoredUser(user);
      showNotice('signupNotice', 'success', 'Account created successfully. Redirecting to the dashboard...');
      alert('Sign-up successful.');
      setTimeout(() => window.location.href = 'dashboard.html', 500);
    });
  }

  const signinForm = document.getElementById('signinForm');
  if (signinForm) {
    signinForm.addEventListener('submit', event => {
      event.preventDefault();
      const saved = getRegisteredUser();
      const formData = new FormData(signinForm);
      const email = String(formData.get('email') || '').trim().toLowerCase();
      const password = String(formData.get('password') || '');
      if (!saved || saved.email !== email || saved.password !== password) {
        showNotice('signinNotice', 'error', 'Invalid email or password.');
        alert('Sign-in failed. Please check your credentials.');
        return;
      }
      setStoredUser(saved);
      showNotice('signinNotice', 'success', 'Signed in successfully. Redirecting to the dashboard...');
      alert('Sign-in successful.');
      setTimeout(() => window.location.href = 'dashboard.html', 400);
    });
  }
});