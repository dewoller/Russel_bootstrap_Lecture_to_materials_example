// ABOUTME: 10-question knowledge check quiz on bootstrap methods
// ABOUTME: Shows one question at a time with immediate feedback and final score

const questions = [
    {
        question: "What does a 95% confidence interval actually represent?",
        options: [
            "There is a 95% chance the true mean is within this range",
            "95% of the data falls within this range",
            "If we repeated this study many times, 95% of CIs would contain the true population parameter",
            "The result is 95% accurate"
        ],
        correct: 2,
        explanation: "A 95% CI means that if you repeated the experiment many times, 95% of the confidence intervals calculated would contain the true population parameter. It does NOT mean there's a 95% chance the true value is in your specific interval.",
        section: "confidence-intervals"
    },
    {
        question: "What is the difference between standard deviation and standard error?",
        options: [
            "They are the same thing with different names",
            "SD measures variation within one sample; SE measures variation of means across many hypothetical samples",
            "SE measures variation within one sample; SD measures variation across samples",
            "SD is for large samples; SE is for small samples"
        ],
        correct: 1,
        explanation: "Standard deviation describes the spread of individual values within a single sample. Standard error describes the spread of sample means you would get if you repeated the study many times.",
        section: "traditional-ci"
    },
    {
        question: "Standard error is the standard deviation of what?",
        options: [
            "The original data values",
            "The population",
            "The sampling distribution (distribution of sample means from repeated studies)",
            "The residuals"
        ],
        correct: 2,
        explanation: "Standard error is the standard deviation of the sampling distribution - the distribution of means you would get from running many studies. Since we rarely run multiple studies, we estimate it from our single sample.",
        section: "traditional-ci"
    },
    {
        question: "Why does sample size matter for standard error?",
        options: [
            "Larger samples have more variation",
            "SE = SD / \u221An, so larger n produces smaller SE and narrower confidence intervals",
            "Sample size does not affect standard error",
            "Larger samples require more bootstrapping iterations"
        ],
        correct: 1,
        explanation: "SE = SD / \u221An. As sample size increases, the denominator grows, making SE smaller. Smaller SE means narrower confidence intervals, which means more precise estimates.",
        section: "traditional-ci"
    },
    {
        question: "What does 'sampling with replacement' mean in bootstrapping?",
        options: [
            "Replacing missing data with estimated values",
            "Randomly selecting values from the sample, putting each one back before selecting the next",
            "Adding new generated data points to the sample",
            "Replacing outliers with the mean"
        ],
        correct: 1,
        explanation: "Sampling with replacement means you randomly pick a value from your original data, record it, put it back in the pool, and pick again. This means the same value can appear multiple times in a single resample, creating unique combinations each time.",
        section: "bootstrap-idea"
    },
    {
        question: "Does bootstrapping guarantee lower p-values than traditional methods?",
        options: [
            "Yes, that is the main advantage",
            "No - it gives more accurate results, which could be higher or lower p-values",
            "Yes, but only for small samples",
            "Yes, because it uses more data"
        ],
        correct: 1,
        explanation: "This is a crucial misconception. Bootstrapping produces more accurate results, not lower p-values. If the traditional method was underestimating the true p-value, bootstrapping might actually give a higher p-value. Accurate and significant are different things.",
        section: "bootstrap-idea"
    },
    {
        question: "How many bootstrap resamples are typically recommended?",
        options: [
            "50 to 100",
            "Exactly 1,000",
            "10,000 to 30,000 (accuracy plateaus beyond 30,000)",
            "As many as possible, more is always better"
        ],
        correct: 2,
        explanation: "The recommendation is between 10,000 and 30,000 resamples. Accuracy improves up to about 30,000 but then plateaus, so going beyond that provides little additional benefit. Software defaults of 1,000 are generally too low.",
        section: "history"
    },
    {
        question: "When is bootstrapping most advantageous?",
        options: [
            "When you have very large, perfectly normal datasets",
            "When data is non-normal, skewed, or sample size is small",
            "When you want to increase your sample size",
            "Only when running regression analyses"
        ],
        correct: 1,
        explanation: "Bootstrapping shines when the traditional parametric assumptions are strained: non-normal distributions, skewed data, small sample sizes, and situations with outliers. With large, normal datasets, traditional methods work nearly as well.",
        section: "when-to-use"
    },
    {
        question: "What can bootstrapping NOT fix?",
        options: [
            "Non-normal distributions",
            "Small sample sizes",
            "Biased or non-representative samples",
            "Skewed data"
        ],
        correct: 2,
        explanation: "If your sample is biased or non-representative of the population, no statistical technique can fix that. Bootstrapping is a better method for estimating uncertainty, but it can only work with the data you collected. Garbage in, garbage out applies regardless of method.",
        section: "myths-reality"
    },
    {
        question: "Who invented bootstrapping and when?",
        options: [
            "Ronald Fisher in 1925",
            "Bradley Efron in 1979",
            "Karl Pearson in 1900",
            "Student (William Gosset) in 1908"
        ],
        correct: 1,
        explanation: "Bradley Efron developed bootstrapping as part of his PhD thesis in 1979. His supervisors said it was impossible, which inspired the name - from the phrase 'pulling yourself up by your own bootstraps.'",
        section: "history"
    }
];

