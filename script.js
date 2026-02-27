/**
 * Ujwal LMS - Frontend Logic
 */

// --- Configuration & Utilities ---
// Centralizing keys prevents hard-to-find typos across the application.
const STORAGE_KEYS = {
    USERS: 'users',
    LOGGED_IN: 'loggedIn',
    CURRENT_USER_EMAIL: 'currentUserEmail',
    CURRENT_USER_NAME: 'currentUserName',
    USER_COURSES: 'userCourses'
};

// Helper utility for safe localStorage operations
const Storage = {
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error reading ${key} from storage:`, error);
            return defaultValue;
        }
    },
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Error saving ${key} to storage:`, error);
        }
    },
    // For simple string flags that don't need JSON parsing
    getString: (key) => localStorage.getItem(key),
    setString: (key, value) => localStorage.setItem(key, value),
    remove: (key) => localStorage.removeItem(key)
};



// --- DOM Initialization ---
// We wrap event listeners in DOMContentLoaded to ensure the HTML is fully parsed first.
document.addEventListener("DOMContentLoaded", () => {
    
    // --- Navigation Logic ---
    const toggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    if (toggle && navLinks) {
        toggle.addEventListener("click", () => {
            navLinks.classList.toggle("active");
            // Update accessibility attribute
            const isExpanded = navLinks.classList.contains("active");
            toggle.setAttribute("aria-expanded", isExpanded);
        });
    }

    // --- Registration Logic ---
    const registerForm = document.getElementById("register-form");
    if (registerForm) {
        registerForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const nameInput = document.getElementById("reg-name").value.trim();
            const emailInput = document.getElementById("reg-email").value.trim();
            const passwordInput = document.getElementById("reg-password").value.trim();

            if (!nameInput || !emailInput || !passwordInput) {
                alert("Please fill in all fields.");
                return;
            }

            const users = Storage.get(STORAGE_KEYS.USERS, []);
            
            if (users.some(u => u.email === emailInput)) {
                alert("An account with this email already exists.");
                return;
            }

            users.push({ name: nameInput, email: emailInput, password: passwordInput });
            Storage.set(STORAGE_KEYS.USERS, users);
            
            alert("Registration successful. Please login.");
            window.location.href = "login.html";
        });
    }

    // --- Login Logic ---
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const emailInput = document.getElementById("login-email").value.trim();
            const passwordInput = document.getElementById("login-password").value.trim();
            
            const users = Storage.get(STORAGE_KEYS.USERS, []);

            if (users.length === 0) {
                alert("No accounts found. Please register first.");
                return;
            }

            const foundUser = users.find(u => u.email === emailInput && u.password === passwordInput);

            if (foundUser) {
                Storage.setString(STORAGE_KEYS.LOGGED_IN, "true");
                Storage.setString(STORAGE_KEYS.CURRENT_USER_EMAIL, foundUser.email);
                Storage.setString(STORAGE_KEYS.CURRENT_USER_NAME, foundUser.name);
                window.location.href = "dashboard.html";
            } else {
                alert("Invalid credentials. Please try again.");
            }
        });
    }

    // Auto-load dashboard if on the dashboard page
    if (window.location.pathname.includes("dashboard.html")) {
        loadDashboard();
    }
});


// --- Global Functions ---
// Attached to window so they can be called by inline HTML onclick attributes

window.enrollCourse = function(courseName) {
    if (Storage.getString(STORAGE_KEYS.LOGGED_IN) !== "true") {
        alert("Please login first to enroll in " + courseName);
        window.location.href = "login.html";
        return;
    }

    const userEmail = Storage.getString(STORAGE_KEYS.CURRENT_USER_EMAIL);
    let userCourses = Storage.get(STORAGE_KEYS.USER_COURSES, {});
    
    // Initialize array for user if it doesn't exist
    if (!userCourses[userEmail]) {
        userCourses[userEmail] = [];
    }

    if (!userCourses[userEmail].includes(courseName)) {
        userCourses[userEmail].push(courseName);
        Storage.set(STORAGE_KEYS.USER_COURSES, userCourses);
        alert(`Successfully Enrolled in ${courseName}`);
    } else {
        alert("You are already enrolled in this course.");
    }
};

window.logout = function() {
    Storage.remove(STORAGE_KEYS.LOGGED_IN);
    Storage.remove(STORAGE_KEYS.CURRENT_USER_EMAIL);
    Storage.remove(STORAGE_KEYS.CURRENT_USER_NAME);
    
    alert("You have been logged out.");
    window.location.href = "login.html";
};

// --- Dashboard Rendering Logic ---
function loadDashboard() {
    if (Storage.getString(STORAGE_KEYS.LOGGED_IN) !== "true") {
        window.location.href = "login.html";
        return;
    }

    const userName = Storage.getString(STORAGE_KEYS.CURRENT_USER_NAME);
    const userEmail = Storage.getString(STORAGE_KEYS.CURRENT_USER_EMAIL);
    
    const welcomeText = document.getElementById("welcome-text");
    if (welcomeText) {
        welcomeText.textContent = `Welcome back, ${userName}!`;
    }

    const userCourses = Storage.get(STORAGE_KEYS.USER_COURSES, {});
    const myCourses = userCourses[userEmail] || [];
    const courseList = document.getElementById("course-list");
    
    if (courseList) {
        courseList.innerHTML = ""; // Clear existing UI
        
        if (myCourses.length === 0) {
            courseList.innerHTML = "<li>You have not enrolled in any courses yet.</li>";
        } else {
            // Using DocumentFragment is faster for adding multiple elements to the DOM
            const fragment = document.createDocumentFragment();
            myCourses.forEach(course => {
                const li = document.createElement("li");
                li.textContent = course;
                fragment.appendChild(li);
            });
            courseList.appendChild(fragment);
        }
    }
}