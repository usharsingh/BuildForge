const formTitle = document.getElementById('formTitle');
    const toggleLogin = document.getElementById('toggleLogin');
    const welcomeMessage = document.getElementById('welcomeMessage');
    const welcomeText = document.getElementById('welcomeText');
    const formSection = document.getElementById('formSection');
    const formContent = document.getElementById('formContent');

    function fadeTextOut() {
      welcomeMessage.classList.replace('visible-text', 'hidden-text');
      welcomeText.classList.replace('visible-text', 'hidden-text');
    }

    function fadeTextIn() {
      setTimeout(() => {
        welcomeMessage.classList.replace('hidden-text', 'visible-text');
        welcomeText.classList.replace('hidden-text', 'visible-text');
      }, 100);
    }

    toggleLogin.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Animate form fade out
      formSection.classList.add('fade');
      fadeTextOut();

      setTimeout(() => {
        // Toggle content
        if (formTitle.textContent === "Sign Up") {
          formTitle.textContent = "Login";
          formContent.innerHTML = `
            <div class="mb-4">
              <input type="email" placeholder="Email" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black">
            </div>
            <div class="mb-4">
              <input type="password" placeholder="Password" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black">
            </div>
            <button type="submit" class="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition">Login</button>
          `;
          toggleLogin.textContent = "Sign Up";
          welcomeMessage.textContent = "WELCOME BACK!";
          welcomeText.textContent = "We missed you! Please login to continue.";
        } else {
          formTitle.textContent = "Sign Up";
          formContent.innerHTML = `
            <div class="mb-4">
              <input type="text" placeholder="Username" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black">
            </div>
            <div class="mb-4">
              <input type="email" placeholder="Email" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black">
            </div>
            <div class="mb-4">
              <input type="password" placeholder="Password" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black">
            </div>
            <button type="submit" class="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition">Sign Up</button>
          `;
          toggleLogin.textContent = "Login";
          welcomeMessage.textContent = "JOIN US!";
          welcomeText.textContent = "Create an account and start your journey with us.";
        }

        formSection.classList.remove('fade');
        fadeTextIn();
      }, 300); // Match the CSS fade duration
    });