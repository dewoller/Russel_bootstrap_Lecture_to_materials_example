# Bootstrap Methods — Interactive Learning Site

An interactive single-page learning site that transforms Russell's bootstrapping lecture into a rich educational experience with live D3.js simulations.

**Live site:** [https://dewoller.github.io/Russel_bootstrap_Lecture_to_materials_example/](https://dewoller.github.io/Russel_bootstrap_Lecture_to_materials_example/)

## What's Inside

- **11 distilled lecture sections** covering confidence intervals, bootstrap resampling, sampling distributions, and practical SPSS guidance
- **13 SVG diagrams** illustrating key statistical concepts
- **4 interactive D3.js simulations:**
  - Traditional CI Builder — step-by-step confidence interval construction
  - Bootstrap Resampler — animated resampling with growing distribution histogram
  - Skewed Data Demo — traditional vs bootstrap CI comparison on non-normal data
  - Sample Size Explorer — see how sample size affects CI width
- **10-question knowledge check quiz** with immediate feedback
- Hero animation, scroll-reveal effects, responsive design, and print styles

## Tech Stack

- Vanilla HTML/CSS/JS (no frameworks)
- D3.js v7 (CDN) for statistical visualizations
- ES modules for code organisation
- Dark theme with CSS custom properties
- Playwright for E2E testing
- GitHub Pages for deployment

## Development

```bash
# Serve locally
python3 -m http.server 8080 --directory site

# Run tests
npx playwright test
```

## Context

Built as part of the [RMIT Psychology AI Training](https://github.com/dewoller/RMIT_Psychology_AI_Training_Resources) program — demonstrating how AI tools can transform a single lecture recording into a complete interactive learning experience.
