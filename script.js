const ROLE_PROFILES = {
  software_engineer: {
    label: "Software Engineer",
    keywords: [
      "javascript", "python", "java", "c++", "git", "api", "rest", "sql",
      "data structures", "algorithms", "docker", "aws", "node.js", "unit testing",
      "microservices", "ci/cd", "linux", "object-oriented"
    ],
    requirePortfolio: true,
    portfolioHint: "GitHub profile or live repository links",
    summaryTemplate:
      "Results-driven Software Engineer skilled in designing scalable applications, RESTful APIs, and clean modular architectures. Experienced in full-lifecycle development, automated testing, and performance optimization to deliver reliable production software.",
    roleTip: "Highlight system architecture decisions, API latency reductions, and GitHub repositories."
  },
  frontend_developer: {
    label: "Frontend Developer",
    keywords: [
      "html", "css", "javascript", "react", "typescript", "responsive",
      "tailwind", "accessibility", "wcag", "dom", "webpack", "vite",
      "performance", "ui", "cross-browser", "git", "rest api", "state management"
    ],
    requirePortfolio: true,
    portfolioHint: "Live portfolio website or GitHub demos",
    summaryTemplate:
      "Detail-oriented Frontend Developer specializing in responsive, accessible, and high-performance web interfaces using HTML5, CSS3, and modern JavaScript. Passionate about translating UI/UX designs into pixel-accurate, cross-browser user experiences.",
    roleTip: "Include live deployed project links, Lighthouse performance improvements, and mobile responsiveness."
  },
  data_analyst: {
    label: "Data Analyst",
    keywords: [
      "sql", "python", "excel", "tableau", "power bi", "pandas", "numpy",
      "data cleaning", "visualization", "statistics", "dashboard", "etl",
      "a/b testing", "forecasting", "kpi", "reporting", "r", "data modeling"
    ],
    requirePortfolio: false,
    portfolioHint: "Tableau Public, Kaggle, or GitHub analysis notebooks",
    summaryTemplate:
      "Analytical Data Analyst proficient in SQL, Python, Excel, and BI visualization tools to transform raw datasets into actionable business insights. Proven ability to build automated dashboards, uncover trends, and support data-driven decision-making.",
    roleTip: "Emphasize dataset sizes, reporting time saved, and business decisions driven by your dashboards."
  },
  ui_ux_designer: {
    label: "UI/UX Designer",
    keywords: [
      "figma", "wireframing", "prototyping", "user research", "usability testing",
      "design system", "user flows", "information architecture", "accessibility",
      "sketch", "adobe xd", "interaction design", "personas", "responsive design"
    ],
    requirePortfolio: true,
    portfolioHint: "Behance, Dribbble, or case-study portfolio URL",
    summaryTemplate:
      "User-centered UI/UX Designer experienced in end-to-end product design, user research, wireframing, and interactive prototyping in Figma. Focused on crafting intuitive interfaces and scalable design systems that elevate user engagement.",
    roleTip: "Link directly to interactive case studies showing problem statements, user testing, and conversion gains."
  },
  product_manager: {
    label: "Product Manager",
    keywords: [
      "roadmap", "agile", "scrum", "kpi", "user stories", "stakeholder",
      "product strategy", "a/b testing", "metrics", "prioritization", "mvp",
      "go-to-market", "customer discovery", "jira", "cross-functional", "retention"
    ],
    requirePortfolio: false,
    portfolioHint: "LinkedIn profile or product case studies",
    summaryTemplate:
      "Strategic Product Manager skilled in defining product roadmaps, prioritizing high-impact features, and leading cross-functional engineering and design teams. Experienced in leveraging user research and KPI analytics to drive adoption and retention.",
    roleTip: "Quantify product outcomes such as user retention lift, revenue growth, and feature adoption rates."
  }
};

