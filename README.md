# Streak: A-level Biology AO1, AO2 & AO3 practice (AQA 7402)

A responsive web app that tests and diagnoses Year 13 students on the AQA A-level Biology (7402) assessment objectives across all eight topics:

- **AO1**: demonstrating knowledge and understanding of scientific ideas, processes, techniques and procedures.
- **AO2**: applying knowledge and understanding of scientific ideas, processes, techniques and procedures, both qualitatively and quantitatively.
- **AO3**: analysing, interpreting and evaluating scientific information, ideas and evidence, including in relation to issues, to make judgements, reach conclusions, and develop and refine practical design and procedures.

It's a static site with no build step and no server. Open `index.html` through any static host, such as GitHub Pages. All libraries and fonts are bundled in `vendor/`, so it also works offline in school.

## Features

- **Student sign-in** with first name, surname and an optional class, for a personalised dashboard: greeting, day streak, accuracy, recommended next step and mastery rings per topic. Several students can share one device.
- **400 AO1 questions**: 50 for each topic from 3.1 to 3.8. Every question is tagged to a spec sub-topic and includes an explanation. Many use diagrams drawn as SVG (molecules, cells, membrane, heart, synapse, sarcomere, antibody, gel electrophoresis), data graphs (enzyme rates, oxygen dissociation, cardiac cycle, action potential, limiting factors, population growth) or data tables.
- **400 AO2 questions**: 50 for each topic. They are original exam-style questions set in the kinds of scenario A-level papers use: experimental results, clinical cases, graphs with error bars, pedigrees, gels, calculations (magnification, rates, Q10, cardiac output, Hardy–Weinberg, χ², mark–release–recapture, PCR and more). The distractors are close but clearly different, so students have to apply their knowledge. Each AO2 question is also tagged with a skill: **data, graphs & tables**, **calculations**, **unfamiliar contexts** or **predictions & explanations**.
- **400 AO3 questions**: 50 for each topic, written to be hard. Each is built around a real or classic experiment (Meselson–Stahl, Griffith/Avery/Hershey–Chase, Calvin's lollipop, Went's coleoptiles, Connell's barnacles, Kettlewell's moths, Doll & Hill, the Dutch Hunger Winter, Lederberg replica plating, Gause's *Paramecium*, lynx–hare cycles and more) or on required-practical style data. Questions use graphs with error bars, bar charts, data tables and apparatus diagrams. Each is tagged with a skill: **analysing & interpreting data**, **evaluating evidence & conclusions**, **experimental design** or **statistics**.
- **Randomised**: question choice and answer order are shuffled every attempt. Selection favours questions the student hasn't seen yet or got wrong last time.
- **AO tabs**: AO1, AO2 and AO3 each have their own mastery, recommendations, history and progress view.
- **Quiz types**: single topic (10, 20, 30 or 50 questions), single sub-topic, AO2/AO3 skill practice, mixed challenge, 16-question diagnostic, "Target my weaknesses" (built from the student's history), and retry incorrect.
- **Practice mode** gives instant feedback, an explanation and an answer streak. **Test mode** gives feedback only at the end and lets the student go back.
- **Results analysis**: each sub-topic is rated **Strength** (≥70%), **Developing** (50–69%) or **Weakness** (<50%). A **targeted revision plan** lists key AO1 points and an active-revision task for each, with one-tap practice for that sub-topic, plus a full question review. AO2 and AO3 results also include a **by-skill breakdown** with tips for each skill that needs work.
- **Progress page**: radar chart of the eight topics, a heat map of every sub-topic, quiz history, and a CSV report export for teachers. Results can also be printed or saved as PDF.
- Works on monitor, tablet and phone, with keyboard support (A–D / 1–4, Enter) and support for reduced-motion settings.
- **Animated three.js background** (DNA helix and particle field) that adapts to each screen.

Data is stored only in the browser's `localStorage` on that device.

**Using more than one device.** Every CSV report also carries the student's full progress (compressed, in rows marked `STREAK-SYNC` at the end of the file). Students save it with **💾 Save progress** on the dashboard or progress page, then upload it with **📂 Upload your progress file** on the welcome screen or progress page of another device. Results are merged, never overwritten: uploading the same file twice adds nothing, and work done on both devices is combined. Logic lives in `js/sync.js`. Reports made before this feature cannot be imported.

## Structure

```
index.html            app shell
css/styles.css        UI styles (responsive and print)
js/app.js             app logic: profiles, quiz engine, analysis, views
js/background.js      three.js animated backdrop
js/diagrams.js        SVG diagram and graph renderer for question figures
js/data/spec.js       topics, sub-topics and targeted revision guidance
js/data/t1.js … t8.js AO1 question banks (50 per topic)
js/data/ao2/t1.js … t8.js  AO2 question banks (50 per topic, skill-tagged)
js/data/ao3/t1.js … t8.js  AO3 question banks (50 per topic, skill-tagged)
vendor/               three.js (tree-shaken bundle), canvas-confetti, Inter and Space Grotesk fonts
```

### Adding or editing questions

Each question in `js/data/tN.js` looks like this:

```js
{ s:'3.1.2', q:'Question HTML', o:['correct answer','distractor','distractor','distractor'], e:'Explanation',
  fig:{k:'alphaGlucose'} | {type:'line', ...} | {type:'gel', ...},   // optional
  t:{h:['col','col'], r:[['a','b']]} }                              // optional data table
```

AO2 questions add `k:'data'|'calc'|'context'|'predict'` for the skill, and AO3 questions add `k:'interpret'|'eval'|'design'|'stats'`. Figures can also be `{type:'bar', ...}` and `{type:'pedigree', ...}`.

The **first option is always the correct one**. Options are shuffled when the quiz runs. Question IDs come from position in the file (`topic-index`, or `ao2-topic-index` / `ao3-topic-index`), so add new questions at the end of a file to keep students' history consistent.

## Running locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. ES modules need a web server, so opening the file directly with `file://` won't work.

## Roadmap

All three assessment objectives are now live.

The AO2 and AO3 questions are original. AO3 questions refer to real, published experiments, but the numbers are often simplified or illustrative. They are written in the style of AQA papers and based on real biological scenarios and data, but they are not copied from past papers. A teacher should spot-check them before using them in class.
