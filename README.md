# Java Quest - Workshop Kit

One story runs through everything: the **Campus Café** app grows a little in every topic (11 steps), identically in the slides and the portal.

## 1. Presentation (one short deck, topic by topic)
Open `presentation/index.html` in a browser, or use the tutor's "Slides" button in the portal. The same deck appears inside every topic page of the portal (Slides tab), limited to that topic. It opens with a 6-minute warm-up (topic 0: machine code, assembly, high-level languages, compiler / interpreter / JIT, reading bytecode with `javap`), then 11 topics: 55 ideas on 169 slides for 120 minutes. The full depth (153 concepts) lives in the portal's Concepts tab.

Home lists the warm-up and the 11 numbered topics. Every topic has the same parts:

| Part | Slides |
| --- | --- |
| Start | Cover with the topic's ideas and its café step (topic 1 also shows the agenda) |
| Concepts | Per idea: a picture slide (big diagram or live widget, the `remember` line, up to 3 rules), then a code slide (code, output, a "watch out" trap, what the compiler / JVM / memory does). The warm-up adds annotated assembly and `javap` listing slides |
| Use case | Live Campus Café simulator, then the build-along code (what changed since the last step) |
| Quiz | One slide of quick questions |
| Wrap up | A recap slide with every idea's remember line (the last topic ends with the finale and the capstone jar) |

Every idea slide lists the portal concepts it covers ("In the portal"), so the deck and the portal stay in sync.

Navigation is always on screen: topic dots and Prev/Next topic buttons on top, part tabs with progress, a tick per slide, big side arrows, and a dock with Back / Next and "Topic 04 · Slide X of Y".

| Key | Action |
| --- | --- |
| Right / Space / Enter, Left | Next (reveals points one by one) / previous |
| Shift+Right / Shift+Left (N / P) | Next / previous part |
| Down / Up | Next / previous topic |
| Home / End | First / last slide |
| O | Overview of every slide in the topic |
| A | Autoplay |
| T | Reset the session timer |
| L / B | Laser pointer / blackout |
| F | Fullscreen |
| H | Home (topic list) |
| ? | Help |

Inside a live widget, click it first; then its own buttons drive it. Links: `#t4` opens topic 4, `#t4-c3` its third idea (`#t4-c3-code` its code slide), `#t4-recap`, `#t4-cafe`, `#t4-cafe-code`, `#t4-quiz` jump straight to those slides, and `#t4-L<conceptId>` opens the idea slide that covers that portal concept.

## 2. Learning portal
Needs Node 20+ and a JDK 17+ (`java` and `javac` on PATH) for the code lab.
```bash
cd portal
npm install
npm run dev        # http://localhost:3000
```
For the workshop room: `npm run build && npm start -- -H 0.0.0.0`, then share `http://<your-ip>:3000`.

| Door | Username | Password |
| --- | --- | --- |
| Tutor | tutor | tutor@123 |
| Student | aarav, diya, kabir, meera, rohan | java@123 |

Add or change logins in `portal/data/users.json`.

- **Students:** Setup tile -> Before Java warm-up (`/primer`) -> 11 topic tiles (Slides = the presentation for that topic, Concepts, Examples, Under the hood, Use case, Code lab, Interview, Quiz) -> Assignments -> Bits lab -> after all topics, the Capstone Jar gives each student one random project.
- **Logins:** students get quick demo buttons; the tutor signs in with username and password only.
- **Concepts in depth:** every topic has 9-20 numbered concepts (one per subtopic, 147 in total, plus 6 in the warm-up) in `portal/data/learn/tNN.js`. Each concept is visual first: a big picture next to numbered rule cards, the explanation as a step-by-step flowchart, an annotated listing where useful (assembly, `javap`), behind the scenes as a clickable pipeline (javac, JVM, memory, bytes), runnable code with an inline editor, common mistake, interview tip and a quick check. Progress is ticked per student in the browser.
- **Analogies everywhere:** every topic has one memorable analogy (6 Java-to-everyday pairs) and every concept a one-line `remember`. The portal reuses concepts in every tab (tips in Interview, practice round in Quiz, programs in Code lab, behind-the-scenes in Under the hood, revise chips in Use case). "Present as slides" in the Concepts tab opens the deck slide that covers that concept.
- **Student tabs on/off:** edit `portal/data/student-tabs.json`. Set a tab to `false` to hide it from students everywhere, or override one topic under `topics`, e.g. `"9": { "lab": false }`. Changes apply on page refresh, with no rebuild. The tutor still sees hidden tabs, dimmed with 🙈. If Quiz is hidden, the "Complete topic" button appears under every tab.
- **Tutor console** (`/tutor`): class heatmap and leaderboard, 120-minute run sheet, per-topic teaching plan, student cards (re-jar / reset), jar overview.
- **Code lab:** a real editor (CodeMirror). Run compiles and runs Java, Bytecode shows `javap` output explained, and X-ray steps through every line showing stack, heap and output. In a topic it holds only the topic program, the X-ray program, the use case step and a blank file.
- **Assignments** (`/assignments?t=N`): every example and concept program (195), chosen by a topic dropdown, for practice after the workshop. Each has a 4-step mission (predict, run and compare, break it or make it yours, explain it), the editor with expected output, and "Mark done" saved in the browser. The Examples tab links each example here.

