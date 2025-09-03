/**
 * Password Strength Checker Application
 * Features: Real-time password validation, theme switching, responsive design
 */

// DOM Element References
const passwordInput = document.getElementById('password');
const strengthBar = document.getElementById('strengthBar');
const strengthText = document.getElementById('strengthText');
const themeToggle = document.getElementById('themeToggle');
const togglePassword = document.getElementById('togglePassword');
const suggestionsList = document.getElementById('suggestionsList');

// Criteria elements
const lengthCriteria = document.getElementById('lengthCriteria');
const uppercaseCriteria = document.getElementById('uppercaseCriteria');
const lowercaseCriteria = document.getElementById('lowercaseCriteria');
const numberCriteria = document.getElementById('numberCriteria');
const specialCriteria = document.getElementById('specialCriteria');

// Password validation patterns
const patterns = {
    length: /.{8,}/,
    uppercase: /[A-Z]/,
    lowercase: /[a-z]/,
    number: /[0-9]/,
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
};

// Strength calculation weights
const weights = {
    length: 25,
    uppercase: 20,
    lowercase: 20,
    number: 20,
    special: 15
};

/**
 * Initialize the application
 */
function init() {
    // Load saved theme preference
    loadTheme();
    
    // Add event listeners
    passwordInput.addEventListener('input', handlePasswordInput);
    passwordInput.addEventListener('focus', handleInputFocus);
    passwordInput.addEventListener('blur', handleInputBlur);
    themeToggle.addEventListener('click', toggleTheme);
    togglePassword.addEventListener('click', togglePasswordVisibility);
    
    // Initialize password check
    checkPasswordStrength('');
    
    console.log('Password Strength Checker initialized successfully');
}

/**
 * Handle password input changes with debouncing
 */
let debounceTimer;
function handlePasswordInput(event) {
    const password = event.target.value;
    
    // Clear previous timer
    clearTimeout(debounceTimer);
    
    // Debounce the password checking to improve performance
    debounceTimer = setTimeout(() => {
        checkPasswordStrength(password);
    }, 100);
}

/**
 * Handle input focus for better UX
 */
function handleInputFocus() {
    passwordInput.parentElement.style.transform = 'scale(1.02)';
}

/**
 * Handle input blur
 */
function handleInputBlur() {
    passwordInput.parentElement.style.transform = 'scale(1)';
}

/**
 * Main password strength checking function
 * @param {string} password - The password to check
 */
function checkPasswordStrength(password) {
    // Check each criteria
    const results = {
        length: patterns.length.test(password),
        uppercase: patterns.uppercase.test(password),
        lowercase: patterns.lowercase.test(password),
        number: patterns.number.test(password),
        special: patterns.special.test(password)
    };
    
    // Update visual indicators
    updateCriteriaDisplay(results);
    
    // Calculate overall strength
    const strength = calculateStrength(results, password.length);
    
    // Update strength display
    updateStrengthDisplay(strength);
    
    // Update suggestions
    updateSuggestions(results, password.length);
    
    // Add animation to strength bar
    strengthBar.classList.add('animating');
    setTimeout(() => {
        strengthBar.classList.remove('animating');
    }, 500);
}

/**
 * Update the visual display of criteria
 * @param {Object} results - Object containing boolean results for each criteria
 */
function updateCriteriaDisplay(results) {
    const criteriaElements = {
        length: lengthCriteria,
        uppercase: uppercaseCriteria,
        lowercase: lowercaseCriteria,
        number: numberCriteria,
        special: specialCriteria
    };
    
    Object.keys(results).forEach(key => {
        const element = criteriaElements[key];
        const icon = element.querySelector('.criteria-icon');
        
        if (results[key]) {
            element.classList.remove('not-met');
            element.classList.add('met');
            icon.textContent = '✓';
            icon.setAttribute('aria-label', 'Criteria met');
        } else {
            element.classList.remove('met');
            element.classList.add('not-met');
            icon.textContent = '✗';
            icon.setAttribute('aria-label', 'Criteria not met');
        }
    });
}

/**
 * Calculate password strength score
 * @param {Object} results - Criteria results
 * @param {number} length - Password length
 * @returns {Object} Strength information
 */
function calculateStrength(results, length) {
    let score = 0;
    let metCriteria = 0;
    
    // Calculate base score from criteria
    Object.keys(results).forEach(key => {
        if (results[key]) {
            score += weights[key];
            metCriteria++;
        }
    });
    
    // Bonus points for longer passwords
    if (length >= 12) score += 10;
    if (length >= 16) score += 5;
    
    // Penalty for very short passwords
    if (length < 6) score = Math.max(0, score - 20);
    
    // Determine strength level
    let level, className, percentage;
    
    if (score < 40) {
        level = 'Weak';
        className = 'weak';
        percentage = Math.max(10, score);
    } else if (score < 75) {
        level = 'Moderate';
        className = 'moderate';
        percentage = score;
    } else {
        level = 'Strong';
        className = 'strong';
        percentage = Math.min(100, score);
    }
    
    return {
        score,
        level,
        className,
        percentage,
        metCriteria,
        totalCriteria: Object.keys(results).length
    };
}

/**
 * Update the strength display elements
 * @param {Object} strength - Strength information object
 */
function updateStrengthDisplay(strength) {
    // Update progress bar
    strengthBar.style.width = `${strength.percentage}%`;
    strengthBar.className = `strength-bar ${strength.className}`;
    
    // Update strength text
    if (strength.score === 0) {
        strengthText.textContent = 'Enter a password to check its strength';
        strengthText.className = 'strength-text';
    } else {
        strengthText.textContent = `${strength.level} (${strength.metCriteria}/${strength.totalCriteria} criteria met)`;
        strengthText.className = `strength-text ${strength.className}`;
    }
    
    // Update accessibility attributes
    strengthBar.setAttribute('aria-valuenow', strength.percentage);
    strengthBar.setAttribute('aria-valuetext', `Password strength: ${strength.level}`);
}

