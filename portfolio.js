// ===== HAMBURGER MENU =====
// Uses a single, self-contained handler.  No document-level listener needed.
(function () {
    var btn  = document.getElementById('hamburger');
    var menu = document.getElementById('navMenu');

    // toggle open / close
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        btn.classList.toggle('active');
        menu.classList.toggle('active');
    });

    // close when a nav link is clicked
    menu.querySelectorAll('.nav-link').forEach(function (link) {
        link.addEventListener('click', function () {
            btn.classList.remove('active');
            menu.classList.remove('active');
        });
    });

    // close when user taps anywhere outside the menu
    document.addEventListener('click', function (e) {
        if (menu.classList.contains('active') &&
            !menu.contains(e.target) &&
            !btn.contains(e.target)) {
            btn.classList.remove('active');
            menu.classList.remove('active');
        }
    });
})();

// ===== SMOOTH SCROLLING (only real anchor links) =====
document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
        var target = document.querySelector(this.getAttribute('href'));
        if (!target) return;          // safety – skip if target doesn't exist
        e.preventDefault();
        var offset = 80;
        window.scrollTo({
            top: target.offsetTop - offset,
            behavior: 'smooth'
        });
    });
});

// ===== NAVBAR SHADOW ON SCROLL =====
(function () {
    var navbar = document.getElementById('navbar');
    window.addEventListener('scroll', function () {
        navbar.style.boxShadow = window.pageYOffset > 100
            ? '0 4px 20px rgba(0,0,0,0.15)'
            : '0 2px 10px rgba(0,0,0,0.1)';
    });
})();

// ===== SCROLL-REVEAL ANIMATIONS =====
(function () {
    var sections = document.querySelectorAll('section');

    // set initial hidden state
    sections.forEach(function (s) {
        s.style.opacity    = '0';
        s.style.transform  = 'translateY(30px)';
        s.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });

    var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity   = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    sections.forEach(function (s) { obs.observe(s); });
})();

// ===== SKILL BAR ANIMATION =====
(function () {
    var bars = document.querySelectorAll('.skill-progress');

    var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                var target = entry.target.getAttribute('data-width');
                entry.target.style.width = target + '%';
                obs.unobserve(entry.target);   // animate only once
            }
        });
    }, { threshold: 0.4 });

    bars.forEach(function (bar) { obs.observe(bar); });
})();

// ===== FORM VALIDATION =====
var contactForm = document.getElementById('contactForm');
var formSuccess = document.getElementById('formSuccess');
var formError   = document.getElementById('formError');
var submitBtn   = document.getElementById('submitBtn');
var btnText     = document.getElementById('btnText');
var btnLoader   = document.getElementById('btnLoader');

function validateName(v)    { return v.trim().length >= 2; }
function validateEmail(v)   { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
function validatePhone(v)   { return v.trim() === '' || /^\d{10}$/.test(v.replace(/\s/g,'')); }
function validateMessage(v) { return v.trim().length >= 10; }

function showError(id, msg) {
    document.getElementById(id).classList.add('error');
    document.getElementById(id + 'Error').textContent = msg;
    document.getElementById(id + 'Error').classList.add('show');
}

function clearError(id) {
    document.getElementById(id).classList.remove('error');
    document.getElementById(id + 'Error').classList.remove('show');
}

// live blur validation
['name','email','phone','message'].forEach(function (id) {
    document.getElementById(id).addEventListener('blur', function () {
        clearError(id);
        var v = this.value;
        if (id === 'name'    && !validateName(v))    showError(id, 'Name must be at least 2 characters.');
        if (id === 'email'   && !validateEmail(v))   showError(id, 'Please enter a valid email address.');
        if (id === 'phone'   && !validatePhone(v))   showError(id, 'Enter a valid 10-digit phone number.');
        if (id === 'message' && !validateMessage(v)) showError(id, 'Message must be at least 10 characters.');
    });
});

// submit handler
contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    // clear everything
    ['name','email','phone','message'].forEach(clearError);
    formSuccess.style.display = 'none';
    formError.style.display   = 'none';

    var valid = true;
    var name    = document.getElementById('name').value;
    var email   = document.getElementById('email').value;
    var phone   = document.getElementById('phone').value;
    var message = document.getElementById('message').value;

    if (!validateName(name))       { showError('name',    'Name must be at least 2 characters.');           valid = false; }
    if (!validateEmail(email))     { showError('email',   'Please enter a valid email address.');           valid = false; }
    if (!validatePhone(phone))     { showError('phone',   'Enter a valid 10-digit phone number.');          valid = false; }
    if (!validateMessage(message)) { showError('message', 'Message must be at least 10 characters.');      valid = false; }

    if (valid) sendEmail();
});

// ===== EMAIL JS SEND =====
function sendEmail() {
    // show spinner
    btnText.style.display   = 'none';
    btnLoader.style.display = 'inline';
    submitBtn.disabled      = true;

    // ──────────────────────────────────────────
    // PASTE YOUR IDs HERE (from EmailJS dashboard)
    // ──────────────────────────────────────────
    var serviceID  = 'service_Palak';   // e.g. 'service_abc1234'
    var templateID = 'template_g9o0ac8';  // e.g. 'template_xyz789'
    // Public key is already set in index.html → emailjs.init("…")
    // ──────────────────────────────────────────

    var params = {
        from_name  : document.getElementById('name').value.trim(),
        from_email : document.getElementById('email').value.trim(),
        phone      : document.getElementById('phone').value.trim(),
        message    : document.getElementById('message').value.trim()
    };

    emailjs.send(serviceID, templateID, params)
        .then(function () {
            contactForm.style.display = 'none';
            formSuccess.style.display = 'block';
            formError.style.display   = 'none';
            resetBtn();

            setTimeout(function () {
                contactForm.reset();
                contactForm.style.display = 'flex';
                formSuccess.style.display = 'none';
            }, 5000);
        })
        .catch(function (err) {
            console.error('EmailJS error:', err);
            formError.style.display   = 'block';
            formSuccess.style.display = 'none';
            resetBtn();

            setTimeout(function () { formError.style.display = 'none'; }, 5000);
        });
}

function resetBtn() {
    btnText.style.display   = 'inline';
    btnLoader.style.display = 'none';
    submitBtn.disabled      = false;
}

// ===== TYPING EFFECT – remove caret after animation =====
window.addEventListener('load', function () {
    var tw = document.querySelector('.typewriter');
    if (tw) setTimeout(function () { tw.style.borderRight = 'none'; }, 4000);
});