let currentQuestion = 0;
let score = 0;
let answered = false;

function renderQuestion() {
    const questionEl = document.getElementById('quiz-question');
    const optionsEl = document.getElementById('quiz-options');
    const feedbackEl = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('quiz-next');
    const progressEl = document.getElementById('quiz-progress');
    const resultsEl = document.getElementById('quiz-results');

    if (!questionEl) return;

    answered = false;
    feedbackEl.classList.remove('visible');
    nextBtn.style.display = 'none';
    resultsEl.innerHTML = '';

    // Progress bar
    const pct = (currentQuestion / questions.length) * 100;
    progressEl.innerHTML = `<div class="quiz-progress-bar" style="width: ${pct}%"></div>`;

    const q = questions[currentQuestion];
    questionEl.textContent = `${currentQuestion + 1}. ${q.question}`;

    optionsEl.innerHTML = '';
    q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.textContent = opt;
        btn.addEventListener('click', () => handleAnswer(i));
        optionsEl.appendChild(btn);
    });
}

function handleAnswer(selectedIdx) {
    if (answered) return;
    answered = true;

    const q = questions[currentQuestion];
    const options = document.querySelectorAll('.quiz-option');
    const feedbackEl = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('quiz-next');

    options.forEach((opt, i) => {
        if (i === q.correct) {
            opt.classList.add('correct');
        } else if (i === selectedIdx) {
            opt.classList.add('incorrect');
        }
        opt.style.pointerEvents = 'none';
    });

    if (selectedIdx === q.correct) {
        score++;
    }

    feedbackEl.textContent = q.explanation;
    feedbackEl.classList.add('visible');
    nextBtn.style.display = 'inline-block';
}

function showResults() {
    const questionEl = document.getElementById('quiz-question');
    const optionsEl = document.getElementById('quiz-options');
    const feedbackEl = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('quiz-next');
    const progressEl = document.getElementById('quiz-progress');
    const resultsEl = document.getElementById('quiz-results');

    questionEl.textContent = '';
    optionsEl.innerHTML = '';
    feedbackEl.classList.remove('visible');
    nextBtn.style.display = 'none';
    progressEl.innerHTML = '<div class="quiz-progress-bar" style="width: 100%"></div>';

    let message = '';
    if (score === 10) message = 'Perfect score! You have an excellent grasp of bootstrap methods.';
    else if (score >= 8) message = 'Great job! You understand the core concepts well.';
    else if (score >= 6) message = 'Good effort! Review the sections below to strengthen your understanding.';
    else message = 'Keep studying! Review the material and try again.';

    // Find missed sections
    const missedSections = new Set();
    // We don't track individual answers, so just show the general message

    resultsEl.innerHTML = `
        <h3>${score} / ${questions.length}</h3>
        <p style="margin:1rem 0; color:rgba(255,255,255,0.8);">${message}</p>
        <button class="btn-secondary" id="quiz-retry" style="margin-top:1rem;">Try Again</button>
    `;

    document.getElementById('quiz-retry').addEventListener('click', () => {
        currentQuestion = 0;
        score = 0;
        renderQuestion();
    });
}

export function initQuiz() {
    const nextBtn = document.getElementById('quiz-next');
    if (!nextBtn) return;

    nextBtn.addEventListener('click', () => {
        currentQuestion++;
        if (currentQuestion >= questions.length) {
            showResults();
        } else {
            renderQuestion();
        }
    });

    renderQuestion();
}
