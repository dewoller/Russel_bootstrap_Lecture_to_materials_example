// ABOUTME: Interactive bootstrap resampler with animated distribution building
// ABOUTME: Two-panel D3 viz showing data pool resampling and growing histogram

import { mean, sampleWithReplacement, confidenceInterval95, bootstrapCI, generateNormalData, percentile } from './stats.js';

const MARGIN = { top: 20, right: 20, bottom: 30, left: 40 };
const WIDTH = 720;
const POOL_HEIGHT = 160;
const DIST_HEIGHT = 220;

let data = null;
let bootstrapMeans = [];
let isRunning = false;
let animationId = null;

function getSpeedConfig(speedVal) {
    const configs = {
        1: { batch: 1, delay: 200, label: '1x' },
        2: { batch: 10, delay: 100, label: '10x' },
        3: { batch: 100, delay: 50, label: '100x' },
        4: { batch: 1000, delay: 10, label: '1000x' }
    };
    return configs[speedVal] || configs[2];
}

function createPoolPanel(container) {
    const svg = container.append('svg')
        .attr('viewBox', `0 0 ${WIDTH + MARGIN.left + MARGIN.right} ${POOL_HEIGHT + MARGIN.top + MARGIN.bottom}`)
        .attr('preserveAspectRatio', 'xMidYMid meet');

    const g = svg.append('g')
        .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    g.append('text')
        .attr('x', 0)
        .attr('y', -5)
        .attr('fill', 'rgba(255,255,255,0.6)')
        .attr('font-size', '12px')
        .text('Data Pool (original sample)');

    return { svg, g };
}

function createDistPanel(container) {
    const svg = container.append('svg')
        .attr('viewBox', `0 0 ${WIDTH + MARGIN.left + MARGIN.right} ${DIST_HEIGHT + MARGIN.top + 40}`)
        .attr('preserveAspectRatio', 'xMidYMid meet');

    const g = svg.append('g')
        .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    g.append('text')
        .attr('x', 0)
        .attr('y', -5)
        .attr('fill', 'rgba(255,255,255,0.6)')
        .attr('font-size', '12px')
        .text('Bootstrap Distribution of Means');

    return { svg, g };
}

function drawPool(g, xScale) {
    const yCenter = POOL_HEIGHT / 2;

    g.selectAll('circle.pool-dot')
        .data(data)
        .enter()
        .append('circle')
        .attr('class', 'pool-dot')
        .attr('cx', d => xScale(d))
        .attr('cy', () => yCenter + (Math.random() - 0.5) * 50)
        .attr('r', 4)
        .attr('fill', '#d4736f')
        .attr('opacity', 0.7);

    // Mean line
    const m = mean(data);
    g.append('line')
        .attr('x1', xScale(m))
        .attr('x2', xScale(m))
        .attr('y1', 10)
        .attr('y2', POOL_HEIGHT - 10)
        .attr('stroke', '#4CAF50')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,3')
        .attr('opacity', 0.6);

    g.append('text')
        .attr('x', xScale(m) + 5)
        .attr('y', POOL_HEIGHT - 5)
        .attr('fill', '#4CAF50')
        .attr('font-size', '11px')
        .text(`mean=${m.toFixed(1)}`);
}

function updateHistogram(distG, xDistScale, yScale, bins) {
    distG.selectAll('rect.hist-bar').remove();
    distG.selectAll('g.dist-axis').remove();

    const maxCount = d3.max(bins, d => d.length) || 1;
    yScale.domain([0, maxCount]);

    distG.selectAll('rect.hist-bar')
        .data(bins)
        .enter()
        .append('rect')
        .attr('class', 'hist-bar')
        .attr('x', d => xDistScale(d.x0))
        .attr('width', d => Math.max(0, xDistScale(d.x1) - xDistScale(d.x0) - 1))
        .attr('y', d => yScale(d.length))
        .attr('height', d => DIST_HEIGHT - yScale(d.length))
        .attr('fill', '#d4736f')
        .attr('opacity', 0.7);

    distG.append('g')
        .attr('class', 'dist-axis')
        .attr('transform', `translate(0, ${DIST_HEIGHT})`)
        .call(d3.axisBottom(xDistScale).ticks(8))
        .selectAll('text, line, path')
        .attr('stroke', 'rgba(255,255,255,0.4)')
        .attr('fill', 'rgba(255,255,255,0.4)');
}

function drawCILines(distG, xDistScale) {
    distG.selectAll('.ci-line, .ci-label, .ci-band').remove();

    if (bootstrapMeans.length < 20) return;

    const sorted = [...bootstrapMeans].sort((a, b) => a - b);
    const lower = sorted[Math.floor(sorted.length * 0.025)];
    const upper = sorted[Math.floor(sorted.length * 0.975)];

    // CI band
    distG.append('rect')
        .attr('class', 'ci-band')
        .attr('x', xDistScale(lower))
        .attr('width', xDistScale(upper) - xDistScale(lower))
        .attr('y', 0)
        .attr('height', DIST_HEIGHT)
        .attr('fill', '#4CAF50')
        .attr('opacity', 0.1);

    // CI lines
    [lower, upper].forEach(val => {
        distG.append('line')
            .attr('class', 'ci-line')
            .attr('x1', xDistScale(val))
            .attr('x2', xDistScale(val))
            .attr('y1', 0)
            .attr('y2', DIST_HEIGHT)
            .attr('stroke', '#4CAF50')
            .attr('stroke-width', 2);
    });

    // Labels
    distG.append('text')
        .attr('class', 'ci-label')
        .attr('x', xDistScale(lower))
        .attr('y', -3)
        .attr('text-anchor', 'middle')
        .attr('fill', '#4CAF50')
        .attr('font-size', '11px')
        .text(`2.5%: ${lower.toFixed(2)}`);

    distG.append('text')
        .attr('class', 'ci-label')
        .attr('x', xDistScale(upper))
        .attr('y', -3)
        .attr('text-anchor', 'middle')
        .attr('fill', '#4CAF50')
        .attr('font-size', '11px')
        .text(`97.5%: ${upper.toFixed(2)}`);
}

