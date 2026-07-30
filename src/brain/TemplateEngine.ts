/**
 * Second Brain - Template Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { NoteTemplate } from './BrainTypes';

export class TemplateEngine {
  private static instance: TemplateEngine;

  private constructor() {}

  public static getInstance(): TemplateEngine {
    if (!TemplateEngine.instance) {
      TemplateEngine.instance = new TemplateEngine();
    }
    return TemplateEngine.instance;
  }

  public getSystemTemplates(): NoteTemplate[] {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return [
      {
        id: 'tmpl_cornell',
        title: 'Cornell Lecture Notes',
        description: 'Structured 3-column study note format for active recall and revision.',
        category: 'academic',
        type: 'lecture',
        defaultTags: ['lecture', 'cornell', 'study-notes'],
        content: `# Lecture Title: [Subject / Topic Name]
Date: ${today} | Lecturer: [Professor Name]

| Cues & Key Questions | Detailed Lecture Notes & Diagrams |
| :--- | :--- |
| **Key Term 1** | Definition and context explained in class... |
| **Core Formula** | $f(x) = \\int g(x) dx$ |
| **Exam Question?** | High probability concept mentioned by instructor... |

---

## 💡 Summary & Active Recall Synthesis
*Summarize the core takeaways of this lecture in 2-3 sentences in your own words.*

`,
      },
      {
        id: 'tmpl_meeting',
        title: 'Project & Team Meeting Notes',
        description: 'Track agenda, action items, decisions, and attendees.',
        category: 'productivity',
        type: 'meeting',
        defaultTags: ['meeting', 'action-items', 'team'],
        content: `# Meeting: [Project / Feature Name]
Date: ${today} | Attendees: [Names]

## 🎯 Objectives
- Objective 1
- Objective 2

## 📝 Key Discussion Points
- Point A: 
- Point B: 

## ⚡ Action Items & Decisions
- [ ] **[Owner]**: Complete Task A by Friday
- [ ] **[Owner]**: Review API documentation

`,
      },
      {
        id: 'tmpl_research',
        title: 'Deep Research & Paper Summary',
        description: 'Analyze academic papers, articles, and documentation thoroughly.',
        category: 'academic',
        type: 'research',
        defaultTags: ['research', 'paper-summary', 'analysis'],
        content: `# Research Note: [Paper Title / Topic]
Source / URL: [Link]
Authors: [Author Names] | Year: [2026]

## 🔬 Core Problem & Thesis
- What gap does this paper/article attempt to solve?

## 🔑 Key Methodology & Breakthroughs
1. **Method 1**: 
2. **Method 2**: 

## 📊 Results & Evidence
- Key statistics or findings:

## 🔗 Related Second Brain Connections
Connected to [[Project Name]] and #research.
`,
      },
      {
        id: 'tmpl_journal',
        title: 'Daily Reflection & Study Journal',
        description: 'Daily mental log for productivity, achievements, and focus.',
        category: 'personal',
        type: 'journal',
        defaultTags: ['journal', 'daily-log', 'reflection'],
        content: `# Daily Journal — ${today}

## 🌟 Top 3 Priorities Today
- [ ] Priority 1
- [ ] Priority 2
- [ ] Priority 3

## 🧠 Brain Dump & Gratitude
- What went well today?
- What caused friction or distraction?

## 📈 Focus & Learning Metric
- Total Focus Hours: __
- Key Breakthrough: 
`,
      },
      {
        id: 'tmpl_bug_investigation',
        title: 'Bug Investigation & Code Note',
        description: 'Troubleshoot code errors, root causes, and fix implementations.',
        category: 'engineering',
        type: 'code',
        defaultTags: ['bug-fix', 'engineering', 'debugging'],
        content: `# Bug Report: [Error Name / Component]
Date: ${today} | Priority: High

## ❌ Expected vs Actual Behavior
- **Expected**: 
- **Actual**: 

## 🔍 Root Cause Analysis
\`\`\`ts
// Code snippet exhibiting error
function test() {
  throw new Error("Debugging traceback");
}
\`\`\`

## ✅ Resolution & Fix Steps
1. Step 1...
2. Step 2...
`,
      },
    ];
  }
}
