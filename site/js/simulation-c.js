// ABOUTME: Skewed data comparison demo showing traditional vs bootstrap CI
// ABOUTME: Demonstrates how bootstrap CI adapts to asymmetric distributions

import { mean, confidenceInterval95, bootstrapCI, generateNormalData, generateSkewedData } from './stats.js';

const MARGIN = { top: 20, right: 20, bottom: 40, left: 40 };
const WIDTH = 720;
const HIST_HEIGHT = 180;
const CI_HEIGHT = 80;

function drawVisualization(data, label) {
    const container = d3.select('#sim-c-viz');
    container.selectAll('*').remove();

    const m = mean(data);
    const tradCI = confidenceInterval95(data);
    const bootCI = bootstrapCI(data, 5000);

    const extent = d3.extent(data);
    const pad = (extent[1] - extent[0]) * 0.15 || 2;
    const xScale = d3.scaleLinear()
        .domain([Math.min(extent[0] - pad, tradCI.lower - pad), Math.max(extent[1] + pad, tradCI.upper + pad)])
        .range([0, WIDTH]);

    const totalHeight = HIST_HEIGHT + CI_HEIGHT + 60;
    const svg = container.append('svg')
        .attr('viewBox', `0 0 ${WIDTH + MARGIN.left + MARGIN.right} ${totalHeight + MARGIN.top + MARGIN.bottom}`)
        .attr('preserveAspectRatio', 'xMidYMid meet')
        .append('g')
        .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    // Histogram
    svg.append('text')
        .attr('x', 0).attr('y', -5)
        .attr('fill', 'rgba(255,255,255,0.6)')
        .attr('font-size', '12px')
        .text(`Data Distribution (${label}, n=${data.length})`);

    const histogram = d3.bin().domain(xScale.domain()).thresholds(25);
    const bins = histogram(data);
    const yScale = d3.scaleLinear()
        .domain([0, d3.max(bins, d => d.length)])
        .range([HIST_HEIGHT, 0]);

    svg.selectAll('rect.hist')
        .data(bins)
        .enter()
        .append('rect')
        .attr('class', 'hist')
        .attr('x', d => xScale(d.x0))
        .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0) - 1))
        .attr('y', d => yScale(d.length))
        .attr('height', d => HIST_HEIGHT - yScale(d.length))
        .attr('fill', '#d4736f')
        .attr('opacity', 0.6);

    // X axis
    svg.append('g')
        .attr('transform', `translate(0, ${HIST_HEIGHT})`)
        .call(d3.axisBottom(xScale).ticks(8))
        .selectAll('text, line, path')
        .attr('stroke', 'rgba(255,255,255,0.4)')
        .attr('fill', 'rgba(255,255,255,0.4)');

    // Mean line
    svg.append('line')
        .attr('x1', xScale(m)).attr('x2', xScale(m))
        .attr('y1', 0).attr('y2', HIST_HEIGHT)
        .attr('stroke', 'white').attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,3');

    // CI comparison section
    const ciTop = HIST_HEIGHT + 30;

    svg.append('text')
        .attr('x', 0).attr('y', ciTop - 5)
        .attr('fill', 'rgba(255,255,255,0.6)')
        .attr('font-size', '12px')
        .text('Confidence Interval Comparison');

    // Traditional CI bar
    const tradY = ciTop + 15;
    svg.append('rect')
        .attr('x', xScale(tradCI.lower))
        .attr('width', xScale(tradCI.upper) - xScale(tradCI.lower))
        .attr('y', tradY)
        .attr('height', 20)
        .attr('fill', '#C0504D')
        .attr('opacity', 0.5)
        .attr('rx', 3);

    svg.append('line')
        .attr('x1', xScale(tradCI.mean)).attr('x2', xScale(tradCI.mean))
        .attr('y1', tradY).attr('y2', tradY + 20)
        .attr('stroke', 'white').attr('stroke-width', 2);

    svg.append('text')
        .attr('x', xScale(tradCI.lower) - 5).attr('y', tradY + 14)
        .attr('text-anchor', 'end').attr('fill', '#d4736f').attr('font-size', '10px')
        .text(tradCI.lower.toFixed(2));

    svg.append('text')
        .attr('x', xScale(tradCI.upper) + 5).attr('y', tradY + 14)
        .attr('fill', '#d4736f').attr('font-size', '10px')
        .text(tradCI.upper.toFixed(2));

    svg.append('text')
        .attr('x', WIDTH).attr('y', tradY + 14)
        .attr('text-anchor', 'end').attr('fill', '#d4736f').attr('font-size', '11px')
        .text('Traditional CI');

    // Bootstrap CI bar
    const bootY = tradY + 30;
    svg.append('rect')
        .attr('x', xScale(bootCI.lower))
        .attr('width', xScale(bootCI.upper) - xScale(bootCI.lower))
        .attr('y', bootY)
        .attr('height', 20)
        .attr('fill', '#4CAF50')
        .attr('opacity', 0.5)
        .attr('rx', 3);

    svg.append('line')
        .attr('x1', xScale(bootCI.mean)).attr('x2', xScale(bootCI.mean))
        .attr('y1', bootY).attr('y2', bootY + 20)
        .attr('stroke', 'white').attr('stroke-width', 2);

    svg.append('text')
        .attr('x', xScale(bootCI.lower) - 5).attr('y', bootY + 14)
        .attr('text-anchor', 'end').attr('fill', '#4CAF50').attr('font-size', '10px')
        .text(bootCI.lower.toFixed(2));

    svg.append('text')
        .attr('x', xScale(bootCI.upper) + 5).attr('y', bootY + 14)
        .attr('fill', '#4CAF50').attr('font-size', '10px')
        .text(bootCI.upper.toFixed(2));

    svg.append('text')
        .attr('x', WIDTH).attr('y', bootY + 14)
        .attr('text-anchor', 'end').attr('fill', '#4CAF50').attr('font-size', '11px')
        .text('Bootstrap CI');

    // Annotation
    const tradWidth = tradCI.upper - tradCI.lower;
    const bootWidth = bootCI.upper - bootCI.lower;
    const tradMidpoint = (tradCI.lower + tradCI.upper) / 2;
    const bootMidpoint = (bootCI.lower + bootCI.upper) / 2;
    const asymmetry = Math.abs(tradMidpoint - bootMidpoint);

    let annotation = '';
    if (label === 'Normal') {
        annotation = 'With normal data, both CIs are similar - the traditional formula works well here.';
    } else {
        annotation = 'With skewed data, the bootstrap CI shifts to follow the actual data shape, while the traditional CI stays symmetric.';
    }

    svg.append('text')
        .attr('x', WIDTH / 2).attr('y', bootY + 45)
        .attr('text-anchor', 'middle')
        .attr('fill', 'rgba(255,255,255,0.7)')
        .attr('font-size', '12px')
        .attr('font-style', 'italic')
        .text(annotation);
}

export function initSimulationC() {
    const normalBtn = document.getElementById('sim-c-normal');
    const skewedBtn = document.getElementById('sim-c-skewed');

    if (!normalBtn) return;

    normalBtn.addEventListener('click', () => {
        const data = generateNormalData(30, 50, 10);
        drawVisualization(data, 'Normal');
    });

    skewedBtn.addEventListener('click', () => {
        const data = generateSkewedData(30, 0.3);
        drawVisualization(data, 'Skewed');
    });
}
