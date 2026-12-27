import { getTemplateSpec } from "@/lib/core/templates";
import type {
  DemoPhase,
  DemoScriptContent,
  GenerateDemoRequest,
  GenerateLessonPlanRequest,
  GeneratePresentationRequest,
  LanguageOption,
  LessonPlanContent,
  LessonPlanSection,
  PresentationContent,
  RefineSectionRequest,
  SlideItem,
} from "@/lib/core/types";
import { createId } from "@/lib/core/utils";

function isFil(lang: LanguageOption) {
  return lang === "Filipino";
}

function isBi(lang: LanguageOption) {
  return lang === "Bilingual";
}

function distributeMinutes(total: number, shares: number[]): number[] {
  const raw = shares.map((s) => Math.max(2, Math.round(total * s)));
  const diff = total - raw.reduce((a, b) => a + b, 0);
  if (raw.length > 0 && diff !== 0) {
    raw[Math.min(1, raw.length - 1)] = Math.max(2, raw[Math.min(1, raw.length - 1)] + diff);
  }
  return raw;
}

export function generateOfflineLessonPlan(
  req: GenerateLessonPlanRequest
): LessonPlanContent {
  const template = getTemplateSpec(req.templateId);
  const topic = req.topic.trim() || "Core Lesson Topic";
  const subject = req.subject.trim() || "General Education";
  const grade = req.gradeLevel.trim() || "Grade 7";
  const duration = Math.max(15, Number(req.durationMinutes) || 45);
  const fil = isFil(req.language);
  const bi = isBi(req.language);

  const customObjs = (req.customObjectives || "")
    .split("\n")
    .map((l) => l.replace(/^[-•*\d.)\s]+/, "").trim())
    .filter(Boolean);

  const objectives =
    customObjs.length > 0
      ? customObjs
      : fil
        ? [
            `Naipapaliwanag nang malinaw ang mga pangunahing konsepto tungkol sa ${topic}.`,
            `Naipapakita ang pag-unawa sa ${topic} sa pamamagitan ng pangkatang gawain o malikhaing output.`,
            `Napahahalagahan ang kahalagahan ng ${topic} sa pang-araw-araw na buhay ng mag-aaral.`,
          ]
        : bi
          ? [
              `Explain the key concepts of ${topic} (Ipaliwanag ang pangunahing konsepto ng ${topic}) clearly in own words.`,
              `Apply ${topic} through a collaborative classroom task suitable for ${grade} learners.`,
              `Reflect on the value of ${topic} in everyday community life (pang-araw-araw na buhay).`,
            ]
          : [
              `Explain the key concepts and principles of ${topic} using age-appropriate vocabulary for ${grade}.`,
              `Demonstrate understanding of ${topic} through a collaborative, hands-on ${subject} activity.`,
              `Reflect on how ${topic} connects to real-life experiences and responsible citizenship.`,
            ];

  const durations = distributeMinutes(
    duration,
    template.sections.map((s) => s.share)
  );

  const sections: LessonPlanSection[] = template.sections.map((sec, idx) => {
    const mins = durations[idx];
    const items = buildSectionItems(sec.title, topic, subject, grade, req.instructionalApproach, req.language, mins);
    return {
      id: createId("sec"),
      title: sec.title,
      subtitle: sec.subtitle,
      durationMinutes: mins,
      items,
      teacherNote: fil
        ? `Panatilihing masigla ang klase at magbigay ng maikling papuri sa bawat sagot.`
        : `Keep transitions warm and encouraging; check in quickly with learners at the back or on shared devices.`,
    };
  });

  const weeklyDays =
    req.templateId === "dll"
      ? [
          {
            day: "Monday",
            focus: `Introduction & diagnostic check on ${topic}`,
            activity: "Picture prompt, K-W-L chart, and vocabulary warm-up",
            assessment: "Oral quick-check & exit sticky note",
          },
          {
            day: "Tuesday",
            focus: `Core concepts & guided exploration of ${topic}`,
            activity: "Teacher modeling with visual organizer & pair discussion",
            assessment: "3-item concept match",
          },
          {
            day: "Wednesday",
            focus: `Collaborative practice & deeper examples`,
            activity: "Small-group task cards tailored to learner readiness",
            assessment: "Group output checklist",
          },
          {
            day: "Thursday",
            focus: `Real-world application & transfer`,
            activity: "Mini-scenario solving / creative community connection",
            assessment: "Performance rubric rating",
          },
          {
            day: "Friday",
            focus: `Synthesis, formative quiz & remediation`,
            activity: "Interactive review game + reflection journal",
            assessment: "10-item short quiz & mastery log",
          },
        ]
      : undefined;

  return {
    templateId: req.templateId,
    subject,
    gradeLevel: grade,
    quarterOrTerm: req.quarterOrTerm?.trim() || "Quarter 1 / Week 2",
    durationMinutes: duration,
    instructionalApproach: req.instructionalApproach || "Learner-Centered & Collaborative",
    language: req.language,
    learningCompetency:
      req.learningCompetency?.trim() ||
      `Learners demonstrate understanding of ${topic} in ${subject} (${grade}) and apply it accurately in familiar contexts.`,
    objectives,
    materials: [
      `Teacher slide deck on ${topic} (printable backup cards included for no-projector rooms)`,
      "Visual chart, whiteboard markers, or manila paper",
      `Activity task strips & short reflection worksheet for ${grade}`,
      "Quick scoring rubric / checklist",
    ],
    sections,
    assessmentNotes: fil
      ? `Gumamit ng 5-item formative check at obserbasyon sa pangkatang gawain upang masukat ang pagkatuto sa ${topic}.`
      : `Use a 5-item formative quiz plus quick observation checklist during group work. Aim for ≥80% mastery; prepare a short peer-coaching follow-up for learners needing support.`,
    assignment: fil
      ? `Gumawa ng isang maikling halimbawa mula sa bahay o komunidad na nagpapakita ng ${topic} at ibahagi sa susunod na klase.`
      : `Bring one real-life example, sketch, or short 3-sentence reflection showing how ${topic} appears at home or in your community.`,
    reflectionPrompt:
      "How many learners achieved mastery today? Which moment sparked the most curiosity, and what small tweak will make the next session even smoother?",
    weeklyDays,
  };
}

