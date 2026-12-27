
const signupForm = document.getElementById("signupForm");
const message = document.getElementById("message");
const signupBtn = document.getElementById("signupBtn");

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Frontend validation
    if (!name || !email || !password || !confirmPassword) {
        showMessage("Please fill in all fields.", "red");
        return;
    }

    const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?& ]{8,72}$/;

    if (!strongPassword.test(password)) {
        showMessage(
            "Password must contain uppercase, lowercase, number and an allowed special character.",
            "red"
        );
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", "red");
        return;
    }

    try {
        // Loading state
        signupBtn.disabled = true;
        signupBtn.textContent = "Creating Account...";
        showMessage("Please wait...", "#555");

        const response = await fetch("/api/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password,
                confirmPassword
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Signup failed.");
        }

        // Success state
        showMessage(data.message, "green");
        signupForm.reset();

    } catch (error) {
        // Error state
        showMessage(error.message || "Something went wrong.", "red");

    } finally {
        // Restore button
        signupBtn.disabled = false;
        signupBtn.textContent = "Create Account";
    }
});

// Message helper
function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}

// Password visibility toggle
const toggleButtons = document.querySelectorAll(".toggle-password");

toggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const targetId = button.getAttribute("data-target");
        const passwordInput = document.getElementById(targetId);

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            button.querySelector(".eye-icon").textContent = "🙈";
        } else {
            passwordInput.type = "password";
            button.querySelector(".eye-icon").textContent = "👁";
        }
    });
});