const WEAK_PHRASES = [
  { weak: /\bresponsible for\b/gi, strong: "Spearheaded" },
  { weak: /\bworked on\b/gi, strong: "Engineered and delivered" },
  { weak: /\bhelped with\b/gi, strong: "Collaborated to execute" },
  { weak: /\bassisted in\b/gi, strong: "Contributed directly to" },
  { weak: /\bwas in charge of\b/gi, strong: "Directed" },
  { weak: /\bduties included\b/gi, strong: "Key achievements included" },
  { weak: /\bhandled\b/gi, strong: "Managed and streamlined" },
  { weak: /\bmade\b/gi, strong: "Developed" }
];

const SAMPLE_RESUME = `Rahul Sharma
Email: rahul.sharma@email.com | Phone: +91-9876543210 | City: Pune, India

Education
Bachelor of Computer Applications (BCA) - Pune University (2023 - 2026)

Skills
HTML, CSS, JavaScript, Python, Git, SQL

Projects
Personal Portfolio Website
- Worked on a personal website using HTML and CSS.
- Responsible for making pages look good on mobile phones.

Task Tracker App
- Helped with building a to-do list web app in JavaScript.
- Handled saving tasks in browser storage.

Experience
Web Development Intern - Apex Digital (May 2025 - Jul 2025)
- Assisted in updating company web pages and fixing bugs.
- Duties included testing forms and writing basic documentation.`;