/**
 * Generate and display improvement suggestions
 * @param {Object} results - Criteria results
 * @param {number} length - Password length
 */
function updateSuggestions(results, length) {
    const suggestions = [];
    
    // Generate specific suggestions based on missing criteria
    if (!results.length || length < 8) {
        if (length === 0) {
            suggestions.push("Start by entering a password");
        } else if (length < 8) {
            suggestions.push(`Add ${8 - length} more character${8 - length === 1 ? '' : 's'} to reach minimum length`);
        }
    }
    
    if (!results.uppercase) {
        suggestions.push("Add at least one uppercase letter (A-Z)");
    }
    
    if (!results.lowercase) {
        suggestions.push("Add at least one lowercase letter (a-z)");
    }
    
    if (!results.number) {
        suggestions.push("Include at least one number (0-9)");
    }
    
    if (!results.special) {
        suggestions.push("Include a special character (!@#$%^&*)");
    }
    
    // Additional suggestions for strong passwords
    if (suggestions.length === 0) {
        const strongSuggestions = [
            "Excellent! Your password meets all requirements",
            "Consider making it even longer for maximum security",
            "Avoid using personal information in passwords",
            "Use a unique password for each account"
        ];
        suggestions.push(strongSuggestions[0]);
        
        // Randomly add additional suggestions
        if (length < 12) {
            suggestions.push("Consider making it 12+ characters for extra security");
        }
    }
    
    // Update suggestions list
    suggestionsList.innerHTML = '';
    suggestions.forEach(suggestion => {
        const li = document.createElement('li');
        li.textContent = suggestion;
        li.style.opacity = '0';
        li.style.transform = 'translateY(10px)';
        suggestionsList.appendChild(li);
        
        // Animate suggestion appearance
        setTimeout(() => {
            li.style.transition = 'all 0.3s ease';
            li.style.opacity = '1';
            li.style.transform = 'translateY(0)';
        }, 50);
    });
}

/**
 * Toggle between dark and light themes
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    // Update theme
    document.documentElement.setAttribute('data-theme', newTheme);
    
    // Update theme toggle icon
    const themeIcon = themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    
    // Save theme preference
    localStorage.setItem('passwordCheckerTheme', newTheme);
    
    // Add visual feedback
    themeToggle.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        themeToggle.style.transform = '';
    }, 300);
    
    console.log(`Theme switched to: ${newTheme}`);
}

/**
 * Load saved theme preference
 */
function loadTheme() {
    const savedTheme = localStorage.getItem('passwordCheckerTheme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Use saved theme, or default to system preference
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    document.documentElement.setAttribute('data-theme', theme);
    
    // Update theme toggle icon
    const themeIcon = themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    
    console.log(`Theme loaded: ${theme}`);
}

/**
 * Toggle password visibility
 */
function togglePasswordVisibility() {
    const isPassword = passwordInput.type === 'password';
    
    // Toggle input type
    passwordInput.type = isPassword ? 'text' : 'password';
    
    // Update button icon
    togglePassword.textContent = isPassword ? '🙈' : '👁️';
    togglePassword.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    
    // Add visual feedback
    togglePassword.style.transform = 'scale(0.8)';
    setTimeout(() => {
        togglePassword.style.transform = '';
    }, 150);
    
    // Keep focus on input
    passwordInput.focus();
}

/**
 * Handle system theme changes
 */
function handleSystemThemeChange() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    mediaQuery.addListener((e) => {
        // Only update if user hasn't manually set a theme
        if (!localStorage.getItem('passwordCheckerTheme')) {
            const theme = e.matches ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', theme);
            
            const themeIcon = themeToggle.querySelector('.theme-icon');
            themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    });
}

/**
 * Add keyboard shortcuts
 */
function addKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + D to toggle theme
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            toggleTheme();
        }
        
        // Ctrl/Cmd + Shift + P to toggle password visibility
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
            e.preventDefault();
            togglePasswordVisibility();
        }
    });
}

/**
 * Enhanced security features
 */
function addSecurityFeatures() {
    // Clear password when page is about to unload (security measure)
    window.addEventListener('beforeunload', () => {
        if (passwordInput.value) {
            passwordInput.value = '';
        }
    });
    
    // Prevent password from being cached in browser history
    passwordInput.setAttribute('autocomplete', 'new-password');
    
    // Add password strength meter to page title for accessibility
    passwordInput.addEventListener('input', () => {
        const strength = strengthText.textContent;
        if (strength && !strength.includes('Enter a password')) {
            document.title = `Password Strength: ${strength} - Password Checker`;
        } else {
            document.title = 'Password Strength Checker';
        }
    });
}

/**
 * Error handling and logging
 */
function setupErrorHandling() {
    window.addEventListener('error', (e) => {
        console.error('Password Checker Error:', e.error);
        
        // Show user-friendly error message
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--danger-color);
            color: white;
            padding: 1rem;
            border-radius: 8px;
            z-index: 1000;
            max-width: 300px;
        `;
        errorDiv.textContent = 'Something went wrong. Please refresh the page.';
        document.body.appendChild(errorDiv);
        
        // Auto-remove error message
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    });
}

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Initialize additional features
handleSystemThemeChange();
addKeyboardShortcuts();
addSecurityFeatures();
setupErrorHandling();

// Export functions for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        checkPasswordStrength,
        calculateStrength,
        patterns,
        weights
    };
}