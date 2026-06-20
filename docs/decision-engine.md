# NeuroNest — Decision Engine Pipeline

This document describes the design, implementation, and clinical reasoning behind the NeuroNest Decision Engine. The decision engine process is executed sequentially during the POST request to `/api/analyze-journal`.

---

## 1. Pipeline Sequence

```
[ Journal Text Input ]
        │
        ▼
[ Phase 1: Sentiment Analysis ] ──► Extracts base emotional tone (Mood: 1 to 10)
        │
        ▼
[ Phase 2: Stress Detection ] ──► Calculates current stress load (0 to 100%)
        │
        ▼
[ Phase 3: Cognitive Distortion ] ──► Detects patterns (e.g. Catastrophizing, All-or-nothing)
        │
        ▼
[ Phase 4: Risk Classification ] ──► Assesses burnout risk (Low, Medium, Extreme)
        │
        ▼
[ Phase 5: Personalized Intervention ] ──► Recommends philosophy-aligned action paths
        │
        ▼
[ Phase 6: Reflection Prompt ] ──► Generates custom cognitive reframing prompts
        │
        ▼
[ Phase 7: Progress Tracking ] ──► Emits gamified daily micro-quests (+XP / Badge checks)
```

---

## 2. Phase-by-Phase Breakdown

### Phase 1: Sentiment Analysis
- **Goal**: Measure the baseline valence of the student's entry.
- **Implementation**: The prompt asks the model to rate the mood from `1` (severe distress/apathy) to `10` (peaceful/focused).
- **Zod Schema Field**: `moodScore` (`MoodScoreSchema`).

### Phase 2: Stress Detection
- **Goal**: Quantify exam-related stress and isolate specific external stress triggers.
- **Implementation**: Analyzes text for exam mentions (JEE, NEET, UPSC), time pressure, sleep deprivation, or parental expectations, rating stress from `0` to `100` and outputting an array of trigger tags.
- **Zod Schema Fields**: `stressScore`, `triggers`.

### Phase 3: Cognitive Distortion Detection
- **Goal**: Recognize negative thinking habits common in high-stakes competitive environments.
- **Implementation**: Scans for five classic distortions:
  1. *Catastrophizing* (e.g. "If I fail this mock, my life is over").
  2. *All-or-Nothing* (e.g. "I missed study today, I am a complete failure").
  3. *Mind Reading* (e.g. "My parents think I am lazy").
  4. *Personalization* (e.g. "It's all my fault the teacher is disappointed").
  5. *Overgeneralization* (e.g. "I can never remember physics formulas").
- **Zod Schema Field**: `cognitiveDistortions` (Array of `{ type, detected, reframe }`).

### Phase 4: Risk Classification
- **Goal**: Identify student vulnerability to clinical burnout.
- **Implementation**: Evaluates the cumulative impact of recent stress trends combined with the current entry, classifying the risk. If risk is high, triggers front-end `BurnoutAlert` and resources.
- **Zod Schema Field**: `burnoutRisk` (0-100 score).

### Phase 5: Personalized Intervention
- **Goal**: Align the coping strategy with one of four philosophical frameworks.
- **Frameworks**:
  - *Stoic Anchor*: Distinguishing what is inside vs. outside of control.
  - *Kaizen*: Focus on 1% daily micro-improvements to counteract overwhelm.
  - *Antifragile*: Reframing setbacks as opportunities to build mental resistance.
  - *Ikigai*: Connecting daily efforts to long-term love and life purpose.
- **Zod Schema Fields**: `philosophyRecommended`, `insight`.

### Phase 6: Reflection Prompt & Affirmation
- **Goal**: Offer an immediate positive mental anchor and actionable reframing task.
- **Zod Schema Fields**: `affirmation`, `insight`.

### Phase 7: Progress Tracking & Quests
- **Goal**: Convert therapeutic guidance into small, doable tasks that fit a busy student schedule.
- **Implementation**: Generates exactly three daily micro-quests matching `mind`, `body`, and `focus` categories. Completing these awards the user XP towards leveling up.
- **Zod Schema Field**: `questsGenerated`.
