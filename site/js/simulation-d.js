// ABOUTME: Sample size explorer showing how CI width changes with n
// ABOUTME: Slider-driven D3 visualization comparing traditional and bootstrap CIs

import { mean, confidenceInterval95, bootstrapCI, generateNormalData } from './stats.js';

const MARGIN = { top: 20, right: 20, bottom: 35, left: 20 };
const WIDTH = 720;
const HEIGHT = 240;

// Fixed underlying distribution parameters
const MU = 50;
const SIGMA = 10;

function drawVisualization(n) {
    const container = d3.select('#sim-d-viz');
    container.selectAll('*').remove();

    const data = generateNormalData(n, MU, SIGMA);
    const m = mean(data);
    const tradCI = confidenceInterval95(data);
    const bootCI = bootstrapCI(data, 1000);

    // Scale centered on true mean with enough room for wide CIs
    const xScale = d3.scaleLinear()
        .domain([MU - 25, MU + 25])
        .range([0, WIDTH]);

    const svg = container.append('svg')
        .attr('viewBox', `0 0 ${WIDTH + MARGIN.left + MARGIN.right} ${HEIGHT + MARGIN.top + MARGIN.bottom}`)
        .attr('preserveAspectRatio', 'xMidYMid meet')
        .append('g')
        .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    // X axis
    svg.append('g')
        .attr('transform', `translate(0, ${HEIGHT})`)
        .call(d3.axisBottom(xScale).ticks(10))
        .selectAll('text, line, path')
        .attr('stroke', 'rgba(255,255,255,0.4)')
        .attr('fill', 'rgba(255,255,255,0.4)');

    // True population mean line
    svg.append('line')
        .attr('x1', xScale(MU)).attr('x2', xScale(MU))
        .attr('y1', 0).attr('y2', HEIGHT)
        .attr('stroke', 'rgba(255,255,255,0.3)')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '2,4');

    svg.append('text')
        .attr('x', xScale(MU)).attr('y', -5)
        .attr('text-anchor', 'middle')
        .attr('fill', 'rgba(255,255,255,0.4)')
        .attr('font-size', '10px')
        .text(`True \u03BC = ${MU}`);

    // Data points
    const dotY = 60;
    svg.selectAll('circle.data-dot')
        .data(data)
        .enter()
        .append('circle')
        .attr('class', 'data-dot')
        .attr('cx', d => xScale(d))
        .attr('cy', () => dotY + (Math.random() - 0.5) * 40)
        .attr('r', Math.max(2, 5 - n / 50))
        .attr('fill', '#d4736f')
        .attr('opacity', 0.5);

    // Sample mean line
    svg.append('line')
        .attr('x1', xScale(m)).attr('x2', xScale(m))
        .attr('y1', dotY - 30).attr('y2', dotY + 30)
        .attr('stroke', 'white').attr('stroke-width', 1.5);

    // Traditional CI bar
    const tradBarY = 130;
    svg.append('rect')
        .attr('x', xScale(tradCI.lower))
        .attr('width', Math.max(0, xScale(tradCI.upper) - xScale(tradCI.lower)))
        .attr('y', tradBarY)
        .attr('height', 24)
        .attr('fill', '#C0504D')
        .attr('opacity', 0.4)
        .attr('rx', 3);

    svg.append('line')
        .attr('x1', xScale(tradCI.mean)).attr('x2', xScale(tradCI.mean))
        .attr('y1', tradBarY).attr('y2', tradBarY + 24)
        .attr('stroke', 'white').attr('stroke-width', 2);

    svg.append('text')
        .attr('x', 0).attr('y', tradBarY + 16)
        .attr('fill', '#d4736f').attr('font-size', '11px')
        .text(`Traditional: width = ${(tradCI.upper - tradCI.lower).toFixed(2)}`);

    // Bootstrap CI bar
    const bootBarY = 170;
    svg.append('rect')
        .attr('x', xScale(bootCI.lower))
        .attr('width', Math.max(0, xScale(bootCI.upper) - xScale(bootCI.lower)))
        .attr('y', bootBarY)
        .attr('height', 24)
        .attr('fill', '#4CAF50')
        .attr('opacity', 0.4)
        .attr('rx', 3);

    svg.append('line')
        .attr('x1', xScale(bootCI.mean)).attr('x2', xScale(bootCI.mean))
        .attr('y1', bootBarY).attr('y2', bootBarY + 24)
        .attr('stroke', 'white').attr('stroke-width', 2);

    svg.append('text')
        .attr('x', 0).attr('y', bootBarY + 16)
        .attr('fill', '#4CAF50').attr('font-size', '11px')
        .text(`Bootstrap: width = ${(bootCI.upper - bootCI.lower).toFixed(2)}`);

    // Summary
    svg.append('text')
        .attr('x', WIDTH / 2).attr('y', HEIGHT - 5)
        .attr('text-anchor', 'middle')
        .attr('fill', 'rgba(255,255,255,0.6)')
        .attr('font-size', '11px')
        .text(`n = ${n} | Sample mean = ${m.toFixed(2)} | Larger n \u2192 narrower CI`);
}

export function initSimulationD() {
    const slider = document.getElementById('sim-d-n');
    const label = document.getElementById('sim-d-n-label');

    if (!slider) return;

    function update() {
        const n = parseInt(slider.value);
        label.textContent = `n = ${n}`;
        drawVisualization(n);
    }

    slider.addEventListener('input', update);

    // Initial draw
    update();
}