function buildSectionItems(
  sectionTitle: string,
  topic: string,
  subject: string,
  grade: string,
  approach: string,
  lang: LanguageOption,
  mins: number
): string[] {
  const lower = sectionTitle.toLowerCase();
  const fil = isFil(lang);

  if (lower.includes("prelim") || lower.includes("engage") || lower.includes("review")) {
    return fil
      ? [
          `Panalangin, masiglang pagbati, attendance check, at paalala sa kasunduan sa klase (~2 min).`,
          `Balik-aral: Tanungin ang klase ng isang salitang naaalala nila mula sa nakaraang aralin.`,
          `Pagganyak (Hook): Magpakita ng larawan o maikling bugtong na may kaugnayan sa ${topic} upang pukawin ang interes ng ${grade}.`,
        ]
      : [
          `Warm greeting, opening prayer/affirmation, attendance check, and quick classroom reminders.`,
          `Quick review game ("Pass the Idea" or 2 rapid-fire questions) linking prior ${subject} knowledge to ${topic}.`,
          `Curiosity hook (${mins}m block): Share a relatable picture, object, or surprising question about ${topic} and invite 2–3 quick guesses.`,
        ];
  }
  if (lower.includes("activity") || lower.includes("explore") || lower.includes("guided")) {
    return fil
      ? [
          `Hatiin ang klase sa 4–5 pangkat at ipaliwanag nang malinaw ang mekaniks ng gawain.`,
          `Bawat pangkat ay bubuo ng maikling visual map o solusyon tungkol sa ${topic} gamit ang ${approach}.`,
          `Magbigay ng 1–2 minutong timer reminder at umikot upang gabayan ang bawat pangkat.`,
        ]
      : [
          `Group learners into teams of 4–5 with clear roles (Facilitator, Recorder, Presenter, Timekeeper).`,
          `Distribute task cards exploring a real-world ${topic} puzzle using a ${approach.toLowerCase()} approach.`,
          `Circulate with encouraging prompts while keeping materials low-tech and accessible for every learner.`,
        ];
  }
  if (lower.includes("analysis") || lower.includes("explain") || lower.includes("presenting")) {
    return fil
      ? [
          `Bawat pangkat ay magbabahagi ng kanilang sagot sa loob ng 1–2 minuto.`,
          `Gabay na tanong: "Ano ang napansin ninyong pattern sa ${topic}?"`,
          `Linawin ang mga maling akala nang magalang at iugnay ang sagot ng mag-aaral sa tamang termino.`,
        ]
      : [
          `Invite 2–3 groups to present their key observations in 60–90 seconds each.`,
          `Ask scaffolded processing questions: "What pattern did you notice?", "Why does this matter in ${subject}?", "What surprised you?"`,
          `Synthesize learner ideas on the board/slide, clarifying misconceptions gently with clear examples.`,
        ];
  }
  if (lower.includes("abstraction") || lower.includes("mini-lesson") || lower.includes("stage 1")) {
    return fil
      ? [
          `Ibuod ang 3 pangunahing punto ng ${topic} sa simpleng wika.`,
          `Gumamit ng graphic organizer o halimbawang malapit sa karanasan ng ${grade}.`,
          `Tanungin ang klase na ipaliwanag ang konsepto sa sarili nilang pangungusap (Think-Pair-Share).`,
        ]
      : [
          `Highlight the 3 core takeaways of ${topic} in bite-sized, easy-to-remember phrasing.`,
          `Model one worked example step-by-step, inviting choral or volunteer responses.`,
          `Run a 60-second Think-Pair-Share so learners summarize the main rule in their own words.`,
        ];
  }
  if (lower.includes("application") || lower.includes("elaborate") || lower.includes("developing mastery") || lower.includes("tlas")) {
    return fil
      ? [
          `Magbigay ng sitwasyon sa pamayanan kung saan magagamit ang ${topic}.`,
          `Magtulungan ang klase o pares upang gumawa ng maikling solusyon o mini-poster.`,
          `Gamitin ang simpleng rubric: Kalinawan (40%), Kawastuhan (40%), Kooperasyon (20%).`,
        ]
      : [
          `Present a relatable community or daily-life scenario requiring learners to apply ${topic}.`,
          `Offer two choice tracks (sketch/diagram OR short role-play/explanation) to support diverse strengths.`,
          `Give warm, specific feedback using a simple 3-criteria rubric: Accuracy, Clarity, and Teamwork.`,
        ];
  }
  if (lower.includes("eval") || lower.includes("assess") || lower.includes("stage 2") || lower.includes("self-check")) {
    return fil
      ? [
          `Ibigay ang 5-item formative quiz o "Exit Ticket: 3-2-1" tungkol sa ${topic}.`,
          `Maglaan ng sandaling pagwawasto at tukuyin ang aytem na kailangan pang linawin.`,
          `Magbigay ng positibong pagtatapos at paalala para sa takdang-aralin.`,
        ]
      : [
          `Administer a quick 5-item check-for-understanding (multiple choice + 1 short explanation prompt).`,
          `Use a rapid thumbs-up / thumbs-sideways / thumbs-down pulse check before collecting responses.`,
          `Record learners needing quick follow-up so remediation stays kind, targeted, and timely.`,
        ];
  }
  if (lower.includes("weekly")) {
    return [
      `Day 1: Hook & diagnostic check introducing ${topic} vocabulary.`,
      `Day 2: Guided concept modeling with visual organizers.`,
      `Day 3: Collaborative hands-on practice tasks.`,
      `Day 4: Real-life application & differentiated mini-outputs.`,
      `Day 5: Mastery review, 10-item formative quiz, and reflection.`,
    ];
  }
  return [
    `Align ${sectionTitle} clearly with ${grade} ${subject} competencies for ${topic}.`,
    `Incorporate ${approach.toLowerCase()} strategies that work smoothly on both projector and printed handouts.`,
    `Reserve 1–2 minutes at the close to check learner confidence and answer quick questions.`,
  ];
}

