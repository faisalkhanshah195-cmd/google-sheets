
function validateSignup(req, res, next) {
    let { name, email, password, confirmPassword } = req.body;

    // 1. Check that all fields are strings
    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        typeof confirmPassword !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid input format."
        });
    }

    // 2. Remove unnecessary spaces from name and email
    name = name.trim();
    email = email.trim().toLowerCase();

    // 3. Check required fields
    if (!name || !email || !password || !confirmPassword) {
        return res.status(400).json({
            success: false,
            message: "All fields are required."
        });
    }

    // 4. Check name length
    if (name.length < 2 || name.length > 60) {
        return res.status(400).json({
            success: false,
            message: "Name must be between 2 and 60 characters."
        });
    }

    // 5. Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.length > 254 || !emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    // 6. Validate password
    const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?& ]{8,72}$/;

    if (!strongPassword.test(password)) {
        return res.status(400).json({
            success: false,
            message: "Password must meet the required password rules."
        });
    }

    // 7. Confirm passwords
    if (password !== confirmPassword) {
        return res.status(400).json({
            success: false,
            message: "Passwords do not match."
        });
    }

    // 8. Pass cleaned values to the next middleware
    req.body.name = name;
    req.body.email = email;

    next();
}

export default validateSignup;