function showComparison() {
    const comp = document.getElementById('sim-b-comparison');
    if (!data || bootstrapMeans.length < 20) {
        comp.innerHTML = '';
        return;
    }

    const trad = confidenceInterval95(data);
    const sorted = [...bootstrapMeans].sort((a, b) => a - b);
    const bLower = sorted[Math.floor(sorted.length * 0.025)];
    const bUpper = sorted[Math.floor(sorted.length * 0.975)];

    comp.innerHTML = `
        <div style="margin-top:1.5rem; padding:1rem; background:rgba(0,0,0,0.2); border-radius:8px;">
            <h4 style="margin-bottom:0.75rem; color:white; font-size:1rem;">CI Comparison (${bootstrapMeans.length} resamples)</h4>
            <div style="display:flex; gap:2rem; flex-wrap:wrap;">
                <div>
                    <span style="color:#d4736f; font-weight:bold;">Traditional CI:</span>
                    <span style="color:rgba(255,255,255,0.8);"> [${trad.lower.toFixed(2)} &mdash; ${trad.mean.toFixed(2)} &mdash; ${trad.upper.toFixed(2)}]</span>
                    <span style="color:rgba(255,255,255,0.5); font-size:0.85rem;"> width: ${(trad.upper - trad.lower).toFixed(2)}</span>
                </div>
                <div>
                    <span style="color:#4CAF50; font-weight:bold;">Bootstrap CI:</span>
                    <span style="color:rgba(255,255,255,0.8);"> [${bLower.toFixed(2)} &mdash; ${mean(data).toFixed(2)} &mdash; ${bUpper.toFixed(2)}]</span>
                    <span style="color:rgba(255,255,255,0.5); font-size:0.85rem;"> width: ${(bUpper - bLower).toFixed(2)}</span>
                </div>
            </div>
        </div>
    `;
}

export function initSimulationB() {
    const resampleBtn = document.getElementById('sim-b-resample');
    const resetBtn = document.getElementById('sim-b-reset');
    const speedSlider = document.getElementById('sim-b-speed');
    const speedLabel = document.getElementById('sim-b-speed-label');
    const countSelect = document.getElementById('sim-b-count');

    if (!resampleBtn) return;

    // Generate initial data
    data = generateNormalData(20);

    speedSlider.addEventListener('input', () => {
        speedLabel.textContent = getSpeedConfig(parseInt(speedSlider.value)).label;
    });

    resetBtn.addEventListener('click', () => {
        isRunning = false;
        if (animationId) clearTimeout(animationId);
        bootstrapMeans = [];
        data = generateNormalData(20);
        document.getElementById('sim-b-viz').innerHTML = '';
        document.getElementById('sim-b-comparison').innerHTML = '';
        setupViz();
    });

    function setupViz() {
        const container = d3.select('#sim-b-viz');
        container.selectAll('*').remove();

        const extent = d3.extent(data);
        const pad = (extent[1] - extent[0]) * 0.2 || 5;
        const xPoolScale = d3.scaleLinear().domain([extent[0] - pad, extent[1] + pad]).range([0, WIDTH]);

        const pool = createPoolPanel(container);
        drawPool(pool.g, xPoolScale);

        // Dist panel - mean range is narrower than data range
        const m = mean(data);
        const distRange = (extent[1] - extent[0]) * 0.6 || 5;
        const xDistScale = d3.scaleLinear().domain([m - distRange, m + distRange]).range([0, WIDTH]);
        const yScale = d3.scaleLinear().domain([0, 1]).range([DIST_HEIGHT, 0]);

        const dist = createDistPanel(container);

        return { pool, dist, xPoolScale, xDistScale, yScale };
    }

    let vizState = setupViz();

    resampleBtn.addEventListener('click', () => {
        if (isRunning) return;
        isRunning = true;
        bootstrapMeans = [];

        const totalCount = parseInt(countSelect.value);
        const speed = getSpeedConfig(parseInt(speedSlider.value));

        // Set up distribution scales
        const m = mean(data);
        const extent = d3.extent(data);
        const distRange = (extent[1] - extent[0]) * 0.6 || 5;
        const xDistScale = d3.scaleLinear().domain([m - distRange, m + distRange]).range([0, WIDTH]);
        const yScale = d3.scaleLinear().domain([0, 1]).range([DIST_HEIGHT, 0]);

        const histogram = d3.bin()
            .domain(xDistScale.domain())
            .thresholds(40);

        function runBatch() {
            if (!isRunning || bootstrapMeans.length >= totalCount) {
                isRunning = false;
                drawCILines(vizState.dist.g, xDistScale);
                showComparison();
                return;
            }

            const remaining = totalCount - bootstrapMeans.length;
            const batchSize = Math.min(speed.batch, remaining);

            for (let i = 0; i < batchSize; i++) {
                const resample = sampleWithReplacement(data);
                bootstrapMeans.push(mean(resample));
            }

            const bins = histogram(bootstrapMeans);
            updateHistogram(vizState.dist.g, xDistScale, yScale, bins);

            // Update count display
            resampleBtn.textContent = `${bootstrapMeans.length} / ${totalCount}`;

            animationId = setTimeout(runBatch, speed.delay);
        }

        // Reset viz for fresh run
        vizState = setupViz();
        runBatch();
    });
}