export function generateOfflinePresentation(
  req: GeneratePresentationRequest
): PresentationContent {
  const topic = req.topic.trim() || "Classroom Topic";
  const subject = req.subject.trim() || "General Education";
  const grade = req.gradeLevel.trim() || "Grade 7";
  const count = Math.min(12, Math.max(5, Number(req.slideCount) || 8));
  const fil = isFil(req.language);

  const objectives =
    req.objectives && req.objectives.length > 0
      ? req.objectives.slice(0, 4)
      : fil
        ? [
            `Maunawaan ang kahulugan at konsepto ng ${topic}.`,
            `Magamit ang ${topic} sa makabuluhang gawain.`,
            `Mapahalagahan ang ${topic} sa tunay na buhay.`,
          ]
        : [
            `Define and explain the core ideas of ${topic}.`,
            `Apply ${topic} during a fun collaborative activity.`,
            `Connect ${topic} to everyday experiences.`,
          ];

  const pool: SlideItem[] = [
    {
      id: createId("sl"),
      layout: "title",
      title: topic,
      subtitle: `${subject} • ${grade} • Interactive Lesson`,
      bullets: [req.sourcePlanTitle ? `Linked to: ${req.sourcePlanTitle}` : "Prepared with YourFriendlyTurio"],
      speakerNotes: fil
        ? `Bumati nang may ngiti! Ipakilala ang sarili at ang paksa ngayong araw: ${topic}.`
        : `Welcome your learners warmly with a smile! Introduce today's topic, ${topic}, and ask one energizing warm-up question.`,
      visualHint: "Friendly title banner with clean classroom motif",
      durationSeconds: 60,
    },
    {
      id: createId("sl"),
      layout: "objectives",
      title: fil ? "Mga Layunin sa Pagkatuto" : "Today's Learning Goals",
      subtitle: fil ? "Pagkatapos ng aralin, inaasahan na ikaw ay:" : "By the end of our lesson, you will be able to:",
      bullets: objectives,
      speakerNotes: "Read the goals together slowly or ask a volunteer to read each one aloud.",
      visualHint: "Checklist icons with soft rounded badges",
      durationSeconds: 90,
    },
    {
      id: createId("sl"),
      layout: "activity",
      title: fil ? "Pagganyak: Tumingin at Mag-isip!" : "Warm-Up Spark: Notice & Wonder",
      subtitle: fil ? "Maglaan ng 2 minuto kasama ang iyong katabi" : "Turn to a partner for 2 minutes",
      bullets: [
        fil ? `Ano ang unang pumapasok sa isip mo sa salitang "${topic}"?` : `What is one thing you already know about ${topic}?`,
        fil ? "Saan mo ito nakikita sa bahay o komunidad?" : `Where might you see ${topic} in everyday life?`,
        "Share your best guess—every idea helps us learn!",
      ],
      speakerNotes: "Give 20 seconds of quiet thinking first so shy learners feel safe sharing.",
      visualHint: "Speech bubble illustration & countdown timer icon",
      durationSeconds: 180,
    },
    {
      id: createId("sl"),
      layout: "bullets",
      title: fil ? `Pangunahing Konsepto: ${topic}` : `Big Idea: Understanding ${topic}`,
      subtitle: fil ? "Mga simpleng puntong madaling tandaan" : "Key building blocks made simple",
      bullets: [
        `Core Meaning: ${topic} helps us explain patterns and ideas clearly in ${subject}.`,
        "Key Feature: Look for cause, connection, and real-world evidence.",
        "Remember: Breaking big ideas into small steps makes mastery easy!",
      ],
      speakerNotes: "Pause after each bullet and invite learners to give a thumbs-up if it makes sense.",
      visualHint: "3-card horizontal visual strip",
      durationSeconds: 240,
    },
    {
      id: createId("sl"),
      layout: "two_column",
      title: fil ? "Halimbawa vs. Maling Akala" : "Key Examples vs. Common Mix-Ups",
      subtitle: `${subject} Spot-Check`,
      bullets: [
        `Strong example connected directly to ${topic}`,
        "Uses clear evidence and accurate terms",
        "Applies smoothly in familiar situations",
      ],
      rightColumn: [
        "Confusing a surface detail with the main rule",
        "Skipping steps before checking the question",
        "Memorizing words without connecting meaning",
      ],
      speakerNotes: "Ask students which side sounds clearer and why. Reinforce learning from mistakes warmly!",
      visualHint: "Side-by-side comparison cards",
      durationSeconds: 210,
    },
    {
      id: createId("sl"),
      layout: "activity",
      title: fil ? "Pangkatang Hamon!" : "Group Activity: Team Showcase",
      subtitle: fil ? "4–5 miyembro • 8 minuto" : "Teams of 4–5 • 8 Minutes",
      bullets: [
        "Roles: Facilitator • Recorder • Presenter • Timekeeper",
        `Task: Create a quick 3-point example or sketch demonstrating ${topic}.`,
        "Criteria: Accuracy (40%) • Clarity (40%) • Teamwork (20%)",
      ],
      speakerNotes: "Walk around the room to encourage quiet groups and check pacing at the 4-minute mark.",
      visualHint: "Team badge grid with rubric stars",
      durationSeconds: 480,
    },
    {
      id: createId("sl"),
      layout: "quiz",
      title: fil ? "Mabilisang Pagsusuri!" : "Quick Check: Test Your Spark",
      subtitle: fil ? "Itaas ang 1, 2, o 3 daliri para sa iyong sagot" : "Show 1, 2, or 3 fingers for your answer",
      bullets: [
        `Which statement BEST captures the main purpose of ${topic}?`,
        "1) It is only meant to be memorized without examples.",
        `2) It helps us understand and apply key ideas in ${subject}.`,
        "3) It has no connection to real-life situations.",
      ],
      speakerNotes: "Correct answer is #2! Celebrate effort and briefly explain why #2 fits best.",
      visualHint: "Multiple choice cards with highlighted check",
      durationSeconds: 150,
    },
    {
      id: createId("sl"),
      layout: "summary",
      title: fil ? "Buod at Exit Ticket" : "Wrap-Up & Exit Ticket",
      subtitle: fil ? "Ang galing ninyo ngayong araw!" : "You did wonderfully today! ✨",
      bullets: [
        `3 Things I learned about ${topic}`,
        "2 Real-life places where I can spot it",
        "1 Question I am still curious to explore",
      ],
      speakerNotes: "Thank learners for their energy and share the quick homework reminder clearly.",
      visualHint: "3-2-1 cozy takeaway sticky notes",
      durationSeconds: 120,
    },
    {
      id: createId("sl"),
      layout: "bullets",
      title: "Real-World Connection",
      subtitle: `How ${topic} shows up beyond the classroom`,
      bullets: [
        "At home: Observing daily routines and making thoughtful choices.",
        "In the community: Solving practical problems collaboratively.",
        "In future studies: Building strong foundations for higher levels.",
      ],
      speakerNotes: "Invite one student from each row to name a local example.",
      visualHint: "Simple 3-icon world/home/school row",
      durationSeconds: 150,
    },
    {
      id: createId("sl"),
      layout: "activity",
      title: "Vocabulary Spotlight",
      subtitle: "Words that unlock today's lesson",
      bullets: [
        `Key Term 1: Central idea of ${topic}`,
        "Key Term 2: Evidence or observable example",
        "Key Term 3: Practical application in context",
      ],
      speakerNotes: "Have the class echo-read each term aloud once to build confidence.",
      visualHint: "Flashcard trio layout",
      durationSeconds: 120,
    },
    {
      id: createId("sl"),
      layout: "bullets",
      title: "Assignment & Next Steps",
      subtitle: "Light, meaningful take-home task",
      bullets: [
        `Spot one example of ${topic} at home or online (no printer needed!).`,
        "Write 3 short sentences or draw a neat labeled sketch in your notebook.",
        "Bring it next meeting for a 2-minute gallery share.",
      ],
      speakerNotes: "Emphasize low-cost / notebook-friendly completion so every student can succeed.",
      visualHint: "Notebook doodle badge",
      durationSeconds: 90,
    },
    {
      id: createId("sl"),
      layout: "summary",
      title: "Thank You, Future Leaders!",
      subtitle: "Questions, reflections & smiles",
      bullets: [
        "Keep asking curious questions.",
        "Help a classmate who missed today's notes.",
        "See you in our next lesson!",
      ],
      speakerNotes: "Close warmly with applause for the whole class.",
      visualHint: "Celebratory confetti accents",
      durationSeconds: 60,
    },
  ];

  // Always keep title first and summary near end if truncated
  let selected: SlideItem[];
  if (count <= 8) {
    selected = pool.slice(0, count);
    selected[selected.length - 1] = pool[7];
  } else {
    selected = pool.slice(0, count);
  }

  return {
    themeId: req.themeId,
    subject,
    gradeLevel: grade,
    language: req.language,
    slides: selected,
  };
}

