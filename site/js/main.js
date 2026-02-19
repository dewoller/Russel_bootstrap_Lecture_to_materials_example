// ABOUTME: Main navigation and scroll handling for the bootstrap learning site
// ABOUTME: Manages sidebar active states, smooth scrolling, and mobile hamburger

function initNavigation() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('#sidebar a');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => link.classList.remove('active'));
                const activeLink = document.querySelector(`#sidebar a[href="#${entry.target.id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    }, { threshold: 0.3 });

    sections.forEach(section => observer.observe(section));

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').slice(1);
            document.getElementById(targetId).scrollIntoView({ behavior: 'smooth' });

            // Close mobile sidebar on nav click
            const sidebar = document.getElementById('sidebar');
            sidebar.classList.remove('open');
        });
    });
}

function initMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.createElement('button');
    hamburger.id = 'hamburger';
    hamburger.setAttribute('aria-label', 'Toggle navigation');
    hamburger.innerHTML = '&#9776;';
    document.body.prepend(hamburger);

    hamburger.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMobileMenu();
});
