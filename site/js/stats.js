// ABOUTME: Pure statistical utility functions for bootstrap simulations
// ABOUTME: Provides mean, SD, SE, CI calculations and bootstrap resampling

export function mean(arr) {
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
}

export function standardDeviation(arr) {
    const m = mean(arr);
    const squaredDiffs = arr.map(val => (val - m) ** 2);
    return Math.sqrt(squaredDiffs.reduce((sum, val) => sum + val, 0) / (arr.length - 1));
}

export function standardError(arr) {
    return standardDeviation(arr) / Math.sqrt(arr.length);
}

export function confidenceInterval95(arr) {
    const m = mean(arr);
    const se = standardError(arr);
    return { lower: m - 1.96 * se, upper: m + 1.96 * se, mean: m, se: se };
}

export function sampleWithReplacement(arr) {
    return Array.from({ length: arr.length }, () =>
        arr[Math.floor(Math.random() * arr.length)]
    );
}

export function bootstrapCI(arr, nResamples = 1000) {
    const means = [];
    for (let i = 0; i < nResamples; i++) {
        means.push(mean(sampleWithReplacement(arr)));
    }
    means.sort((a, b) => a - b);
    const lowerIdx = Math.floor(nResamples * 0.025);
    const upperIdx = Math.floor(nResamples * 0.975);
    return {
        lower: means[lowerIdx],
        upper: means[upperIdx],
        mean: mean(arr),
        distribution: means
    };
}

export function generateNormalData(n, mu = 50, sigma = 10) {
    const data = [];
    for (let i = 0; i < n; i++) {
        let u1 = Math.random(), u2 = Math.random();
        let z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        data.push(mu + sigma * z);
    }
    return data;
}

export function generateSkewedData(n, lambda = 0.5) {
    return Array.from({ length: n }, () => -Math.log(1 - Math.random()) / lambda);
}

export function percentile(arr, p) {
    const sorted = [...arr].sort((a, b) => a - b);
    const idx = Math.floor(sorted.length * (p / 100));
    return sorted[Math.min(idx, sorted.length - 1)];
}