export function generateOfflineDemoScript(
  req: GenerateDemoRequest
): DemoScriptContent {
  const topic = req.topic.trim() || "Lesson Topic";
  const subject = req.subject.trim() || "Education";
  const grade = req.gradeLevel.trim() || "Grade 7";
  const total = Math.max(10, Number(req.totalMinutes) || 30);
  const fil = isFil(req.language);

  const weights = [0.1, 0.13, 0.22, 0.23, 0.17, 0.1, 0.05];
  const mins = distributeMinutes(total, weights);

  const phases: DemoPhase[] = [
    {
      id: createId("ph"),
      phaseName: fil ? "Pagbati at Panalangin" : "Greeting, Prayer & Classroom Prep",
      minutes: mins[0],
      teacherScript: fil
        ? `"Magandang araw, mga mag-aaral! Bago tayo magsimula, tumayo muna ang lahat para sa isang maikling panalangin. Tingnan ang inyong paligid, pulutin ang maliliit na kalat, at umupo nang maayos. Handa na ba ang lahat?"`
        : `"Good day, class! Let's stand gracefully for our short prayer. Please check your area, tuck your chairs in neatly, and give your seatmate a friendly smile. Everyone ready to learn today?"`,
      expectedStudentResponse: fil
        ? "Tahimik na panalangin, pag-aayos ng upuan, at masiglang pagsagot ng 'Opo, handa na po!'"
        : "Learners stand respectfully, tidy their space, and reply cheerfully: 'Yes, Teacher, we are ready!'",
      slideOrBoardCue: req.slideTitles?.[0] ? `Show Slide 1: "${req.slideTitles[0]}"` : "Display Title Slide & write date on board",
      classroomTip: "Take one deep breath before speaking—project warmth, steady pace, and eye contact with observers too.",
    },
    {
      id: createId("ph"),
      phaseName: fil ? "Pagganyak (Motivation)" : "Motivation & Curiosity Hook",
      minutes: mins[1],
      teacherScript: fil
        ? `"Bago natin buksan ang ating aralin, mayroon akong isang mabilisang larawan at tanong para sa inyo. Ano ang napapansin ninyo rito? Walang maling sagot—ibigay ang inyong pinakamagandang hula!"`
        : `"Before I reveal today's topic, take a look at this quick visual! Whisper to your partner: What do you notice, and what do you wonder? Let's hear two brave guesses!"`,
      expectedStudentResponse: "Enthusiastic hands raised; learners share everyday connections and curious predictions.",
      slideOrBoardCue: "Advance to Warm-Up / Motivation Slide",
      classroomTip: "Validate every answer warmly ('Ooh, great observation!') before steering toward the target concept.",
    },
    {
      id: createId("ph"),
      phaseName: fil ? "Paglalahad ng Layunin at Talakayan" : "Lesson Presentation & Core Discussion",
      minutes: mins[2],
      teacherScript: fil
        ? `"Napakagaling ng inyong mga hula! Ang paksa natin ngayon ay ${topic}. Narito ang ating mga layunin. Sama-sama nating tuklasin ang pangunahing konsepto—sabihin nang malinaw kung may nais itanong."`
        : `"Spot on! Today we are exploring ${topic}. Let's read our learning goals together. Notice how each idea connects to what you already experienced—let's break it down step by step."`,
      expectedStudentResponse: "Learners read objectives in chorus, take brief notes, and respond to guiding questions.",
      slideOrBoardCue: "Advance to Objectives & Big Idea Slides",
      classroomTip: "Use hand gestures and vary your voice volume slightly to keep energy high—especially on a recorded video demo.",
    },
    {
      id: createId("ph"),
      phaseName: fil ? "Pangkatang Gawain (Application)" : "Collaborative Activity & Modeling",
      minutes: mins[3],
      teacherScript: fil
        ? `"Ngayon ay susubukan natin ito bilang isang pangkat! Hahatiin ko kayo sa apat na grupo. Basahin nang mabuti ang task card, piliin ang inyong lider at taga-ulat, at mayroon kayong ${mins[3]} minuto. Simulan na natin!"`
        : `"Time to put ${topic} into action! In your teams, pick a Facilitator, Recorder, Presenter, and Timekeeper. Check our simple rubric on the screen—you have ${mins[3]} minutes. I'll walk around if you need a clue!"`,
      expectedStudentResponse: "Learners move smoothly into groups, discuss ideas, and draft their mini-output or example.",
      slideOrBoardCue: "Display Activity Instructions + Timer Slide",
      classroomTip: "Explicitly narrate how you monitor groups and praise positive teamwork—demo evaluators LOVE seeing active facilitation.",
    },
    {
      id: createId("ph"),
      phaseName: fil ? "Paglalahat (Generalization)" : "Synthesis & Generalization",
      minutes: mins[4],
      teacherScript: fil
        ? `"Mahusay ang presentasyon ng bawat pangkat! Sa sarili ninyong salita, sino ang makapagbubuod ng tatlong pinakamahalagang natutunan natin tungkol sa ${topic}?"`
        : `"Give yourselves a big clap for those creative outputs! Before our quick check, who can explain ${topic} in one clear sentence as if teaching a younger friend?"`,
      expectedStudentResponse: "1–2 volunteers summarize the core principle accurately; class nods or adds brief points.",
      slideOrBoardCue: "Reveal Key Takeaways / Concept Map",
      classroomTip: "Resist answering your own question—allow 4–5 seconds of comfortable wait time.",
    },
    {
      id: createId("ph"),
      phaseName: fil ? "Pagtataya (Evaluation)" : "Formative Check & Quick Quiz",
      minutes: mins[5],
      teacherScript: fil
        ? `"Kumuha ng isang kapat na papel o itaas ang inyong daliri para sa ating mabilisang pagsusuri. Basahin nang tahimik ang bawat tanong—tiwala ako sa inyo!"`
        : `"Let's do a quick check for understanding! Show 1, 2, or 3 fingers—no peeking at your neighbor! Remember, this just helps me know how I can support you even better."`,
      expectedStudentResponse: "Students participate simultaneously; quick feedback clarifies any tricky item.",
      slideOrBoardCue: "Show Quick Check / Exit Ticket Slide",
      classroomTip: "Scan the room visibly so evaluators notice you're checking comprehension across all learners.",
    },
    {
      id: createId("ph"),
      phaseName: fil ? "Takdang-Aralin at Pagtatapos" : "Assignment & Warm Closing",
      minutes: mins[6],
      teacherScript: fil
        ? `"Para sa ating maikling takdang-aralin, humanap ng isang halimbawa ng ${topic} sa bahay at isulat sa kwaderno. Salamat sa masigla ninyong pakikilahok! Paalam, mga mag-aaral!"`
        : `"For our light take-home task, spot one real-life example of ${topic} and note it in 3 sentences. Thank you for bringing such joyful energy today—see you next class!"`,
      expectedStudentResponse: "Learners jot down assignment, smile, and say goodbye politely.",
      slideOrBoardCue: "Display Wrap-Up / Thank You Slide",
      classroomTip: "Finish 30–60 seconds early rather than rushing past your evaluator's bell!",
    },
  ];

  return {
    subject,
    gradeLevel: grade,
    totalMinutes: total,
    teachingStyle: req.teachingStyle || "Warm, Interactive & Student-Centered",
    language: req.language,
    openingAffirmation:
      "I am calm, prepared, and genuinely excited to help my learners grow today. Every pause is a chance to breathe and smile.",
    phases,
    materialsChecklist: [
      { id: createId("mc"), label: "Lesson Plan printed copy (for observer / panel)", checked: false },
      { id: createId("mc"), label: "Slide Deck exported (PPTX + PDF backup)", checked: false },
      { id: createId("mc"), label: "Whiteboard markers, eraser & tape", checked: false },
      { id: createId("mc"), label: "Activity task cards / visual aids", checked: false },
      { id: createId("mc"), label: "Timer on phone (set to Do Not Disturb!)", checked: false },
      { id: createId("mc"), label: "Attendance sheet, stickers or small praise tokens", checked: false },
    ],
    rubricFocus: [
      "Mastery of Subject Matter & Accuracy",
      "Learner Engagement & Inclusive Questioning",
      "Clarity of Voice, Pacing & Time Management",
      "Visual Aids & Seamless Slide Transitions",
      "Classroom Warmth, Professionalism & Values Integration",
    ],
    closingReflection:
      "Note one moment where learners lit up and one timing tweak to remember for your next teaching demo.",
  };
}

export function generateOfflineRefinedItems(req: RefineSectionRequest): string[] {
  const hint = req.instruction.trim().toLowerCase();
  if (hint.includes("game") || hint.includes("fun") || hint.includes("interactive")) {
    return [
      `Quick Game ("Turio Relay"): Learners race in pairs to match 3 clues about ${req.topic}.`,
      ...req.currentItems.slice(0, 2),
      `Award star stickers or lively applause for teamwork and creative answers!`,
    ];
  }
  if (hint.includes("simple") || hint.includes("short") || hint.includes("concise")) {
    return req.currentItems.map((item) => item.split(".")[0].trim() + ".");
  }
  if (hint.includes("filipino") || hint.includes("tagalog")) {
    return req.currentItems.map((item, i) => `Hakbang ${i + 1}: ${item} (Iakma sa malinaw na wikang Filipino para sa ${req.gradeLevel}.)`);
  }
  return [
    ...req.currentItems,
    `Enhanced note (${req.instruction || "added scaffolding"}): Check understanding gently with a pair-share before moving forward on ${req.topic}.`,
  ];
}
