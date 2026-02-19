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

function initHeroAnimation() {
    const container = d3.select('#hero-animation');
    if (container.empty()) return;

    const w = 400, h = 140;
    const svg = container.append('svg')
        .attr('viewBox', `0 0 ${w} ${h}`)
        .attr('preserveAspectRatio', 'xMidYMid meet')
        .style('max-width', '500px')
        .style('margin', '1rem auto')
        .style('display', 'block');

    const baseData = Array.from({ length: 20 }, () => 30 + Math.random() * 340);
    const meansCollected = [];
    const dotY = 35;
    const histY = 75;

    // Draw initial dots
    function drawDots(data) {
        svg.selectAll('circle.hero-dot').remove();
        svg.selectAll('circle.hero-dot')
            .data(data)
            .enter()
            .append('circle')
            .attr('class', 'hero-dot')
            .attr('cx', d => d)
            .attr('cy', () => dotY + (Math.random() - 0.5) * 20)
            .attr('r', 3)
            .attr('fill', '#d4736f')
            .attr('opacity', 0.7);
    }

    function resampleAndAnimate() {
        // Sample with replacement
        const resample = Array.from({ length: 20 }, () =>
            baseData[Math.floor(Math.random() * baseData.length)]
        );
        const m = resample.reduce((s, v) => s + v, 0) / resample.length;
        meansCollected.push(m);
        if (meansCollected.length > 60) meansCollected.shift();

        drawDots(resample);

        // Mini histogram of means
        svg.selectAll('rect.hero-hist').remove();
        const xScale = d3.scaleLinear().domain([100, 300]).range([40, w - 40]);
        const bins = d3.bin().domain(xScale.domain()).thresholds(20)(meansCollected);
        const maxH = d3.max(bins, b => b.length) || 1;

        svg.selectAll('rect.hero-hist')
            .data(bins)
            .enter()
            .append('rect')
            .attr('class', 'hero-hist')
            .attr('x', d => xScale(d.x0))
            .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0) - 1))
            .attr('y', d => histY + (50 - (d.length / maxH) * 50))
            .attr('height', d => (d.length / maxH) * 50)
            .attr('fill', '#4CAF50')
            .attr('opacity', 0.5);

        // Mean tick
        svg.selectAll('line.hero-mean').remove();
        svg.append('line')
            .attr('class', 'hero-mean')
            .attr('x1', xScale(m)).attr('x2', xScale(m))
            .attr('y1', histY).attr('y2', histY + 50)
            .attr('stroke', 'white')
            .attr('stroke-width', 1)
            .attr('opacity', 0.4);
    }

    drawDots(baseData);
    setInterval(resampleAndAnimate, 1500);
}

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.concept-card, .diagram-container, .simulation-container');

    revealElements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => observer.observe(el));
}

async function initSimulations() {
    const { initSimulationA } = await import('./simulation-a.js');
    initSimulationA();

    const { initSimulationB } = await import('./simulation-b.js');
    initSimulationB();

    const { initSimulationC } = await import('./simulation-c.js');
    initSimulationC();

    const { initSimulationD } = await import('./simulation-d.js');
    initSimulationD();

    const { initQuiz } = await import('./quiz.js');
    initQuiz();
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMobileMenu();
    initHeroAnimation();
    initScrollReveal();
    initSimulations();
});
