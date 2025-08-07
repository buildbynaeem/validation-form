
document.addEventListener('DOMContentLoaded', function() {
    // Get form and all input elements
    const form = document.getElementById('registrationForm');
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    const age = document.getElementById('age');
    const terms = document.getElementById('terms');
    const submitBtn = document.getElementById('submitBtn');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const successMessage = document.getElementById('successMessage');

    // Array to store all input fields for easier iteration
    const inputFields = [fullName, email, phone, password, confirmPassword, age];

    // Add event listeners for real-time validation (onChange)
    inputFields.forEach(field => {
        field.addEventListener('input', function() {
            validateField(field);
            updateSubmitButton();
        });
        
        field.addEventListener('blur', function() {
            validateField(field);
        });
    });

    // Add event listener for terms checkbox
    terms.addEventListener('change', function() {
        validateTerms();
        updateSubmitButton();
    });

    // Add event listener for form submission (onSubmit)
    form.addEventListener('submit', function(e) {
        e.preventDefault(); // Prevent default form submission
        handleFormSubmission();
    });

    // Function to validate individual fields
    function validateField(field) {
        const fieldName = field.name;
        const fieldValue = field.value.trim();
        
        switch(fieldName) {
            case 'fullName':
                return validateName(fieldValue);
            case 'email':
                return validateEmail(fieldValue);
            case 'phone':
                return validatePhone(fieldValue);
            case 'password':
                const passwordResult = validatePassword(fieldValue, fullName.value.trim());
                updatePasswordStrength(fieldValue);
                return passwordResult;
            case 'confirmPassword':
                return validateConfirmPassword(fieldValue, password.value);
            case 'age':
                return validateAge(fieldValue);
            default:
                return true;
        }
    }

    // Name validation function
    function validateName(name) {
        const nameError = document.getElementById('nameError');
        const nameField = document.getElementById('fullName');
        
        // Check if name is empty
        if (name === '') {
            showError(nameError, nameField, 'Full name is required');
            return false;
        }
        
        // Check if name is less than 5 characters
        if (name.length < 5) {
            showError(nameError, nameField, 'Name must be at least 5 characters long');
            return false;
        }
        
        // Check if name contains only letters and spaces
        const nameRegex = /^[a-zA-Z\s]+$/;
        if (!nameRegex.test(name)) {
            showError(nameError, nameField, 'Name should contain only letters and spaces');
            return false;
        }
        
        // Check if name has at least first and last name
        const nameParts = name.split(' ').filter(part => part.length > 0);
        if (nameParts.length < 2) {
            showError(nameError, nameField, 'Please enter both first and last name');
            return false;
        }
        
        showSuccess(nameError, nameField);
        return true;
    }

    // Email validation function
    function validateEmail(email) {
        const emailError = document.getElementById('emailError');
        const emailField = document.getElementById('email');
        
        // Check if email is empty
        if (email === '') {
            showError(emailError, emailField, 'Email address is required');
            return false;
        }
        
        // Check if email contains @ character (basic requirement)
        if (!email.includes('@')) {
            showError(emailError, emailField, 'Enter correct email - @ character is missing');
            return false;
        }
        
        // More comprehensive email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError(emailError, emailField, 'Enter a valid email address');
            return false;
        }
        
        // Check for common invalid email patterns
        const invalidPatterns = [
            /\.{2,}/, // Multiple consecutive dots
            /^\.|\.$/, // Starting or ending with dot
            /@\.|@$/, // @ followed by dot or @ at end
        ];
        
        for (let pattern of invalidPatterns) {
            if (pattern.test(email)) {
                showError(emailError, emailField, 'Enter a valid email address');
                return false;
            }
        }
        
        showSuccess(emailError, emailField);
        return true;
    }

    // Phone validation function
    function validatePhone(phone) {
        const phoneError = document.getElementById('phoneError');
        const phoneField = document.getElementById('phone');
        
        // Check if phone is empty
        if (phone === '') {
            showError(phoneError, phoneField, 'Phone number is required');
            return false;
        }
        
        // Remove all non-digit characters for validation
        const cleanPhone = phone.replace(/\D/g, '');
        
        // Check if phone is exactly 10 digits
        if (cleanPhone.length !== 10) {
            showError(phoneError, phoneField, 'Phone number must be exactly 10 digits');
            return false;
        }
        
        // Check if phone is not the forbidden number
        if (cleanPhone === '1234567890') {
            showError(phoneError, phoneField, 'Phone number cannot be 1234567890');
            return false;
        }
        
        // Check for other invalid patterns
        const invalidPatterns = [
            /^0{10}$/, // All zeros
            /^1{10}$/, // All ones
            /^(\d)\1{9}$/, // All same digits
        ];
        
        for (let pattern of invalidPatterns) {
            if (pattern.test(cleanPhone)) {
                showError(phoneError, phoneField, 'Please enter a valid phone number');
                return false;
            }
        }
        
        showSuccess(phoneError, phoneField);
        return true;
    }

    // Password validation function
    function validatePassword(password, userName) {
        const passwordError = document.getElementById('passwordError');
        const passwordField = document.getElementById('password');
        
        // Check if password is empty
        if (password === '') {
            showError(passwordError, passwordField, 'Password is required');
            return false;
        }
        
        // Check if password is less than 8 characters
        if (password.length < 8) {
            showError(passwordError, passwordField, 'Password is not strong - must be at least 8 characters');
            return false;
        }
        
        // Check if password is 'password'
        if (password.toLowerCase() === 'password') {
            showError(passwordError, passwordField, 'Password is not strong - cannot be "password"');
            return false;
        }
        
        // Check if password contains user's name
        if (userName && userName.length > 0) {
            const nameParts = userName.toLowerCase().split(' ');
            for (let part of nameParts) {
                if (part.length > 2 && password.toLowerCase().includes(part)) {
                    showError(passwordError, passwordField, 'Password is not strong - cannot contain your name');
                    return false;
                }
            }
        }
        
        // Additional password strength checks
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        const strengthCount = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(Boolean).length;
        
        if (strengthCount < 3) {
            showError(passwordError, passwordField, 'Password is not strong - include uppercase, lowercase, numbers, and special characters');
            return false;
        }
        
        showSuccess(passwordError, passwordField);
        return true;
    }

    // Confirm password validation function
    function validateConfirmPassword(confirmPass, originalPass) {
        const confirmPasswordError = document.getElementById('confirmPasswordError');
        const confirmPasswordField = document.getElementById('confirmPassword');
        
        // Check if confirm password is empty
        if (confirmPass === '') {
            showError(confirmPasswordError, confirmPasswordField, 'Please confirm your password');
            return false;
        }
        
        // Check if passwords match
        if (confirmPass !== originalPass) {
            showError(confirmPasswordError, confirmPasswordField, 'Passwords do not match');
            return false;
        }
        
        showSuccess(confirmPasswordError, confirmPasswordField);
        return true;
    }

    // Age validation function (additional field)
    function validateAge(age) {
        const ageError = document.getElementById('ageError');
        const ageField = document.getElementById('age');
        
        // Age is optional, so if empty, it's valid
        if (age === '') {
            clearError(ageError, ageField);
            return true;
        }
        
        const ageNum = parseInt(age);
        
        // Check if age is a valid number
        if (isNaN(ageNum)) {
            showError(ageError, ageField, 'Please enter a valid age');
            return false;
        }
        
        // Check age range
        if (ageNum < 18 || ageNum > 100) {
            showError(ageError, ageField, 'Age must be between 18 and 100');
            return false;
        }
        
        showSuccess(ageError, ageField);
        return true;
    }

    // Terms validation function
    function validateTerms() {
        const termsError = document.getElementById('termsError');
        
        if (!terms.checked) {
            termsError.textContent = 'You must agree to the terms and conditions';
            return false;
        }
        
        termsError.textContent = '';
        return true;
    }

    // Function to update password strength indicator
    function updatePasswordStrength(password) {
        const strengthIndicator = document.getElementById('passwordStrength');
        
        if (password.length === 0) {
            strengthIndicator.textContent = '';
            return;
        }
        
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        const strengthCount = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(Boolean).length;
        
        if (password.length < 8) {
            strengthIndicator.textContent = 'Password Strength: Too Short';
            strengthIndicator.className = 'password-strength strength-weak';
        } else if (strengthCount < 3) {
            strengthIndicator.textContent = 'Password Strength: Weak';
            strengthIndicator.className = 'password-strength strength-weak';
        } else if (strengthCount === 3) {
            strengthIndicator.textContent = 'Password Strength: Medium';
            strengthIndicator.className = 'password-strength strength-medium';
        } else {
            strengthIndicator.textContent = 'Password Strength: Strong';
            strengthIndicator.className = 'password-strength strength-strong';
        }
    }

    // Function to show error messages
    function showError(errorElement, inputElement, message) {
        errorElement.textContent = message;
        inputElement.classList.remove('success');
        inputElement.classList.add('error');
    }

    // Function to show success state
    function showSuccess(errorElement, inputElement) {
        errorElement.textContent = '';
        inputElement.classList.remove('error');
        inputElement.classList.add('success');
    }

    // Function to clear error state
    function clearError(errorElement, inputElement) {
        errorElement.textContent = '';
        inputElement.classList.remove('error', 'success');
    }

    // Function to validate entire form
    function validateForm() {
        let isValid = true;
        
        // Validate all fields
        const validations = [
            validateField(fullName),
            validateField(email),
            validateField(phone),
            validateField(password),
            validateField(confirmPassword),
            validateField(age),
            validateTerms()
        ];
        
        // Check if all validations passed
        for (let validation of validations) {
            if (!validation) {
                isValid = false;
            }
        }
        
        return isValid;
    }

    // Function to update submit button state
    function updateSubmitButton() {
        const isFormValid = validateForm();
        submitBtn.disabled = !isFormValid;
    }

    // Function to handle form submission
    function handleFormSubmission() {
        // Show loading spinner
        loadingSpinner.classList.remove('d-none');
        submitBtn.disabled = true;
        
        // Validate form one more time
        if (validateForm()) {
            // Simulate form submission delay
            setTimeout(() => {
                // Hide loading spinner
                loadingSpinner.classList.add('d-none');
                
                // Show success message
                successMessage.classList.remove('d-none');
                
                // Reset form
                form.reset();
                
                // Clear all error states
                inputFields.forEach(field => {
                    clearError(document.getElementById(field.name + 'Error'), field);
                });
                
                // Clear password strength indicator
                document.getElementById('passwordStrength').textContent = '';
                
                // Re-enable submit button
                submitBtn.disabled = false;
                
                // Hide success message after 5 seconds
                setTimeout(() => {
                    successMessage.classList.add('d-none');
                }, 5000);
                
                console.log('Form submitted successfully!');
                console.log('Form Data:', {
                    fullName: fullName.value,
                    email: email.value,
                    phone: phone.value,
                    age: age.value || 'Not provided'
                });
                
            }, 2000); // 2 second delay to simulate server processing
        } else {
            // Hide loading spinner if validation failed
            loadingSpinner.classList.add('d-none');
            submitBtn.disabled = false;
            
            // Scroll to first error
            const firstError = document.querySelector('.form-control.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstError.focus();
            }
        }
    }

    // Initialize form state
    updateSubmitButton();
    
    // Add some interactive features
    
    // Auto-format phone number as user types
    phone.addEventListener('input', function() {
        let value = this.value.replace(/\D/g, '');
        if (value.length >= 6) {
            value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
        } else if (value.length >= 3) {
            value = value.replace(/(\d{3})(\d{1,3})/, '($1) $2');
        }
        this.value = value;
    });
    
    // Capitalize first letter of each word in name
    fullName.addEventListener('input', function() {
        const words = this.value.split(' ');
        const capitalizedWords = words.map(word => {
            if (word.length > 0) {
                return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
            }
            return word;
        });
        this.value = capitalizedWords.join(' ');
    });
    
    console.log('Form validation system initialized successfully!');
});