document.addEventListener("DOMContentLoaded", () => {
  const roleGrid = document.getElementById("roleGrid");
  const resumeInput = document.getElementById("resumeInput");
  const resumeFile = document.getElementById("resumeFile");
  const liveStats = document.getElementById("liveStats");
  const selectedRoleLabel = document.getElementById("selectedRoleLabel");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const loadSampleBtn = document.getElementById("loadSampleBtn");
  const clearAllBtn = document.getElementById("clearAllBtn");

  const emptyState = document.getElementById("emptyState");
  const analysisContent = document.getElementById("analysisContent");
  const gaugeCircle = document.getElementById("gaugeCircle");
  const scoreValue = document.getElementById("scoreValue");
  const verdictBadge = document.getElementById("verdictBadge");
  const verdictHeading = document.getElementById("verdictHeading");
  const verdictSummary = document.getElementById("verdictSummary");

  const keywordScoreText = document.getElementById("keywordScoreText");
  const sectionScoreText = document.getElementById("sectionScoreText");
  const impactScoreText = document.getElementById("impactScoreText");
  const weakAreasList = document.getElementById("weakAreasList");
  const recommendationsList = document.getElementById("recommendationsList");
  const kwRoleName = document.getElementById("kwRoleName");
  const matchedKeywords = document.getElementById("matchedKeywords");
  const missingKeywords = document.getElementById("missingKeywords");

  const improveBtn = document.getElementById("improveBtn");
  const improvedSection = document.getElementById("improvedSection");
  const changesSummary = document.getElementById("changesSummary");
  const improvedOutput = document.getElementById("improvedOutput");
  const copyImprovedBtn = document.getElementById("copyImprovedBtn");
  const downloadImprovedBtn = document.getElementById("downloadImprovedBtn");

  let currentRoleKey = "software_engineer";
  let lastAnalysis = null;

  const savedText = localStorage.getItem("resumeiq_text");
  const savedRole = localStorage.getItem("resumeiq_role");

  if (savedText) {
    resumeInput.value = savedText;
    updateLiveStats();
  }
  if (savedRole && ROLE_PROFILES[savedRole]) {
    selectRole(savedRole);
  }

  function selectRole(roleKey) {
    currentRoleKey = roleKey;
    localStorage.setItem("resumeiq_role", roleKey);

    document.querySelectorAll(".role-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.role === roleKey);
    });

    selectedRoleLabel.textContent = ROLE_PROFILES[roleKey].label;
    if (resumeInput.value.trim().length > 30 && !analysisContent.classList.contains("hidden")) {
      runAnalysis();
    }
  }

  roleGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".role-card");
    if (!card) return;
    selectRole(card.dataset.role);
  });

  function updateLiveStats() {
    const text = resumeInput.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    liveStats.textContent = `${words} words • ${text.length} chars`;
    localStorage.setItem("resumeiq_text", text);
  }

  resumeInput.addEventListener("input", updateLiveStats);

  resumeFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      resumeInput.value = event.target.result;
      updateLiveStats();
    };
    reader.readAsText(file);
  });

  loadSampleBtn.addEventListener("click", () => {
    resumeInput.value = SAMPLE_RESUME;
    updateLiveStats();
    runAnalysis();
  });

  clearAllBtn.addEventListener("click", () => {
    resumeInput.value = "";
    localStorage.removeItem("resumeiq_text");
    updateLiveStats();
    analysisContent.classList.add("hidden");
    improvedSection.classList.add("hidden");
    emptyState.classList.remove("hidden");
  });

  analyzeBtn.addEventListener("click", () => {
    if (resumeInput.value.trim().length < 30) {
      alert("Please paste your resume text (at least a few lines) before analyzing.");
      resumeInput.focus();
      return;
    }
    runAnalysis();
  });

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function runAnalysis() {
    const rawText = resumeInput.value.trim();
    const lowerText = rawText.toLowerCase();
    const profile = ROLE_PROFILES[currentRoleKey];

    const matched = [];
    const missing = [];

    profile.keywords.forEach((kw) => {
      const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(kw)}([^a-z0-9]|$)`, "i");
      if (pattern.test(lowerText)) {
        matched.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const keywordRatio = matched.length / profile.keywords.length;
    const keywordPoints = Math.min(45, Math.round(keywordRatio * 65));

    const sections = {
      summary: /\b(summary|objective|profile|about me)\b/i.test(rawText),
      skills: /\b(skills|technologies|technical skills|core competencies|tools)\b/i.test(rawText),
      experience: /\b(experience|employment|work history|internship)\b/i.test(rawText),
      projects: /\b(projects|portfolio|case studies)\b/i.test(rawText),
      education: /\b(education|degree|university|college|bachelor|master|bca|b\.tech)\b/i.test(rawText)
    };
    const presentSectionCount = Object.values(sections).filter(Boolean).length;
    const sectionPoints = presentSectionCount * 5;

    const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(rawText);
    const hasPhone = /(\+?\d[\d\s\-().]{7,}\d)/.test(rawText);
    const hasLink = /(github\.com|linkedin\.com|behance\.net|dribbble\.com|kaggle\.com|https?:\/\/)/i.test(rawText);

    let contactPoints = 0;
    if (hasEmail) contactPoints += 4;
    if (hasPhone) contactPoints += 3;
    if (hasLink) contactPoints += 3;

    const metricsMatches = rawText.match(/\b\d+(\.\d+)?\s*(%|x|\+|users|clients|ms|sec|hours|days|k\b|m\b)/gi) || [];
    const impactPoints = Math.min(12, metricsMatches.length * 3);

    const weakMatches = [];
    WEAK_PHRASES.forEach((item) => {
      if (item.weak.test(rawText)) {
        weakMatches.push(item.weak.source.replace(/\\b/g, ""));
      }
    });

    const wordCount = rawText.split(/\s+/).length;
    let lengthPoints = 8;
    if (wordCount < 120) lengthPoints = 2;
    else if (wordCount < 200) lengthPoints = 5;
    else if (wordCount > 950) lengthPoints = 5;

    const penalty = Math.min(10, weakMatches.length * 2);
    const totalScore = Math.max(12, Math.min(100, keywordPoints + sectionPoints + contactPoints + impactPoints + lengthPoints - penalty));

    const weakAreas = [];
    const recommendations = [];

    if (keywordRatio < 0.35) {
      weakAreas.push(`Low ${profile.label} keyword alignment (${matched.length} of ${profile.keywords.length} core terms detected).`);
    }
    if (!sections.summary) {
      weakAreas.push("Missing a Professional Summary or Objective section at the top.");
      recommendations.push(`Add a 2–3 line Professional Summary tailored specifically for a ${profile.label} role.`);
    }
    if (!sections.skills) {
      weakAreas.push("No dedicated Skills / Tools section found for quick ATS scanning.");
      recommendations.push("Create a categorized Skills section listing your primary languages, frameworks, and tools.");
    }
    if (!sections.projects && !sections.experience) {
      weakAreas.push("Neither Work Experience nor Projects section was clearly detected.");
    }
    if (!hasEmail || !hasPhone) {
      weakAreas.push("Incomplete contact header (missing email address or phone number).");
    }
    if (!hasLink) {
      weakAreas.push(`No online profile or portfolio link found (${profile.portfolioHint}).`);
      recommendations.push(`Include clickable links to your ${profile.portfolioHint} in your header.`);
    }
    if (metricsMatches.length < 2) {
      weakAreas.push("Lack of measurable achievements (very few numbers, percentages, or scale metrics).");
      recommendations.push("Quantify your bullet points with metrics (e.g., 'Improved load speed by 35%' or 'Analyzed 50K+ records').");
    }
    if (weakMatches.length > 0) {
      weakAreas.push(`Passive phrasing detected: "${weakMatches.join('", "')}".`);
      recommendations.push("Replace passive phrases like 'Worked on' or 'Responsible for' with strong action verbs (Engineered, Spearheaded, Built).");
    }
    if (wordCount < 150) {
      weakAreas.push(`Resume is too brief (${wordCount} words) and lacks technical depth.`);
      recommendations.push("Expand project and experience descriptions with problem-action-result bullet points.");
    }

    if (missing.length > 0) {
      recommendations.push(`Incorporate high-demand ${profile.label} keywords where truthful: ${missing.slice(0, 6).join(", ")}.`);
    }
    recommendations.push(profile.roleTip);

    lastAnalysis = {
      rawText,
      profile,
      totalScore,
      matched,
      missing,
      sections,
      hasLink,
      weakMatches
    };

    renderAnalysis(lastAnalysis, presentSectionCount, metricsMatches.length, weakAreas, recommendations);
  }

  function renderAnalysis(data, sectionCount, metricCount, weakAreas, recommendations) {
    emptyState.classList.add("hidden");
    analysisContent.classList.remove("hidden");
    improvedSection.classList.add("hidden");

    const circumference = 326.73;
    const offset = circumference - (data.totalScore / 100) * circumference;
    gaugeCircle.style.strokeDashoffset = offset;
    scoreValue.textContent = `${data.totalScore}%`;

    verdictBadge.className = "verdict-badge";
    if (data.totalScore >= 75) {
      gaugeCircle.style.stroke = "#16a34a";
      verdictBadge.classList.add("verdict-strong");
      verdictBadge.textContent = "Strong Fit";
      verdictHeading.textContent = `Good Match for ${data.profile.label}`;
      verdictSummary.textContent = `Your resume demonstrates solid alignment with ${data.profile.label} expectations. Fine-tune the remaining suggestions below to stand out even further.`;
    } else if (data.totalScore >= 50) {
      gaugeCircle.style.stroke = "#d97706";
      verdictBadge.classList.add("verdict-moderate");
      verdictBadge.textContent = "Moderate Fit — Needs Polish";
      verdictHeading.textContent = `Borderline for ${data.profile.label}`;
      verdictSummary.textContent = `You have a foundational base for ${data.profile.label}, but missing role keywords and unquantified bullets may hold you back in ATS screening.`;
    } else {
      gaugeCircle.style.stroke = "#dc2626";
      verdictBadge.classList.add("verdict-weak");
      verdictBadge.textContent = "Not Ready Yet";
      verdictHeading.textContent = `Weak Fit for ${data.profile.label}`;
      verdictSummary.textContent = `In its current state, this resume is likely to be filtered out for ${data.profile.label} positions. Address the red flags below or generate an improved draft.`;
    }

    keywordScoreText.textContent = `${data.matched.length} / ${data.profile.keywords.length}`;
    sectionScoreText.textContent = `${sectionCount} / 5`;
    impactScoreText.textContent = `${metricCount} metric${metricCount === 1 ? "" : "s"}`;

    weakAreasList.innerHTML = "";
    if (weakAreas.length === 0) {
      const li = document.createElement("li");
      li.className = "all-good";
      li.textContent = "No major structural or phrasing red flags detected!";
      weakAreasList.appendChild(li);
    } else {
      weakAreas.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        weakAreasList.appendChild(li);
      });
    }

    recommendationsList.innerHTML = "";
    recommendations.forEach((rec) => {
      const li = document.createElement("li");
      li.textContent = rec;
      recommendationsList.appendChild(li);
    });

    kwRoleName.textContent = data.profile.label;
    matchedKeywords.innerHTML = data.matched.length
      ? data.matched.map((k) => `<span class="tag tag-match">${k}</span>`).join("")
      : `<span class="muted">None matched yet</span>`;

    missingKeywords.innerHTML = data.missing.length
      ? data.missing.slice(0, 10).map((k) => `<span class="tag tag-miss">+ ${k}</span>`).join("")
      : `<span class="tag tag-match">All core keywords covered!</span>`;
  }

  improveBtn.addEventListener("click", () => {
    if (!lastAnalysis) return;

    let improved = lastAnalysis.rawText;
    const changelog = [];

    let verbReplacements = 0;
    WEAK_PHRASES.forEach(({ weak, strong }) => {
      if (weak.test(improved)) {
        improved = improved.replace(weak, strong);
        verbReplacements++;
      }
    });
    if (verbReplacements > 0) {
      changelog.push(`Upgraded ${verbReplacements} passive phrase(s) into strong action verbs.`);
    }

    const lines = improved.split("\n");
    if (!lastAnalysis.hasLink && lines.length > 1) {
      lines[1] = `${lines[1].trim()} | Portfolio/GitHub: https://github.com/yourusername`;
      improved = lines.join("\n");
      changelog.push("Added a portfolio/GitHub link placeholder to your contact header.");
    }

    if (!lastAnalysis.sections.summary) {
      const splitLines = improved.split("\n");
      const headerBlock = splitLines.slice(0, 2).join("\n");
      const restBlock = splitLines.slice(2).join("\n").trim();
      improved = `${headerBlock}\n\nPROFESSIONAL SUMMARY\n${lastAnalysis.profile.summaryTemplate}\n\n${restBlock}`;
      changelog.push(`Inserted an ATS-optimized Professional Summary for ${lastAnalysis.profile.label}.`);
    }

    let promptedBullets = 0;
    improved = improved
      .split("\n")
      .map((line) => {
        const isBullet = /^\s*[-•*]\s+/.test(line);
        const hasNumber = /\d/.test(line);
        if (isBullet && !hasNumber && promptedBullets < 4) {
          promptedBullets++;
          return `${line.replace(/\.$/, "")}, resulting in [X% improvement / measurable impact].`;
        }
        return line;
      })
      .join("\n");

    if (promptedBullets > 0) {
      changelog.push(`Added impact metric placeholders to ${promptedBullets} bullet point(s).`);
    }

    const topMissing = lastAnalysis.missing.slice(0, 6).map((w) => w.toUpperCase());
    if (topMissing.length > 0) {
      improved += `\n\nRECOMMENDED ${lastAnalysis.profile.label.toUpperCase()} KEYWORDS TO INTEGRATE\n${topMissing.join(" • ")}`;
      changelog.push(`Highlighted ${topMissing.length} high-priority ${lastAnalysis.profile.label} keywords at the bottom.`);
    }

    changesSummary.innerHTML = `<strong>Enhancements Applied:</strong> ${changelog.join(" ")}`;
    improvedOutput.value = improved;
    improvedSection.classList.remove("hidden");
    improvedSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  copyImprovedBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(improvedOutput.value);
      copyImprovedBtn.textContent = "Copied!";
      setTimeout(() => (copyImprovedBtn.textContent = "Copy Text"), 1800);
    } catch {
      improvedOutput.select();
      document.execCommand("copy");
      copyImprovedBtn.textContent = "Copied!";
      setTimeout(() => (copyImprovedBtn.textContent = "Copy Text"), 1800);
    }
  });

  downloadImprovedBtn.addEventListener("click", () => {
    const blob = new Blob([improvedOutput.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Improved_Resume_${currentRoleKey}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
});
