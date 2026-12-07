# Streak: A-level Biology AO1 practice (AQA 7402)

A responsive web app that tests and diagnoses Year 13 students on **AO1: demonstrating knowledge and understanding of scientific ideas, processes, techniques and procedures** across all eight topics of the AQA A-level Biology specification (7402).

It's a static site with no build step and no server. Open `index.html` through any static host, such as GitHub Pages. All libraries and fonts are bundled in `vendor/`, so it also works offline in school.

## Features

- **Student sign-in** with first name, surname and an optional class, for a personalised dashboard: greeting, day streak, accuracy, recommended next step and mastery rings per topic. Several students can share one device.
- **400 AO1 questions**: 50 for each topic from 3.1 to 3.8. Every question is tagged to a spec sub-topic and includes an explanation. Many use diagrams drawn as SVG (molecules, cells, membrane, heart, synapse, sarcomere, antibody, gel electrophoresis), data graphs (enzyme rates, oxygen dissociation, cardiac cycle, action potential, limiting factors, population growth) or data tables.
- **Randomised**: question choice and answer order are shuffled every attempt. Selection favours questions the student hasn't seen yet or got wrong last time.
- **Quiz types**: single topic (10, 20, 30 or 50 questions), single sub-topic, mixed challenge, 16-question diagnostic, "Target my weaknesses" (built from the student's history), and retry incorrect.
- **Practice mode** gives instant feedback, an explanation and an answer streak. **Test mode** gives feedback only at the end and lets the student go back.
- **Results analysis**: each sub-topic is rated **Strength** (≥70%), **Developing** (50–69%) or **Weakness** (<50%). A **targeted revision plan** lists key AO1 points and an active-revision task for each, with one-tap practice for that sub-topic, plus a full question review.
- **Progress page**: radar chart of the eight topics, a heat map of every sub-topic, quiz history, and a CSV report export for teachers. Results can also be printed or saved as PDF.
- Works on monitor, tablet and phone, with keyboard support (A–D / 1–4, Enter) and support for reduced-motion settings.
- **Animated three.js background** (DNA helix and particle field) that adapts to each screen.

Data is stored only in the browser's `localStorage` on that device.

## Structure

```
index.html            app shell
css/styles.css        UI styles (responsive and print)
js/app.js             app logic: profiles, quiz engine, analysis, views
js/background.js      three.js animated backdrop
js/diagrams.js        SVG diagram and graph renderer for question figures
js/data/spec.js       topics, sub-topics and targeted revision guidance
js/data/t1.js … t8.js question banks (50 per topic)
vendor/               three.js (tree-shaken bundle), canvas-confetti, Inter and Space Grotesk fonts
```

### Adding or editing questions

Each question in `js/data/tN.js` looks like this:

```js
{ s:'3.1.2', q:'Question HTML', o:['correct answer','distractor','distractor','distractor'], e:'Explanation',
  fig:{k:'alphaGlucose'} | {type:'line', ...} | {type:'gel', ...},   // optional
  t:{h:['col','col'], r:[['a','b']]} }                              // optional data table
```

The **first option is always the correct one**. Options are shuffled when the quiz runs. Question IDs come from position in the file (`topic-index`), so add new questions at the end of a file to keep students' history consistent.

## Running locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. ES modules need a web server, so opening the file directly with `file://` won't work.

## Roadmap

AO2 (application) and AO3 (analysis and evaluation) appear in the app as "coming soon" tabs and will be added next.
