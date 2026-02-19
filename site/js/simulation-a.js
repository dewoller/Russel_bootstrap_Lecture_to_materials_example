// ABOUTME: Interactive traditional CI builder simulation using D3.js
// ABOUTME: Animates step-by-step CI calculation from raw data points

import { mean, standardDeviation, standardError, confidenceInterval95, generateNormalData } from './stats.js';

const MARGIN = { top: 30, right: 30, bottom: 40, left: 30 };
const WIDTH = 760;
const HEIGHT = 280;

let currentData = null;
let svg = null;

function createSVG() {
    const container = d3.select('#sim-a-viz');
    container.selectAll('*').remove();

    svg = container.append('svg')
        .attr('viewBox', `0 0 ${WIDTH + MARGIN.left + MARGIN.right} ${HEIGHT + MARGIN.top + MARGIN.bottom}`)
        .attr('preserveAspectRatio', 'xMidYMid meet')
        .append('g')
        .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    return svg;
}

function visualizeData(data) {
    currentData = data;
    svg = createSVG();

    const stepsEl = document.getElementById('sim-a-steps');
    stepsEl.innerHTML = '';

    const extent = d3.extent(data);
    const padding = (extent[1] - extent[0]) * 0.15 || 5;
    const xScale = d3.scaleLinear()
        .domain([extent[0] - padding, extent[1] + padding])
        .range([0, WIDTH]);

    // X axis
    svg.append('g')
        .attr('transform', `translate(0, ${HEIGHT})`)
        .call(d3.axisBottom(xScale).ticks(8))
        .selectAll('text, line, path')
        .attr('stroke', 'rgba(255,255,255,0.5)')
        .attr('fill', 'rgba(255,255,255,0.5)');

    // Data points with jitter
    const yCenter = HEIGHT / 2;
    const circles = svg.selectAll('circle')
        .data(data)
        .enter()
        .append('circle')
        .attr('cx', d => xScale(d))
        .attr('cy', () => yCenter + (Math.random() - 0.5) * 60)
        .attr('r', 0)
        .attr('fill', '#d4736f')
        .attr('opacity', 0.7);

    circles.transition()
        .duration(500)
        .delay((d, i) => i * 30)
        .attr('r', 5);

    // Step-by-step animation after dots appear
    const totalDotTime = data.length * 30 + 500;

    setTimeout(() => animateStep1(svg, xScale, data, stepsEl), totalDotTime);
}

function animateStep1(svg, xScale, data, stepsEl) {
    const m = mean(data);

    // Mean line
    svg.append('line')
        .attr('x1', xScale(m))
        .attr('x2', xScale(m))
        .attr('y1', 0)
        .attr('y2', HEIGHT)
        .attr('stroke', '#4CAF50')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '6,3')
        .attr('opacity', 0)
        .transition()
        .duration(600)
        .attr('opacity', 1);

    svg.append('text')
        .attr('x', xScale(m))
        .attr('y', 20)
        .attr('text-anchor', 'middle')
        .attr('fill', '#4CAF50')
        .attr('font-size', '13px')
        .attr('font-weight', 'bold')
        .attr('opacity', 0)
        .text(`Mean = ${m.toFixed(2)}`)
        .transition()
        .duration(600)
        .attr('opacity', 1);

    stepsEl.innerHTML = `<p>Step 1: Mean = ${m.toFixed(2)}</p>`;

    setTimeout(() => animateStep2(svg, xScale, data, stepsEl, m), 1000);
}

function animateStep2(svg, xScale, data, stepsEl, m) {
    const sd = standardDeviation(data);

    // SD bracket lines
    svg.append('line')
        .attr('x1', xScale(m - sd))
        .attr('x2', xScale(m + sd))
        .attr('y1', HEIGHT - 30)
        .attr('y2', HEIGHT - 30)
        .attr('stroke', '#d4736f')
        .attr('stroke-width', 2)
        .attr('opacity', 0)
        .transition()
        .duration(600)
        .attr('opacity', 0.8);

    // SD label
    svg.append('text')
        .attr('x', xScale(m))
        .attr('y', HEIGHT - 35)
        .attr('text-anchor', 'middle')
        .attr('fill', '#d4736f')
        .attr('font-size', '12px')
        .attr('opacity', 0)
        .text(`SD = ${sd.toFixed(2)}`)
        .transition()
        .duration(600)
        .attr('opacity', 1);

    stepsEl.innerHTML += `<p>Step 2: SD = ${sd.toFixed(2)}</p>`;

    setTimeout(() => animateStep3(svg, xScale, data, stepsEl, m, sd), 1000);
}