> Warning: Run / Bytecode / X-ray compile and execute submitted Java on the machine hosting the portal. Use it only on a trusted local network.

## Editing content
| What | Where |
| --- | --- |
| Topics, quizzes | `portal/data/course.js` |
| Warm-up (topic 0) | `portal/data/primer.js` + `portal/data/learn/t00.js` |
| Deck ideas (picture + code slide each) | `portal/data/slides.js` |
| Concepts in depth | `portal/data/learn/tNN.js` |
| Examples, interview, pitfalls, under the hood | `portal/data/topics/tNN.js` |
| Café steps | `portal/data/cafe/stepNN/CampusCafe.java` + `portal/data/cafe/steps.js` |
| X-ray programs | `portal/data/xray/tNN/*.java` + `portal/data/xray/xray.js` |

After editing, run these in `portal/`:
```bash
npm run xray          # re-record X-ray traces (only after Java changes)
npm run sync          # rebuild the deck's data + shared widgets (dev/build also do this)
npm run verify:java   # compile + run every program and check expected output
```
To reset the class, delete `portal/data/progress.json` or use Reset in `/tutor`.

## Docker, downloads and hosting
One image holds the portal, the deck, Node and JDK 21 (Run, Bytecode and X-ray work inside it). It runs as a non-root user and keeps progress in the `/app/state` volume.

| Task | Command (in `java-workshop/`) |
| --- | --- |
| Run locally on port 8080 | `docker compose up -d --build` |
| Share with a free public https link (Cloudflare quick tunnel, no account) | `docker/share.sh` (prints the local, Wi-Fi and public links) |
| Publish downloads for other devices | `docker/export.sh` (ARM + Intel/AMD images and a source zip into `portal/downloads/`) |
| Prepare a Hugging Face Docker Space | `docker/hf-space.sh <hf-user>/<space-name>`, then push as printed |
| Stop | `docker compose --profile public down` |

- **`/download`** (no login needed, also linked from the login page and the tutor bar) shows the portal address and lists everything in `portal/downloads/` with size and SHA-256. Downloads resume (HTTP ranges).
- On another device: `docker load -i java-quest-portal-<arch>.tar.gz`, then `docker run -d --name java-quest -p 3000:3000 -v java-quest-state:/app/state java-quest-portal:latest` and open `http://localhost:3000`. Pick `arm64` for Apple Silicon / ARM and `amd64` for Windows, Intel and most servers.
- **Hosting services** (all take this Dockerfile): Hugging Face Spaces (free, 16 GB RAM, `app_port: 3000` is set in `docker/huggingface/README.md`), Render or Koyeb (free, 512 MB, sleeps when idle), Oracle Cloud Always Free VM (run `docker compose up -d`, progress persists). Only the volume keeps progress, so free hosts without disks reset it on restart.
- Behind a corporate proxy that inspects TLS (e.g. Zscaler), the quick tunnel cannot connect; `share.sh` says so and stops it. Use the Wi-Fi link or a hosting service instead.
- Settings: `PORT` (default 3000), `PROGRESS_FILE` (default `/app/state/progress.json`), `DOWNLOAD_DIR` (default `/app/downloads`), `JQ_PORT` (compose host port, default 8080).

> Warning: a public link lets anyone with it run Java inside the container. Share it only with the class and stop the tunnel afterwards.