function animateStep3(svg, xScale, data, stepsEl, m, sd) {
    const se = standardError(data);

    svg.append('text')
        .attr('x', WIDTH / 2)
        .attr('y', HEIGHT - 8)
        .attr('text-anchor', 'middle')
        .attr('fill', 'rgba(255,255,255,0.8)')
        .attr('font-size', '12px')
        .attr('font-family', 'monospace')
        .attr('opacity', 0)
        .text(`SE = SD / √n = ${sd.toFixed(2)} / √${data.length} = ${se.toFixed(2)}`)
        .transition()
        .duration(600)
        .attr('opacity', 1);

    stepsEl.innerHTML += `<p>Step 3: SE = SD / √n = ${sd.toFixed(2)} / √${data.length} = ${se.toFixed(2)}</p>`;

    setTimeout(() => animateStep4(svg, xScale, data, stepsEl, m, se), 1000);
}

function animateStep4(svg, xScale, data, stepsEl, m, se) {
    const ci = confidenceInterval95(data);

    // CI band
    svg.append('rect')
        .attr('x', xScale(m))
        .attr('width', 0)
        .attr('y', 40)
        .attr('height', HEIGHT / 2 - 20)
        .attr('fill', '#4CAF50')
        .attr('opacity', 0.15)
        .transition()
        .duration(800)
        .attr('x', xScale(ci.lower))
        .attr('width', xScale(ci.upper) - xScale(ci.lower));

    // CI bound lines
    [ci.lower, ci.upper].forEach(val => {
        svg.append('line')
            .attr('x1', xScale(val))
            .attr('x2', xScale(val))
            .attr('y1', 40)
            .attr('y2', HEIGHT / 2 + 20)
            .attr('stroke', '#4CAF50')
            .attr('stroke-width', 2)
            .attr('opacity', 0)
            .transition()
            .delay(400)
            .duration(400)
            .attr('opacity', 0.8);
    });

    // CI labels
    svg.append('text')
        .attr('x', xScale(ci.lower))
        .attr('y', 38)
        .attr('text-anchor', 'middle')
        .attr('fill', '#4CAF50')
        .attr('font-size', '11px')
        .attr('opacity', 0)
        .text(ci.lower.toFixed(2))
        .transition()
        .delay(600)
        .duration(400)
        .attr('opacity', 1);

    svg.append('text')
        .attr('x', xScale(ci.upper))
        .attr('y', 38)
        .attr('text-anchor', 'middle')
        .attr('fill', '#4CAF50')
        .attr('font-size', '11px')
        .attr('opacity', 0)
        .text(ci.upper.toFixed(2))
        .transition()
        .delay(600)
        .duration(400)
        .attr('opacity', 1);

    stepsEl.innerHTML += `<p>Step 4: 95% CI = [${ci.lower.toFixed(2)}, ${ci.upper.toFixed(2)}]</p>`;
    stepsEl.innerHTML += `<p style="margin-top:0.5rem; color: rgba(255,255,255,0.6)">CI = mean ± 1.96 × SE = ${m.toFixed(2)} ± 1.96 × ${se.toFixed(2)}</p>`;
}

export function initSimulationA() {
    const generateBtn = document.getElementById('sim-a-generate');
    const useInputBtn = document.getElementById('sim-a-use-input');
    const inputEl = document.getElementById('sim-a-input');

    if (!generateBtn) return;

    generateBtn.addEventListener('click', () => {
        const data = generateNormalData(20);
        visualizeData(data);
    });

    useInputBtn.addEventListener('click', () => {
        const raw = inputEl.value.trim();
        if (!raw) return;
        const data = raw.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
        if (data.length < 3) {
            document.getElementById('sim-a-steps').innerHTML = '<p style="color:#d4736f">Please enter at least 3 numeric values separated by commas.</p>';
            return;
        }
        visualizeData(data);
    });
}
