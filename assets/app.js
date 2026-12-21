/* Hope Anchored in Christ — single-page app.
   Data is NOT inlined: every collection is fetched at runtime from content/*.json
   (same-origin, relative paths), so editing the JSON — via /admin or by hand —
   updates the site. */
(function () {
  "use strict";

  var COLLECTIONS = [
    { id: "timeline", label: "Biblical Timeline", file: "content/timeline.json", primary: "Title",
      blurb: "The whole story, era by era, from Creation to the Early Church.",
      filters: [{ label: "Era", field: "Era" }], meta: ["DateApprox", "Era"] },
    { id: "books", label: "Books of the Bible", file: "content/books.json", primary: "Book",
      blurb: "All 66 books: author, date, theme, outline, and context.",
      filters: [{ label: "Testament", field: "Testament" }, { label: "Era", field: "TimelineEra" }, { label: "Category", field: "Category" }],
      meta: ["Testament", "Category", "DateApprox"] },
    { id: "questions", label: "Questions and Answers", file: "content/questions.json", primary: "Question",
      blurb: "Searchable Bible Q&A — short answers and full studies.",
      filters: [{ label: "Category", field: "Category" }, { label: "Subcategory", field: "Subcategory" }, { label: "Book", field: "RelatedBook" }, { label: "Era", field: "TimelineEra" }], meta: ["Category", "Subcategory"] },
    { id: "people", label: "Biblical People", file: "content/people.json", primary: "Name",
      blurb: "Every major person of Scripture, from Adam to the apostles.",
      filters: [{ label: "Testament", field: "Testament" }, { label: "Era", field: "TimelineEra" }, { label: "Book", field: "RelatedBooks" }, { label: "Place", field: "Places" }],
      meta: ["Role", "Testament"] },
    { id: "finds", label: "Ancient Discoveries", file: "content/finds.json", primary: "FindName",
      blurb: "Archaeological finds that illuminate the Bible.",
      filters: [{ label: "Era", field: "TimelineEra" }, { label: "Evidence", field: "EvidenceClass" }, { label: "Book", field: "RelatedBooks" }], meta: ["DiscoveryLocation", "ArtifactDate"] },
    { id: "places", label: "Biblical Places", file: "content/places.json", primary: "Name",
      blurb: "Where the story happened, and where those places are today.",
      filters: [{ label: "Testament", field: "Testament" }, { label: "Era", field: "TimelineEra" }, { label: "Book", field: "RelatedBooks" }],
      meta: ["ModernLocation", "Testament"] },
    { id: "topics", label: "Topics and Themes", file: "content/topics.json", primary: "Topic",
      blurb: "Central topics and the great themes woven through Scripture, linking passages, people, doctrines, and questions.",
      filters: [{ label: "Category", field: "Category" }, { label: "Book", field: "RelatedBooks" }], meta: ["Category"] },
    { id: "doctrines", label: "Theology and Doctrine", file: "content/doctrines.json", primary: "Doctrine",
      blurb: "What Christians believe, with biblical support and history." },
    { id: "heresies", label: "Heretical Teachings", file: "content/heresies.json", primary: "Heresy",
      blurb: "False teachings answered, with the Christian response.",
      filters: [{ label: "Doctrine", field: "RelatedDoctrines" }],
      meta: ["Founder"] },
    { id: "wordstudies", label: "Word Studies", file: "content/wordstudies.json", primary: "Transliteration",
      blurb: "Hebrew and Greek words, with Strong's numbers and meaning.",
      filters: [{ label: "Language", field: "Language" }], meta: ["Language", "StrongsNumber", "PartOfSpeech"] },
    { id: "prophecies", label: "Biblical Prophecies", file: "content/prophecies.json", primary: "Prophecy",
      blurb: "What was foretold, how it was fulfilled — marked honestly.",
      filters: [{ label: "Status", field: "FulfillmentStatus" }, { label: "Era", field: "TimelineEra" }, { label: "Prophet", field: "Prophet" }, { label: "Book", field: "RelatedBooks" }],
      meta: ["Prophet", "DateApprox"] },
    { id: "typology", label: "Foreshadows of Christ", file: "content/typology.json", primary: "Type",
      blurb: "Old Testament shadows fulfilled in Christ.",
      filters: [{ label: "Category", field: "Category" }, { label: "Book", field: "RelatedBooks" }] },
    { id: "fallacies", label: "Logical Fallacies", file: "content/fallacies.json", primary: "Fallacy",
      blurb: "Spot bad reasoning in faith discussions — and answer graciously.",
      filters: [{ label: "Category", field: "Category" }] },
    { id: "courses", label: "Courses", file: "content/courses.json", primary: "Course",
      blurb: "Guided studies, from Foundations of Faith to Hebrew and Greek.",
      filters: [{ label: "Level", field: "Level" }, { label: "Duration", field: "Duration" }], meta: ["Level", "Duration"] },
    { id: "quizzes", label: "Quizzes", file: "content/quizzes.json", primary: "Question",
    blurb: "Test what you've learned — every answer teaches.", special: "quizzes" },
  { id: "hymns", label: "Hymns", file: "content/hymns.json", primary: "Hymn",
    blurb: "Great hymns and the stories behind them — how each song was born.",
    filters: [{ label: "Book", field: "RelatedBooks" }, { label: "Topic", field: "RelatedTopics" }],
    meta: ["Author", "Year"] },
  { id: "nature", label: "Nature & Creation", file: "content/nature.json", primary: "Name",
    blurb: "Birds, plants, and animals that point to the Creator — with photos from Lorraine.",
    meta: ["Category"] },
  { id: "apologetics", label: "Defend your faith", file: "content/apologetics.json", primary: "Argument",
    blurb: "Why Christianity best explains reality — the cumulative case from philosophy, science, history, and experience.",
    filters: [{ label: "Category", field: "Category" }, { label: "Event", field: "RelatedEvents" }], meta: ["Category"] },
  { id: "objections", label: "Objections & Answers", file: "content/objections.json", primary: "Objection",
    blurb: "Honest objections from atheists, Muslims, Jews, and others — stated fairly and answered with grace and truth.",
    filters: [{ label: "Category", field: "Category" }, { label: "Worldview", field: "Worldview" }], meta: ["Category", "Worldview"] },
  { id: "perspectives", label: "Professional Perspectives on Biblical Evidence", file: "content/perspectives.json", primary: "Profession",
    blurb: "How journalists, detectives, doctors, and other professionals shed light on the truth of the Bible.",
    meta: ["Exemplar"] },
  { id: "heritage", label: "Christian Heritage", file: "content/heritage.json", primary: "Name",
    blurb: "Writings, commentaries, church history, and the men and women whose testimonies shaped Christianity.",
    filters: [{ label: "Type", field: "Type" }], meta: ["Type", "Era"] },
  { id: "politics", label: "Faith & Politics", file: "content/politics.json", primary: "Issue",
    blurb: "Political issues and current events — and how to respond to them biblically." },
  { id: "socialmedia", label: "Social Media Responses", file: "content/socialmedia.json", primary: "Post",
    blurb: "Viral posts, trends, and hot takes from TikTok, X, Facebook, Instagram, and beyond — addressed with grace and truth.",
    filters: [{ label: "Platform", field: "Platform" }], meta: ["Platform"] },
  { id: "stories", label: "Biblical Stories & Events", file: "content/stories.json", primary: "Story",
    blurb: "Beloved Bible stories and events retold in detail — with the people, the meaning, and what they mean for us today.",
    filters: [{ label: "Testament", field: "Testament" }, { label: "Era", field: "TimelineEra" }, { label: "Book", field: "RelatedBooks" }], meta: ["Testament"] },
  { id: "hermeneutics", label: "Biblical Hermeneutics", file: "content/hermeneutics.json", primary: "Principle",
    blurb: "How to interpret Scripture rightly — context, literary genres, literary devices, and principles for handling God's Word with care.",
    filters: [{ label: "Category", field: "Category" }], meta: ["Category"] },
  { id: "jewishculture", label: "Jewish Cultural Backgrounds", file: "content/jewishculture.json", primary: "Topic",
    blurb: "Jewish culture, feasts, and traditions \u2014 and how each one points to Jesus the Messiah.",
    filters: [{ label: "Category", field: "Category" }], meta: ["Category"] },
  { id: "studyguides", label: "Bible Study Guides", file: "content/studyguides.json", primary: "Guide",
    blurb: "Step-by-step guides for studying a book, a topic, a person, or a passage — with questions and application for every study.",
    filters: [{ label: "Category", field: "Category" }], meta: ["Category"] },
  { id: "civilizations", label: "Ancient Civilizations", file: "content/civilizations.json", primary: "Civilization",
    blurb: "The empires and peoples around Israel — Egypt, Assyria, Babylon, Persia, Greece, Rome, and their neighbors — and how each one touches the Bible story.",
    filters: [{ label: "Region", field: "Region" }], meta: ["Region"] },
  { id: "peoples", label: "People Groups", file: "content/peoples.json", primary: "PeopleGroup",
    blurb: "The tribes, peoples, ethnic groups, and factions of the Bible — from the twelve tribes of Israel to the nations around them — and how each one touches the Bible story.",
    filters: [{ label: "Region", field: "Region" }], meta: ["Region"] },
  { id: "manuscripts", label: "Dead Sea Scrolls Manuscripts", file: "content/manuscripts.json", primary: "Manuscript",
    blurb: "Qumran manuscripts of the Bible — the best-preserved copy of each book, with its cave, date, language, material, and the passages that actually survive. Search by book, cave, period, language, or completeness.",
    filters: [{ label: "Book", field: "Work" }, { label: "Cave", field: "Cave" }, { label: "Period", field: "Period" }, { label: "Language", field: "Language" }, { label: "Category", field: "Category" }, { label: "Completeness", field: "Completeness" }, { label: "Script", field: "Script" }], meta: ["ManuscriptID", "Cave", "DateApprox"] },
    { id: "god", label: "Who Is God?", file: "content/god.json", primary: "Name",
      blurb: "The names, titles, attributes, roles, and actions of God — who he is, what he is called, and what he does.",
      filters: [{ label: "Category", field: "Category" }, { label: "Subject", field: "Subject" }], meta: ["Category", "Subject"] },
    { id: "promises", label: "Promises of God", file: "content/promises.json", primary: "Title",
      blurb: "Every promise of God in Scripture — what he pledged, on what condition, and where it was fulfilled.",
      filters: [{ label: "Covenant", field: "Covenant" }, { label: "Book", field: "RelatedBooks" }] },
    { id: "identity", label: "Identity in Christ", file: "content/identity.json", primary: "Title",
      blurb: "Who you are in Christ — and what changes because of it.",
      filters: [] },
    { id: "journeys", label: "Journeys", file: "content/journeys.json", primary: "Journey",
      blurb: "The roads of the Bible — every journey of God's people, from Abraham's call to Paul's voyage to Rome, traced stop by stop through Scripture.",
      filters: [], meta: ["FromPlace", "ToPlace"] },
    { id: "laws", label: "Biblical Laws and Commands", file: "content/laws.json", primary: "Command",
      blurb: "God\u2019s laws and commands, organised by kind — moral laws for all time, civil laws for Israel as a nation, ceremonial laws foreshadowing Christ, and specific commands given to particular people for particular purposes. Use the filters to ask: whom did God command, why, for how long, and does it apply today?",
      filters: [{ label: "Kind of Command", field: "Category" }, { label: "Subcategory", field: "Subcategory" }, { label: "Applies Today?", field: "AppliesToday" }, { label: "Period", field: "Period" }, { label: "Book", field: "RelatedBooks" }] },
    { id: "difficultpassages", label: "Difficult Passages & Supposed Contradictions", file: "content/difficultpassages.json", primary: "Passage",
      blurb: "The hard passages — apparent contradictions, troubling commands, and verses readers stumble on — stated fairly, explained side by side, and assessed honestly.",
      filters: [{ label: "Book", field: "RelatedBooks" }, { label: "Topic", field: "RelatedTopics" }], meta: ["Reference"] },
    { id: "sayings", label: "Sayings That Aren't in the Bible", file: "content/sayings.json", primary: "Saying",
      blurb: "Slogans and sayings people quote as Bible — and what Scripture actually says.",
      filters: [{ label: "Book", field: "RelatedBooks" }, { label: "Topic", field: "RelatedTopics" }], meta: ["ClosestVerse"] },
    { id: "contextual-framework", label: "The Contextual Apologetics Framework", file: "content/contextual-framework.json", primary: "Topic",
      blurb: "The worksheet, the biblical examples, and a worked example — how to prepare for a conversation about faith." },
    { id: "contextual-epistemology", label: "Apologetics by Epistemological Perspective", file: "content/contextual-epistemology.json", primary: "Belief",
      blurb: "What lies behind the things people say about evidence, and how to explore it together." },
    { id: "contextual-disciplines", label: "Apologetics by Discipline and Profession", file: "content/contextual-disciplines.json", primary: "Discipline",
      blurb: "Where to begin a conversation about God with an engineer, a doctor, a farmer, an artist — starting from what they already know." },
    { id: "contextual-thinking", label: "Apologetics by Thinking Style", file: "content/contextual-thinking.json", primary: "Style",
      blurb: "Analytical, visual, narrative, practical — how a person's mind works, and where to begin so the truth lands." },
    { id: "contextual-worldviews", label: "Apologetics by Worldview", file: "content/contextual-worldviews.json", primary: "Worldview",
      blurb: "What each view assumes, what it explains well, and where it struggles to explain the world we actually live in." },
    { id: "contextual-experiences", label: "Apologetics by Personal Experience", file: "content/contextual-experiences.json", primary: "Experience",
      blurb: "Loss, betrayal, unanswered prayer — how life's hard seasons shape what a person can hear, and how to respond with care." },
    { id: "contextual-values", label: "Apologetics by Values and Interests", file: "content/contextual-values.json", primary: "Value",
      blurb: "Truth, justice, nature, family — beginning from what a person already loves, and following it to its source." },
    { id: "contextual-objections", label: "Apologetics by Type of Objection", file: "content/contextual-objections.json", primary: "Type",
      blurb: "Intellectual, moral, historical, emotional — the kinds of objections people raise, and how to answer each kind well." },
    { id: "contextual-politics", label: "Apologetics by Political View", file: "content/contextual-politics.json", primary: "PoliticalView",
      blurb: "Conservative, progressive, libertarian, apolitical — beginning from what a person cares about in public life, without reducing Jesus to a platform." },
    { id: "contextual-religions", label: "Apologetics by Religious Background", file: "content/contextual-religions.json", primary: "ReligiousBackground",
      blurb: "Catholic, Muslim, Jewish, Mormon, none — common ground, honest differences, and where to begin with each background." },
    { id: "contextual-lifestage", label: "Apologetics by Stage of Life", file: "content/contextual-lifestage.json", primary: "LifeStage",
      blurb: "Student, new parent, midlife, retired, grieving — how a season of life shapes what a person can hear." },
    { id: "contextual-openness", label: "Apologetics by Openness", file: "content/contextual-openness.json", primary: "Openness",
      blurb: "Curious, guarded, hostile, hurting, indifferent — reading a person's posture, and knowing when to speak and when to wait." },
    { id: "contextual-relationship", label: "Apologetics by Relationship", file: "content/contextual-relationship.json", primary: "Relationship",
      blurb: "Spouse, adult child, coworker, neighbor, stranger online — the long game of witness with the people closest to you." },
    { id: "contextual-influences", label: "Apologetics by Influence", file: "content/contextual-influences.json", primary: "Influence",
      blurb: "Social media, podcasts, church hurt, upbringing — what shaped their beliefs, and how to begin there." },
    { id: "contextual-generation", label: "Apologetics by Generation", file: "content/contextual-generation.json", primary: "Generation",
      blurb: "Gen Z to the Silent Generation — what shaped each generation, and where to begin with each." },
    { id: "contextual-culture", label: "Apologetics by Culture and Community", file: "content/contextual-culture.json", primary: "Culture",
      blurb: "Rural, urban, immigrant, military, campus — how a person's community shapes what they can hear." },
    { id: "contextual-personality", label: "Apologetics by Personality", file: "content/contextual-personality.json", primary: "Personality",
      blurb: "Introvert, analytical, creative, stoic, peacemaker — personality shapes how truth is heard, not whether it is true." },
    { id: "lessons-creation", label: "Lessons from Creation", file: "content/lessons-creation.json", primary: "Subject",
      blurb: "The ant, the eagle, the mustard seed, the vine — animals, insects, and the created order as God\u2019s picture-book of practical principles worth following." },
    { id: "contextual-stories", label: "Truths Through Stories", file: "content/contextual-stories.json", primary: "Title",
      blurb: "Biblical parables, pictures from Scripture, and the stories Christians tell to make a truth click — each one marked for what it is.",
      filters: [{ label: "Kind", field: "Kind" }, { label: "Source", field: "Source" }], meta: ["Kind", "Source"] },
    { id: "truth-logic", label: "Truth, Logic & Critical Thinking", file: "content/truth-logic.json", primary: "Topic",
      blurb: "How to think, not merely what to think — truth, logic, evidence, and the reasoning errors everyone makes." },
    { id: "misconceptions", label: "Misconceptions About God", file: "content/misconceptions.json", primary: "Misconception",
      blurb: "Inaccurate portrayals of God, examined against Scripture — who he actually is, not who we imagine." },
    { id: "influence", label: "How Christianity Changed the World", file: "content/influence.json", primary: "Domain",
      blurb: "Hospitals, universities, abolition, charity — Christianity's influence on civilization, with the honest notes kept in." },
    { id: "testimonies", label: "Testimonies", file: "content/testimonies.json", primary: "Person",
      blurb: "Journeys to faith across twenty centuries — seekers, skeptics, and saints, and the turning points that changed them.",
      filters: [{ label: "Era", field: "Era" }], meta: ["Era"] },
    { id: "ethics", label: "Biblical Morality & Ethics", file: "content/ethics.json", primary: "Topic",
      blurb: "Life, family, justice, war, technology, money — moral questions examined from Scripture.",
      filters: [{ label: "Category", field: "Category" }], meta: ["Category"] },
    { id: "suffering", label: "Understanding Evil & Suffering", file: "content/suffering.json", primary: "Topic",
      blurb: "Philosophical answers and pastoral comfort, kept separate — for the mind that questions and the heart that grieves.",
      filters: [{ label: "Kind", field: "Kind" }], meta: ["Kind"] },
    { id: "symbolism", label: "Christian Symbolism", file: "content/symbolism.json", primary: "Symbol",
      blurb: "The cross, the fish, the anchor, the lamb — the meaning, history, and theology of Christian symbols." },
    { id: "parenting", label: "Christian Parenting & Education", file: "content/parenting.json", primary: "Topic",
      blurb: "Preparing children intellectually and spiritually — apologetics, character, discussion, and delight in Scripture." },
];
  var REL_FIELDS = ["RelatedBooks", "RelatedPeople", "RelatedEvents", "RelatedTopics",
    "ExampleObjections", "RelatedPerspective",
    "RelatedDoctrines", "RelatedQuestions", "RelatedFinds", "RelatedBook",
    "KeyPersons", "KeyPeople", "BibleBooks", "Places", "Events",
    "KeyScriptures", "KeyPassages", "KeyVerses", "ScriptureReference",
    "ScriptureIlluminated", "BibleReferences", "Tags", "Themes", "Place", "Prophet", "Course",
    "RelatedStories", "Travelers", "FromPlace", "ToPlace", "Stages", "KeyMembers"];
  /* Bible book study sections (Genesis page): full markdown sections
     rendered as expandable <details> blocks below the overview. The
     section titles come from STUDY_LABELS; nothing here is hand-listed
     per book, so the same rendering works if another book gains study
     sections later. */
  var STUDY_FIELDS = ["StudyOverview", "StudyAuthorship", "StudyHistoricalBackground",
    "StudyCulturalContext", "StudyLiteraryStructure", "StudyChapterByChapter",
    "StudyMajorThemes", "StudyTheologyDoctrine", "StudyChristMessianic",
    "StudyProphecyFulfillment", "StudyPeopleGenealogies", "StudyGeographyMaps",
    "StudyArchaeology", "StudyLanguages", "StudyManuscriptsCanon", "StudyApologetics",
    "StudyCrossReferences", "StudyJewishBackground", "StudyEthicsApplication",
    "StudyResourcesActivities", "StudyQuizzesTrivia", "StudyImportantVerses",
    "StudyEventsChronology", "StudyCovenantsLaws", "StudyMiraclesParables",
    "StudySymbolism", "StudyInterpretations", "StudyMisconceptions",
    "StudyQuestionsAnswers", "StudyChurchHistory", "StudyTranslations",
    "StudyRelatedPosts", "StudySources", "StudyTakeaways"];
  var STUDY_LABELS = {
    "StudyOverview": "Basic Book Information & Overview",
    "StudyAuthorship": "Authorship & Composition",
    "StudyHistoricalBackground": "Historical Background",
    "StudyCulturalContext": "Cultural & Religious Context",
    "StudyLiteraryStructure": "Literary Structure & Book Outline",
    "StudyChapterByChapter": "Chapter-by-Chapter Studies",
    "StudyMajorThemes": "Major Themes",
    "StudyTheologyDoctrine": "Theology & Doctrine",
    "StudyChristMessianic": "Jesus Christ & Messianic Connections",
    "StudyProphecyFulfillment": "Biblical Prophecy & Fulfillment",
    "StudyPeopleGenealogies": "Biblical People & Genealogies",
    "StudyGeographyMaps": "Biblical Geography & Maps",
    "StudyArchaeology": "Archaeology & Historical Evidence",
    "StudyLanguages": "Original Languages & Word Studies",
    "StudyManuscriptsCanon": "Ancient Manuscripts, Textual Criticism & Canon",
    "StudyApologetics": "Apologetics & Difficult Bible Passages",
    "StudyCrossReferences": "Cross-References & Biblical Connections",
    "StudyJewishBackground": "Jewish Background & Interpretation",
    "StudyEthicsApplication": "Ethics & Practical Application",
    "StudyResourcesActivities": "Bible Study Resources & Interactive Activities",
    "StudyQuizzesTrivia": "Bible Quizzes & Trivia",
    "StudyImportantVerses": "Important Bible Verses",
    "StudyEventsChronology": "Biblical Events & Chronology",
    "StudyCovenantsLaws": "Covenants, Laws & Commandments",
    "StudyMiraclesParables": "Miracles, Parables & Teachings",
    "StudySymbolism": "Symbolism, Imagery & Literary Devices",
    "StudyInterpretations": "Historical & Theological Interpretations",
    "StudyMisconceptions": "Common Misconceptions & Misinterpretations",
    "StudyQuestionsAnswers": "Questions & Answers",
    "StudyChurchHistory": "Christian Church History & Historical Reception",
    "StudyTranslations": "Bible Translation Comparisons",
    "StudyRelatedPosts": "Related Blog Posts & Articles",
    "StudySources": "Scholarly Sources, References & Further Reading",
    "StudyTakeaways": "Key Takeaways & Book Summary"
  };
  var SNIPPET_FIELDS = ["Summary", "Description", "Story", "Definition", "ShortAnswer",
    "ProphecySummary", "Explanation", "BiblicalUsage", "Beliefs", "Meaning", "Promise",
    "Content", "ApologeticConnections", "HowTheyThink", "CoreAssumptions",
    "WhatItCanMean", "WhyItMatters", "WhatItSoundsLike", "Overview",
    "WhyPeopleThinkIt", "ObjectionSummary", "TheQuestion", "Purpose"];
  var SKIP_FIELDS = ["Slug", "Maps", "Image", "ImageCredit", "ImageSource", "PanelImage", "PanelImageCredit"];
  var VERIF_FIELDS = ["VerificationStatus", "Sources", "LastReviewed"];
  /* Blog-style detail pages (v304): prose fields read as article sections
     (first one is the lead paragraph, the rest get a heading); the rest
     land in a compact "Details" block. Fields in neither list are prose
     when their value is long (>150 chars), meta when short. */
  var PROSE_FIELDS = ["Summary", "KeyStory", "LifeLesson", "Purpose", "Function",
    "Application", "Commandment", "Description", "Explanation", "Explanations",
    "Discussion", "Retelling", "Themes", "DetailedAnswer", "ShortAnswer",
    "SiteAssessment", "Argument", "Response", "ObjectionSummary", "BiblicalResponse",
    "BiblicalInsight", "BiblicalSignificance", "BiblicalContext", "BiblicalSupport",
    "BiblicalPrinciples", "BiblicalUsage", "TheologicalSignificance", "Definition",
    "Meaning", "Significance", "History", "HistoricalContext", "HistoricalDevelopment",
    "HistoricalEvidence", "CulturalBackground", "JewishBackground", "PointsToChrist",
    "Fulfillment", "Condition", "Covenant", "Promise", "Prophecy", "ProphecySummary",
    "Testimony", "Contribution", "HowToApply", "HowToRespond", "CommonMistake",
    "CommonObjections", "Controversy", "Interpretations", "Example",
    "FaithDiscussionExample", "LifeApplication", "PracticalChange", "CreationReflection",
    "Habitat", "Beliefs", "Practices", "Culture", "Worldview", "Issue", "Doctrine",
    "Guide", "Method", "Principle", "Pitfalls", "Story", "Outline", "BiblicalConnection",
    "ArchaeologicalFinds", "ScriptureIlluminated", "Question", "Lessons", "Steps",
    "Questions", "PostSummary", "WhatItMeans", "WhatTheBibleSays",
    "WhyItMatters", "WhyPeopleThinkIt", "WhatScriptureShows", "Overview",
    "HowChristianityDroveIt", "Evidence", "HonestNote", "TurningPoint",
    "Limitations", "Truth", "Misunderstanding", "GodsCharacter",
    "TheQuestion", "Theology", "HowToUse"];
  var META_FIELDS = ["RelatedBooks", "RelatedBook", "RelatedPeople", "RelatedTopics",
    "ExampleObjections", "RelatedPerspective",
    "RelatedEvents", "RelatedFinds", "RelatedDoctrines", "RelatedQuestions",
    "RelatedStories", "RelatedPlaces", "KeyVerses", "KeyPassages", "KeyScriptures",
    "ScriptureReference", "Scripture", "Reference", "Places", "KeyPeople", "KeyPersons",
    "KeyTopics", "KeyPoints", "Tags", "altNames", "AlternativeNames", "AlsoCalled",
    "Category", "Duration", "AlsoIs", "Audience", "AppliesToday", "Testament", "testament", "TimelineEra", "Role", "Type",
    "Status", "Era", "Language", "PartOfSpeech", "StrongsNumber", "Subcategory",
    "EvidenceClass", "FulfillmentStatus", "Form", "Group", "Level", "Origin", "Region",
    "Period", "TimePeriod", "Subject", "Book", "Course", "Quiz", "ReadingTitle",
    "ReadingLink", "BlogPostLink", "LeonLevyLink", "BibleBooks", "BibleReferences",
    "FulfillmentPassage", "FulfillmentScriptures", "OldTestamentPassage",
    "PreservedPassages", "ScriptureExample", "OptionA", "OptionB", "OptionC",
    "OptionD", "CorrectAnswer", "Topic", "Title", "Post", "Platform", "KeyTheme",
    "KeyWork", "KeyWorks", "Profession", "Exemplar", "Founder", "Civilization",
    "Travelers", "FromPlace", "ToPlace", "Journey", "Stages", "MetaDescription",
    "SEOTitle", "LastUpdated", "Prophet", "OriginalLanguage", "ArtifactDate",
    "DateDiscovered", "DiscoveryLocation", "HistoricalPeriod", "CurrentLocation",
    "Location", "Work", "source", "sourceId", "sourceUrl", "pleiadesId", "pleiadesUrl",
    "placeSlug", "placeName", "placeIndex", "lat", "lon", "modernName",
    "modernLocation", "category", "periods", "journeys", "DateApprox", "ManuscriptID",
    "manuscriptId", "manuscriptName", "dateMin", "dateMax", "ClosestVerse",
    "Source", "Domain", "Person", "Misconception", "RelatedFigure", "Kind", "Symbol"];
  function isProseField(field, v) {
    if (META_FIELDS.indexOf(field) !== -1) return false;
    if (PROSE_FIELDS.indexOf(field) !== -1) return true;
    return String(v).length > 150;
  }

  var data = {};      // collection id -> array of rows
  var posts = [];     // blog manifest
  var maps = {};      // map id -> {title, file, credit, source}
  var explorePage = {}; // editable Explore page text (content/pages/explore.json)
  var petStories = [];  // storybook shelf: pet stories (content/petstories.json)
  var childStories = []; // storybook shelf: children's stories (content/childrenstories.json)
  var galleryItems = []; // art gallery (content/gallery.json)
  var genealogyData = null; // Biblical Genealogies (content/genealogy.json)
  var lookupDates = []; // DSS passage-lookup dates (content/dss_lookup_dates.json)
  var atlasItems = []; // biblical atlas (content/atlas.json)
  var havenbrookData = null; // Havenbrook Chronicles (content/havenbrook.json); app-only fiction, NOT a collection
  var webtoonsData = null; // Havenbrook webtoon scripts (content/webtoons.json); words separate from panel artwork
  var journeyRoadPaths = null; // road-following journey paths (content/journey_road_paths.json); null = fall back to v190 straight segments
  var ASSET_V = "436";  // bump when site code or content changes, so browsers fetch fresh copies
  var linkIndex = {}; // exact value -> {coll, idx}
  var linkIndexByColl = {}; // coll id -> exact value -> {coll, idx}
  // A related field's home collection: a RelatedEvents token that matches a
  // story title must land on the story page, not on a timeline/topic page
  // that happens to share the name and comes first in COLLECTIONS order.
  var FIELD_HOME = { RelatedBooks: "books", RelatedBook: "books", BibleBooks: "books",
    RelatedPeople: "people", KeyPeople: "people", KeyPersons: "people", Prophet: "people",
    RelatedEvents: "stories", Events: "stories", RelatedTopics: "topics", Themes: "topics",
    RelatedDoctrines: "doctrines", RelatedQuestions: "questions", RelatedFinds: "finds",
    Places: "places", Place: "places", Course: "courses", RelatedStories: "stories",
    Travelers: "people", FromPlace: "places", ToPlace: "places", Stages: "places",
    KeyMembers: "people", ExampleObjections: "objections",
    RelatedPerspective: "perspectives" };
  var app = document.getElementById("app");

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  // Blog dates: the editor stores full timestamps (2026-10-25T15:00:00.000-05:00)
  // but the blog displays plain dates like the older posts, so trim to YYYY-MM-DD.
  function shortDate(s) {
    s = String(s == null ? "" : s);
    return s.length > 10 ? s.slice(0, 10) : s;
  }
  // Instant blog posts: the editor commits straight to main, but the built
  // posts.json only refreshes after the site rebuild, so a new post used to
  // take minutes to appear. Instead the blog lists posts live from the repo:
  // the GitHub contents API shows the post seconds after publishing, and the
  // body is read from raw.githubusercontent.com, which also updates in
  // seconds — no rebuild or page deploy needed. If GitHub is unreachable
  // (or rate-limited), the built posts.json is used as before.
  function parsePostFrontmatter(text, file) {
    var meta = {};
    var m = text.match(/^---\s*([\s\S]*?)\n---/);
    if (m) {
      var lastKey = null;
      m[1].split("\n").forEach(function (line) {
        /* YAML folds an indented continuation line into the previous
           value (the Testing post's scripture wraps this way); without
           this the value is cut off at the wrap point. */
        if (/^\s/.test(line) && lastKey) { meta[lastKey] += " " + line.trim(); return; }
        var i = line.indexOf(":");
        if (i > 0) {
          var val = line.slice(i + 1).trim();
          if ((val.charAt(0) === '"' && val.slice(-1) === '"') || (val.charAt(0) === "'" && val.slice(-1) === "'")) val = val.slice(1, -1);
          lastKey = line.slice(0, i).trim();
          meta[lastKey] = val;
        }
      });
    }
    var slug = file.split("/").pop().replace(/\.md$/, "");
    return { slug: slug, title: meta.title || slug, date: meta.date || "", category: meta.category || "", scripture: meta.scripture || "", series: meta.series || "", part: meta.part || "", file: file };
  }
  function loadPostsFromGithub() {
    return fetch("https://api.github.com/repos/Flash1095/hope-anchored-in-christ/contents/content/posts?ref=main", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("github posts list");
      return r.json();
    }).then(function (items) {
      var files = items.filter(function (it) { return it.type === "file" && /\.md$/.test(it.name); });
      return Promise.all(files.map(function (it) {
        return fetch(it.download_url, { cache: "no-store" }).then(function (r) {
          if (!r.ok) throw new Error("github post file");
          return r.text();
        }).then(function (text) {
          var p = parsePostFrontmatter(text, "content/posts/" + it.name);
          p.raw = it.download_url;
          return p;
        });
      }));
    }).then(function (list) {
      list.sort(function (a, b) { return (b.date || "") < (a.date || "") ? -1 : ((b.date || "") > (a.date || "") ? 1 : 0); });
      return list;
    });
  }
  function label(field) {
    if (field === "Places") return "Related Places";
    if (field === "Place") return "Related Place";
    if (field === "GodsCharacter") return "God's Character";
    if (field === "ViewOfReality") return "View of Reality";
    if (field === "HowToRespond") return "How to Respond";
    if (STUDY_LABELS[field]) return STUDY_LABELS[field];
    return field.replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/^./, function (c) { return c.toUpperCase(); });
  }
  function coll(id) { return COLLECTIONS.filter(function (c) { return c.id === id; })[0]; }
  function val(row, field) {
    var v = row[field];
    if (v == null) return "";
    if (Array.isArray(v)) return v.join("; ");
    return String(v);
  }
  function isEmpty(v) { return v == null || String(v).trim() === ""; }
  function splitList(v) {
    return String(v).split(";").map(function (t) { return t.trim(); }).filter(Boolean);
  }
  function snippet(row) {
    for (var i = 0; i < SNIPPET_FIELDS.length; i++) {
      var v = val(row, SNIPPET_FIELDS[i]);
      if (!isEmpty(v)) return v.length > 170 ? v.slice(0, 170).replace(/\s+\S*$/, "") + "…" : v;
    }
    return "";
  }
  function statusClass(status) {
    if (status === "Fulfilled") return "badge fulfilled";
    if (status === "Partially Fulfilled") return "badge partial";
    if (status === "Future") return "badge future";
    if (status === "Debated") return "badge debated";
    return "badge";
  }

  /* ---------- cross-link index ---------- */
  function buildLinkIndex() {
    COLLECTIONS.forEach(function (c) {
      (data[c.id] || []).forEach(function (row, idx) {
        var p = val(row, c.primary);
        if (!linkIndexByColl[c.id]) linkIndexByColl[c.id] = {};
        var put = function (key) {
          if (isEmpty(key)) return;
          if (!linkIndexByColl[c.id][key]) linkIndexByColl[c.id][key] = { coll: c.id, idx: idx, display: p };
          if (!linkIndexByColl[c.id][key.toLowerCase()]) linkIndexByColl[c.id][key.toLowerCase()] = { coll: c.id, idx: idx, display: p };
        };
        if (!isEmpty(p) && !linkIndex[p]) linkIndex[p] = { coll: c.id, idx: idx, display: p };
        put(p);
        if (c.id === "wordstudies") {
          var w = val(row, "Word");
          if (!isEmpty(w) && !linkIndex[w]) linkIndex[w] = { coll: c.id, idx: idx, display: p };
          put(w);
        }
        if (c.id === "questions") {
          // RelatedQuestions stores slugs in most collections, not titles.
          var s = val(row, "Slug");
          if (!isEmpty(s) && !linkIndex[s]) linkIndex[s] = { coll: c.id, idx: idx, display: p };
          put(s);
        }
      });
    });
    // Short-name aliases: a related token like "Augustine" should reach
    // "Augustine of Hippo". Only ever add an alias when exactly one entry
    // proposes it — ambiguous names (Peter, Saul, Joseph, Mary) stay plain
    // text rather than linking to the wrong person.
    var proposed = {};
    COLLECTIONS.forEach(function (c) {
      if (c.id === "quizzes") return;
      (data[c.id] || []).forEach(function (row) {
        var p = val(row, c.primary);
        if (isEmpty(p)) return;
        var cands = {};
        if (p.indexOf(",") !== -1) cands[p.split(",")[0].trim()] = true;
        if (p.indexOf(" of ") !== -1) cands[p.split(" of ")[0].trim()] = true;
        var words = p.replace(/,/g, "").split(/\s+/);
        if (words.length > 1) { cands[words[0]] = true; cands[words[words.length - 1]] = true; }
        // Lowercase form, so lowercase tags ("forgiveness", "trinity") reach
        // their topic/theme pages. Same uniqueness rule applies.
        cands[p.toLowerCase()] = true;
        Object.keys(cands).forEach(function (a) {
          if (a && a !== p && a.length > 1) {
            if (!proposed[a]) proposed[a] = {};
            proposed[a][p] = true;
          }
        });
      });
    });
    Object.keys(proposed).forEach(function (a) {
      var owners = Object.keys(proposed[a]);
      if (owners.length === 1 && !linkIndex[a]) linkIndex[a] = linkIndex[owners[0]];
    });
  }
  function linkifyField(field, value) {
    if (REL_FIELDS.indexOf(field) === -1) return esc(value);
    return splitList(value).map(function (token) {
      // The field's home collection first (a RelatedEvents token goes to its
      // story page even when a timeline/topic entry shares the name), then
      // the global index, then the lowercase alias for case-only variants.
      var home = FIELD_HOME[field];
      var homeIdx = home && linkIndexByColl[home];
      var hit = (homeIdx && (homeIdx[token] || homeIdx[token.toLowerCase()])) ||
        linkIndex[token] || linkIndex[token.toLowerCase()];
      if (hit) return '<a href="#/' + hit.coll + "/" + hit.idx + '">' + esc(hit.display || token) + "</a>";
      return esc(token);
    }).join("; ");
  }
  /* Scripture references (KeyVerses etc.) link into the Bible reader.
     One entry's references become one link per passage, derived from the
     text already on the entry — nothing is hand-linked per person. A part
     without its own book name inherits the previous part's book, so
     "Numbers 1:5; 7:30-35" links both passages, and a range like
     "Numbers 22-24" links to its first chapter. Anything unparseable
     stays plain text, never a broken link. */
  var SCRIPTURE_FIELDS = ["KeyVerses", "KeyPassages", "KeyScriptures", "ScriptureReference",
    "ScriptureIlluminated", "BibleReferences", "Scripture", "BiblicalSupport", "PreservedPassages", "FulfillmentScriptures"];
  function bibleBookByNameStart(text) {
    var low = text.toLowerCase();
    var books = BIBLE_BOOKS.slice().sort(function (a, b) { return b.name.length - a.name.length; });
    for (var i = 0; i < books.length; i++) {
      if (low.indexOf(books[i].name.toLowerCase()) === 0) {
        var after = text.charAt(books[i].name.length);
        if (after && /[A-Za-z]/.test(after)) continue;
        return { book: books[i], rest: text.slice(books[i].name.length).trim(), prefix: books[i].name };
      }
    }
    if (low.indexOf("psalm ") === 0) return { book: bookByName("Psalms"), rest: text.slice(6).trim(), prefix: "Psalm" };
    if (low.indexOf("song of songs ") === 0) return { book: bookByName("Song of Solomon"), rest: text.slice(14).trim(), prefix: "Song of Songs" };
    if (low.indexOf("song ") === 0) return { book: bookByName("Song of Solomon"), rest: text.slice(5).trim(), prefix: "Song" };
    return null;
  }
  function bookByName(name) {
    for (var i = 0; i < BIBLE_BOOKS.length; i++) if (BIBLE_BOOKS[i].name === name) return BIBLE_BOOKS[i];
    return null;
  }
  function linkifyScriptureRefs(value) {
    var lastBook = null;
    return String(value).split(";").map(function (part) {
      var p = part.trim();
      if (!p) return "";
      var found = bibleBookByNameStart(p);
      var book = found ? found.book : lastBook;
      var rest = found ? found.rest : p;
      if (found) lastBook = book;
      if (!book || !rest) return esc(p);
      var first = true;
      var lastChapter = null, lastHadVerse = false;
      return rest.split(",").map(function (item) {
        var it = item.trim();
        var label = (first && found) ? found.prefix + " " + it : it;
        first = false;
        var m = it.match(/^(\d+)(?::(\d+))?/);
        if (!m) return esc(label);
        var ch = +m[1];
        var verse = m[2] ? +m[2] : null;
        if (!m[2] && lastChapter !== null && lastHadVerse) {
          /* A bare number after a chapter:verse item continues that
             chapter's verses ("Numbers 13:22, 28, 33" = 13:22, 13:28,
             13:33), it does not start a new chapter. */
          verse = ch; ch = lastChapter;
        } else if (book.chapters === 1 && !m[2] && ch !== 1) {
          /* A single-chapter book cited by verse alone ("Jude 22"
             means Jude 1:22); without this, those references stayed
             plain. */
          verse = ch; ch = 1;
        }
        if (ch < 1 || ch > book.chapters) return esc(label);
        if (m[2]) { lastChapter = ch; lastHadVerse = true; }
        else if (verse !== null && lastChapter !== null && lastHadVerse) { /* verse continuation: chapter unchanged */ }
        else { lastChapter = ch; lastHadVerse = false; }
        var href = "#/bible/" + book.slug + "/" + ch + (verse ? "?v=" + verse : "");
        return '<a href="' + href + '">' + esc(label) + '</a>';
      }).join(", ");
    }).join("; ");
  }
  /* Prose scripture links, for long-form Response text only: finds a Bible
     book name followed by chapter:verse (with an optional range) and links
     it to the reader. Anything else stays plain text. The list-style
     linkifyScriptureRefs is NOT used here — it splits on ";" and would
     mangle prose. */
  var proseBooksCache = null;
  function proseBooks() {
    if (proseBooksCache) return proseBooksCache;
    var names = BIBLE_BOOKS.map(function (b) { return { name: b.name, book: b }; });
    names.push({ name: "Psalm", book: bookByName("Psalms") });
    names.push({ name: "Song of Songs", book: bookByName("Song of Solomon") });
    names.push({ name: "Song", book: bookByName("Song of Solomon") });
    names.sort(function (a, b) { return b.name.length - a.name.length; });
    proseBooksCache = names;
    return names;
  }
  function linkifyScriptureProse(text) {
    var books = proseBooks();
    var out = "", i = 0;
    while (i < text.length) {
      var matched = false;
      for (var k = 0; k < books.length; k++) {
        var nm = books[k].name;
        if (text.slice(i, i + nm.length).toLowerCase() !== nm.toLowerCase()) continue;
        var before = i === 0 ? "" : text[i - 1];
        if (before && /[A-Za-z0-9]/.test(before)) continue;
        var after = text[i + nm.length] || "";
        if (after && /[A-Za-z]/.test(after)) continue;
        var m = text.slice(i + nm.length).match(/^\s*(\d+):(\d+)(?:\s*[–—-]\s*(\d+)(?::(\d+))?)?/);
        if (!m) continue;
        var book = books[k].book;
        if (!book) continue;
        var ch = +m[1], vs = +m[2];
        if (ch < 1 || ch > book.chapters || vs < 1) continue;
        var label = text.slice(i, i + nm.length + m[0].length);
        out += '<a href="#/bible/' + book.slug + '/' + ch + '?v=' + vs + '">' + esc(label) + '</a>';
        i += nm.length + m[0].length;
        matched = true;
        break;
      }
      if (!matched) { out += esc(text[i]); i++; }
    }
    return out;
  }
  function linkifyUrls(html) {
    return html.split(/(<[^>]*>)/g).map(function (seg) {
      if (seg.charAt(0) === "<") return seg;
      return seg.replace(/https?:\/\/[^\s<>"']+/g, function (u) {
        var trail = "";
        while (u.length && ".,;:!?)".indexOf(u[u.length - 1]) !== -1) { trail = u[u.length - 1] + trail; u = u.slice(0, -1); }
        if (!u) return trail;
        return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>' + trail;
      });
    }).join("");
  }
  function renderValue(field, value) {
    if (field === "Lessons") {
      return "<ul>" + splitList(value).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    }
    if (field === "Steps") {
      return "<ol>" + splitList(value).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>";
    }
    if (field === "Questions") {
      return "<ul>" + splitList(value).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    }
    if (SCRIPTURE_FIELDS.indexOf(field) !== -1) {
      return '<span class="related">' + linkifyScriptureRefs(value) + "</span>";
    }
    if (REL_FIELDS.indexOf(field) !== -1) {
      return '<span class="related">' + linkifyField(field, value) + "</span>";
    }
    if (field === "Sources") {
      return splitList(value).map(function (u) {
        return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + "</a>";
      }).join("<br>");
    }
    if (field === "LeonLevyLink") {
      return '<a href="' + esc(value) + '" target="_blank" rel="noopener">View in the Leon Levy Dead Sea Scrolls Digital Library</a>';
    }
    if (field === "Response") {
      return value.split(/\n\s*\n/).filter(function (p) { return p.trim() !== ""; }).map(function (para) {
        return "<p>" + linkifyUrls(linkifyScriptureProse(para)).replace(/\n/g, "<br>") + "</p>";
      }).join("");
    }
    if (field === "DetailedAnswer") {
      return value.split(/\n\s*\n/).filter(function (p) { return p.trim() !== ""; }).map(function (para) {
        return "<p>" + esc(para).replace(/\n/g, "<br>") + "</p>";
      }).join("");
    }
    return esc(value);
  }

  /* ---------- generic list + detail ---------- */
  function viewCollection(id, idx, params) {
    var c = coll(id);
    if (!c) return viewHome();
    if (id === "timeline" && (idx === undefined || idx === null || idx === "")) return viewTimeline(params);
    if (id === "nature" && (idx === undefined || idx === null || idx === "")) return viewNature(params);
    if (c.special === "quizzes") return idx ? viewQuizPlay(idx, params) : viewQuizList(params);
    if (idx !== undefined && idx !== null && idx !== "") return viewDetail(c, parseInt(idx, 10));
    var rows = data[id] || [];
    var filterDefs = c.filters || [];
    var state = { q: (params.get("q") || ""), filters: {} };
    filterDefs.forEach(function (f) { state.filters[f.field] = params.get("f_" + f.field) || ""; });

    var values = {}, valueCounts = {};
    filterDefs.forEach(function (f) {
      var set = {};
      rows.forEach(function (r) { var v = val(r, f.field); if (!isEmpty(v)) splitList(v).forEach(function (t) { set[t] = (set[t] || 0) + 1; }); });
      values[f.field] = Object.keys(set).sort();
      valueCounts[f.field] = set;
    });

    function currentParams() {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      filterDefs.forEach(function (f) { if (state.filters[f.field]) p.set("f_" + f.field, state.filters[f.field]); });
      return p;
    }
    function syncUrl() {
      var p = currentParams().toString();
      history.replaceState(null, "", "#/" + id + (p ? "?" + p : ""));
    }
    /* Search haystacks, built once per list view: rebuilding them from
       every field on every keystroke is what made huge lists (Word
       Studies, 14,197 entries) crawl while typing. */
    var haystacks = rows.map(function (r) {
      return Object.keys(r).map(function (k) { return val(r, k); }).join(" ").toLowerCase();
    });
    function filteredRows() {
      var q = state.q.toLowerCase();
      return rows.map(function (r, i) { return { row: r, idx: i }; }).filter(function (item) {
        var r = item.row;
        for (var j = 0; j < filterDefs.length; j++) {
          var f = filterDefs[j], want = state.filters[f.field];
          if (want && splitList(val(r, f.field)).indexOf(want) === -1) return false;
        }
        if (q && haystacks[item.idx].indexOf(q) === -1) return false;
        return true;
      });
    }
    /* Lists render in batches of 100 with a "Show more" button: dumping
       all 14,197 Word Studies cards into the page at once hung the tab
       for minutes (found by the live check of the Strong's publish). */
    var LIST_BATCH = 100;
    function renderGrid() {
      var wrap = document.getElementById("gridWrap");
      if (!wrap) return;
      var filtered = filteredRows();
      if (!filtered.length) {
        wrap.innerHTML = '<p class="empty">Nothing matches. Try clearing the search or filters.</p>';
        return;
      }
      if (id === "apologetics") {
        /* Defend your faith renders grouped under its category headings.
           The collection is small (36 entries), so all filtered items
           render grouped — batching is skipped here because incremental
           appends do not mix with group headings. The category filter
           still applies: filteredRows() runs first, so a filtered view
           shows only the groups that still have items. */
        var groups = {}, order = [];
        filtered.forEach(function (item) {
          var g = val(item.row, "Category") || "Uncategorized";
          if (!groups[g]) { groups[g] = []; order.push(g); }
          groups[g].push(item);
        });
        order.sort();
        wrap.innerHTML = order.map(function (g) {
          return "<h3>" + esc(g) + " (" + groups[g].length + ")</h3>" +
            '<div class="card-grid">' + groups[g].map(function (item) {
              return cardFor(c, item.row, item.idx);
            }).join("") + "</div>";
        }).join("");
        return;
      }
      if (id === "promises") {
        /* Promises of God renders grouped under its covenant headings,
           in covenant-history order (not alphabetical). All 320 items
           render grouped — batching is skipped here because incremental
           appends do not mix with group headings. Search and the
           Covenant filter still applies: filteredRows()
           runs first, so a filtered view shows only the groups that
           still have items. */
        var COVENANT_ORDER = ["Noahic", "Abrahamic", "Mosaic", "Davidic", "New Covenant", "General"];
        var pgroups = {}, porder = [];
        filtered.forEach(function (item) {
          var g = val(item.row, "Covenant") || "General";
          if (!pgroups[g]) { pgroups[g] = []; porder.push(g); }
          pgroups[g].push(item);
        });
        porder.sort(function (a, b) { return COVENANT_ORDER.indexOf(a) - COVENANT_ORDER.indexOf(b); });
        wrap.innerHTML = porder.map(function (g) {
          return "<h3>" + esc(g) + " (" + pgroups[g].length + ")</h3>" +
            '<div class="card-grid">' + pgroups[g].map(function (item) {
              return cardFor(c, item.row, item.idx);
            }).join("") + "</div>";
        }).join("");
        return;
      }
      var shown = Math.min(LIST_BATCH, filtered.length);
      var html = '<div class="card-grid" id="listGrid">' + filtered.slice(0, shown).map(function (item) {
        return cardFor(c, item.row, item.idx);
      }).join("") + "</div>";
      if (filtered.length > shown) {
        html += '<p><button class="btn" id="loadMoreBtn">Show more (' + shown + " of " + filtered.length + ")</button></p>";
      }
      wrap.innerHTML = html;
      var btn = document.getElementById("loadMoreBtn");
      if (btn) {
        btn.addEventListener("click", function () {
          var grid = document.getElementById("listGrid");
          if (!grid) return;
          var next = Math.min(shown + LIST_BATCH, filtered.length);
          grid.insertAdjacentHTML("beforeend", filtered.slice(shown, next).map(function (item) {
            return cardFor(c, item.row, item.idx);
          }).join(""));
          shown = next;
          if (shown >= filtered.length) {
            if (btn.parentNode) btn.parentNode.remove();
          } else {
            btn.textContent = "Show more (" + shown + " of " + filtered.length + ")";
          }
        });
      }
    }

    var html = "<h2>" + esc(c.label) + "</h2><p class='page-intro'>" + esc(c.blurb) +
      " &middot; " + rows.length + " entries</p>";
    if (id === "manuscripts") html += '<p><a class="btn" href="#/lookup">Find a manuscript by passage</a> Type a passage to see the earliest manuscripts that preserve it.</p>';
    if (id === "prophecies") html += '<p><a class="btn" href="#/prophecies-examined">Prophecies Examined: Jesus, or Someone Else? &rarr;</a> Isaiah 53, Psalm 22, Daniel 9 and more \u2014 each prophecy tested against the claim it refers to someone else.</p>';
    if (id === "typology") html += '<p><a class="btn" href="#/moses-jesus-parallels">Moses and Jesus Christ: 437 Parallels &rarr;</a> The master list showing Jesus as the Prophet like Moses \u2014 how the Old Testament is fulfilled in the New.</p>';
    if (id === "objections") html += '<p><a class="btn" href="#/objections/examine">Examine the Evidence &rarr;</a> Pick an objection and work through it step by step — the passages, the evidence and context, the competing arguments, and the conclusion.</p>';
    html += '<div class="controls"><input type="search" id="listSearch" placeholder="Search ' +
      esc(c.label.toLowerCase()) + '…" value="' + esc(state.q) + '">';
    /* Filter menu (v225): ONE button + panel replaces the old per-filter
       chip rows. Same filter defs, same value options (values[] above,
       same splitList computation), same state + ?f_ URL params — only
       the presentation changed. Native selects keep long value lists
       (Region across 1,048 places, TimelineEra across 3,029 people)
       usable without rendering thousand-item lists. */
    function activeFilterCount() {
      var n = 0;
      filterDefs.forEach(function (f) { if (state.filters[f.field]) n++; });
      return n;
    }
    if (filterDefs.length) {
      var fc = activeFilterCount();
      html += '<div class="filter-menu"><p class="filter-bar"><button class="btn" id="filterMenuBtn" type="button" ' +
        'aria-expanded="false" aria-controls="filterPanel">Filter' + (fc ? " (" + fc + ")" : "") + ' \u25be</button> ' +
        '<span class="filter-count" id="filterCountBar"></span></p><p class="filter-chips" id="filterChips"></p>' +
        '<div class="filter-panel" id="filterPanel">';
      filterDefs.forEach(function (f) {
        html += '<label class="filter-field"><span>' + esc(f.label) + "</span>" +
          '<select data-filter-select="' + esc(f.field) + '"><option value="">All</option>';
        values[f.field].forEach(function (v) {
          html += '<option value="' + esc(v) + '"' + (state.filters[f.field] === v ? " selected" : "") + ">" + esc(v) + " (" + valueCounts[f.field][v] + ")</option>";
        });
        html += "</select></label>";
      });
      html += '<p class="filter-count" id="filterCount"></p>' +
        '<p><button class="btn" id="filterClearBtn" type="button">Clear all filters</button></p>' +
        "</div></div>";
    }
    html += '</div><div id="gridWrap"></div>';
    app.innerHTML = html;
    renderGrid();
    /* Keeps the menu's count + button label in step with the grid after
       every search keystroke, select change, or clear. The panel itself
       lives outside #gridWrap, so open/closed state and select values
       survive re-renders. */
    function refreshFilterUi() {
      var matchText = filteredRows().length + " entries match";
      var countEl = document.getElementById("filterCount");
      if (countEl) countEl.textContent = matchText;
      var barEl = document.getElementById("filterCountBar");
      if (barEl) barEl.textContent = matchText;
      var btn = document.getElementById("filterMenuBtn");
      if (btn) {
        var n = activeFilterCount();
        var open = panel && panel.classList.contains("open");
        btn.textContent = "Filter" + (n ? " (" + n + ")" : "") + (open ? " \u25b4" : " \u25be");
      }
      var chips = document.getElementById("filterChips");
      if (chips) {
        chips.innerHTML = filterDefs.filter(function (f) { return state.filters[f.field]; }).map(function (f) {
          return '<button type="button" class="filter-chip" data-clear-filter="' + esc(f.field) + '">' +
            esc(f.label) + ": " + esc(state.filters[f.field]) + " \u00d7</button>";
        }).join(" ");
      }
    }
    refreshFilterUi();
    document.getElementById("listSearch").addEventListener("input", function (e) {
      state.q = e.target.value;
      syncUrl();
      renderGrid();
      refreshFilterUi();
    });
    var menuBtn = document.getElementById("filterMenuBtn");
    var panel = document.getElementById("filterPanel");
    if (menuBtn && panel) {
      menuBtn.addEventListener("click", function () {
        var open = panel.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        refreshFilterUi();
      });
      panel.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          panel.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.focus();
        }
      });
      document.getElementById("filterClearBtn").addEventListener("click", function () {
        filterDefs.forEach(function (f) { state.filters[f.field] = ""; });
        panel.querySelectorAll("[data-filter-select]").forEach(function (s) { s.value = ""; });
        syncUrl();
        renderGrid();
        refreshFilterUi();
      });
    }
    function rebuildSubcategory() {
      var subSel = panel ? panel.querySelector('[data-filter-select="Subcategory"]') : null;
      if (!subSel || !values.Subcategory) return;
      var cat = state.filters.Category || "";
      var allowed = {};
      rows.forEach(function (r) {
        if (!cat || val(r, "Category") === cat) splitList(val(r, "Subcategory")).forEach(function (v) { allowed[v] = 1; });
      });
      if (state.filters.Subcategory && !allowed[state.filters.Subcategory]) state.filters.Subcategory = "";
      subSel.innerHTML = '<option value="">All</option>' + values.Subcategory.filter(function (v) { return allowed[v]; }).map(function (v) {
        return '<option value="' + esc(v) + '"' + (state.filters.Subcategory === v ? " selected" : "") + ">" + esc(v) + " (" + valueCounts.Subcategory[v] + ")</option>";
      }).join("");
    }
    rebuildSubcategory();
    app.querySelectorAll("[data-filter-select]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        state.filters[sel.getAttribute("data-filter-select")] = sel.value;
        if (sel.getAttribute("data-filter-select") === "Category") rebuildSubcategory();
        syncUrl();
        renderGrid();
        refreshFilterUi();
      });
    });
    var chipsEl = document.getElementById("filterChips");
    if (chipsEl) chipsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-clear-filter]");
      if (!b) return;
      var field = b.getAttribute("data-clear-filter");
      state.filters[field] = "";
      var sel = panel ? panel.querySelector('[data-filter-select="' + field + '"]') : null;
      if (sel) sel.value = "";
      if (field === "Category") rebuildSubcategory();
      syncUrl();
      renderGrid();
      refreshFilterUi();
    });
    window.scrollTo(0, 0);
  }
  /* ---------- nature: clickable photo tiles ---------- */
  function viewNature(params) {
    var rows = data.nature || [];
    var cats = ["Bird", "Plant", "Animal"];
    var state = { q: (params.get("q") || ""), cat: (params.get("cat") || "") };
    function tileSrc(r) {
      var s = val(r, "Image");
      if (s && s.charAt(0) === "/") s = s.slice(1);
      return s || "assets/nature/placeholder.svg";
    }
    function renderTiles() {
      var wrap = document.getElementById("natureWrap");
      if (!wrap) return;
      var q = state.q.toLowerCase();
      var shown = rows.map(function (r, i) { return { row: r, idx: i }; }).filter(function (item) {
        var r = item.row;
        if (state.cat && val(r, "Category") !== state.cat) return false;
        if (q) {
          var hay = Object.keys(r).map(function (k) { return val(r, k); }).join(" ").toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });
      var ce = document.getElementById("natureFilterCount");
      if (ce) ce.textContent = shown.length + " entries match";
      var nb = document.getElementById("natureFilterMenuBtn");
      if (nb) nb.textContent = "Filter" + (state.cat ? " (1)" : "");
      if (!shown.length) {
        wrap.innerHTML = '<p class="empty">Nothing matches. Try clearing the search or filters.</p>';
      } else {
        wrap.innerHTML = '<div class="nature-grid">' + shown.map(function (item) {
          var r = item.row;
          return '<a class="nature-tile" href="#/nature/' + item.idx + '">' +
            '<img src="' + esc(tileSrc(r)) + '" alt="' + esc(val(r, "Name")) + '" loading="lazy">' +
            '<span class="nature-tile-name">' + esc(val(r, "Name")) + '</span>' +
            '<span class="nature-tile-cat">' + esc(val(r, "Category")) + '</span></a>';
        }).join("") + "</div>";
      }
    }
    function syncUrl() {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      if (state.cat) p.set("cat", state.cat);
      var s = p.toString();
      history.replaceState(null, "", "#/nature" + (s ? "?" + s : ""));
    }
    var html = "<h2>Nature &amp; Creation</h2><p class='page-intro'>Birds, plants, and animals that point to the Creator — " +
      rows.length + " entries. Tap a tile to open its page.</p>" +
      "<p class='page-intro'><em>Preview: the tile images are placeholders for now. Lorraine's own photos will replace them as she uploads them.</em></p>";
    html += '<div class="controls"><input type="search" id="natureSearch" placeholder="Search nature…" value="' + esc(state.q) + '">';
    html += '<div class="filter-menu"><button class="btn" id="natureFilterMenuBtn" type="button" ' +
      'aria-expanded="false" aria-controls="natureFilterPanel">Filter' + (state.cat ? " (1)" : "") + "</button>" +
      '<div class="filter-panel" id="natureFilterPanel">' +
      '<div class="chips"><span class="chip-label">Category:</span>';
    html += '<button class="chip' + (state.cat === "" ? " active" : "") + '" data-cat="">All</button>';
    cats.forEach(function (cat) {
      html += '<button class="chip' + (state.cat === cat ? " active" : "") + '" data-cat="' + cat + '">' + cat + "s</button>";
    });
    html += '</div>' +
      '<p class="filter-count" id="natureFilterCount"></p>' +
      '<p><button class="btn" id="natureFilterClearBtn" type="button">Clear all filters</button></p>' +
      "</div></div></div><div id=\"natureWrap\"></div>";
    app.innerHTML = html;
    renderTiles();
    document.getElementById("natureSearch").addEventListener("input", function (e) {
      state.q = e.target.value;
      syncUrl();
      renderTiles();
    });
    app.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.cat = btn.getAttribute("data-cat");
        btn.parentNode.querySelectorAll("[data-cat]").forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-cat") === state.cat);
        });
        syncUrl();
        renderTiles();
      });
    });
    var natureMenuBtn = document.getElementById("natureFilterMenuBtn");
    var naturePanel = document.getElementById("natureFilterPanel");
    if (natureMenuBtn && naturePanel) {
      natureMenuBtn.addEventListener("click", function () {
        var open = naturePanel.classList.toggle("open");
        natureMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      naturePanel.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          naturePanel.classList.remove("open");
          natureMenuBtn.setAttribute("aria-expanded", "false");
          natureMenuBtn.focus();
        }
      });
      var natureClear = document.getElementById("natureFilterClearBtn");
      if (natureClear) natureClear.addEventListener("click", function () {
        state.cat = "";
        naturePanel.querySelectorAll("[data-cat]").forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-cat") === "");
        });
        syncUrl();
        renderTiles();
      });
    }
    window.scrollTo(0, 0);
  }
  /* ---------- timeline: a real vertical timeline with connections ---------- */
  var TL_ERA_COLORS = {
    "Primeval / Patriarchs": "#8d6e63",
    "Exodus and Wilderness": "#c62828",
    "Conquest and Judges": "#ef6c00",
    "United Monarchy": "#7b1fa2",
    "Divided Monarchy": "#1565c0",
    "Exile": "#00897b",
    "Return and Second Temple": "#558b2f",
    "Life of Christ": "#ec407a",
    "Early Church": "#f9a825"
  };
  var TL_DOT_COLORS = { story: "#1B2A4E", person: "#e91e63", civ: "#00695c" };
  /* Timeline visualization data (Oct 2026): dots derive from existing
     timeline, people, and civilizations data only — nothing invented. */
  function timelineVizData(era, items, civFilter) {
    var rows = data.timeline || [];
    var peopleByName = {}, civByName = {};
    (data.people || []).forEach(function (r, i) { var p = val(r, "Name"); if (p && peopleByName[p] === undefined) peopleByName[p] = i; });
    (data.civilizations || []).forEach(function (r, i) { var p = val(r, "Civilization"); if (p && civByName[p] === undefined) civByName[p] = { coll: "civilizations", idx: i }; });
    (data.peoples || []).forEach(function (r, i) { var p = val(r, "PeopleGroup"); if (p && civByName[p] === undefined) civByName[p] = { coll: "peoples", idx: i }; });
    var stories = items || rows.map(function (r, i) { return { row: r, idx: i }; }).filter(function (item) {
      return !era || val(item.row, "Era") === era;
    });
    var seenPeople = {}, people = [];
    stories.forEach(function (item) {
      splitList(val(item.row, "KeyPersons")).forEach(function (n) {
        var i = peopleByName[n];
        if (i !== undefined && !seenPeople[i]) {
          seenPeople[i] = true;
          people.push({ idx: i, name: n, role: val((data.people || [])[i], "Role"), era: val((data.people || [])[i], "TimelineEra") });
        }
      });
    });
    var civs;
    if (civFilter && civByName[civFilter] !== undefined) {
      var hit = civByName[civFilter];
      var src = hit.coll === "peoples" ? (data.peoples || []) : (data.civilizations || []);
      civs = [{ idx: hit.idx, coll: hit.coll, name: civFilter, region: val(src[hit.idx], "Region") }];
    } else {
      var eraList = [];
      rows.forEach(function (r) { var e = val(r, "Era"); if (e && eraList.indexOf(e) === -1) eraList.push(e); });
      var civNames = [], seenCiv = {};
      (era ? [era] : eraList).forEach(function (e) {
        (ERA_CIVILIZATIONS[e] || []).forEach(function (n) {
          if (!seenCiv[n]) { seenCiv[n] = true; civNames.push(n); }
        });
      });
      civs = civNames.map(function (n) {
        var hit = civByName[n];
        if (!hit) return null;
        var src = hit.coll === "peoples" ? (data.peoples || []) : (data.civilizations || []);
        return { idx: hit.idx, coll: hit.coll, name: n, region: val(src[hit.idx], "Region") };
      }).filter(Boolean);
    }
    return { stories: stories, people: people, civs: civs };
  }
  function timelineVizDetail(kind, idx, coll) {
    if (kind === "story") {
      var r = (data.timeline || [])[idx] || {};
      return "<h4>" + esc(val(r, "Title")) + "</h4>" +
        "<p>" + esc(val(r, "Era")) + (isEmpty(val(r, "DateApprox")) ? "" : " · " + esc(val(r, "DateApprox"))) + "</p>" +
        '<p><a class="btn" href="#/timeline/' + idx + '">Open timeline entry &rarr;</a></p>';
    }
    if (kind === "person") {
      var p = (data.people || [])[idx] || {};
      return "<h4>" + esc(val(p, "Name")) + "</h4>" +
        "<p>" + esc(val(p, "Role")) + (isEmpty(val(p, "TimelineEra")) ? "" : " · " + esc(val(p, "TimelineEra"))) + "</p>" +
        '<p><a class="btn" href="#/people/' + idx + '">Open profile &rarr;</a></p>';
    }
    var src = coll === "peoples" ? (data.peoples || []) : (data.civilizations || []);
    var cv = src[idx] || {};
    var prim = coll === "peoples" ? "PeopleGroup" : "Civilization";
    var dest = coll === "peoples" ? "peoples" : "civilizations";
    var label = coll === "peoples" ? "Open people group &rarr;" : "Open civilization &rarr;";
    return "<h4>" + esc(val(cv, prim)) + "</h4>" +
      "<p>" + esc(val(cv, "Region")) + "</p>" +
      '<p><a class="btn" href="#/' + dest + '/' + idx + '">' + label + "</a></p>";
  }
  function viewTimeline(params) {
    var rows = data.timeline || [];
    var eras = [];
    rows.forEach(function (r) { var e = val(r, "Era"); if (!isEmpty(e) && eras.indexOf(e) === -1) eras.push(e); });
    /* Timeline filter name sets (Oct 2026): deep-link params naming
       nothing valid fall back to the "All" default, never an error. */
    function nameSet(collId, primary) {
      var m = {};
      (data[collId] || []).forEach(function (r) { var p = val(r, primary); if (!isEmpty(p)) m[p] = true; });
      return m;
    }
    var peopleNames = nameSet("people", "Name");
    var placesNames = nameSet("places", "Name");
    var civNames = nameSet("civilizations", "Civilization");
    var groupNames = nameSet("peoples", "PeopleGroup");
    var eraSet = {};
    eras.forEach(function (e) { eraSet[e] = true; });
    function validParam(v, map) { return v && map[v] ? v : ""; }
    var state = {
      q: (params.get("q") || ""),
      era: validParam(params.get("f_Era"), eraSet),
      civ: validParam(params.get("f_Civ"), civNames),
      group: validParam(params.get("f_Group"), groupNames),
      person: validParam(params.get("f_Person"), peopleNames),
      place: validParam(params.get("f_Place"), placesNames)
    };
    /* Timeline filter derivations (Oct 2026): computed at render time
       from data already loaded — no new fields. A timeline entry
       matches a civilization when its Title equals one of the
       civilization's RelatedEvents titles or its Places share a place
       with the civilization's RelatedPlaces; it matches a people group when
       its KeyPersons include any of the people group's RelatedPeople (exact). */
    var civIndex = {};
    (data.civilizations || []).forEach(function (cv) {
      var name = val(cv, "Civilization");
      if (isEmpty(name)) return;
      var ev = {}, pl = {};
      splitList(val(cv, "RelatedEvents")).forEach(function (t) { ev[t] = true; });
      splitList(val(cv, "RelatedPlaces")).forEach(function (t) { pl[t] = true; });
      civIndex[name] = { events: ev, places: pl };
    });
    var groupMembers = {};
    (data.peoples || []).forEach(function (p) {
      var name = val(p, "PeopleGroup");
      if (isEmpty(name)) return;
      var m = {};
      splitList(val(p, "RelatedPeople")).forEach(function (n) { m[n] = true; });
      groupMembers[name] = m;
    });
    function matchesCiv(row, civName) {
      var c = civIndex[civName];
      if (!c) return false;
      if (c.events[val(row, "Title")]) return true;
      var pls = splitList(val(row, "Places"));
      for (var i = 0; i < pls.length; i++) if (c.places[pls[i]]) return true;
      return false;
    }
    function matchesGroup(row, groupName) {
      var m = groupMembers[groupName];
      if (!m) return false;
      var kps = splitList(val(row, "KeyPersons"));
      for (var i = 0; i < kps.length; i++) if (m[kps[i]]) return true;
      return false;
    }
    function nameMap(collId, primary) {
      var m = {};
      (data[collId] || []).forEach(function (r, i) { var p = val(r, primary); if (!isEmpty(p) && m[p] === undefined) m[p] = i; });
      return m;
    }
    var peopleMap = nameMap("people", "Name");
    var placesMap = nameMap("places", "Name");
    var booksMap = nameMap("books", "Book");
    var findsList = (data.finds || []).map(function (r, i) { return { name: val(r, "FindName"), idx: i }; }).filter(function (f) { return !isEmpty(f.name); });
    var eventsList = (data.stories || []).map(function (r, i) { return { name: val(r, "Story"), idx: i }; }).filter(function (e) { return !isEmpty(e.name); });
    function chips(value, map, collId) {
      return splitList(value).map(function (n) {
        var i = map[n];
        if (i !== undefined) return '<a class="conn-chip" href="#/' + collId + "/" + i + '">' + esc(n) + "</a>";
        return '<span class="conn-plain">' + esc(n) + "</span>";
      }).join("");
    }
    function findMatch(token) {
      var t = token.toLowerCase(), hit = null;
      findsList.forEach(function (f) {
        if (hit) return;
        var name = f.name.toLowerCase();
        if (t.indexOf(name) !== -1) { hit = f; return; }
        var core = name.split(" (")[0];
        if (core !== name && t.indexOf(core) !== -1) { hit = f; return; }
        var words = name.split(" ");
        while (words.length > 1) {
          words.pop();
          var prefix = words.join(" ");
          if (prefix.length >= 10 && t.indexOf(prefix) !== -1) { hit = f; return; }
        }
      });
      return hit;
    }
    function findChips(value) {
      return splitList(value).map(function (t) {
        var hit = findMatch(t);
        if (hit) return '<a class="conn-chip gold" href="#/finds/' + hit.idx + '">' + esc(t) + "</a>";
        return '<span class="conn-plain">' + esc(t) + "</span>";
      }).join("");
    }
    function eventChips(row) {
      var hay = (val(row, "Title") + " " + val(row, "Events")).toLowerCase();
      var seen = {}, out = [];
      eventsList.forEach(function (e) {
        if (e.name.length >= 4 && !seen[e.name] && hay.indexOf(e.name.toLowerCase()) !== -1) {
          seen[e.name] = true;
          out.push('<a class="conn-chip" href="#/stories/' + e.idx + '">' + esc(e.name) + "</a>");
        }
      });
      return out.join("");
    }
    function connGroup(labelText, inner) {
      if (!inner) return "";
      return '<p class="tl-conn"><span class="conn-label">' + labelText + ":</span> " + inner + "</p>";
    }
    function filtered() {
      var q = state.q.toLowerCase();
      var personInvalid = state.person && !peopleNames[state.person];
      var placeInvalid = state.place && !placesNames[state.place];
      return rows.map(function (r, i) { return { row: r, idx: i }; }).filter(function (item) {
        var r = item.row;
        if (state.era && val(r, "Era") !== state.era) return false;
        if (state.civ && !matchesCiv(r, state.civ)) return false;
        if (state.group && !matchesGroup(r, state.group)) return false;
        if (personInvalid) return false;
        if (state.person && splitList(val(r, "KeyPersons")).indexOf(state.person) === -1) return false;
        if (placeInvalid) return false;
        if (state.place && splitList(val(r, "Places")).indexOf(state.place) === -1) return false;
        if (q) {
          var hay = Object.keys(r).map(function (k) { return val(r, k); }).join(" ").toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });
    }
    function renderTl() {
      var wrap = document.getElementById("tlWrap");
      if (!wrap) return;
      var items = filtered();
      if (!items.length) {
        var msg = "No events match these filters.";
        if (state.person && !peopleNames[state.person]) msg = "No person by that name.";
        else if (state.place && !placesNames[state.place]) msg = "No place by that name.";
        wrap.innerHTML = '<p class="empty">' + msg + '</p><p><button type="button" class="btn" id="tlClearFiltersEmpty">Clear all filters</button></p>';
        var cb = document.getElementById("tlClearFiltersEmpty");
        if (cb) cb.addEventListener("click", clearAll);
        refreshTlFilterUi(0);
        return;
      }
      var html = '<p class="tl-showing">Showing ' + items.length + ' of ' + rows.length + ' events.</p><div class="tl">', lastEra = null;
      items.forEach(function (item) {
        var r = item.row;
        var era = val(r, "Era");
        if (era !== lastEra) { html += '<div class="tl-era">' + esc(era) + "</div>"; lastEra = era; }
        html += '<article class="tl-node">' +
          '<p class="tl-date">' + esc(val(r, "DateApprox")) + "</p>" +
          '<h3><a href="#/timeline/' + item.idx + '">' + esc(val(r, "Title")) + "</a></h3>" +
          (isEmpty(val(r, "Events")) ? "" : '<p class="tl-desc">' + esc(val(r, "Events")) + "</p>") +
          (isEmpty(val(r, "ScriptureReference")) ? "" : '<p class="tl-meta">' + linkifyScriptureRefs(val(r, "ScriptureReference")) + "</p>") +
          connGroup("People", chips(val(r, "KeyPersons"), peopleMap, "people")) +
          connGroup("Places", chips(val(r, "Places"), placesMap, "places")) +
          connGroup("Books", chips(val(r, "BibleBooks"), booksMap, "books")) +
          connGroup("Events", eventChips(r)) +
          connGroup("Archaeology", isEmpty(val(r, "ArchaeologicalFinds")) ? "" : findChips(val(r, "ArchaeologicalFinds"))) +
          "</article>";
      });
      html += "</div>";
      wrap.innerHTML = html;
      refreshTlFilterUi(items.length);
    }
    function syncUrl() {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      if (state.era) p.set("f_Era", state.era);
      if (state.civ) p.set("f_Civ", state.civ);
      if (state.group) p.set("f_Group", state.group);
      if (state.person && peopleNames[state.person]) p.set("f_Person", state.person);
      if (state.place && placesNames[state.place]) p.set("f_Place", state.place);
      var s = p.toString();
      history.replaceState(null, "", "#/timeline" + (s ? "?" + s : ""));
    }
    /* ---------- timeline visualization REMOVED (Nov 2026, v237) ----------
       The era bar, era chips, legend, dot rows, and click-a-dot detail
       panel were removed on the user's order ("remove everything besides
       the filter"). Era filtering moved into the Filter panel as a select
       (see filterRowHtml). timelineVizData/timelineVizDetail helpers above
       are kept: they are exposed via __hopeStatic for the static generator. */
    function eraCount(e) { var n = 0; rows.forEach(function (r) { if (val(r, "Era") === e) n++; }); return n; }
    /* ---------- timeline filter panel (Oct 2026, menu-ified v236,
       era select added v237) ----------
       The same Filter button + panel pattern as the generic collection
       pages: era + civilization + group dropdowns, person + place search
       boxes with native datalist autocomplete, and a Clear all filters
       button, all behind ONE Filter button. Every control combines (AND)
       with the others and filters the event list. The panel is rendered
       once; later renders only touch #tlWrap, so typed values and the
       panel's open state survive filtering. */
    function activeTlFilterCount() {
      var n = 0;
      if (state.era) n++;
      if (state.civ) n++;
      if (state.group) n++;
      if (state.person) n++;
      if (state.place) n++;
      return n;
    }
    function refreshTlFilterUi(count) {
      var btn = document.getElementById("tlFilterMenuBtn");
      if (btn) {
        var n = activeTlFilterCount();
        btn.textContent = "Filter" + (n ? " (" + n + ")" : "");
      }
      var ce = document.getElementById("tlFilterCount");
      if (ce) ce.textContent = count + " events match";
    }
    function filterStatusText() {
      var parts = [];
      if (state.era) parts.push("Events in " + state.era);
      if (state.civ) parts.push("Events connected to " + state.civ);
      if (state.group) parts.push("Events featuring members of " + state.group);
      if (state.person && peopleNames[state.person]) parts.push("Events featuring " + state.person);
      if (state.place && placesNames[state.place]) parts.push("Events in " + state.place);
      return parts.join(" · ");
    }
    function updateFilterStatus() {
      var el = document.getElementById("tlFilterStatus");
      if (el) el.textContent = filterStatusText();
    }
    function applyFilters() { syncUrl(); renderTl(); updateFilterStatus(); }
    function clearAll() {
      state.era = ""; state.civ = ""; state.group = ""; state.person = ""; state.place = ""; state.q = "";
      ["tlSearch", "tlEra", "tlCiv", "tlGroup", "tlPerson", "tlPlace"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = "";
      });
      syncUrl(); renderTl(); updateFilterStatus();
    }
    function filterRowHtml() {
      var eraOpts = '<option value="">All time (' + rows.length + ")</option>" + eras.map(function (e) {
        return '<option value="' + esc(e) + '"' + (state.era === e ? " selected" : "") + ">" + esc(e) + " (" + eraCount(e) + ")</option>";
      }).join("");
      var civOpts = '<option value="">All civilizations</option>' + Object.keys(civNames).sort().map(function (n) {
        return '<option value="' + esc(n) + '"' + (state.civ === n ? " selected" : "") + ">" + esc(n) + "</option>";
      }).join("");
      var groupOpts = '<option value="">All people groups</option>' + Object.keys(groupNames).sort().map(function (n) {
        return '<option value="' + esc(n) + '"' + (state.group === n ? " selected" : "") + ">" + esc(n) + "</option>";
      }).join("");
      var personOpts = Object.keys(peopleNames).sort().map(function (n) { return '<option value="' + esc(n) + '">'; }).join("");
      var placeOpts = Object.keys(placesNames).sort().map(function (n) { return '<option value="' + esc(n) + '">'; }).join("");
      var fc = activeTlFilterCount();
      return '<div class="filter-menu"><button class="btn" id="tlFilterMenuBtn" type="button" ' +
        'aria-expanded="false" aria-controls="tlFilterPanel">Filter' + (fc ? " (" + fc + ")" : "") + "</button>" +
        '<div class="filter-panel" id="tlFilterPanel">' +
        '<label class="filter-field"><span>Era</span><select id="tlEra">' + eraOpts + "</select></label>" +
        '<label class="filter-field"><span>Civilization</span><select id="tlCiv">' + civOpts + "</select></label>" +
        '<label class="filter-field"><span>People group</span><select id="tlGroup">' + groupOpts + "</select></label>" +
        '<label class="filter-field"><span>Person</span><input type="search" id="tlPerson" list="tlPersonList" placeholder="Search people…" value="' + esc(state.person) + '"><datalist id="tlPersonList">' + personOpts + "</datalist></label>" +
        '<label class="filter-field"><span>Place</span><input type="search" id="tlPlace" list="tlPlaceList" placeholder="Search places…" value="' + esc(state.place) + '"><datalist id="tlPlaceList">' + placeOpts + "</datalist></label>" +
        '<p class="filter-count" id="tlFilterCount"></p>' +
        '<p><button type="button" class="btn" id="tlClearFilters">Clear all filters</button></p>' +
        '<p id="tlFilterStatus">' + esc(filterStatusText()) + "</p></div></div>";
    }
    var html = "<h2>Biblical Timeline</h2>";
    html += filterRowHtml();
    html += '<div class="controls"><input type="search" id="tlSearch" placeholder="Search the timeline…" value="' + esc(state.q) + '"></div><div id="tlWrap"></div>';
    app.innerHTML = html;
    renderTl();
    updateFilterStatus();
    document.getElementById("tlSearch").addEventListener("input", function (e) { state.q = e.target.value; syncUrl(); renderTl(); });
    document.getElementById("tlEra").addEventListener("change", function () { state.era = document.getElementById("tlEra").value; applyFilters(); });
    document.getElementById("tlCiv").addEventListener("change", function () { state.civ = document.getElementById("tlCiv").value; applyFilters(); });
    document.getElementById("tlGroup").addEventListener("change", function () { state.group = document.getElementById("tlGroup").value; applyFilters(); });
    document.getElementById("tlPerson").addEventListener("input", function () { state.person = document.getElementById("tlPerson").value; applyFilters(); });
    document.getElementById("tlPlace").addEventListener("input", function () { state.place = document.getElementById("tlPlace").value; applyFilters(); });
    document.getElementById("tlClearFilters").addEventListener("click", clearAll);
    var tlMenuBtn = document.getElementById("tlFilterMenuBtn");
    var tlPanel = document.getElementById("tlFilterPanel");
    if (tlMenuBtn && tlPanel) {
      tlMenuBtn.addEventListener("click", function () {
        var open = tlPanel.classList.toggle("open");
        tlMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      tlPanel.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          tlPanel.classList.remove("open");
          tlMenuBtn.setAttribute("aria-expanded", "false");
          tlMenuBtn.focus();
        }
      });
    }
    window.scrollTo(0, 0);
  }
  function navigate(hash, replace) {
    if (replace) history.replaceState(null, "", hash);
    else location.hash = hash;
    render();
  }
  function cardFor(c, row, idx) {
    var title = c.id === "wordstudies"
      ? '<span class="word-script">' + esc(val(row, "Word")) + "</span> &middot; " + esc(val(row, "Transliteration"))
      : esc(val(row, c.primary));
    var badges = "";
    if (c.id === "prophecies") badges = '<span class="' + statusClass(val(row, "FulfillmentStatus")) + '">' + esc(val(row, "FulfillmentStatus")) + "</span> ";
    else if (c.id === "courses") badges = '<span class="badge gold">' + esc(val(row, "Level")) + "</span> ";
    else if (c.id === "typology" || c.id === "fallacies") badges = '<span class="badge">' + esc(val(row, "Category")) + "</span> ";
    else if (c.id === "wordstudies") badges = '<span class="badge">' + esc(val(row, "Language")) + "</span> ";
    else if (c.id === "manuscripts") badges = '<span class="badge">' + esc(val(row, "Completeness")) + "</span> ";
    var meta = (c.meta || []).map(function (f) { return val(row, f); }).filter(function (v) { return !isEmpty(v); }).join(" · ");
    var snip = snippet(row);
    return '<a class="card" href="#/' + c.id + "/" + idx + '">' + badges + "<h3>" + title + "</h3>" +
      (meta ? '<p class="meta">' + esc(meta) + "</p>" : "") +
      (snip ? '<p class="snippet">' + esc(snip) + "</p>" : "") + "</a>";
  }
  /* ---------- people profile extra sections: Places, Events,
     Civilizations, Family, Verses mentioning this person. Every item
     comes from data the site already has — genealogy edges, stories,
     timeline entries, places, civilizations, and the verse-text link
     index. Nothing is invented: a place's purpose is the event that
     puts the person there, profile-field places with no event are
     listed plainly without a claimed purpose, no family for unmapped
     profiles, no verses the reader itself does not link to the
     profile. Computed lazily, one profile at a time, and cached per
     profile for the session. ---------- */
  var personExtraCache = {};
  var bibleBooksPromise = null;
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function loadBibleBooks() {
    if (bibleBooksPromise) return bibleBooksPromise;
    bibleBooksPromise = Promise.all(BIBLE_BOOKS.map(function (b) {
      return fetch("content/bible/" + b.slug + ".json?v=" + ASSET_V).then(function (r) {
        if (!r.ok) throw new Error("book " + b.slug);
        return r.json();
      }).then(function (bj) { return { name: bj.book || b.name, slug: b.slug, chapters: bj.chapters }; });
    }));
    return bibleBooksPromise;
  }
  /* Candidate search terms for one profile: every verse-link term that
     resolves to this profile (exact primaries and sole-owner aliases
     from the link index), plus the override, context-rule, and
     link-only forms that target it, plus its own name and comma-first
     part (so "Joseph the son of Jacob" is found for Joseph, Son of
     Jacob). Candidates only narrow the scan — linkifyVerseText makes
     the final call, so a candidate that means someone else in a given
     verse (Acts "Saul" for King Saul) is filtered out there. */
  function personVerseTerms(idx) {
    var row = (data.people || [])[idx];
    if (!row) return [];
    var name = val(row, "Name");
    var terms = {};
    function add(t) { if (t) terms[t.toLowerCase()] = true; }
    var d = bibleLinkData();
    Object.keys(d.map).forEach(function (k) {
      var t = d.map[k];
      if (t && t.coll === "people" && t.idx === idx) add(k);
    });
    Object.keys(BIBLE_PEOPLE_OVERRIDE).forEach(function (form) {
      var t = overrideTarget(form);
      if (t && t.idx === idx) add(form);
    });
    BIBLE_CONTEXT_RULES.forEach(function (r) {
      if (r.target && peopleIndexByName(r.target) === idx) add(r.form);
    });
    Object.keys(BIBLE_LINK_ONLY).forEach(function (form) {
      if (peopleIndexByName(BIBLE_LINK_ONLY[form].target) === idx) add(form);
    });
    add(name);
    add(name.split(",")[0].trim());
    return Object.keys(terms).sort(function (a, b) { return b.length - a.length; });
  }
  /* All verses whose verse text the reader links to this profile, in
     canonical book order. The scan is one regex test per verse; only
     candidate-hit verses run the full linker, so heavy profiles stay
     fast. Result: [{book, slug, chapter, verse}]. */
  function computePersonVerses(idx) {
    var cache = personExtraCache[idx] || (personExtraCache[idx] = {});
    if (cache.verses) return Promise.resolve(cache.verses);
    if (cache.versesPromise) return cache.versesPromise;
    var terms = personVerseTerms(idx);
    var p = loadBibleBooks().then(function (books) {
      var out = [];
      if (!terms.length) return out;
      var re = new RegExp("\\b(?:" + terms.map(escRe).join("|") + ")\\b", "i");
      books.forEach(function (bk) {
        Object.keys(bk.chapters).map(function (n) { return +n; }).sort(function (a, b) { return a - b; }).forEach(function (ch) {
          var chData = bk.chapters[String(ch)];
          Object.keys(chData).map(function (n) { return +n; }).sort(function (a, b) { return a - b; }).forEach(function (vn) {
            var txt = chData[String(vn)];
            if (typeof txt !== "string" || !re.test(txt)) return;
            var linked = linkifyVerseText(txt, bk.name, ch, vn);
            if (linked.indexOf('href="#/people/' + idx + '"') !== -1) {
              out.push({ book: bk.name, slug: bk.slug, chapter: ch, verse: vn });
            }
          });
        });
      });
      return out;
    });
    cache.versesPromise = p;
    p.then(function (v) { cache.verses = v; });
    return p;
  }
  function verseChipHTML(v) {
    return '<a class="chip" href="#/bible/' + v.slug + "/" + v.chapter + "?v=" + v.verse + '">' +
      esc(v.book) + " " + v.chapter + ":" + v.verse + "</a>";
  }
  /* Show-more binding for a list whose first batch is already in the
     page (same pattern as viewCollection's loadMoreBtn): the button
     appends the next batch and removes itself at the end. */
  function bindBatchedMore(listId, btnId, items, batch, itemHTML) {
    var list = document.getElementById(listId);
    var btn = document.getElementById(btnId);
    if (!list || !btn) return;
    var shown = Math.min(batch, items.length);
    btn.textContent = "Show more (" + shown + " of " + items.length + ")";
    btn.addEventListener("click", function () {
      var next = Math.min(shown + batch, items.length);
      list.insertAdjacentHTML("beforeend", items.slice(shown, next).map(itemHTML).join(""));
      shown = next;
      if (shown >= items.length) {
        if (btn.parentNode) btn.parentNode.remove();
      } else {
        btn.textContent = "Show more (" + shown + " of " + items.length + ")";
      }
    });
  }
  /* Family for one profile, mirroring viewGenealogy's relations /
     familyMaps logic exactly (same edges, same closest-relationship-
     wins rules), but with profile-page links: a mapped name links to
     its people profile, an unmapped name to its genealogy panel
     (?id=, always, so ambiguous names never land on a disambiguation
     page). Sections render only where a connection genuinely exists;
     unmapped profiles get the honest line, never invented family. */
  function personFamilyHTML(idx) {
    var G = genealogyData || { nodes: [], edges: [] };
    var nodes = G.nodes || [], edges = G.edges || [];
    var node = null;
    for (var j = 0; j < nodes.length; j++) if (nodes[j].profileIndex === idx) { node = nodes[j]; break; }
    if (!node) return "<h3>Family</h3><p>No genealogy record for this person yet.</p>";
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    function mergeRefs(list) {
      var out = [];
      list.forEach(function (r) { if (out.indexOf(r) === -1) out.push(r); });
      return out;
    }
    function famNameHTML(n) {
      if (n.profileIndex !== null && n.profileIndex !== undefined) {
        return '<a href="#/people/' + n.profileIndex + '">' + esc(n.name) + "</a>";
      }
      return '<a href="#/genealogy/' + encodeURIComponent(n.name) + "?id=" + encodeURIComponent(n.id) + '">' + esc(n.name) + "</a>";
    }
    function famRefsHTML(refs) {
      if (!refs || !refs.length) return "";
      return ' <span class="gen-refs">' + linkifyScriptureRefs(refs.join("; ")) + "</span>";
    }
    function famListHTML(map) {
      var ids = Object.keys(map);
      if (!ids.length) return "";
      return '<ul class="gen-rel-list">' + ids.map(function (pid) {
        var n = byId[pid];
        if (!n) return "";
        return "<li>" + famNameHTML(n) + famRefsHTML(map[pid]) + "</li>";
      }).join("") + "</ul>";
    }
    function relations(id) {
      var fathers = {}, mothers = {}, spouses = {}, children = {};
      edges.forEach(function (e) {
        if (e.child === id) {
          if (e.father) fathers[e.father] = mergeRefs((fathers[e.father] || []).concat(e.refs || []));
          if (e.mother) mothers[e.mother] = mergeRefs((mothers[e.mother] || []).concat(e.refs || []));
          (e.spouses || []).forEach(function (s) {
            spouses[s] = mergeRefs((spouses[s] || []).concat(e.refs || []));
          });
        }
        (e.spouses || []).forEach(function (s) {
          if (s === id) spouses[e.child] = mergeRefs((spouses[e.child] || []).concat(e.refs || []));
        });
        if (e.father === id || e.mother === id) {
          children[e.child] = mergeRefs((children[e.child] || []).concat(e.refs || []));
        }
      });
      return { fathers: fathers, mothers: mothers, spouses: spouses, children: children };
    }
    function familyMaps(nd) {
      var parentSet = {}, childSet = {};
      edges.forEach(function (e) {
        if (e.child === nd.id) {
          if (e.father) parentSet[e.father] = true;
          if (e.mother) parentSet[e.mother] = true;
        }
        if (e.father === nd.id || e.mother === nd.id) childSet[e.child] = true;
      });
      function kidsOf(pid) {
        var m = {};
        edges.forEach(function (e) {
          if (e.father === pid || e.mother === pid) m[e.child] = mergeRefs((m[e.child] || []).concat(e.refs || []));
        });
        return m;
      }
      function parentsOf(id) {
        var m = {};
        edges.forEach(function (e) {
          if (e.child === id) {
            if (e.father) m[e.father] = mergeRefs((m[e.father] || []).concat(e.refs || []));
            if (e.mother) m[e.mother] = mergeRefs((m[e.mother] || []).concat(e.refs || []));
          }
        });
        return m;
      }
      function absorb(into, from) {
        Object.keys(from).forEach(function (k) {
          into[k] = mergeRefs((into[k] || []).concat(from[k]));
        });
      }
      var sibs = {}, grandkids = {}, grandps = {}, aunts = {}, nieces = {}, cousins = {};
      Object.keys(parentSet).forEach(function (pid) {
        absorb(sibs, kidsOf(pid));
        absorb(grandps, parentsOf(pid));
      });
      delete sibs[nd.id];
      Object.keys(childSet).forEach(function (c) { absorb(grandkids, kidsOf(c)); });
      Object.keys(grandps).forEach(function (gid) {
        var gk = kidsOf(gid);
        Object.keys(gk).forEach(function (c) {
          if (!parentSet[c]) aunts[c] = mergeRefs((aunts[c] || []).concat(gk[c]));
        });
      });
      Object.keys(sibs).forEach(function (s) { absorb(nieces, kidsOf(s)); });
      Object.keys(aunts).forEach(function (a) { absorb(cousins, kidsOf(a)); });
      [grandkids, grandps, aunts, nieces, cousins].forEach(function (m) { delete m[nd.id]; });
      Object.keys(parentSet).forEach(function (p) {
        delete grandkids[p]; delete aunts[p]; delete nieces[p]; delete cousins[p];
      });
      Object.keys(childSet).forEach(function (c) {
        delete nieces[c]; delete cousins[c]; delete aunts[c];
      });
      Object.keys(sibs).forEach(function (s) { delete cousins[s]; });
      return { siblings: sibs, grandchildren: grandkids, grandparents: grandps,
               aunts: aunts, nieces: nieces, cousins: cousins };
    }
    var rel = relations(node.id);
    var fam = familyMaps(node);
    var sections = [
      ["Parents", famListHTML(rel.fathers) + famListHTML(rel.mothers)],
      ["Siblings", famListHTML(fam.siblings)],
      ["Spouse(s)", famListHTML(rel.spouses)],
      ["Children", famListHTML(rel.children)],
      ["Grandchildren", famListHTML(fam.grandchildren)],
      ["Grandparents", famListHTML(fam.grandparents)],
      ["Aunts &amp; Uncles", famListHTML(fam.aunts)],
      ["Nieces &amp; Nephews", famListHTML(fam.nieces)],
      ["Cousins", famListHTML(fam.cousins)]
    ];
    var html = "<h3>Family</h3>";
    var any = false;
    sections.forEach(function (s) {
      if (!s[1]) return;
      any = true;
      html += "<h4>" + s[0] + "</h4>" + s[1];
    });
    if (!any) html += "<p>No family connections recorded in the genealogies for this person.</p>";
    return html;
  }
  /* Timeline + story items for one profile, from existing data only:
     timeline entries whose KeyPersons names the person (in timeline
     order), then stories whose KeyPeople names the person (in
     canonical book order via the story's first RelatedBook). Each
     item also carries the places it names (timeline Places, story
     Place), so the Places section can group events by place. A token
     counts only on an exact match with the profile Name — a bare
     "Mary" in a story does not claim Mary, Mother of Jesus. */
  function bookOrderOf(relatedBooks) {
    var first = splitList(relatedBooks)[0];
    if (!first) return 999;
    for (var i = 0; i < BIBLE_BOOKS.length; i++) if (BIBLE_BOOKS[i].name === first) return i;
    return 999;
  }
  function personTimelineItems(idx) {
    var name = val((data.people || [])[idx], "Name");
    var items = [];
    (data.timeline || []).forEach(function (row, i) {
      if (splitList(val(row, "KeyPersons")).indexOf(name) !== -1) {
        items.push({ kind: "timeline", idx: i, title: val(row, "Title"), ref: val(row, "ScriptureReference"), era: val(row, "Era"), date: val(row, "DateApprox"), places: splitList(val(row, "Places")) });
      }
    });
    var stories = [];
    (data.stories || []).forEach(function (row, i) {
      if (splitList(val(row, "KeyPeople")).indexOf(name) !== -1) stories.push({ row: row, idx: i });
    });
    stories.sort(function (a, b) {
      return (bookOrderOf(val(a.row, "RelatedBooks")) - bookOrderOf(val(b.row, "RelatedBooks"))) || (a.idx - b.idx);
    });
    stories.forEach(function (s) {
      items.push({ kind: "story", idx: s.idx, title: val(s.row, "Story"), ref: val(s.row, "Scripture"), places: splitList(val(s.row, "Place")) });
    });
    return items;
  }
  function timelineItemHTML(it) {
    var href = it.kind === "story" ? "#/stories/" + it.idx : "#/timeline/" + it.idx;
    return "<li><a href='" + href + "'>" + esc(it.title) + "</a>" +
      (it.ref ? ' <span class="gen-refs">(' + linkifyScriptureRefs(it.ref) + ")</span>" : "") + "</li>";
  }
  /* ---------- ERA_CIVILIZATIONS: the civilizations and peoples of
     each era, as era-level contemporaries only — never peoples a
     given person personally met or lived under. Every name is an
     exact civilizations or people-groups entry,
     verified against content/civilizations.json and
     content/peoples.json. Individual Israelite tribes are
     omitted (covered by Israel / Judah); entries dated only
     "1st century AD" sit in Early Church, the era of the Acts
     narratives that name them. Used by the Civilizations section of
     people pages and by the timeline visualization. ---------- */
  var ERA_CIVILIZATIONS = {
    "Primeval / Patriarchs": ["Egypt", "Elam", "Babylon", "Israel", "Amorites", "Hivites", "Perizzites", "Jebusites", "Girgashites", "Midianites", "Ishmaelites", "Amalekites", "Cush", "Kenites", "Kenizzites", "Horites", "Kadmonites", "Rephaim", "Nephilim"],
    "Exodus and Wilderness": ["Egypt", "Phoenicia", "Hittite Empire", "Amorites", "Hivites", "Perizzites", "Jebusites", "Girgashites", "Midianites", "Ishmaelites", "Amalekites", "Anakim", "Edom", "Moab", "Ammon", "Elam", "Cush", "Israel", "Kenites", "Kenizzites", "Rephaim", "Nephilim"],
    "Conquest and Judges": ["Egypt", "Phoenicia", "Hittite Empire", "Aram", "Amorites", "Hivites", "Perizzites", "Jebusites", "Girgashites", "Midianites", "Ishmaelites", "Amalekites", "Anakim", "Geshur", "Maacah", "Moab", "Ammon", "Edom", "Elam", "Cush", "Israel", "Judah", "Kenites", "Kenizzites", "Rephaim", "Lydia"],
    "United Monarchy": ["Egypt", "Phoenicia", "Aram", "Moab", "Ammon", "Edom", "Elam", "Cush", "Israel", "Judah", "Amalekites", "Geshur", "Maacah", "Kenites", "Rephaim", "Jebusites", "Lydia", "Libyans", "Put", "Sheba", "Arabians"],
    "Divided Monarchy": ["Egypt", "Phoenicia", "Aram", "Moab", "Ammon", "Edom", "Assyria", "Babylon", "Greece", "Rome", "Elam", "Cush", "Israel", "Judah", "Samaritans", "Amalekites", "Maacah", "Media", "Lydia", "Libyans", "Put", "Sheba", "Arabians", "Avites", "Cuthites", "Sepharvites"],
    "Exile": ["Egypt", "Phoenicia", "Babylon", "Persia", "Greece", "Rome", "Elam", "Cush", "Israel", "Judah", "Samaritans", "Moab", "Ammon", "Edom", "Media", "Lydia", "Libyans", "Put", "Sheba", "Arabians"],
    "Return and Second Temple": ["Egypt", "Phoenicia", "Persia", "Greece", "Rome", "Cush", "Israel", "Judah", "Samaritans", "Moab", "Ammon", "Edom", "Libyans", "Put", "Sheba", "Arabians", "Parthians", "Galatians"],
    "Life of Christ": ["Rome", "Parthians", "Arabians", "Sheba", "Cush", "Galatians", "Israel", "Judah", "Samaritans"],
    "Early Church": ["Rome", "Parthians", "Arabians", "Sheba", "Cush", "Galatians", "Israel", "Judah", "Samaritans", "Alexandrians", "Cappadocians", "Cilicians", "Cretans", "Cypriots", "Cyrenians", "Lycaonians", "Mesopotamians", "Pamphylians", "Phrygians", "Pontians", "Scythians", "Syrophoenicians"]
  };
  /* Places for one profile, derived from existing data only:
     timeline entries whose KeyPersons names the person (exact match)
     combined with those entries' Places, plus stories whose KeyPeople
     names the person combined with the story's Place. Grouped by
     place, in order of first appearance; under each place, the events
     that put the person there, each with its linked Scripture. Places
     from the profile's own Places field with no derived event are
     listed plainly at the end — no purpose is claimed for them. A
     place name with no matching place entry renders as plain text,
     never a broken link. */
  function personPlacesHTML(idx) {
    var row = (data.people || [])[idx] || {};
    var cache = personExtraCache[idx] || (personExtraCache[idx] = {});
    if (!cache.timeline) cache.timeline = personTimelineItems(idx);
    var pmap = {};
    (data.places || []).forEach(function (pr, pi) { pmap[val(pr, "Name")] = pi; });
    var groups = [], byName = {};
    cache.timeline.forEach(function (it) {
      (it.places || []).forEach(function (pname) {
        if (!byName[pname]) { byName[pname] = []; groups.push(pname); }
        byName[pname].push(it);
      });
    });
    function placeNameHTML(pname) {
      if (pmap[pname] !== undefined) return '<a href="#/places/' + pmap[pname] + '">' + esc(pname) + "</a>";
      return esc(pname);
    }
    function placeEventHTML(it) {
      var href = it.kind === "story" ? "#/stories/" + it.idx : "#/timeline/" + it.idx;
      return "<li><a href='" + href + "'>" + esc(it.title) + "</a>" +
        (it.ref ? ' <span class="gen-refs">(' + linkifyScriptureRefs(it.ref) + ")</span>" : "") + "</li>";
    }
    var html = "<h3>Places</h3>";
    groups.forEach(function (pname) {
      html += "<h4>" + placeNameHTML(pname) + "</h4><ul>" +
        byName[pname].map(placeEventHTML).join("") + "</ul>";
    });
    var others = splitList(val(row, "Places")).filter(function (pname) { return !byName[pname]; });
    if (others.length) {
      html += "<h4>Other places named in this profile</h4><ul>" +
        others.map(function (pname) { return "<li>" + placeNameHTML(pname) + "</li>"; }).join("") + "</ul>";
    }
    if (!groups.length && !others.length) {
      html += "<p>No places recorded for this person yet.</p>";
    }
    return html;
  }
  /* Events of the person's life: the old Life timeline content in a
     plain list — timeline events in timeline order, then stories in
     canonical book order, each with its linked Scripture. First 50
     render inline, the rest behind Show more. */
  function personEventsHTML(idx) {
    var cache = personExtraCache[idx] || (personExtraCache[idx] = {});
    if (!cache.timeline) cache.timeline = personTimelineItems(idx);
    var items = cache.timeline;
    var html = "<h3>Events</h3>";
    if (!items.length) {
      html += "<p>No events recorded for this person yet.</p>";
    } else {
      html += "<p class='page-intro'>Timeline events in timeline order, then Bible stories in canonical book order.</p>";
      html += '<ol id="personEventsList">' + items.slice(0, 50).map(timelineItemHTML).join("") + "</ol>";
      if (items.length > 50) html += '<p><button class="btn" id="personEventsMore">Show more (50 of ' + items.length + ")</button></p>";
    }
    return html;
  }
  /* Civilizations, Nations & Tribes for one profile, in two labeled
     groups. "Of their time" reuses the ERA_CIVILIZATIONS table (era-
     level contemporaries only, never peoples the person personally
     met or lived under). "Connected with this person" lists
     civilizations whose RelatedPeople names the person exactly; a
     civilization in both groups appears once, in the connected
     group. Tribe entries now live in the People Groups collection,
     so both collections are searched: moved names link to their
     people-group pages, remaining names to civilization pages. */
  function personCivHTML(idx) {
    var row = (data.people || [])[idx] || {};
    var name = val(row, "Name");
    var era = (val(row, "TimelineEra") || "").trim();
    var cmap = {};
    (data.civilizations || []).forEach(function (cr, ci) { cmap[val(cr, "Civilization")] = { coll: "civilizations", idx: ci }; });
    (data.peoples || []).forEach(function (pr, pi) { cmap[val(pr, "PeopleGroup")] = { coll: "peoples", idx: pi }; });
    var connected = [];
    (data.civilizations || []).forEach(function (cr) {
      if (splitList(val(cr, "RelatedPeople")).indexOf(name) !== -1) connected.push(val(cr, "Civilization"));
    });
    (data.peoples || []).forEach(function (pr) {
      if (splitList(val(pr, "RelatedPeople")).indexOf(name) !== -1) connected.push(val(pr, "PeopleGroup"));
    });
    var connSet = {};
    connected.forEach(function (n) { connSet[n] = true; });
    function civNameHTML(n) {
      var hit = cmap[n];
      if (hit) return '<a href="#/' + hit.coll + '/' + hit.idx + '">' + esc(n) + "</a>";
      return esc(n);
    }
    var html = "<h3>Civilizations, Nations &amp; Tribes</h3>";
    html += "<h4>Of their time</h4>";
    var eraCivs = ERA_CIVILIZATIONS[era];
    if (!era || !eraCivs) {
      html += "<p>No era recorded for this person yet.</p>";
    } else {
      html += "<p>Civilizations and peoples of the " + esc(era) + " era. These shared the person's era — they are not necessarily peoples this person met or lived under.</p>";
      var rest = eraCivs.filter(function (n) { return !connSet[n]; });
      if (!rest.length) {
        html += "<p>Every civilization of this era is listed under Connected with this person.</p>";
      } else {
        html += "<ul>" + rest.map(function (n) { return "<li>" + civNameHTML(n) + "</li>"; }).join("") + "</ul>";
      }
    }
    html += "<h4>Connected with this person</h4>";
    if (!connected.length) {
      html += "<p>No civilizations or nations are directly linked to this person yet.</p>";
    } else {
      html += "<ul>" + connected.map(function (n) { return "<li>" + civNameHTML(n) + "</li>"; }).join("") + "</ul>";
    }
    return html;
  }
  /* People sections (v295): each long section folds open and shut, so a
     profile reads short on a phone. The builders still return their own
     <h3> heading first; the wrapper swaps it for the <summary> and keeps
     the body untouched — the Events "Show more" list and the Verses
     loader still bind to the same ids inside the closed sections.
     Default: Places open, the rest closed. */
  function personSectionWrap(title, inner, open) {
    inner = inner.replace(/^<h3>[^<]*<\/h3>/, "");
    return '<details class="study-section person-section"' + (open ? " open" : "") + "><summary>" + title + "</summary><div class='study-body'>" + inner + "</div></details>";
  }
  function personSectionsHTML(idx) {
    var cache = personExtraCache[idx] || (personExtraCache[idx] = {});
    if (!cache.timeline) cache.timeline = personTimelineItems(idx);
    var html = personSectionWrap("Places", personPlacesHTML(idx), true);
    html += personSectionWrap("Events", personEventsHTML(idx), false);
    html += personSectionWrap("Civilizations, Nations & Tribes", personCivHTML(idx), false);
    html += personSectionWrap("Family", personFamilyHTML(idx), false);
    html += personSectionWrap("Verses mentioning this person", '<h3>Verses mentioning this person</h3><div id="personVersesWrap"><p class="loading">Loading verses…</p></div>', false);
    return html;
  }
  function bindPersonSections(idx) {
    var cache = personExtraCache[idx] || {};
    if (cache.timeline && cache.timeline.length > 50) {
      bindBatchedMore("personEventsList", "personEventsMore", cache.timeline, 50, timelineItemHTML);
    }
    computePersonVerses(idx).then(function (verses) {
      var wrap = document.getElementById("personVersesWrap");
      if (!wrap) return;
      if (!verses.length) {
        wrap.innerHTML = "<p>No other verses indexed for this person yet.</p>";
        return;
      }
      wrap.innerHTML = '<div class="chips" id="personVersesList">' + verses.slice(0, 100).map(verseChipHTML).join("") + "</div>" +
        (verses.length > 100 ? '<p><button class="btn" id="personVersesMore">Show more (100 of ' + verses.length + ")</button></p>" : "");
      if (verses.length > 100) bindBatchedMore("personVersesList", "personVersesMore", verses, 100, verseChipHTML);
    });
  }

  function viewDetail(c, idx) {
    var rows = data[c.id] || [];
    var row = rows[idx];
    if (!row) return viewCollection(c.id, null, new URLSearchParams());
    var html = '<a class="back-link" href="#/' + c.id + '">&larr; All ' + esc(c.label) + "</a>";
    if (c.id === "wordstudies") {
      html += "<h2>" + esc(val(row, "Transliteration")) + ' <span class="word-script">' + esc(val(row, "Word")) + "</span></h2>";
    } else {
      html += "<h2>" + esc(val(row, c.primary)) + "</h2>";
    }
    if (c.id === "places") {
      html += '<p><a class="btn" href="#/atlas?place=' + idx + '">View on map &rarr;</a></p>';
    }
    if (c.id === "objections") {
      html += '<p><a class="btn" href="#/objections/examine/' + idx + '">Work through this step by step &rarr;</a></p>';
    }
    var mapIds = splitList(val(row, "Maps"));
    if (mapIds.length) {
      html += '<div class="map-figures">' + mapIds.map(function (id) {
        var m = maps[id];
        if (!m) return "";
        return '<figure class="map-figure"><img src="' + esc(m.file) + '" alt="' + esc(m.title) + '">' +
          '<figcaption>' + esc(m.title) + " — " + esc(m.credit) +
          ' <a href="' + esc(m.source) + '" target="_blank" rel="noopener">Source</a></figcaption></figure>';
      }).join("") + "</div>";
    }
    var imgSrc = val(row, "Image");
    if (imgSrc) {
      if (imgSrc.charAt(0) === "/") imgSrc = imgSrc.slice(1);
      html += '<figure class="nature-figure"><img src="' + esc(imgSrc) + '" alt="' + esc(val(row, c.primary)) + '">';
      var cap = val(row, "ImageCredit");
      if (cap) {
        html += '<figcaption>' + esc(cap);
        if (val(row, "ImageSource")) html += ' <a href="' + esc(val(row, "ImageSource")) + '" target="_blank" rel="noopener">Source</a>';
        html += '</figcaption>';
      }
      html += '</figure>';
    }
    html += '<div class="detail detail-article">';
    var proseFields = [], metaFields = [];
    Object.keys(row).forEach(function (field) {
      if (field === c.primary) return;  // title already shown above
      if (c.id === "wordstudies" && field === "Word") return;  // shown in the heading
      if (SKIP_FIELDS.indexOf(field) !== -1) return;
      if (VERIF_FIELDS.indexOf(field) !== -1) return;
      if (STUDY_FIELDS.indexOf(field) !== -1 || field === "StudyIntroduction") return;
      var v = val(row, field);
      if (isEmpty(v)) return;
      if (field === "Group" && v === "No") return;  // journeys: individuals carry Group "No"; don't show it
      if (isProseField(field, v)) proseFields.push(field); else metaFields.push(field);
    });
    proseFields.forEach(function (field, i) {
      var rv = renderValue(field, val(row, field));
      var block = /^<(ul|ol|p)[\s>]/.test(rv);  // Lessons/Steps/Questions/Response/DetailedAnswer render as blocks
      if (i === 0) {
        html += block ? rv : '<p class="detail-lede">' + rv + '</p>';
      } else {
        html += '<h3>' + esc(label(field)) + '</h3>' + (block ? rv : '<p>' + rv + '</p>');
      }
    });
    if (metaFields.length) {
      html += '<div class="detail-meta"><h3>Details</h3>';
      metaFields.forEach(function (field) {
        html += '<div class="meta-line"><span class="meta-label">' + esc(label(field)) + ':</span> ' + renderValue(field, val(row, field)) + '</div>';
      });
      html += '</div>';
    }
    if (c.id === "promises") {
      if (isEmpty(val(row, "Condition"))) html += '<p class="promise-note"><strong>Condition:</strong> None stated in Scripture.</p>';
      if (isEmpty(val(row, "Fulfillment"))) html += '<p class="promise-note"><strong>Fulfillment:</strong> Not stated in Scripture for this promise.</p>';
    }
    html += verificationBox(row);
    if (STUDY_FIELDS.some(function (f) { return !isEmpty(val(row, f)); })) {
      html += '<div class="study">';
      var intro = val(row, "StudyIntroduction");
      if (intro) html += '<div class="study-intro">' + renderMarkdown(intro) + "</div>";
      html += '<p class="study-controls"><button type="button" class="btn study-expand">Expand all sections</button> ' +
        '<button type="button" class="btn study-collapse">Collapse all sections</button></p>';
      STUDY_FIELDS.forEach(function (f) {
        var v = val(row, f);
        if (isEmpty(v)) return;
        html += '<details class="study-section"><summary>' + esc(STUDY_LABELS[f] || label(f)) + "</summary><div class=\"study-body\">" + renderMarkdown(v) + "</div></details>";
      });
      html += "</div>";
    }
    if (c.id === "courses") {
      var linked = [];
      (data.quizzes || []).forEach(function (q) {
        if (val(q, "Course") === val(row, "Course") && linked.indexOf(val(q, "Quiz")) === -1) linked.push(val(q, "Quiz"));
      });
      if (linked.length) {
        html += "<h3>Quizzes for this course</h3><ul>" + linked.map(function (q) {
          return '<li><a href="#/quizzes/play/' + encodeURIComponent(q) + '">' + esc(q) + "</a></li>";
        }).join("") + "</ul>";
      }
    }
    if ((c.id === "people" && val(row, "Slug") === "moses") || (c.id === "typology" && val(row, "Slug") === "prophet-like-moses")) {
      html += '<p><a class="btn" href="#/moses-jesus-parallels">Moses and Jesus Christ: 437 Parallels &rarr;</a> The master list showing Jesus as the Prophet like Moses.</p>';
    }
    if (c.id === "people") html += personSectionsHTML(idx);
    html += "</div>";
    app.innerHTML = html;
    var study = app.querySelector(".study");
    if (study) {
      var expand = study.querySelector(".study-expand");
      var collapse = study.querySelector(".study-collapse");
      if (expand) expand.addEventListener("click", function () {
        study.querySelectorAll("details.study-section").forEach(function (d) { d.open = true; });
      });
      if (collapse) collapse.addEventListener("click", function () {
        study.querySelectorAll("details.study-section").forEach(function (d) { d.open = false; });
      });
    }
    if (c.id === "people") bindPersonSections(idx);
    mountListenButton(function () { return detailSpeechText(c, row); });
    window.scrollTo(0, 0);
  }

  /* ---------- quizzes ---------- */
  function quizGroups() {
    var groups = [], seen = {};
    (data.quizzes || []).forEach(function (q) {
      var name = val(q, "Quiz");
      if (!seen[name]) { seen[name] = { name: name, course: val(q, "Course"), qs: [] }; groups.push(seen[name]); }
      seen[name].qs.push(q);
    });
    return groups;
  }
  function quizInCategory(g, key) {
    if (!key) return true;
    if (key === "ot") return g.course === "Old Testament Survey";
    if (key === "nt") return g.course === "New Testament Survey";
    if (key === "stories") return / Story Quiz$/.test(g.name);
    if (key === "topics") return !/ Story Quiz$/.test(g.name);
    if (key === "people") return ["Old Testament People Quiz", "New Testament People Quiz", "Women of the Bible Quiz", "Men of the Bible Quiz", "Who Said It? Quiz"].indexOf(g.name) !== -1;
    if (key === "blog") return g.qs.some(function (q) { return (val(q, "ReadingLink") || "").indexOf("#/blog/") === 0; });
    return true;
  }
  function viewQuizList(params) {
    var cat = params.get("category") || "";
    if (cat === "topic") cat = "topics";
    if (["", "ot", "nt", "stories", "topics", "people", "blog"].indexOf(cat) === -1) cat = "";
    var groups = quizGroups();
    var cats = [
      { key: "", label: "All quizzes" },
      { key: "ot", label: "Old Testament" },
      { key: "nt", label: "New Testament" },
      { key: "stories", label: "Bible Stories" },
      { key: "topics", label: "Bible Topics" },
      { key: "people", label: "People of the Bible" },
      { key: "blog", label: "From the Blog" }
    ];
    cats.forEach(function (c) {
      c.count = groups.filter(function (g) { return quizInCategory(g, c.key); }).length;
    });
    var html = "<h2>Quizzes</h2><p class='page-intro'>Test what you've learned — every answer teaches. " +
      (data.quizzes || []).length + " questions across " + groups.length + " quizzes.</p>";
    var shown = groups.filter(function (g) {
      return quizInCategory(g, cat);
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    html += '<div class="controls"><div class="filter-menu"><button class="btn" id="quizFilterMenuBtn" type="button" ' +
      'aria-expanded="false" aria-controls="quizFilterPanel">Filter' + (cat ? " (1)" : "") + "</button>" +
      '<div class="filter-panel" id="quizFilterPanel">' +
      '<label class="filter-field"><span>Category</span>' +
      '<select id="quizCategorySelect">' +
      cats.map(function (c) {
        return '<option value="' + c.key + '"' + (cat === c.key ? " selected" : "") + ">" +
          esc(c.label) + " (" + c.count + ")</option>";
      }).join("") + "</select></label>" +
      '<p class="filter-count">' + shown.length + " quizzes match</p>" +
      '<p><button class="btn" id="quizFilterClearBtn" type="button">Clear all filters</button></p>' +
      "</div></div></div>";
    html += '<div class="card-grid">' + shown.map(function (g) {
      var counts = {};
      g.qs.forEach(function (q) { var d = val(q, "Difficulty"); counts[d] = (counts[d] || 0) + 1; });
      var breakdown = Object.keys(counts).map(function (d) { return d + " " + counts[d]; }).join(" · ");
      return '<a class="card" href="#/quizzes/play/' + encodeURIComponent(g.name) + '"><h3>' + esc(g.name) +
        "</h3><p class='meta'>" + esc(g.course) + "</p><p class='meta'>" + g.qs.length +
        " questions &middot; " + esc(breakdown) + "</p></a>";
    }).join("") + "</div>";
    if (!shown.length) html += '<p class="empty">No quizzes in this category.</p>';
    app.innerHTML = html;
    var sel = document.getElementById("quizCategorySelect");
    if (sel) sel.addEventListener("change", function () {
      navigate(sel.value ? "#/quizzes?category=" + sel.value : "#/quizzes", true);
    });
    var quizMenuBtn = document.getElementById("quizFilterMenuBtn");
    var quizPanel = document.getElementById("quizFilterPanel");
    if (quizMenuBtn && quizPanel) {
      quizMenuBtn.addEventListener("click", function () {
        var open = quizPanel.classList.toggle("open");
        quizMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      quizPanel.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          quizPanel.classList.remove("open");
          quizMenuBtn.setAttribute("aria-expanded", "false");
          quizMenuBtn.focus();
        }
      });
      var quizClear = document.getElementById("quizFilterClearBtn");
      if (quizClear) quizClear.addEventListener("click", function () { navigate("#/quizzes", true); });
    }
    window.scrollTo(0, 0);
  }
  function viewQuizPlay(name, params) {
    var group = quizGroups().filter(function (g) { return g.name === name; })[0];
    if (!group) return viewQuizList(params);
    var startDiff = params.get("difficulty") || "";
    if (["", "Easy", "Medium", "Hard"].indexOf(startDiff) === -1) startDiff = "";
    var st = { stage: "start", diff: startDiff, i: 0, correct: 0, wrong: 0 };
    function filteredQs() {
      return st.diff ? group.qs.filter(function (q) { return val(q, "Difficulty") === st.diff; }) : group.qs.slice();
    }
    function diffBreakdown(qs) {
      var counts = {};
      qs.forEach(function (q) { var d = val(q, "Difficulty"); counts[d] = (counts[d] || 0) + 1; });
      return Object.keys(counts).map(function (d) { return d + " " + counts[d]; }).join(" · ");
    }
    function diffChips() {
      return '<div class="chips"><span class="chip-label">Difficulty:</span>' +
        ["", "Easy", "Medium", "Hard"].map(function (d) {
          return '<button class="chip' + (st.diff === d ? " active" : "") + '" data-diff="' + d + '">' + (d || "All") + "</button>";
        }).join("") + "</div>";
    }
    function renderStart() {
      var qs = filteredQs();
      var html = '<a class="back-link" href="#/quizzes">&larr; All quizzes</a><h2>' + esc(group.name) + "</h2>" +
        '<p class="page-intro">Test your Bible knowledge &mdash; every answer teaches. Answer each question and you will see right away whether you got it right, with an explanation from Scripture.</p>' +
        (group.course ? '<p class="meta"><strong>Theme:</strong> ' + esc(group.course) + "</p>" : "") +
        '<p class="meta">' + group.qs.length + " questions &middot; " + esc(diffBreakdown(group.qs)) + "</p>" +
        verificationBox(group.qs[0]) +
        (function () {
          var reading = null;
          group.qs.forEach(function (q) { if (!reading && !isEmpty(val(q, "ReadingLink"))) reading = q; });
          if (!reading) return '<p class="meta">Trivia &mdash; answerable from reading Scripture, no extra reading needed.</p>';
          var rl = val(reading, "ReadingLink");
          var rt = val(reading, "ReadingTitle") || "Read this first";
          var ext = rl.charAt(0) !== "#";
          return '<div class="quiz-reading"><strong>Before you begin &mdash; this quiz draws on reading material.</strong><br>' +
            '<a href="' + esc(rl) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + '>' + esc(rt) + "</a> &mdash; read it first, then come back and begin.</div>";
        })() +
        diffChips();
      if (qs.length) {
        html += '<p class="meta">Playing' + (st.diff ? " " + esc(st.diff) + " questions" : "") + ": " + qs.length + " question" + (qs.length === 1 ? "" : "s") + ".</p>" +
          '<button class="quiz-btn" id="quizBegin">Begin quiz</button>';
      } else {
        html += '<p class="empty">No questions at this difficulty &mdash; choose another difficulty above.</p>';
      }
      app.innerHTML = html;
      app.querySelectorAll("[data-diff]").forEach(function (btn) {
        btn.addEventListener("click", function () { st.diff = btn.getAttribute("data-diff"); renderStart(); });
      });
      var begin = document.getElementById("quizBegin");
      if (begin) begin.addEventListener("click", function () { st.stage = "play"; st.i = 0; st.correct = 0; st.wrong = 0; renderQuestion(); });
      window.scrollTo(0, 0);
    }
    function renderQuestion() {
      var qs = filteredQs();
      var q = qs[st.i];
      var html = '<a class="back-link" href="#/quizzes">&larr; Quit quiz</a><h2>' + esc(group.name) + "</h2>" +
        '<p class="quiz-progress">Question ' + (st.i + 1) + " of " + qs.length + " &middot; Correct: " + st.correct + " &middot; Wrong: " + st.wrong + "</p>" +
        '<div class="question-card"><h3>' + esc(val(q, "Question")) + "</h3>" +
        '<div class="options">' + ["A", "B", "C", "D"].map(function (letter) {
          return '<button class="option-btn" data-letter="' + letter + '"><strong>' + letter + ".</strong> " +
            esc(val(q, "Option" + letter)) + "</button>";
        }).join("") + "</div>" +
        '<div class="explanation" hidden></div>' +
        '<button class="quiz-btn" id="quizNext" hidden>' + (st.i + 1 === qs.length ? "See my grade" : "Next question") + "</button></div>";
      app.innerHTML = html;
      var card = app.querySelector(".question-card");
      var right = val(q, "CorrectAnswer");
      card.querySelectorAll(".option-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var picked = btn.getAttribute("data-letter");
          card.querySelectorAll(".option-btn").forEach(function (b) {
            b.disabled = true;
            if (b.getAttribute("data-letter") === right) b.classList.add("correct");
          });
          var fb = card.querySelector(".explanation");
          var note = (val(q, "ScriptureReference") ? " <em>(" + linkifyScriptureRefs(val(q, "ScriptureReference")) + ")</em>" : "");
          if (picked === right) {
            st.correct++;
            fb.innerHTML = "<strong>Correct!</strong> &mdash; " + esc(val(q, "Explanation")) + note;
          } else {
            st.wrong++;
            btn.classList.add("wrong");
            fb.innerHTML = "<strong>Not quite &mdash; the correct answer is " + esc(right) + ".</strong> &mdash; " + esc(val(q, "Explanation")) + note;
          }
          fb.hidden = false;
          var next = document.getElementById("quizNext");
          next.hidden = false;
          next.addEventListener("click", function () {
            st.i++;
            if (st.i < qs.length) renderQuestion(); else renderGrade();
          });
          var prog = app.querySelector(".quiz-progress");
          if (prog) prog.textContent = "Question " + (st.i + 1) + " of " + qs.length + " · Correct: " + st.correct + " · Wrong: " + st.wrong;
        });
      });
      window.scrollTo(0, 0);
    }
    function renderGrade() {
      var qs = filteredQs();
      var total = qs.length;
      var pct = total ? Math.round(st.correct / total * 100) : 0;
      var msg = pct === 100 ? "Perfect score &mdash; excellent Bible knowledge!" :
        pct >= 70 ? "Well done &mdash; strong Bible knowledge!" :
        pct >= 40 ? "Good effort &mdash; read back over the explanations and try again!" :
        "Keep studying &mdash; every answer teaches. Try again!";
      app.innerHTML = '<a class="back-link" href="#/quizzes">&larr; All quizzes</a><h2>' + esc(group.name) + "</h2>" +
        '<div class="quiz-grade"><p class="grade-big">You got ' + st.correct + " right and " + st.wrong + " wrong out of " + total + ".</p>" +
        '<p class="grade-pct">' + pct + "% correct</p><p>" + msg + "</p></div>" +
        '<button class="quiz-btn" id="quizRetake">Retake quiz</button> ' +
        '<a class="quiz-btn quiz-btn-link" href="#/quizzes">Back to all quizzes</a>';
      document.getElementById("quizRetake").addEventListener("click", function () { st.stage = "start"; st.i = 0; st.correct = 0; st.wrong = 0; renderStart(); });
      window.scrollTo(0, 0);
    }
    renderStart();
  }

  /* ---------- home / explore / blog / about / search ---------- */
  /* Line art Lorraine creates herself, one per collection tile and one per
     blog post. Add the file under assets/lineart/ and list it here; the
     tile/post shows it automatically. Empty until her art arrives. */
  var TILE_ART = { timeline: "assets/lineart/timeline.png", people: "assets/lineart/people.png?v=2", books: "assets/lineart/books.png", finds: "assets/lineart/finds.jpg?v=3", places: "assets/lineart/places.jpg", topics: "assets/lineart/topics.jpg", hymns: "assets/lineart/hymns.jpg", wordstudies: "assets/lineart/wordstudies.jpg", jewishculture: "assets/lineart/jewishculture.jpg", socialmedia: "assets/lineart/socialmedia.jpg", nature: "assets/lineart/nature.jpg", civilizations: "assets/lineart/civilizations.jpg", manuscripts: "assets/lineart/manuscripts.jpg", stories: "assets/lineart/stories.jpg" };
  var POST_ART = { "do-animals-go-to-heaven": "assets/lineart/do-animals-go-to-heaven.jpg", "christianity-invites-testing-because-its-true": "assets/lineart/christianity-invites-testing-because-its-true.jpg", "how-to-study-the-bible": "assets/lineart/how-to-study-the-bible.jpg", "why-hope-anchored-in-christ": "assets/lineart/why-hope-anchored-in-christ.jpg" };
  /* Blog post teaser cards, in the style of the mockup's bottom row:
     image on the left when post art exists, label + title + excerpt +
     "Read the Post" arrow on the right. Excerpts fill in from each post's
     first paragraph once its file loads; cards read fine without them. */
  function postRowCard(p, label) {
    var art = POST_ART[p.slug] ? "<img class='post-row-art' src='" + esc(POST_ART[p.slug]) + "' alt=''>" : "";
    var cardLabel = label || (p.series ? "Series: " + p.series + (p.part ? " · Part " + p.part : "") : (p.category || "From the blog"));
    return '<a class="post-row-card" href="#/blog/' + esc(p.slug) + '">' + art + "<div class='post-row-body'>" +
      '<span class="post-row-label">' + esc(cardLabel) + "</span>" +
      "<h3>" + esc(p.title) + "</h3>" +
      '<p class="post-row-excerpt" data-excerpt-for="' + esc(p.slug) + '"></p>' +
      '<p class="post-row-meta">' + esc(shortDate(p.date)) + (p.scripture ? " &middot; " + esc(p.scripture) : "") + "</p>" +
      '<span class="post-row-more">Read the Post &rarr;</span></div></a>';
  }
  function loadExcerpts() {
    posts.forEach(function (p) {
      var el = document.querySelector('[data-excerpt-for="' + p.slug + '"]');
      if (!el) return;
      fetch(p.raw || (p.file + "?v=" + ASSET_V), { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(p.file); return r.text(); }).then(function (text) {
        var body = text.replace(/^---[\s\S]*?---\s*/, "");
        var para = body.split(/\n\s*\n/).filter(function (chunk) { return chunk.trim() && chunk.trim().charAt(0) !== "#"; })[0] || "";
        var clean = para.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_]+/g, "").replace(/\s+/g, " ").trim();
        if (clean.length > 180) clean = clean.slice(0, 180).replace(/\s+\S*$/, "") + "…";
        if (clean && document.body.contains(el)) el.textContent = clean;
      }).catch(function () { /* excerpt stays empty; the card still reads fine */ });
    });
  }
  function collectionCard(c) {
    var n = c.id === "quizzes" ? quizGroups().length : (data[c.id] || []).length;
    var blurb = c.blurb;
    (explorePage.blurbs || []).forEach(function (b) { if (b.collection === c.id && b.blurb) blurb = b.blurb; });
    var art = TILE_ART[c.id] ? "<img class='card-art' src='" + esc(TILE_ART[c.id]) + "' alt=''>" : "";
    return '<a class="card" href="#/' + c.id + '">' + art + "<h3>" + esc(c.label) + "</h3>" +
      '<p class="meta">' + n + " entries</p><p class='snippet'>" + esc(blurb) + "</p></a>";
  }
  /* ---------- retro homepage (v217) ----------
     Banded retro restyle of the original home view: teal hero,
     guided path, then the original stats, latest
     post, and More-to-explore links restyled into bands. Every link
     below is an existing route. The four path steps replace the full
     Explore grid on the homepage (v219); the full grid still lives on
     #/explore, untouched, via the "Browse everything" link — and since
     v220 it ALSO appeared on the homepage grouped under the four
     guided-path steps (NOT the Explore section headings, per her
     correction); v222 merged the two into the single journey section
     below, and the old 11-door path band is gone; v224 removed the
     About Us band from the homepage (the #/about page itself stays). */
  /* ---------- library gateways (v300) ----------
     Nine subject doorways into the library — Lorraine's own plan,
     pasted 2026-11-13 ("Do this for explore page"). The Explore page
     shows the category cards (an empty category stays hidden until
     a collection lands) plus an Interactive section; each gateway
     lists its real collections (via collectionCard, so entry counts
     stay live). Every collection has exactly one home:
       biblical-studies: books stories people places timeline
         wordstudies hermeneutics jewishculture topics journeys
         (+ the Genealogy and Atlas tool cards — "genealogy" and
         "atlas" are pseudo-ids, not collections, so the count line
         says 10 collections)
       theology-doctrine: god doctrines heresies promises identity laws
       apologetics-reasoning: apologetics objections fallacies
         questions difficultpassages perspectives
       history-heritage: finds manuscripts civilizations peoples heritage
       prophecy-fulfillment: prophecies typology
       comparative-religion: (empty — World Religions & Worldviews
         lands here when built; the card stays hidden while empty)
       christian-living: politics socialmedia
       christian-education: courses studyguides quizzes
       worship-creation: hymns nature
     Journeys was overlooked in her plan's member lists; it keeps its
     Explore home in Biblical Studies so no collection is left out.
     Heretical Teachings moved to Theology & Christian Doctrine (v302);
     Biblical Atlas moved from the Interactive section into Biblical
     Studies as a tool card, and the Timeline's Interactive duplicate
     was removed (its collection card is already there).
     The old six-subject table (study/apologetics/history/theology/
     science/art) is gone; an old #/library/<key> falls back to
     viewLibraryHome via the unknown-key check in viewLibrary. */
  /* Twelve departments (v382, Lorraine's library reorganization):
     every collection placed once; `also` cards cross-link secondary
     homes without duplicating content. Collection URLs unchanged;
     old category keys redirect in viewLibrary. */
  var LIBRARY_GATEWAYS = [
    { key: "biblical-studies", title: "Biblical Studies", desc: "Scripture itself — its books, stories, themes, languages, prophecy, and interpretation",
      ids: ["stories", "topics", "laws", "hermeneutics", "wordstudies", "prophecies", "typology", "difficultpassages", "questions", "genealogy", "atlas"] },
    { key: "theology-doctrine", title: "Theology & Doctrine", desc: "The nature of God, Christian beliefs, and biblical teachings",
      ids: ["doctrines", "god", "misconceptions", "suffering", "heresies"] },
    { key: "christian-apologetics", title: "Christian Apologetics", desc: "Evidence, objections, logic, and defending the faith",
      ids: ["apologetics", "objections", "truth-logic", "fallacies", "perspectives", "sayings"],
      also: [{ href: "#/library/contextual-apologetics", title: "Contextual Apologetics",
               meta: "8 collections · interactive guide",
               desc: "Understanding the person behind the questions — by discipline, worldview, experience, and objection." }] },
    { key: "biblical-history", title: "Biblical History & Context", desc: "The historical world of Scripture — civilizations, cultures, and journeys",
      ids: ["civilizations", "jewishculture", "journeys"] },
    { key: "biblical-encyclopedia", title: "Biblical Encyclopedia", desc: "People, places, peoples, genealogies, and the map of the biblical world",
      ids: ["books", "timeline", "people", "places", "peoples"] },
    { key: "archaeology-evidence", title: "Archaeology & Historical Evidence", desc: "Discoveries, manuscripts, and the physical evidence behind the text",
      ids: ["finds", "manuscripts"],
      also: [{ href: "#/verification", title: "Verification",
               meta: "Source verification",
               desc: "How every entry on this site is checked, and what its status means." }] },
    { key: "worldviews-religions", title: "Worldviews & Comparative Religions", desc: "Competing explanations of reality, examined fairly and answered honestly",
      ids: [],
      note: "Profiles of the world's religions and worldviews are being prepared. Until they land, start with these:",
      also: [{ coll: "contextual-worldviews" }, { coll: "contextual-epistemology" }] },
    { key: "science-creation", title: "Science, Creation & Reality", desc: "The created order, investigated — and what it reveals about its Maker",
      ids: ["nature"],
      also: [{ coll: "contextual-disciplines" }, { coll: "perspectives" }] },
    { key: "church-history", title: "Church History & Christian Heritage", desc: "Two thousand years of the church — its people, witness, and song",
      ids: ["heritage", "influence", "testimonies", "symbolism", "hymns"] },
    { key: "christian-living", title: "Christian Living & Spiritual Growth", desc: "Biblical principles applied to life, identity, and contemporary issues",
      ids: ["identity", "promises", "ethics", "politics", "socialmedia", "contextual-stories", "lessons-creation"] },
    { key: "learning-teaching", title: "Learning & Teaching Resources", desc: "Structured learning, study guides, quizzes, and stories that teach",
      ids: ["courses", "studyguides", "parenting", "quizzes"] }
  ];
  var LIBRARY_KEY_REDIRECTS = {
    "apologetics-reasoning": "christian-apologetics",
    "history-heritage": "biblical-history",
    "prophecy-fulfillment": "biblical-studies",
    "comparative-religion": "worldviews-religions",
    "christian-education": "learning-teaching",
    "worship-creation": "science-creation"
  };
  function libraryGateway(key) {
    return LIBRARY_GATEWAYS.filter(function (g) { return g.key === key; })[0];
  }

  /* ---------- Moses and Jesus parallels (v403) ----------
     Lorraine's master list: 437 numbered parallels showing Jesus as
     the Prophet like Moses (Deuteronomy 18:15-19), in
     content/moses-jesus-parallels.json. Linked from Foreshadows. */
  function viewMosesParallels() {
    app.innerHTML = "<h2>Moses and Jesus Christ</h2><p class='page-intro'>Loading the master list of biblical parallels\u2026</p>";
    fetch("content/moses-jesus-parallels.json?v=" + ASSET_V).then(function (r) { return r.json(); }).then(function (d) {
      function table(leftLabel, rightLabel, rows) {
        var h = "<div class='parallel-wrap'><table class='parallel-table'><thead><tr><th class='parallel-num'>#</th><th>" +
          esc(leftLabel) + "</th><th>" + esc(rightLabel) + "</th></tr></thead><tbody>";
        rows.forEach(function (row) {
          h += "<tr><td class='parallel-num'>" + row[0] + "</td><td>" + esc(row[1]) + "</td><td>" + esc(row[2]) + "</td></tr>";
        });
        return h + "</tbody></table></div>";
      }
      function pairTable(leftLabel, rightLabel, pairs) {
        var h = "<div class='parallel-wrap'><table class='parallel-table'><thead><tr><th>" +
          esc(leftLabel) + "</th><th>" + esc(rightLabel) + "</th></tr></thead><tbody>";
        pairs.forEach(function (row) {
          h += "<tr><td>" + esc(row[0]) + "</td><td>" + esc(row[1]) + "</td></tr>";
        });
        return h + "</tbody></table></div>";
      }
      var html = "<a class='back-link' href='#/typology'>&larr; Foreshadows of Christ</a>" +
        "<h2>Moses and Jesus Christ: Master List of Biblical Parallels</h2>" +
        "<p class='page-intro'>Jesus is the Prophet like Moses promised in Deuteronomy 18:15\u201319. " +
        "These 437 parallels show how the concepts of the Old Testament are fulfilled in the New \u2014 they are not foreign to it.</p>";
      (d.intro || []).forEach(function (para) { html += "<p>" + esc(para) + "</p>"; });
      html += "<details class='parallel-toc'><summary>Jump to a section (27 sections)</summary><ol>";
      d.sections.forEach(function (sec, i) {
        html += "<li><a href='#/moses-jesus-parallels' data-parallel-jump='" + i + "'>" + esc(sec.title) + "</a></li>";
      });
      html += "<li><a href='#/moses-jesus-parallels' data-parallel-jump='doctrines'>The overarching theological parallels</a></li>" +
        "<li><a href='#/moses-jesus-parallels' data-parallel-jump='exodus'>The entire Exodus as a picture of salvation</a></li>" +
        "<li><a href='#/moses-jesus-parallels' data-parallel-jump='fulfillment'>What Moses foreshadowed but only Jesus could fulfill</a></li></ol></details>";
      d.sections.forEach(function (sec, i) {
        html += "<h3 id='parallel-sec-" + i + "'>" + esc(sec.title) + "</h3>" + table(sec.leftLabel, sec.rightLabel, sec.rows);
      });
      html += "<h3 id='parallel-sec-doctrines'>The overarching theological parallels</h3><p>" + esc(d.doctrinesIntro || "") + "</p>" +
        table("Doctrine", "Exodus foreshadowing", d.doctrines);
      html += "<h3 id='parallel-sec-exodus'>The entire Exodus as a picture of salvation</h3>" +
        pairTable("In the Exodus", "Fulfilled in Christ", d.exodusPicture);
      html += "<h3 id='parallel-sec-fulfillment'>What Moses foreshadowed but only Jesus could fulfill</h3>" +
        pairTable("Moses \u2014 the type", "Jesus \u2014 the fulfillment", d.typeFulfillment);
      (d.closing || []).forEach(function (para) { html += "<p>" + esc(para) + "</p>"; });
      html += "<p><a class='btn' href='#/isaiah-53-suffering-servant'>Isaiah 53: Israel or Jesus as the Suffering Servant?</a> <a class='btn' href='#/typology'>More Foreshadows of Christ</a></p>";
      app.innerHTML = html;
      app.querySelectorAll("[data-parallel-jump]").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var target = document.getElementById("parallel-sec-" + a.getAttribute("data-parallel-jump"));
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }).catch(function () {
      app.innerHTML = "<h2>Moses and Jesus Christ</h2><p class='empty'>The parallels list could not be loaded. Please try again.</p>";
    });
  }



  /* Highlight the substituted identity words (Israel / Jesus) in
     quoted prophecy passages so the substitution is visible. */
  function highlightSubstituted(text) {
    return esc(text).replace(/\b(Israel(?:'s|\u2019s)?|Jesus(?:'|\u2019s)?|Christ(?:'s|\u2019s)?|Messiah)\b/g,
      "<mark class='sub-highlight'>$1</mark>");
  }
  /* ---------- Isaiah 53 suffering servant (v404) ----------
     Lorraine's article: Israel or Jesus as the suffering servant,
     content/isaiah53.json blocks. Linked from Biblical Prophecies
     and from the Moses parallels page. */
  function viewIsaiah53() {
    app.innerHTML = "<h2>Isaiah 53: Israel or Jesus as the Suffering Servant?</h2><p class='page-intro'>Loading\u2026</p>";
    fetch("content/isaiah53.json?v=" + ASSET_V).then(function (r) { return r.json(); }).then(function (d) {
      var html = "<a class='back-link' href='#/prophecies'>&larr; Biblical Prophecies</a>" +
        "<h2>" + esc(d.title) + "</h2>";
      d.blocks.forEach(function (b) {
        if (b.type === "para") html += "<p>" + esc(b.text) + "</p>";
        else if (b.type === "heading") html += "<h3>" + esc(b.text) + "</h3>";
        else if (b.type === "verse") html += "<p class='servant-verse'><strong>" + esc(b.ref) + "</strong><br>" + highlightSubstituted(b.text) + "</p>";
        else if (b.type === "quote") html += "<blockquote class='servant-quote'>" +
          (b.ref ? "<strong>" + esc(b.ref) + "</strong><br>" : "") + highlightSubstituted(b.text) + "</blockquote>";
        else if (b.type === "list") html += "<ul>" + b.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
        else if (b.type === "table") {
          html += "<div class='parallel-wrap'><table class='parallel-table'><thead><tr>" +
            b.headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
            b.rows.map(function (row) {
              return "<tr>" + row.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("") + "</tr>";
            }).join("") + "</tbody></table></div>";
        }
      });
      html += "<p><a class='btn' href='#/moses-jesus-parallels'>Moses and Jesus Christ: 437 Parallels</a> " +
        "<a class='btn' href='#/prophecies'>More Biblical Prophecies</a></p>";
      app.innerHTML = html;
    }).catch(function () {
      app.innerHTML = "<h2>Isaiah 53</h2><p class='empty'>This article could not be loaded. Please try again.</p>";
    });
  }


  /* ---------- Prophecies Examined (v405) ----------
     Lorraine's series: prophecies said to refer to Jesus, examined
     against the Jewish/nonbeliever reading, Isaiah 53 as template.
     Articles in content/prophecies-examined/<slug>.json. */
  var PROPHECIES_EXAMINED = [
    ["genesis-3-15-seed-of-the-woman", "Genesis 3:15: The Seed of the Woman", "Specifically Jesus"],
    ["genesis-49-10-shiloh", "Genesis 49:10: Who Is Shiloh?", "Specifically Jesus"],
    ["numbers-24-17-star", "Numbers 24:17: A Star Out of Jacob", "Two fulfillments: David immediately in part, Jesus ultimately"],
    ["second-samuel-7-davids-son", "2 Samuel 7: David's Son Who Reigns Forever", "Two fulfillments: Solomon immediately, Jesus ultimately"],
    ["psalm-16-10-resurrection", "Psalm 16:10: 'Thou Wilt Not Leave My Soul in Hell'", "Specifically Jesus"],
    ["psalm-22-pierced", "Psalm 22: David's Suffering or the Crucifixion Foretold?", "Two fulfillments: David immediately, Jesus ultimately"],
    ["psalm-110-my-lord", "Psalm 110:1: David's Son or David's Lord?", "Specifically Jesus"],
    ["isaiah-7-14-virgin-birth", "Isaiah 7:14: Virgin or Young Woman?", "Two fulfillments: a sign in Ahaz's day, ultimately Jesus"],
    ["isaiah-9-6-7-child", "Isaiah 9:6–7: The Child Called Mighty God", "Two fulfillments: a royal child in Isaiah's day (often identified as Hezekiah), ultimately Jesus"],
    ["micah-5-2-bethlehem", "Micah 5:2: Born in Bethlehem?", "Specifically Jesus"],
    ["hosea-11-1-out-of-egypt", "Hosea 11:1: 'Out of Egypt I Called My Son'", "Two fulfillments: Israel first, Jesus ultimately"],
    ["daniel-9-seventy-weeks", "Daniel 9: The Seventy Weeks — Jesus or Antiochus?", "Specifically Jesus"],
    ["zechariah-11-thirty-pieces", "Zechariah 11: Thirty Pieces of Silver", "Specifically Jesus"],
    ["zechariah-12-10-pierced", "Zechariah 12:10: 'They Shall Look Upon Me Whom They Have Pierced'", "Specifically Jesus"]
  ];
  function renderArticleBlocks(d) {
    var html = "";
    d.blocks.forEach(function (b) {
      if (b.type === "para") html += "<p>" + esc(b.text) + "</p>";
      else if (b.type === "heading") html += "<h3>" + esc(b.text) + "</h3>";
      else if (b.type === "verse") html += "<p class='servant-verse'><strong>" + esc(b.ref) + "</strong><br>" + highlightSubstituted(b.text) + "</p>";
      else if (b.type === "quote") html += "<blockquote class='servant-quote'>" +
        (b.ref ? "<strong>" + esc(b.ref) + "</strong><br>" : "") + highlightSubstituted(b.text) + "</blockquote>";
      else if (b.type === "list") html += "<ul>" + b.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
      else if (b.type === "table") {
        html += "<div class='parallel-wrap'><table class='parallel-table'><thead><tr>" +
          b.headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
          b.rows.map(function (row) {
            return "<tr>" + row.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table></div>";
      }
    });
    return html;
  }
  function viewPropheciesExamined() {
    var html = "<a class='back-link' href='#/prophecies'>&larr; Biblical Prophecies</a>" +
      "<h2>Prophecies Examined: Jesus, or Someone Else?</h2>" +
      "<p class='page-intro'>Prophecies said to refer to Jesus, examined honestly against the claim that they refer to someone or something else. " +
      "Some have two fulfillments \u2014 immediate and ultimate, like the Prophet like Moses: Joshua first, Jesus ultimately. " +
      "Others are specifically Jesus, like the Suffering Servant. Each examination states the other reading fairly, then tests both against the text.</p>" +
      "<div class='card-grid'>" +
      "<a class='card' href='#/isaiah-53-suffering-servant'><h3>Isaiah 53: Israel or Jesus as the Suffering Servant?</h3>" +
      "<p><span class='badge'>Specifically Jesus</span></p><p>The template for this series: both identities substituted into the passage and tested verse by verse.</p></a>" +
      "<a class='card' href='#/moses-jesus-parallels'><h3>Moses and Jesus Christ: 437 Parallels</h3>" +
      "<p><span class='badge'>Two fulfillments</span></p><p>Jesus the Prophet like Moses \u2014 Joshua immediately, Jesus ultimately.</p></a>";
    PROPHECIES_EXAMINED.forEach(function (item) {
      html += "<a class='card' href='#/prophecies-examined/" + item[0] + "'><h3>" + esc(item[1]) + "</h3>" +
        "<p><span class='badge'>" + esc(item[2]) + "</span></p></a>";
    });
    html += "</div>";
    app.innerHTML = html;
  }
  function viewProphecyExamined(slug) {
    var known = PROPHECIES_EXAMINED.some(function (i) { return i[0] === slug; });
    if (!known) return viewPropheciesExamined();
    app.innerHTML = "<h2>Prophecies Examined</h2><p class='page-intro'>Loading\u2026</p>";
    fetch("content/prophecies-examined/" + slug + ".json?v=" + ASSET_V).then(function (r) { return r.json(); }).then(function (d) {
      app.innerHTML = "<a class='back-link' href='#/prophecies-examined'>&larr; Prophecies Examined</a>" +
        "<h2>" + esc(d.title) + "</h2>" +
        "<p><span class='badge'>" + esc(d.classification) + "</span></p>" +
        renderArticleBlocks(d) +
        "<p><a class='btn' href='#/prophecies-examined'>All Prophecies Examined</a> " +
        "<a class='btn' href='#/isaiah-53-suffering-servant'>Isaiah 53: The Suffering Servant</a></p>";
    }).catch(function () {
      app.innerHTML = "<h2>Prophecies Examined</h2><p class='empty'>This article could not be loaded. Please try again.</p>";
    });
  }

  /* ---------- College-level courses (v396 pilot) ----------
     Full lessons for courses that have them (content/course-lessons.json,
     keyed by course slug). Syllabus page, lesson pages, progress in
     localStorage, flashcards, workbook download, final exam link, and a
     printable certificate. Courses without lessons keep the generic
     detail page. */
  var courseLessons = {};
  var COURSE_AUDIO_SLUGS = { "christian-apologetics-101": true, "discipleship-following-jesus": true, "thinking-clearly-logical-fallacies-and-the-logic-of-faith": true, "the-cumulative-case-for-christianity": true, "how-christianity-changed-the-world": true };
  var COURSE_EXAMS = {
    "christian-apologetics-101": "Apologetics Quiz",
    "thinking-clearly-logical-fallacies-and-the-logic-of-faith": "Logic and Faith Quiz",
    "the-cumulative-case-for-christianity": "Cumulative Case Quiz",
    "how-christianity-changed-the-world": "Changed the World Quiz",
    "why-an-evil-god-is-self-defeating": "Evil God Quiz"
  };
  function courseProgress(slug) {
    try { return JSON.parse(localStorage.getItem("hac_course_" + slug) || "[]"); }
    catch (e) { return []; }
  }
  function setCourseProgress(slug, done) {
    try { localStorage.setItem("hac_course_" + slug, JSON.stringify(done)); } catch (e) {}
  }
  function courseModules(slug) {
    var lessons = courseLessons[slug] || [];
    var modules = [], seen = {};
    lessons.forEach(function (l, i) {
      if (!seen[l.module]) { seen[l.module] = { title: l.module, lessons: [] }; modules.push(seen[l.module]); }
      seen[l.module].lessons.push({ lesson: l, idx: i });
    });
    return modules;
  }
  function viewCourse(idx) {
    var rows = data.courses || [];
    var row = rows[idx];
    if (!row) return viewCollection("courses", null, new URLSearchParams());
    var slug = val(row, "Slug");
    var lessons = courseLessons[slug] || [];
    if (!lessons.length) return viewDetail(coll("courses"), idx);
    var done = courseProgress(slug);
    var modules = courseModules(slug);
    var pct = Math.round(done.length / lessons.length * 100);
    var html = '<a class="back-link" href="#/courses">&larr; All Courses</a>' +
      "<h2>" + esc(val(row, "Course")) + "</h2>" +
      "<p class='page-intro'>" + esc(val(row, "Description")) + "</p>" +
      "<p class='meta'>" + esc(val(row, "Level")) + " &middot; " + esc(val(row, "Duration")) +
      " &middot; " + modules.length + " modules &middot; " + lessons.length + " lessons</p>" +
      "<div class='course-progress'><div class='course-progress-bar' style='width:" + pct + "%'></div></div>" +
      "<p class='meta'>" + done.length + " of " + lessons.length + " lessons complete (" + pct + "%)</p>";
    if (slug === "discipleship-following-jesus") {
      var found = modules.filter(function (m) { return m.title.indexOf("Foundational Track") === 0; });
      if (found.length) {
        html += "<section class='ctx-section'><p class='ctx-eyebrow ctx-eyebrow-dark'>Start Here</p>" +
          "<h3 class='ctx-heading'>Foundational Track: 16 Lessons for New Disciples</h3>" +
          "<p class='page-intro'>This interactive Bible study of 16 lessons is designed to give you the essential directions you need to grow and develop as a disciple of Jesus Christ. If you are a new disciple, this is a good place to begin. The word &ldquo;disciple&rdquo; means learner, and you must never stop learning more about God &mdash; so even if you have been traveling down God\u2019s path for a long time, you will find directions here that confirm and affirm your relationship with God. These lessons cover foundational biblical truths.</p>";
        found.forEach(function (m) {
          html += "<h4 class='ctx-heading'>" + esc(m.title) + "</h4><ol class='course-lessons'>";
          m.lessons.forEach(function (item) {
            var isDone = done.indexOf(item.idx) !== -1;
            html += "<li><a href='#/courses/" + idx + "/lesson/" + item.idx + "'>" +
              (isDone ? "&#10003; " : "") + esc(item.lesson.title) + "</a></li>";
          });
          html += "</ol>";
        });
        html += "</section><h3 class='ctx-heading'>The Full Course</h3>";
      }
    }
    modules.filter(function (m) { return m.title.indexOf("Foundational Track") !== 0; }).forEach(function (m, mi) {
      html += "<h3 class='ctx-heading'>Module " + (mi + 1) + ": " + esc(m.title) + "</h3><ol class='course-lessons'>";
      m.lessons.forEach(function (item) {
        var isDone = done.indexOf(item.idx) !== -1;
        html += "<li><a href='#/courses/" + idx + "/lesson/" + item.idx + "'>" +
          (isDone ? "&#10003; " : "") + esc(item.lesson.title) + "</a></li>";
      });
      html += "</ol>";
    });
    var terms = [];
    lessons.forEach(function (l) { (l.terms || []).forEach(function (t) { terms.push(t); }); });
    html += "<h3 class='ctx-heading'>Flashcards</h3>" +
      "<p class='page-intro'>Tap a card to flip it. " + terms.length + " key terms from the course.</p>" +
      "<div class='flash-grid'>" + terms.map(function (t) {
        return "<button type='button' class='flash-card'><span class='flash-term'>" + esc(t.term) +
          "</span><span class='flash-def' hidden>" + esc(t.def) + "</span></button>";
      }).join("") + "</div>";
    html += "<h3 class='ctx-heading'>Workbook, final examination, and certificate</h3>" +
      "<p><button type='button' class='btn' id='workbookBtn'>Download the course workbook</button> " +
      "All " + lessons.length + " lessons with objectives, discussion questions, and assignments in one printable file.</p>" +
      "<p><a class='btn' href='#/quizzes/play/" +
      encodeURIComponent(COURSE_EXAMS[slug] || "Apologetics Quiz") +
      "'>Take the final examination</a> " +
      "Complete all " + lessons.length + " lessons first, then test yourself.</p>";
    if (done.length === lessons.length) {
      html += "<div class='course-cert'><h3>Certificate of Completion</h3>" +
        "<p>You have completed every lesson. Enter your name as you would like it to appear:</p>" +
        "<p><input type='text' id='certName' placeholder='Your name'> " +
        "<button type='button' class='btn' id='certBtn'>Print my certificate</button></p>" +
        "<div id='certArea'></div></div>";
    } else {
      html += "<p class='page-intro'>Your certificate unlocks when all " + lessons.length +
        " lessons are marked complete.</p>";
    }
    app.innerHTML = html;
    app.querySelectorAll(".flash-card").forEach(function (card) {
      card.addEventListener("click", function () {
        var term = card.querySelector(".flash-term");
        var def = card.querySelector(".flash-def");
        var showingDef = !def.hidden;
        def.hidden = showingDef;
        term.hidden = !showingDef;
      });
    });
    var wb = document.getElementById("workbookBtn");
    if (wb) wb.addEventListener("click", function () {
      var doc = "<!DOCTYPE html><html><head><meta charset='utf-8'><title>" +
        esc(val(row, "Course")) + " Workbook</title><style>body{font-family:Georgia,serif;max-width:720px;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#1B2A4E}h1,h2,h3{font-family:Georgia,serif}.lines{border-bottom:1px solid #ccc;height:1.8rem}</style></head><body>" +
        "<h1>" + esc(val(row, "Course")) + "</h1><p>Hope Anchored in Christ — course workbook</p>";
      modules.forEach(function (m, mi) {
        doc += "<h2>Module " + (mi + 1) + ": " + esc(m.title) + "</h2>";
        m.lessons.forEach(function (item) {
          var l = item.lesson;
          doc += "<h3>" + esc(l.title) + "</h3><p><strong>Objectives</strong></p><ul>" +
            l.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul>" +
            l.body.split(/\n\n+/).map(function (para) { return "<p>" + esc(para) + "</p>"; }).join("") +
            "<p><strong>Scripture readings</strong></p><ul>" +
            l.scripture.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
            "<p><strong>Discussion questions</strong></p><ol>" +
            l.discussion.map(function (q) { return "<li>" + esc(q) + "<div class='lines'></div><div class='lines'></div></li>"; }).join("") + "</ol>" +
            "<p><strong>Research assignment:</strong> " + esc(l.research) + "</p>";
        });
      });
      doc += "</body></html>";
      var blob = new Blob([doc], { type: "text/html" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = slug + "-workbook.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
    var certBtn = document.getElementById("certBtn");
    if (certBtn) certBtn.addEventListener("click", function () {
      var name = (document.getElementById("certName").value || "").trim() || "Student";
      var today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      document.getElementById("certArea").innerHTML =
        "<div class='certificate'><p class='cert-eyebrow'>Hope Anchored in Christ</p>" +
        "<h3>Certificate of Completion</h3><p>This certifies that</p>" +
        "<p class='cert-name'>" + esc(name) + "</p>" +
        "<p>has completed the college-level course</p>" +
        "<p class='cert-course'>" + esc(val(row, "Course")) + "</p>" +
        "<p class='meta'>" + today + " &middot; \"Always be ready to give a defense… with gentleness and respect.\" — 1 Peter 3:15</p></div>";
      window.print();
    });
    window.scrollTo(0, 0);
  }
  function viewLesson(courseIdx, lessonIdx) {
    var rows = data.courses || [];
    var row = rows[courseIdx];
    if (!row) return viewCollection("courses", null, new URLSearchParams());
    var slug = val(row, "Slug");
    var lessons = courseLessons[slug] || [];
    var l = lessons[lessonIdx];
    if (!l) return viewCourse(courseIdx);
    var done = courseProgress(slug);
    var isDone = done.indexOf(lessonIdx) !== -1;
    var html = '<a class="back-link" href="#/courses/' + courseIdx + '">&larr; ' +
      esc(val(row, "Course")) + " syllabus</a>" +
      "<p class='meta'>" + esc(l.module) + " &middot; Lesson " + (lessonIdx + 1) + " of " + lessons.length + "</p>" +
      "<h2>" + esc(l.title) + "</h2>" +
      (COURSE_AUDIO_SLUGS[slug] ?
      "<div class='post-audio'><span class='post-audio-label'>Listen to this lesson</span>" +
      "<button type='button' class='post-voice-btn active' data-voice='male'>Male</button>" +
      "<button type='button' class='post-voice-btn' data-voice='female'>Female</button>" +
      "<audio controls preload='none' src='assets/audio/course-" + slug.replace(/-/g, "") +
      "-lesson-" + (l.audio || (lessonIdx + 1)) + ".mp3?v=" + ASSET_V + "'></audio></div>" : "") +
      "<div class='lib-toc'><p class='lib-toc-title'>Learning objectives</p><ul>" +
      l.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul></div>" +
      "<div class='detail detail-article'>" +
      l.body.split(/\n\n+/).map(function (para, i) {
        return i === 0 ? "<p class='detail-lede'>" + esc(para) + "</p>" : "<p>" + esc(para) + "</p>";
      }).join("") +
      "<h3>Scripture readings</h3><ul>" +
      l.scripture.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
      "<h3>Objection practice: " + esc(l.objection.title) + "</h3><p>" + esc(l.objection.prompt) + "</p>" +
      "<p><a class='btn' href='#/objections'>Study the objections &rarr;</a></p>" +
      "<h3>Discussion questions</h3><ol>" +
      l.discussion.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ol>" +
      "<h3>Research assignment</h3><p>" + esc(l.research) + "</p>" +
      "<h3>Key terms</h3><div class='flash-grid'>" +
      (l.terms || []).map(function (t) {
        return "<button type='button' class='flash-card'><span class='flash-term'>" + esc(t.term) +
          "</span><span class='flash-def' hidden>" + esc(t.def) + "</span></button>";
      }).join("") + "</div></div>" +
      "<p><button type='button' class='btn' id='lessonDoneBtn'>" +
      (isDone ? "&#10003; Lesson complete — tap to undo" : "Mark this lesson complete") + "</button></p>" +
      "<nav class='lib-prevnext'>";
    html += lessonIdx > 0
      ? "<a class='btn' href='#/courses/" + courseIdx + "/lesson/" + (lessonIdx - 1) + "'>&larr; Previous lesson</a>"
      : "<span></span>";
    html += lessonIdx < lessons.length - 1
      ? "<a class='btn' href='#/courses/" + courseIdx + "/lesson/" + (lessonIdx + 1) + "'>Next lesson &rarr;</a>"
      : "<a class='btn' href='#/courses/" + courseIdx + "'>Back to syllabus &rarr;</a>";
    html += "</nav>";
    app.innerHTML = html;
    app.querySelectorAll(".flash-card").forEach(function (card) {
      card.addEventListener("click", function () {
        var term = card.querySelector(".flash-term");
        var def = card.querySelector(".flash-def");
        var showingDef = !def.hidden;
        def.hidden = showingDef;
        term.hidden = !showingDef;
      });
    });
    var lessonAudio = app.querySelector(".post-audio audio");
    app.querySelectorAll(".post-voice-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        app.querySelectorAll(".post-voice-btn").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        if (!lessonAudio) return;
        lessonAudio.src = "assets/audio/course-" + slug.replace(/-/g, "") + "-lesson-" +
          (l.audio || (lessonIdx + 1)) + (btn.getAttribute("data-voice") === "female" ? "-female" : "") +
          ".mp3?v=" + ASSET_V;
        lessonAudio.load();
        lessonAudio.play();
      });
    });
    document.getElementById("lessonDoneBtn").addEventListener("click", function () {
      var d = courseProgress(slug);
      var i = d.indexOf(lessonIdx);
      if (i === -1) d.push(lessonIdx); else d.splice(i, 1);
      setCourseProgress(slug, d);
      viewLesson(courseIdx, lessonIdx);
    });
    window.scrollTo(0, 0);
  }
  function viewLibrary(key) {
    if (key === "contextual-apologetics") return viewContextualApologetics();
    if (LIBRARY_KEY_REDIRECTS[key]) key = LIBRARY_KEY_REDIRECTS[key];
    var g = libraryGateway(key);
    if (!g) return viewLibraryHome();
    /* "genealogy" and "atlas" are pseudo-ids for tool cards, not
       collections — same markup as on the Explore page. */
    function toolCard(id) {
      if (id === "genealogy") return "<div class='card genealogy-card'><h3>Biblical Genealogies</h3>" +
        "<p class='snippet'>Every parent, child, and spouse named in the Bible's genealogy passages — linked to their profiles and to the passages.</p><p>" +
        "<a class='btn' href='#/genealogy'>Explore Biblical Genealogies</a></p></div>";
      if (id === "atlas") return "<div class='card atlas-card'><h3>Biblical Atlas</h3>" +
        "<p class='snippet'>Real places on a real map — every marker links to its place page.</p><p>" +
        "<a class='btn' href='#/atlas'>Open the Atlas</a></p></div>";
      var c = coll(id); return c ? collectionCard(c) : "";
    }
    var cards = g.ids.map(toolCard).join("");
    var alsoCards = (g.also || []).map(function (a) {
      if (a.coll) return toolCard(a.coll);
      return '<a class="card ctx-card" href="' + a.href + '"><h3>' + esc(a.title) + "</h3>" +
        '<p class="meta">' + esc(a.meta || "") + "</p>" +
        "<p class='snippet'>" + esc(a.desc || "") + "</p>" +
        "<p class='ctx-explore'>Explore &rarr;</p></a>";
    }).join("");
    var html = '<p class="lib-crumb"><a href="#/library">Library</a> &rsaquo; ' +
      esc(g.title) + "</p><h2>" + esc(g.title) + "</h2>" +
      "<p class='page-intro'>" + esc(g.desc) + "</p>";
    if (g.note) html += "<p class='page-intro'>" + esc(g.note) + "</p>";
    html += "<form class='library-search' id='librarySearch'><label class='visually-hidden' for='librarySearchInput'>Search the site</label>" +
      "<input type='search' id='librarySearchInput' placeholder='Search the whole library…' aria-label='Search the whole library'>" +
      "<button type='submit' class='btn'>Search</button></form>";
    if (cards) html += "<div class='card-grid'>" + cards + "</div>";
    if (alsoCards) {
      html += "<h3 class='ctx-heading lib-also-heading'>Also explore</h3>" +
        "<div class='card-grid'>" + alsoCards + "</div>";
    }
    html += "<p class='retro-browse-all'><a class='btn' href='#/library'>Browse everything in the Library</a></p>";
    app.innerHTML = html;
    var f = document.getElementById("librarySearch");
    if (f) f.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("librarySearchInput").value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });
    window.scrollTo(0, 0);
  }
  /* ---------- Contextual Apologetics landing page (v381) ----------
     An interactive educational front door for the category: hero,
     perspective cards, the "Where Do I Begin?" conversation guide
     (recommendations drawn from the existing collections), and
     featured analogies from Truths Through Stories. In the site's
     navy/rose brand; no stock imagery. */
  function ctxEntryLink(collId, primaryValue) {
    var c = coll(collId), rows = data[collId] || [];
    for (var i = 0; i < rows.length; i++) {
      if (val(rows[i], c.primary) === primaryValue) {
        return { href: "#/" + collId + "/" + i, row: rows[i] };
      }
    }
    return null;
  }
  function viewContextualApologetics() {
    /* Nested under Christian Apologetics since v382; its eight
       collections are listed explicitly (no gateway entry). */
    var cardIds = ["contextual-framework", "contextual-epistemology",
      "contextual-disciplines", "contextual-thinking",
      "contextual-worldviews", "contextual-experiences",
      "contextual-values", "contextual-objections",
      "contextual-politics", "contextual-religions", "contextual-lifestage",
      "contextual-openness", "contextual-relationship", "contextual-influences",
      "contextual-generation", "contextual-culture", "contextual-personality",
      "perspectives"];
    var cards = cardIds.map(function (id) {
      var c = coll(id);
      if (!c) return "";
      var n = (data[c.id] || []).length;
      var blurb = c.blurb;
      (explorePage.blurbs || []).forEach(function (b) {
        if (b.collection === c.id && b.blurb) blurb = b.blurb;
      });
      var art = TILE_ART[c.id]
        ? "<img class='card-art' src='" + esc(TILE_ART[c.id]) + "' alt=''>" : "";
      return '<a class="card ctx-card" href="#/' + c.id + '">' + art +
        "<h3>" + esc(c.label) + "</h3>" +
        '<p class="meta">' + n + " entries</p>" +
        "<p class='snippet'>" + esc(blurb) + "</p>" +
        "<p class='ctx-explore'>Explore &rarr;</p></a>";
    }).join("");

    var guideFields = [
      { id: "contextual-worldviews", label: "The person's worldview" },
      { id: "contextual-disciplines", label: "Their profession or area of interest" },
      { id: "contextual-thinking", label: "Their way of thinking" },
      { id: "contextual-objections", label: "Their primary objection" },
      { id: "contextual-experiences", label: "What they may be carrying" },
      { id: "contextual-values", label: "What they value most" },
      { id: "contextual-politics", label: "Their political views" },
      { id: "contextual-religions", label: "Their religious background" },
      { id: "contextual-lifestage", label: "Their stage of life" },
      { id: "contextual-openness", label: "How open they seem" },
      { id: "contextual-relationship", label: "Your relationship to them" },
      { id: "contextual-influences", label: "What influences them most" },
      { id: "contextual-generation", label: "Their generation" },
      { id: "contextual-culture", label: "Their culture or community" },
      { id: "contextual-personality", label: "Their personality" }
    ];
    var selects = guideFields.map(function (f) {
      var c = coll(f.id), rows = data[f.id] || [];
      var opts = rows.map(function (row) {
        var v = val(row, c.primary);
        return '<option value="' + esc(v) + '">' + esc(v) + "</option>";
      }).join("");
      return "<label class='ctx-field'><span>" + esc(f.label) + "</span>" +
        "<select data-guide='" + f.id + "'>" +
        '<option value="">Not sure</option>' + opts + "</select></label>";
    }).join("");

    var analogies = [
      ["The Refiner's Fire", "Understanding trials and spiritual refinement."],
      ["The Tightrope Walker", "The difference between belief and trust."],
      ["The Lifering", "Understanding salvation as rescue."],
      ["The Scoreboard", "Why moral comparisons require a standard."],
      ["The Righteous Judge", "The relationship between goodness and justice."]
    ].map(function (a) {
      var hit = ctxEntryLink("contextual-stories", a[0]);
      if (!hit) return "";
      return '<a class="card ctx-analogy" href="' + hit.href + '">' +
        "<h3>" + esc(a[0]) + "</h3>" +
        "<p class='snippet'>" + esc(a[1]) + "</p>" +
        "<p class='ctx-explore'>Read the story &rarr;</p></a>";
    }).join("");

    var html =
      '<a class="back-link" href="#/library">&larr; Library</a>' +
      "<section class='ctx-hero'>" +
      "<p class='ctx-eyebrow'>Hope Anchored in Christ &middot; Apologetics</p>" +
      "<h2 class='ctx-title'>Contextual Apologetics</h2>" +
      "<p class='ctx-tagline'>Unchanging Truth. Different Perspectives.</p>" +
      "<p class='ctx-intro'>Discover how to communicate the truth of " +
      "Christianity through different disciplines, worldviews, experiences, " +
      "and ways of understanding reality.</p>" +
      "<p class='ctx-actions'>" +
      "<button type='button' class='btn ctx-btn-primary' data-scroll-to='ctxCards'>Explore Perspectives</button> " +
      "<button type='button' class='btn ctx-btn-ghost' data-scroll-to='ctxGuide'>Conversation Guide</button></p>" +
      "<p class='ctx-verse'>&ldquo;Always being prepared to make a defense " +
      "to anyone who asks you for a reason for the hope that is in you.&rdquo; " +
      "&mdash; 1 Peter 3:15</p>" +
      "</section>" +

      "<section class='ctx-section'>" +
      "<p class='ctx-eyebrow ctx-eyebrow-dark'>Why This Page Exists</p>" +
      "<h3 class='ctx-heading'>Ready to Give a Defense &mdash; and All Things to All Men</h3>" +
      "<p class='page-intro'>This page is what two commands look like in " +
      "practice. The first is readiness: <em>&ldquo;But sanctify the Lord " +
      "God in your hearts: and be ready always to give an answer to every " +
      "man that asketh you a reason of the hope that is in you with " +
      "meekness and fear&rdquo;</em> (1 Peter 3:15). The word translated " +
      "&ldquo;answer&rdquo; is <em>apologia</em> &mdash; a reasoned defense. " +
      "Being ready does not mean having a script for every person. It means " +
      "knowing the hope well enough to give a reason for it, to whoever " +
      "asks, in the moment they ask.</p>" +
      "<p class='page-intro'>The second is Paul&rsquo;s: <em>&ldquo;I am " +
      "made all things to all men, that I might by all means save " +
      "some&rdquo;</em> (1 Corinthians 9:22). Paul did not change the " +
      "message to fit his audience &mdash; read the whole passage and he " +
      "says plainly he was never without law to God, but under the law to " +
      "Christ. What he changed was his approach: to the Jews he became as " +
      "a Jew, to the weak he became as weak. The truth did not move. The " +
      "starting point did.</p>" +
      "<p class='page-intro'>That is all contextual apologetics is. The " +
      "same unchanging truth, carried to different people by different " +
      "roads &mdash; through their worldview, their work, their wounds, " +
      "their questions &mdash; with meekness, and with respect for the " +
      "person in front of you. Everything below exists to help you do " +
      "exactly that.</p>" +
      "</section>" +

      "<section id='ctxGuide' class='ctx-section ctx-guide'>" +
      "<p class='ctx-eyebrow ctx-eyebrow-dark'>Interactive Apologetics Resource</p>" +
      "<h3 class='ctx-heading'>Where Do I Begin?</h3>" +
      "<p class='page-intro'>Find a meaningful starting point for your next " +
      "conversation about Christianity. Choose what you know about the " +
      "person — even one answer is enough.</p>" +
      "<div class='ctx-fields'>" + selects + "</div>" +
      "<p><button type='button' class='btn ctx-btn-primary' id='ctxFind'>Find Relevant Resources</button></p>" +
      "<div id='ctxResults' aria-live='polite'></div>" +
      "</section>" +

      "<section id='ctxCards' class='ctx-section'>" +
      "<h3 class='ctx-heading'>Explore apologetics from different perspectives</h3>" +
      "<p class='page-intro'>The truth does not change depending on the " +
      "audience, but the way we communicate that truth can. Start where " +
      "the person in front of you already is.</p>" +
      "<div class='card-grid ctx-grid'>" + cards + "</div>" +
      "</section>" +

      "<section class='ctx-section'>" +
      "<h3 class='ctx-heading'>Featured analogies and illustrations</h3>" +
      "<p class='page-intro'>Profound truths through familiar pictures — " +
      "from Truths Through Stories, where every story is marked for what " +
      "it is: biblical parable, biblical picture, or illustrative story.</p>" +
      "<div class='card-grid ctx-grid'>" + analogies + "</div>" +
      "<p class='retro-browse-all'><a class='btn' href='#/contextual-stories'>Browse all analogies and stories</a></p>" +
      "</section>" +

      "<form class='library-search' id='librarySearch'>" +
      "<label class='visually-hidden' for='librarySearchInput'>Search the site</label>" +
      "<input type='search' id='librarySearchInput' placeholder='Search the whole library…' aria-label='Search the whole library'>" +
      "<button type='submit' class='btn'>Search</button></form>" +
      "<p class='retro-browse-all'><a class='btn' href='#/library'>Browse everything in the Library</a></p>";

    app.innerHTML = html;

    app.querySelectorAll("[data-scroll-to]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var el = document.getElementById(btn.getAttribute("data-scroll-to"));
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    var f = document.getElementById("librarySearch");
    if (f) f.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("librarySearchInput").value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });

    var why = {
      "contextual-worldviews": "Start with their worldview",
      "contextual-disciplines": "Start with their work",
      "contextual-thinking": "Speak to how they think",
      "contextual-objections": "Answer their kind of objection",
      "contextual-experiences": "Understand what they carry",
      "contextual-values": "Begin from what they value",
      "contextual-politics": "Begin from their public concerns",
      "contextual-religions": "Begin from their background",
      "contextual-lifestage": "Speak to their season of life",
      "contextual-openness": "Match their openness",
      "contextual-relationship": "Witness within this relationship",
      "contextual-influences": "Understand what shaped them",
      "contextual-generation": "Speak to their generation",
      "contextual-culture": "Begin in their world",
      "contextual-personality": "Fit how they are wired"
    };
    document.getElementById("ctxFind").addEventListener("click", function () {
      var picks = [];
      app.querySelectorAll("[data-guide]").forEach(function (sel) {
        if (sel.value) picks.push({ id: sel.getAttribute("data-guide"), value: sel.value });
      });
      var recs = picks.map(function (p) {
        var hit = ctxEntryLink(p.id, p.value);
        if (!hit) return "";
        return '<a class="card ctx-rec" href="' + hit.href + '">' +
          '<p class="meta">' + esc(why[p.id] || "Start here") + "</p>" +
          "<h3>" + esc(p.value) + "</h3>" +
          "<p class='snippet'>" + esc(snippet(hit.row)) + "</p>" +
          "<p class='ctx-explore'>Open &rarr;</p></a>";
      }).join("");
      var sheet = ctxEntryLink("contextual-framework", "The Conversation Worksheet");
      var analogy = ctxEntryLink("contextual-stories", "The Refiner's Fire");
      var always =
        (sheet ? '<a class="card ctx-rec" href="' + sheet.href + '">' +
          '<p class="meta">Prepare first</p><h3>The Conversation Worksheet</h3>' +
          "<p class='snippet'>Twelve questions to understand the person before you answer them.</p>" +
          "<p class='ctx-explore'>Open &rarr;</p></a>" : "") +
        (analogy ? '<a class="card ctx-rec" href="' + analogy.href + '">' +
          '<p class="meta">A story to share</p><h3>The Refiner\'s Fire</h3>' +
          "<p class='snippet'>Understanding trials and spiritual refinement.</p>" +
          "<p class='ctx-explore'>Read the story &rarr;</p></a>" : "");
      document.getElementById("ctxResults").innerHTML =
        (picks.length
          ? "<h4 class='ctx-results-heading'>Your starting points</h4>"
          : "<p class='page-intro'>Choose at least one answer above — or start with these two.</p>") +
        "<div class='card-grid ctx-grid'>" + recs + always + "</div>";
    });
    window.scrollTo(0, 0);
  }
  /* ---------- homepage (v297, library entrance) ----------
     The homepage is the welcoming entrance, not the whole library:
     hero (verse, tagline, search, Explore button) → three featured
     articles → a personal introduction. The 37-tile journey section,
     the Featured-this-week cards, the stats band, Latest from the
     Blog, and More to explore are gone from the homepage — every
     collection still lives on #/explore, and the nine subject
     gateways live on #/library/<key>. */
  function viewHome() {
    var total = COLLECTIONS.reduce(function (sum, c) { return sum + (data[c.id] || []).length; }, 0);
    var recent = posts.slice(0, 3);
    var html = "<div class='retro-home'>" +
      "<section class='retro-band retro-teal'>" +
      "<p class='retro-eyebrow'>Welcome to Hope Anchored in Christ</p>" +
      "<h2 class='retro-display'>Faith That Invites Examination</h2>" +
      "<p class='retro-tagline'>Explore the beauty, truth, and evidence of Christianity through Scripture, history, science, and reason.</p>" +
      "<p class='retro-ribbon'>&ldquo;We have this hope as an anchor for the soul, firm and secure. " +
      "It enters the inner sanctuary behind the curtain, where our forerunner, Jesus, has entered on our behalf.&rdquo; " +
      "&mdash; Hebrews 6:19&ndash;20</p>" +
      "<div class='home-search'><form id='homeSearch'>" +
      "<label class='visually-hidden' for='homeSearchInput'>Search the site</label>" +
      "<input type='search' id='homeSearchInput' placeholder='Search " + total.toLocaleString() + " entries…' aria-label='Search the site'>" +
      "<button type='submit' class='btn'>Search</button></form>" +
      "<p class='home-search-hint'>One search across every person, place, story, question, and study on the site.</p></div>" +
      "<p><a class='btn' href='#/library'>Explore the Library</a></p>" +
      "</section>";
    if (recent.length) {
      html += "<section class='retro-band retro-cream'><h2 class='retro-display retro-display-dark'>Featured Articles</h2>" +
        "<p class='retro-band-intro'>Fresh from the blog — research and reflection, newest first.</p>" +
        "<div class='home-posts'>" + recent.map(function (p) { return postRowCard(p); }).join("") + "</div>" +
        "<p class='retro-browse-all'><a class='btn' href='#/blog'>View All Articles</a></p></section>";
    }
    html += "<section class='retro-band retro-paper retro-intro-band'><h2 class='retro-display retro-display-dark'>Why this site exists</h2>" +
      "<p class='retro-quote'>&ldquo;I believe Christianity is a faith that invites examination, not one that fears questions. " +
      "Hope Anchored in Christ was created to explore the truth of Scripture through careful study, historical evidence, " +
      "sound reasoning, and a love for God's creation.&rdquo;</p>" +
      "<p><a class='btn' href='#/about'>About the site</a> <a class='btn' href='#/art'>Art Gallery</a> <a class='btn' href='#/store'>Store</a></p>" +
      "</section>";
    html += "</div>";
    app.innerHTML = html;
    var homeSearch = document.getElementById("homeSearch");
    if (homeSearch) homeSearch.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("homeSearchInput").value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });
    loadExcerpts();
    window.scrollTo(0, 0);
  }
  /* ---------- art gallery ---------- */
  /* Gallery items (content/gallery.json) share one shape: Title, Image,
     Kind ("Art", "Verse Card" or "Other"), Verse, VerseRef, Description,
     ForSale, Price, BuyLink. New art arrives through chat; a piece with a
     BuyLink sells from its own checkout, a piece marked ForSale without
     one points at the store until its product link exists. */
  function viewGallery() {
    var state = { kind: "" };
    function cardHTML(it) {
      var card = "<div class='card store-card'>";
      if (it.Image) card += "<img src='" + esc(it.Image) + "' alt='" + esc(it.Title || "") + "'>";
      card += "<h3>" + esc(it.Title || "Untitled") + "</h3>";
      if (it.Kind) card += "<p><span class='chip'>" + esc(it.Kind) + "</span></p>";
      if (it.Verse) card += "<blockquote>" + esc(it.Verse) + (it.VerseRef ? "<br><cite>" + esc(it.VerseRef) + "</cite>" : "") + "</blockquote>";
      if (it.Description) card += "<p class='snippet'>" + esc(it.Description) + "</p>";
      if (it.BuyLink) {
        card += "<p>" + (it.Price ? "<span class='price'>" + esc(it.Price) + "</span> " : "") + "<a class='buy-btn' href='" + esc(it.BuyLink) + "' target='_blank' rel='noopener'>Buy</a></p>";
      } else if (it.ForSale) {
        card += "<p><a class='btn' href='#/store'>View in Store</a></p>";
      }
      card += "</div>";
      return card;
    }
    function renderGrid() {
      var wrap = document.getElementById("galleryGrid");
      if (!wrap) return;
      if (!galleryItems.length) {
        wrap.innerHTML = "<p class='empty'>The art page is coming soon — new art, verse cards, and other pieces will appear here as they are added.</p>";
        return;
      }
      var items = galleryItems.filter(function (it) {
        return !state.kind || it.Kind === state.kind;
      });
      if (!items.length) {
        wrap.innerHTML = "<p class='empty'>No pieces in this category yet.</p>";
        return;
      }
      wrap.innerHTML = "<div class='card-grid'>" + items.map(cardHTML).join("") + "</div>";
    }
    var html = '<a class="back-link" href="#/library">&larr; Library</a><h2>Art</h2>' +
      "<p class='page-intro'>Art, verse cards, and other pieces — displayed here, and connected to the store where they can be bought.</p>" +
      '<div class="controls"><div class="chips"><span class="chip-label">Show:</span>' +
      '<button class="chip active" data-kind="">All</button>' +
      '<button class="chip" data-kind="Art">Art</button>' +
      '<button class="chip" data-kind="Verse Card">Verse Cards</button>' +
      '<button class="chip" data-kind="Other">Other</button></div></div>' +
      '<div id="galleryGrid"></div>';
    app.innerHTML = html;
    renderGrid();
    app.querySelectorAll("[data-kind]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.kind = btn.getAttribute("data-kind");
        btn.parentNode.querySelectorAll("[data-kind]").forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-kind") === state.kind);
        });
        renderGrid();
      });
    });
    window.scrollTo(0, 0);
  }
  /* ---------- Biblical Genealogies ---------- */
  /* Biblical Genealogies (content/genealogy.json): typed parent/child/spouse
     edges taken from the Bible's own genealogy passages (Genesis 5,
     10, 11, 36; Exodus 6; Ruth 4; Matthew 1; Luke 3; 1 Chronicles 1-9).
     Nodes are keyed on (name, father), never on name alone, so
     same-name men stay separate; Matthew and Luke's lines after David
     are kept fully separate, never harmonized. Where a passage is
     ambiguous the node carries a note saying so — nothing is guessed.
     Like storybook/gallery this is app-only: no collection, no static
     pages, no sitemap change. */
  function viewGenealogy(nameParam, params) {
    var G = genealogyData || { nodes: [], edges: [] };
    var nodes = G.nodes || [], edges = G.edges || [];
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var nameCounts = {};
    nodes.forEach(function (n) { nameCounts[n.name] = (nameCounts[n.name] || 0) + 1; });
    function genHref(n) {
      var base = "#/genealogy/" + encodeURIComponent(n.name);
      return nameCounts[n.name] > 1 ? base + "?id=" + encodeURIComponent(n.id) : base;
    }
    function nameHTML(n) {
      return esc(n.name) + (n.context ? ' <span class="gen-context">' + esc(n.context) + "</span>" : "");
    }
    /* A name in a relationship list: profiled names link to their
       profile; unprofiled names stay plain text with their scripture
       refs, as the tree brief requires. (No tree shortcut link: removed
       at Lorraine's request, Oct 2026 — the name link alone remains.) */
    function relNameHTML(n) {
      if (n.profileIndex !== null && n.profileIndex !== undefined) {
        return '<a href="#/people/' + n.profileIndex + '">' + esc(n.name) + "</a>";
      }
      return esc(n.name);
    }
    function refsHTML(refs) {
      if (!refs || !refs.length) return "";
      return ' <span class="gen-refs">' + linkifyScriptureRefs(refs.join("; ")) + "</span>";
    }
    function mergeRefs(list) {
      var out = [];
      list.forEach(function (r) { if (out.indexOf(r) === -1) out.push(r); });
      return out;
    }
    function relations(id) {
      var fathers = {}, mothers = {}, spouses = {}, children = {};
      edges.forEach(function (e) {
        if (e.child === id) {
          if (e.father) fathers[e.father] = mergeRefs((fathers[e.father] || []).concat(e.refs || []));
          if (e.mother) mothers[e.mother] = mergeRefs((mothers[e.mother] || []).concat(e.refs || []));
          (e.spouses || []).forEach(function (s) {
            spouses[s] = mergeRefs((spouses[s] || []).concat(e.refs || []));
          });
        }
        /* Spousehood is symmetric: an edge naming this person among a
           child's spouses makes the child this person's spouse. Without
           this, a spouse who is never anyone's child (Eve, Sarai, Milcah
           and the rest) showed no spouse while their husband did. */
        (e.spouses || []).forEach(function (s) {
          if (s === id) spouses[e.child] = mergeRefs((spouses[e.child] || []).concat(e.refs || []));
        });
        if (e.father === id || e.mother === id) {
          children[e.child] = mergeRefs((children[e.child] || []).concat(e.refs || []));
        }
      });
      return { fathers: fathers, mothers: mothers, spouses: spouses, children: children };
    }
    function relListHTML(map) {
      var ids = Object.keys(map);
      if (!ids.length) return "";
      return '<ul class="gen-rel-list">' + ids.map(function (pid) {
        var n = byId[pid];
        if (!n) return "";
        return "<li>" + relNameHTML(n) + refsHTML(map[pid]) + "</li>";
      }).join("") + "</ul>";
    }
    function chainHTML(node) {
      var chain = [node], cur = node, guard = 0, seen = {};
      seen[node.id] = true;
      while (guard++ < 12) {
        var rel = relations(cur.id);
        var parentId = Object.keys(rel.fathers)[0] || Object.keys(rel.mothers)[0];
        if (!parentId || !byId[parentId] || seen[parentId]) break;
        seen[parentId] = true;
        cur = byId[parentId];
        chain.unshift(cur);
      }
      if (chain.length < 2) return "<p>No ancestors are named for this person in the genealogy passages.</p>";
      return '<p class="gen-chain">' + chain.map(function (n) {
        return '<a href="' + genHref(n) + '">' + esc(n.name) + "</a>";
      }).join(" &rsaquo; ") + "</p>" +
        "<p class='gen-chain-note'>Oldest ancestor first, following fathers (or mothers where no father is stated) as far as the passages go — the chain stops honestly where parentage is unstated.</p>";
    }
    /* Extended family, computed from the edges at runtime: siblings share
       a parent; grandparents are parents of parents; aunts/uncles are
       siblings of parents; nieces/nephews are children of siblings;
       cousins are children of aunts/uncles; grandchildren are children
       of children. Closest relationship wins: the person, their parents,
       children, and siblings are never repeated in a further-out section.
       A section renders only where the connection genuinely exists. */
    function familyMaps(node) {
      var parentSet = {}, childSet = {};
      edges.forEach(function (e) {
        if (e.child === node.id) {
          if (e.father) parentSet[e.father] = true;
          if (e.mother) parentSet[e.mother] = true;
        }
        if (e.father === node.id || e.mother === node.id) childSet[e.child] = true;
      });
      function kidsOf(pid) {
        var m = {};
        edges.forEach(function (e) {
          if (e.father === pid || e.mother === pid) m[e.child] = mergeRefs((m[e.child] || []).concat(e.refs || []));
        });
        return m;
      }
      function parentsOf(id) {
        var m = {};
        edges.forEach(function (e) {
          if (e.child === id) {
            if (e.father) m[e.father] = mergeRefs((m[e.father] || []).concat(e.refs || []));
            if (e.mother) m[e.mother] = mergeRefs((m[e.mother] || []).concat(e.refs || []));
          }
        });
        return m;
      }
      function absorb(into, from) {
        Object.keys(from).forEach(function (k) {
          into[k] = mergeRefs((into[k] || []).concat(from[k]));
        });
      }
      var sibs = {}, grandkids = {}, grandps = {}, aunts = {}, nieces = {}, cousins = {};
      Object.keys(parentSet).forEach(function (pid) {
        absorb(sibs, kidsOf(pid));
        absorb(grandps, parentsOf(pid));
      });
      delete sibs[node.id];
      Object.keys(childSet).forEach(function (c) { absorb(grandkids, kidsOf(c)); });
      Object.keys(grandps).forEach(function (gid) {
        var gk = kidsOf(gid);
        Object.keys(gk).forEach(function (c) {
          if (!parentSet[c]) aunts[c] = mergeRefs((aunts[c] || []).concat(gk[c]));
        });
      });
      Object.keys(sibs).forEach(function (s) { absorb(nieces, kidsOf(s)); });
      Object.keys(aunts).forEach(function (a) { absorb(cousins, kidsOf(a)); });
      [grandkids, grandps, aunts, nieces, cousins].forEach(function (m) { delete m[node.id]; });
      Object.keys(parentSet).forEach(function (p) {
        delete grandkids[p]; delete aunts[p]; delete nieces[p]; delete cousins[p];
      });
      Object.keys(childSet).forEach(function (c) {
        delete nieces[c]; delete cousins[c]; delete aunts[c];
      });
      Object.keys(sibs).forEach(function (s) { delete cousins[s]; });
      return { siblings: sibs, grandchildren: grandkids, grandparents: grandps,
               aunts: aunts, nieces: nieces, cousins: cousins };
    }
    function panelHTML(node) {
      var rel = relations(node.id);
      var fam = familyMaps(node);
      var html = '<div class="gen-panel"><h2>' + esc(node.name) + "</h2>";
      if (node.context) html += "<p class='gen-context'>" + esc(node.context) + "</p>";
      if (node.alt && node.alt.length) html += "<p class='gen-context'>Also spelled: " + node.alt.map(esc).join(", ") + "</p>";
      if (node.profileIndex !== null && node.profileIndex !== undefined) {
        html += "<p><a class='btn' href='#/people/" + node.profileIndex + "'>View full profile &rarr;</a></p>";
      }
      if (node.note) html += "<p class='gen-note'>" + esc(node.note) + "</p>";
      html += "<h3>Parents</h3>";
      var parents = relListHTML(rel.fathers) + relListHTML(rel.mothers);
      html += parents || "<p>No human parents are named for this person in the genealogy passages.</p>";
      var sib = relListHTML(fam.siblings);
      if (sib) html += "<h3>Siblings</h3>" + sib;
      html += "<h3>Spouse(s)</h3>";
      html += relListHTML(rel.spouses) || "<p>No spouse is named for this person in the genealogy passages.</p>";
      html += "<h3>Children</h3>";
      html += relListHTML(rel.children) || "<p>No children are named for this person in the genealogy passages.</p>";
      var gk = relListHTML(fam.grandchildren);
      if (gk) html += "<h3>Grandchildren</h3>" + gk;
      var gp = relListHTML(fam.grandparents);
      if (gp) html += "<h3>Grandparents</h3>" + gp;
      var au = relListHTML(fam.aunts);
      if (au) html += "<h3>Aunts &amp; Uncles</h3>" + au;
      var nn = relListHTML(fam.nieces);
      if (nn) html += "<h3>Nieces &amp; Nephews</h3>" + nn;
      var co = relListHTML(fam.cousins);
      if (co) html += "<h3>Cousins</h3>" + co;
      html += "<h3>Ancestor chain</h3>" + chainHTML(node);
      html += "</div>";
      return html;
    }
    function searchHTML() {
      return '<div class="controls"><input type="search" id="genSearch" placeholder="Search Biblical Genealogies — try Adam, Abraham, David, or Jesus…" aria-label="Search Biblical Genealogies"></div>' +
        '<div id="genResults"></div>';
    }
    function startPointsHTML() {
      var wanted = ["Adam", "Abraham", "King David", "Jesus"];
      var people = data.people || [];
      var items = [];
      wanted.forEach(function (w) {
        var pi = -1;
        for (var i = 0; i < people.length; i++) if (people[i].Name === w) { pi = i; break; }
        if (pi === -1) return;
        var node = null;
        for (var j = 0; j < nodes.length; j++) if (nodes[j].profileIndex === pi) { node = nodes[j]; break; }
        if (node) items.push('<li><a href="' + genHref(node) + '">' + esc(w) + "</a></li>");
      });
      if (!items.length) return "";
      return "<h3>Start with</h3><ul class='gen-rel-list'>" + items.join("") + "</ul>";
    }
    /* Full index: the landing page lists EVERYONE in the genealogies,
       alphabetically, in batches of 100 — not just the four starting
       points — with an A–Z bar so a name can be jumped to instead of
       scrolled to. One delegated click handler covers the letter chips
       and the Show more button, so re-renders never lose the bindings. */
    var genAllSorted = [];
    var genAllLetter = "";
    var genAllShown = 100;
    function genAllFiltered() {
      if (!genAllLetter) return genAllSorted;
      return genAllSorted.filter(function (n) { return n.name.charAt(0).toUpperCase() === genAllLetter; });
    }
    function genAllItem(n) {
      return "<li><a href='" + genHref(n) + "'>" + nameHTML(n) + "</a></li>";
    }
    function genAllListHTML(list) {
      if (!list.length) return "<p class='empty'>No one in Biblical Genealogies starts with " + esc(genAllLetter) + ".</p>";
      return "<ul class='gen-rel-list' id='genAllList'>" + list.slice(0, genAllShown).map(genAllItem).join("") + "</ul>";
    }
    function genAllMoreHTML(total) {
      if (total <= genAllShown) return "";
      return '<p><button class="btn" id="genAllMore">Show more (' + genAllShown + " of " + total + ')</button></p>';
    }
    function markActiveLetter() {
      var bar = document.getElementById("genLetters");
      if (!bar || !bar.querySelectorAll) return;
      var chips = bar.querySelectorAll(".gen-letter");
      for (var i = 0; i < chips.length; i++) {
        var on = chips[i].getAttribute && chips[i].getAttribute("data-letter") === genAllLetter;
        if (chips[i].classList) { if (on) chips[i].classList.add("active"); else chips[i].classList.remove("active"); }
      }
    }
    function renderGenAllList() {
      var list = genAllFiltered();
      var wrap = document.getElementById("genAllWrap");
      if (!wrap) return;
      wrap.innerHTML = genAllListHTML(list) + genAllMoreHTML(list.length);
      markActiveLetter();
    }
    function allNamesHTML() {
      genAllSorted = nodes.slice().sort(function (a, b) {
        var an = a.name.toLowerCase(), bn = b.name.toLowerCase();
        return an < bn ? -1 : (an > bn ? 1 : 0);
      });
      genAllLetter = "";
      genAllShown = 100;
      var chips = '<button class="chip gen-letter active" data-letter="">All</button>' +
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(function (L) {
          return '<button class="chip gen-letter" data-letter="' + L + '">' + L + "</button>";
        }).join("");
      var list = genAllFiltered();
      return "<h3>Everyone in the genealogies (" + genAllSorted.length + " people)</h3>" +
        '<div id="genAllSection"><div class="chips" id="genLetters">' + chips + "</div>" +
        '<div id="genAllWrap">' + genAllListHTML(list) + genAllMoreHTML(list.length) + "</div></div>";
    }
    function bindAllNames() {
      var section = document.getElementById("genAllSection");
      if (!section) return;
      section.addEventListener("click", function (e) {
        var t = (e && e.target) || {};
        var letter = (t.getAttribute) ? t.getAttribute("data-letter") : null;
        if (letter !== null) {
          genAllLetter = letter;
          genAllShown = 100;
          renderGenAllList();
          return;
        }
        if (t.id === "genAllMore") {
          var list = genAllFiltered();
          var ul = document.getElementById("genAllList");
          if (!ul) return;
          var next = Math.min(genAllShown + 100, list.length);
          var frag = "";
          for (var i = genAllShown; i < next; i++) frag += genAllItem(list[i]);
          ul.insertAdjacentHTML("beforeend", frag);
          genAllShown = next;
          var btn = document.getElementById("genAllMore");
          if (!btn) return;
          if (genAllShown >= list.length) {
            if (btn.parentNode) btn.parentNode.remove();
          } else {
            btn.textContent = "Show more (" + genAllShown + " of " + list.length + ")";
          }
        }
      });
    }
    function bindSearch() {
      var input = document.getElementById("genSearch");
      var wrap = document.getElementById("genResults");
      if (!input || !wrap) return;
      input.addEventListener("input", function () {
        var q = input.value.trim().toLowerCase();
        if (!q) { wrap.innerHTML = ""; return; }
        /* Finding a person must work by profile name too: tree nodes are
           often bare ("David") while profiles are titled ("King David").
           Exact matches rank first, then names starting with the query,
           then names merely containing it. */
        function profName(n) {
          if (n.profileIndex === null || n.profileIndex === undefined) return "";
          var p = (data.people || [])[n.profileIndex];
          return p ? (p.Name || "").toLowerCase() : "";
        }
        function rank(n) {
          var nm = n.name.toLowerCase(), pf = profName(n);
          if (nm === q || pf === q) return 0;
          if (nm.indexOf(q) === 0 || (pf && pf.indexOf(q) === 0)) return 1;
          return 2;
        }
        var hits = nodes.filter(function (n) {
          return n.name.toLowerCase().indexOf(q) !== -1 ||
            profName(n).indexOf(q) !== -1 ||
            (n.alt || []).some(function (a) { return a.toLowerCase().indexOf(q) !== -1; }) ||
            (n.context || "").toLowerCase().indexOf(q) !== -1;
        }).sort(function (a, b) { return rank(a) - rank(b); }).slice(0, 60);
        if (!hits.length) { wrap.innerHTML = "<p class='empty'>No one in Biblical Genealogies matches that name.</p>"; return; }
        wrap.innerHTML = "<ul class='gen-results'>" + hits.map(function (n) {
          var prof = (n.profileIndex !== null && n.profileIndex !== undefined)
            ? ' <a href="#/people/' + n.profileIndex + '">profile</a>' : "";
          return "<li><a href='" + genHref(n) + "'>" + nameHTML(n) + "</a>" + prof + "</li>";
        }).join("") + "</ul>";
      });
    }
    var html = '<a class="back-link" href="#/library">&larr; Library</a><h2>Biblical Genealogies</h2>' +
      "<p class='page-intro'>Every parent, child, and spouse named in the Bible's genealogy passages — Genesis 5, 10, 11, 36; Exodus 6; Ruth 4; Matthew 1; Luke 3; 1 Chronicles 1–9 — linked to their profiles and to the passages themselves. Where the text leaves a link unstated or debated, the genealogy says so instead of guessing.</p>";
    if (!nodes.length) {
      html += "<p class='empty'>The Biblical Genealogies data is not available right now.</p>";
      app.innerHTML = html;
      window.scrollTo(0, 0);
      return;
    }
    html += searchHTML();
    if (!nameParam) {
      html += startPointsHTML();
      html += genModeToggleSectionHTML();
      html += allNamesHTML();
      app.innerHTML = html;
      bindSearch();
      genBindInteractive(null);
      bindAllNames();
      window.scrollTo(0, 0);
      return;
    }
    var node = null;
    var idParam = params ? params.get("id") : null;
    if (idParam && byId[idParam]) {
      node = byId[idParam];
    } else {
      var matches = nodes.filter(function (n) {
        return n.name === nameParam || (n.alt || []).indexOf(nameParam) !== -1;
      });
      if (matches.length === 1) {
        node = matches[0];
      } else if (matches.length > 1) {
        html += "<h3>Which " + esc(nameParam) + "?</h3><p>Several people in the tree share this name — pick the one you mean:</p>" +
          "<ul class='gen-results'>" + matches.map(function (n) {
            var rel = relations(n.id);
            var fatherId = Object.keys(rel.fathers)[0];
            var fatherTxt = fatherId && byId[fatherId] ? " — child of " + esc(byId[fatherId].name) : "";
            return "<li><a href='" + genHref(n) + "'>" + nameHTML(n) + "</a>" + fatherTxt + "</li>";
          }).join("") + "</ul>";
        app.innerHTML = html;
        bindSearch();
        window.scrollTo(0, 0);
        return;
      }
    }
    if (!node) {
      html += "<p class='empty'>No one named “" + esc(nameParam) + "” is in Biblical Genealogies.</p>";
      app.innerHTML = html;
      bindSearch();
      window.scrollTo(0, 0);
      return;
    }
    html += panelHTML(node);
    html += genInteractiveHTML(node);
    app.innerHTML = html;
    bindSearch();
    genBindInteractive(node);
    window.scrollTo(0, 0);
  }
/* =====================================================================
   GENEALOGY INTERACTIVE PATCH — Tree diagram + Timeline view, toggle
   ---------------------------------------------------------------------
   PASTE INSIDE the app.js IIFE, immediately after viewGenealogy
   (anchor: the "storybook reader" section comment). See INTEGRATION.md.

   Self-contained: it rebuilds its own node/relation lookups from
   genealogyData and never depends on viewGenealogy's inner helpers.
   It DOES reuse these IIFE-scope globals (they already exist there):
     esc, linkifyScriptureRefs, genealogyData, data, app.
   No framework, no new dependencies, no data changes.

   HONESTY RULES baked in:
   - genealogy.json has NO years. The timeline counts GENERATIONS only.
   - Spouse boxes appear only where the person's own record names a
     spouse (only 6 edges in the whole file carry spouses at all).
   - Children are grouped by the co-parent named on each child's own
     record. A co-parent is NOT automatically called a spouse: the
     group header says "(named as spouse)" only when that co-parent
     is also in the person's own spouse list; otherwise the header
     says so plainly. Children with no co-parent named sit in an
     "Other parent not named" group — never assigned to a spouse.
   - Ancestor rows use the FIRST named father and FIRST named mother;
     any further parents named in parallel records are listed in a
     footnote with their refs, never silently dropped or merged.
   - Unmapped nodes (profileIndex null) never link to a profile: the
     name is plain text and the node's refs are shown on the box.
   ===================================================================== */

/* Toggle + depth + collapse state. Lives in IIFE scope, so it
   survives hash navigation (the script is not reloaded); the mode
   therefore persists when the user opens another person's panel,
   while the tree centre resets to the panel person on every full
   render (see genInteractiveHTML). */
var genTreeState = { mode: "tree", ancDepth: 2, descDepth: 2, collapsed: {} };

/* ---------- shared lookups (mirrors of viewGenealogy's helpers) --- */
function genTreeLookups() {
  var G = genealogyData || { nodes: [], edges: [] };
  var nodes = G.nodes || [], edges = G.edges || [];
  var byId = {};
  nodes.forEach(function (n) { byId[n.id] = n; });
  var nameCounts = {};
  nodes.forEach(function (n) { nameCounts[n.name] = (nameCounts[n.name] || 0) + 1; });
  function href(n) {
    var base = "#/genealogy/" + encodeURIComponent(n.name);
    return nameCounts[n.name] > 1 ? base + "?id=" + encodeURIComponent(n.id) : base;
  }
  function mergeRefs(list) {
    var out = [];
    list.forEach(function (r) { if (out.indexOf(r) === -1) out.push(r); });
    return out;
  }
  /* Relations for one node id, refs merged across parallel edges
     (30 children in the data carry more than one edge). */
  function relations(id) {
    var fathers = {}, mothers = {}, spouses = {}, children = {};
    edges.forEach(function (e) {
      if (e.child === id) {
        if (e.father) fathers[e.father] = mergeRefs((fathers[e.father] || []).concat(e.refs || []));
        if (e.mother) mothers[e.mother] = mergeRefs((mothers[e.mother] || []).concat(e.refs || []));
        (e.spouses || []).forEach(function (s) {
          spouses[s] = mergeRefs((spouses[s] || []).concat(e.refs || []));
        });
      }
      if (e.father === id || e.mother === id) children[e.child] = true;
    });
    return { fathers: fathers, mothers: mothers, spouses: spouses, children: children };
  }
  /* Children of one person, grouped by the co-parent named on each
     child's own record (null = no co-parent named). A child named on
     parallel edges appears once per distinct co-parent. */
  function childGroups(id) {
    var groups = {}, order = [];
    edges.forEach(function (e) {
      if (e.father !== id && e.mother !== id) return;
      var co = (e.father === id) ? (e.mother || null) : (e.father || null);
      var key = co === null ? "__none__" : co;
      if (!groups[key]) { groups[key] = { coParent: co, children: [] }; order.push(key); }
      if (groups[key].children.indexOf(e.child) === -1) groups[key].children.push(e.child);
    });
    return order.map(function (k) { return groups[k]; });
  }
  /* Refs for the edge(s) joining parent -> child, merged. */
  function edgeRefs(parentId, childId) {
    var out = [];
    edges.forEach(function (e) {
      if (e.child === childId && (e.father === parentId || e.mother === parentId)) {
        out = mergeRefs(out.concat(e.refs || []));
      }
    });
    return out;
  }
  return { nodes: nodes, edges: edges, byId: byId, href: href, relations: relations, childGroups: childGroups, edgeRefs: edgeRefs };
}

function genTrunc(s, n) {
  s = String(s == null ? "" : s);
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}
function genRefsHTML(refs) {
  if (!refs || !refs.length) return "";
  return ' <span class="gen-refs">' + linkifyScriptureRefs(refs.join("; ")) + "</span>";
}
/* Name inside the tree/timeline: profiled names link to their
   profile; unmapped names stay plain text (never a guessed link). */
function genTreeNameHTML(L, n) {
  if (n.profileIndex !== null && n.profileIndex !== undefined) {
    return '<a href="#/people/' + n.profileIndex + '">' + esc(n.name) + "</a>";
  }
  return esc(n.name);
}

/* ---------- tree layout (plain SVG, no libraries) ------------------ */
/* Box geometry. The tree is laid out in two halves sharing one centre
   box: ancestors above (person box at the bottom of its block),
   descendants below (person box at the top of its block). */
var GEN_TW = 152, GEN_TH = 66, GEN_HGAP = 16, GEN_VGAP = 28, GEN_HH = 30;

function genBox(key, nodeId, x, y, opts) {
  opts = opts || {};
  return { key: key, nodeId: nodeId, x: x, y: y, w: GEN_TW, h: GEN_TH,
           root: !!opts.root, loop: !!opts.loop, center: !!opts.center,
           collapsed: !!opts.collapsed, hasKids: !!opts.hasKids,
           note: !!opts.note, header: !!opts.header, headerLabel: opts.headerLabel || "",
           headerSpouse: !!opts.headerSpouse };
}
/* Ancestor block: person box at the BOTTOM centre. depth = generations
   above the person still to draw. First father + first mother only;
   further named parents are footnoted, never merged (see below). */
function genAncBlock(L, id, depth, path) {
  var n = L.byId[id];
  if (!n) return { w: GEN_TW, h: GEN_TH, boxes: [], lines: [] };
  if (path[id]) {
    return { w: GEN_TW, h: GEN_TH,
             boxes: [genBox(id + "@loop", id, 0, 0, { loop: true })], lines: [] };
  }
  var rel = L.relations(id);
  var fathers = Object.keys(rel.fathers), mothers = Object.keys(rel.mothers);
  var personY, totalH, totalW;
  if (depth <= 0 || (!fathers.length && !mothers.length)) {
    return { w: GEN_TW, h: GEN_TH,
             boxes: [genBox(id + "@anc", id, 0, 0, { root: true })], lines: [] };
  }
  var path2 = {}; for (var k in path) path2[k] = true; path2[id] = true;
  var fBlock = fathers.length ? genAncBlock(L, fathers[0], depth - 1, path2) : null;
  var mBlock = mothers.length ? genAncBlock(L, mothers[0], depth - 1, path2) : null;
  var parentsH = Math.max(fBlock ? fBlock.h : 0, mBlock ? mBlock.h : 0);
  totalH = parentsH + GEN_VGAP + GEN_TH;
  var blocks = [];
  if (fBlock) blocks.push(fBlock);
  if (mBlock) blocks.push(mBlock);
  totalW = blocks.reduce(function (s, b) { return s + b.w; }, 0) + GEN_HGAP * (blocks.length - 1);
  if (totalW < GEN_TW) totalW = GEN_TW;
  var boxes = [], lines = [], x = 0, parentCenters = [];
  blocks.forEach(function (b) {
    var dy = parentsH - b.h, dx = x;
    b.boxes.forEach(function (bx) {
      boxes.push({ key: bx.key, nodeId: bx.nodeId, x: bx.x + dx, y: bx.y + dy,
                   w: bx.w, h: bx.h, root: bx.root, loop: bx.loop, center: bx.center,
                   collapsed: bx.collapsed, hasKids: bx.hasKids, note: bx.note,
                   header: bx.header, headerLabel: bx.headerLabel });
    });
    b.lines.forEach(function (ln) {
      lines.push(ln.map(function (p) { return [p[0] + dx, p[1] + dy]; }));
    });
    /* The block's own person box sits at its bottom centre. */
    parentCenters.push(dx + b.w / 2);
    x += b.w + GEN_HGAP;
  });
  var px = (totalW - GEN_TW) / 2, py = parentsH + GEN_VGAP;
  boxes.push(genBox(id + "@anc", id, px, py, { root: true }));
  var midY = parentsH + GEN_VGAP / 2, cx = px + GEN_TW / 2;
  if (parentCenters.length === 2) {
    lines.push([[parentCenters[0], parentsH], [parentCenters[0], midY],
                [parentCenters[1], midY], [parentCenters[1], parentsH]]);
    lines.push([[cx, midY], [cx, py]]);
  } else {
    lines.push([[parentCenters[0], parentsH], [parentCenters[0], py]]);
  }
  return { w: totalW, h: totalH, boxes: boxes, lines: lines };
}
/* Descendant block: person box at the TOP, spouses with no children
   beside it, children grouped by co-parent below. depth = generations
   below the person still to draw. */
function genDescBlock(L, id, depth, path) {
  var n = L.byId[id];
  if (!n) return { w: GEN_TW, h: GEN_TH, boxes: [], lines: [] };
  if (path[id]) {
    return { w: GEN_TW, h: GEN_TH,
             boxes: [genBox(id + "@loop", id, 0, 0, { loop: true })], lines: [] };
  }
  var rel = L.relations(id);
  var groups = L.childGroups(id);
  var spouseIds = Object.keys(rel.spouses);
  var coParents = {};
  groups.forEach(function (g) { if (g.coParent) coParents[g.coParent] = true; });
  var rowSpouses = spouseIds.filter(function (s) { return !coParents[s]; });
  var rowW = GEN_TW * (1 + rowSpouses.length) + GEN_HGAP * rowSpouses.length;
  var collapsed = !!genTreeState.collapsed[id];
  if (depth <= 0 || collapsed || !groups.length) {
    var boxes0 = [genBox(id + "@desc", id, 0, 0,
      { root: true, collapsed: collapsed, hasKids: groups.length > 0, note: !!n.note })];
    rowSpouses.forEach(function (s, i) {
      boxes0.push(genBox(s + "@spouse-of-" + id, s, GEN_TW * (i + 1) + GEN_HGAP * (i + 1), 0, { note: !!(L.byId[s] && L.byId[s].note) }));
    });
    return { w: rowW, h: GEN_TH, boxes: boxes0, lines: [] };
  }
  var path2 = {}; for (var k in path) path2[k] = true; path2[id] = true;
  var clusters = groups.map(function (g) {
    var childBlocks = g.children.map(function (c) { return genDescBlock(L, c, depth - 1, path2); });
    var w = childBlocks.reduce(function (s, b) { return s + b.w; }, 0) + GEN_HGAP * (childBlocks.length - 1);
    return { group: g, blocks: childBlocks, w: w };
  });
  var kidsW = clusters.reduce(function (s, c) { return s + c.w; }, 0) + GEN_HGAP * (clusters.length - 1);
  var totalW = Math.max(rowW, kidsW);
  var headY = GEN_TH + GEN_VGAP, kidsY = headY + GEN_HH + GEN_VGAP;
  var maxChildH = 0;
  clusters.forEach(function (c) { c.blocks.forEach(function (b) { if (b.h > maxChildH) maxChildH = b.h; }); });
  var boxes = [], lines = [];
  var rowX = (totalW - rowW) / 2;
  boxes.push(genBox(id + "@desc", id, rowX, 0,
    { root: true, hasKids: true, note: !!n.note }));
  rowSpouses.forEach(function (s, i) {
    boxes.push(genBox(s + "@spouse-of-" + id, s, rowX + GEN_TW * (i + 1) + GEN_HGAP * (i + 1), 0, { note: !!(L.byId[s] && L.byId[s].note) }));
  });
  var px = rowX + GEN_TW / 2;
  var busY = GEN_TH + GEN_VGAP / 2;
  var headCenters = [], cx = 0;
  clusters.forEach(function (cl) {
    var cw = cl.w;
    var hx = cx + (cw - GEN_TW) / 2;
    var co = cl.group.coParent;
    boxes.push(genBox((co || "__none__") + "@head-for-" + id, co, hx, headY,
      { header: true, headerLabel: co ? "" : "Other parent not named",
        headerSpouse: co ? !!rel.spouses[co] : false }));
    headCenters.push(hx + GEN_TW / 2);
    var childBusY = kidsY - GEN_VGAP / 2, childCenters = [], bx = cx;
    cl.blocks.forEach(function (b) {
      var bdx = bx, bdy = kidsY;
      b.boxes.forEach(function (bb) {
        boxes.push({ key: bb.key, nodeId: bb.nodeId, x: bb.x + bdx, y: bb.y + bdy,
                     w: bb.w, h: bb.h, root: bb.root, loop: bb.loop, center: bb.center,
                     collapsed: bb.collapsed, hasKids: bb.hasKids, note: bb.note,
                     header: bb.header, headerLabel: bb.headerLabel, headerSpouse: bb.headerSpouse });
      });
      b.lines.forEach(function (ln) {
        lines.push(ln.map(function (p) { return [p[0] + bdx, p[1] + bdy]; }));
      });
      childCenters.push(bdx + b.w / 2);
      bx += b.w + GEN_HGAP;
    });
    var hc = hx + GEN_TW / 2;
    if (childCenters.length === 1) {
      lines.push([[hc, headY + GEN_HH], [hc, kidsY]]);
    } else {
      lines.push([[hc, headY + GEN_HH], [hc, childBusY]]);
      lines.push([[childCenters[0], childBusY], [childCenters[childCenters.length - 1], childBusY]]);
      childCenters.forEach(function (ccx) { lines.push([[ccx, childBusY], [ccx, kidsY]]); });
    }
    cx += cw + GEN_HGAP;
  });
  if (headCenters.length === 1) {
    lines.push([[px, GEN_TH], [px, headY]]);
  } else {
    lines.push([[px, GEN_TH], [px, busY]]);
    lines.push([[headCenters[0], busY], [headCenters[headCenters.length - 1], busY]]);
    headCenters.forEach(function (hcx) { lines.push([[hcx, busY], [hcx, headY]]); });
  }
  return { w: totalW, h: kidsY + maxChildH, boxes: boxes, lines: lines };
}

/* ---------- tree SVG rendering -------------------------------------- */
function genTreeNodeSVG(L, b, centerId) {
  var n = L.byId[b.nodeId];
  if (!n) return "";
  if (b.header) {
    if (!b.nodeId) {
      return '<g><rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + GEN_HH +
        '" rx="15" class="gtn-head-none"/><text x="' + (b.x + b.w / 2) + '" y="' + (b.y + 19) +
        '" text-anchor="middle" class="gtn-head-label">' + esc(b.headerLabel) + "</text></g>";
    }
    var name = genTrunc(n.name, b.headerSpouse ? 14 : 20) + (b.headerSpouse ? " · spouse" : "");
    var nm = (n.profileIndex !== null && n.profileIndex !== undefined)
      ? '<a href="#/people/' + n.profileIndex + '"><text x="' + (b.x + b.w / 2) + '" y="' + (b.y + 19) +
        '" text-anchor="middle" class="gtn-head-name">' + esc(name) + "</text></a>"
      : '<text x="' + (b.x + b.w / 2) + '" y="' + (b.y + 19) +
        '" text-anchor="middle" class="gtn-head-name">' + esc(name) + "</text>";
    return '<g><rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + GEN_HH +
      '" rx="15" class="gtn-head"/><title>' + esc(n.name) + "</title>" + nm + "</g>";
  }
  var cls = "gtn-box";
  if (b.nodeId === centerId) cls = "gtn-box-center";
  else if (b.loop) cls = "gtn-box-loop";
  var s = '<g><rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h +
    '" rx="12" class="' + cls + '"/><title>' + esc(n.name) +
    (n.context ? " — " + n.context : "") + "</title>";
  var cx = b.x + b.w / 2;
  var nameTxt = esc(genTrunc(n.name, 20));
  if (n.profileIndex !== null && n.profileIndex !== undefined) {
    s += '<a href="#/people/' + n.profileIndex + '"><text x="' + cx + '" y="' + (b.y + 24) +
      '" text-anchor="middle" class="gtn-name">' + nameTxt + "</text></a>";
  } else {
    s += '<text x="' + cx + '" y="' + (b.y + 24) + '" text-anchor="middle" class="gtn-name">' + nameTxt + "</text>";
  }
  if (n.context) {
    s += '<text x="' + cx + '" y="' + (b.y + 41) + '" text-anchor="middle" class="gtn-sub">' + esc(genTrunc(n.context, 22)) + "</text>";
  }
  if (b.loop) {
    s += '<text x="' + cx + '" y="' + (b.y + 57) + '" text-anchor="middle" class="gtn-sub">already shown above</text>';
  } else if (n.profileIndex === null || n.profileIndex === undefined) {
    var refs = [];
    L.edges.forEach(function (e) {
      if (e.child === b.nodeId) refs = refs.concat(e.refs || []);
    });
    var seen = {};
    refs = refs.filter(function (r) { return seen[r] ? false : (seen[r] = true); });
    if (refs.length) {
      s += '<text x="' + cx + '" y="' + (b.y + 57) + '" text-anchor="middle" class="gtn-sub">' + esc(genTrunc(refs.join("; "), 26)) + "</text>";
    }
  }
  if (!b.loop && !b.header && b.nodeId !== centerId) {
    s += '<g class="gtn-btn" data-gen-action="center" data-node="' + esc(b.nodeId) + '"><title>Centre the tree on ' + esc(n.name) +
      '</title><circle cx="' + (b.x + 13) + '" cy="' + (b.y + 13) + '" r="10" class="gtn-btn-bg"/><text x="' + (b.x + 13) +
      '" y="' + (b.y + 17) + '" text-anchor="middle" class="gtn-btn-txt">⌖</text></g>';
  }
  if (!b.loop && !b.header && b.hasKids) {
    s += '<g class="gtn-btn" data-gen-action="collapse" data-node="' + esc(b.nodeId) + '"><title>' + (b.collapsed ? "Expand" : "Collapse") +
      ' this branch</title><circle cx="' + (b.x + b.w - 13) + '" cy="' + (b.y + 13) + '" r="10" class="gtn-btn-bg"/><text x="' +
      (b.x + b.w - 13) + '" y="' + (b.y + 17) + '" text-anchor="middle" class="gtn-btn-txt">' + (b.collapsed ? "+" : "–") + "</text></g>";
  }
  if (!b.loop && !b.header && n.note) {
    s += '<g class="gtn-btn" data-gen-action="note" data-node="' + esc(b.nodeId) + '"><title>Show the note on ' + esc(n.name) +
      '</title><circle cx="' + (b.x + b.w - 13) + '" cy="' + (b.y + b.h - 13) + '" r="10" class="gtn-btn-bg"/><text x="' +
      (b.x + b.w - 13) + '" y="' + (b.y + b.h - 9) + '" text-anchor="middle" class="gtn-btn-txt">ⓘ</text></g>';
  }
  return s + "</g>";
}

function genTreeBodyHTML(L, centerId) {
  var center = L.byId[centerId];
  if (!center) return "<p class='empty'>That person is not in the family tree.</p>";
  var anc = genAncBlock(L, centerId, genTreeState.ancDepth, {});
  var desc = genDescBlock(L, centerId, genTreeState.descDepth, {});
  var totalW = Math.max(anc.w, desc.w);
  var totalH = anc.h + desc.h - GEN_TH;
  var boxes = [], lines = [];
  var ancDx = (totalW - anc.w) / 2;
  anc.boxes.forEach(function (b) {
    if (b.root && b.nodeId === centerId) return; /* shared centre box: desc's copy is kept */
    boxes.push({ key: b.key, nodeId: b.nodeId, x: b.x + ancDx, y: b.y, w: b.w, h: b.h,
                 root: b.root, loop: b.loop, center: b.center, collapsed: b.collapsed,
                 hasKids: b.hasKids, note: b.note, header: b.header, headerLabel: b.headerLabel,
                 headerSpouse: b.headerSpouse });
  });
  anc.lines.forEach(function (ln) {
    lines.push(ln.map(function (p) { return [p[0] + ancDx, p[1]]; }));
  });
  var descDx = (totalW - desc.w) / 2, descDy = anc.h - GEN_TH;
  desc.boxes.forEach(function (b) {
    boxes.push({ key: b.key, nodeId: b.nodeId, x: b.x + descDx, y: b.y + descDy, w: b.w, h: b.h,
                 root: b.root, loop: b.loop, center: b.center, collapsed: b.collapsed,
                 hasKids: b.hasKids, note: b.note, header: b.header, headerLabel: b.headerLabel,
                 headerSpouse: b.headerSpouse });
  });
  desc.lines.forEach(function (ln) {
    lines.push(ln.map(function (p) { return [p[0] + descDx, p[1] + descDy]; }));
  });
  var svg = '<svg class="gen-tree-svg" width="' + totalW + '" height="' + totalH +
    '" viewBox="0 0 ' + totalW + " " + totalH + '" role="img" aria-label="Family tree centred on ' + esc(center.name) + '">';
  lines.forEach(function (ln) {
    svg += '<path d="M ' + ln.map(function (p) { return p[0] + " " + p[1]; }).join(" L ") + '" class="gtn-line" fill="none"/>';
  });
  boxes.forEach(function (b) { svg += genTreeNodeSVG(L, b, centerId); });
  svg += "</svg>";
  /* Footnotes: extra parents from parallel records; child-grouping rule. */
  var rel = L.relations(centerId);
  var extra = [];
  Object.keys(rel.fathers).slice(1).forEach(function (pid) {
    var pn = L.byId[pid];
    if (pn) extra.push("father " + esc(pn.name) + genRefsHTML(rel.fathers[pid]));
  });
  Object.keys(rel.mothers).slice(1).forEach(function (pid) {
    var pn = L.byId[pid];
    if (pn) extra.push("mother " + esc(pn.name) + genRefsHTML(rel.mothers[pid]));
  });
  var foot = "";
  if (extra.length) {
    foot += "<p class='gen-tree-footnote'>Also named as a parent in parallel records (the tree shows the first-named parent above): " + extra.join("; ") + ".</p>";
  }
  if (desc.h > GEN_TH) {
    foot += "<p class='gen-tree-footnote'>Children are grouped by the other parent named on each child's own record. A group header marked “spouse” is also named as a spouse on that parent's own record; any other header names the child's other parent without claiming a marriage. “Other parent not named” means the passages name no second parent for those children — they are never assigned to a spouse by guesswork.</p>";
  }
  var ctrls = '<div class="gen-tree-ctrls">' +
    '<span>Ancestors: ' + genTreeState.ancDepth + " generations</span> " +
    '<button type="button" data-gen-action="anc-more">More</button> ' +
    '<button type="button" data-gen-action="anc-fewer">Fewer</button> ' +
    '<span>Descendants: ' + genTreeState.descDepth + " generations</span> " +
    '<button type="button" data-gen-action="desc-more">More</button> ' +
    '<button type="button" data-gen-action="desc-fewer">Fewer</button></div>';
  return "<p class='gen-tree-hint'>Tap ⌖ on any person to centre the tree on them. Tap a name to open their profile. On a phone, scroll sideways inside the tree.</p>" +
    ctrls + '<div class="gen-tree-scroll">' + svg + "</div>" + foot;
}

/* ---------- timeline view (generations, NEVER years) --------------- */
/* The data holds no dates, so the spine counts generations: the
   oldest named ancestor is Generation 1, the panel person is the
   last generation. Each step's connector carries the scripture refs
   of the edge joining that person to the one above. Where the panel
   person's profile carries a TimelineEra it is shown as an era label;
   where it does not, no era is shown. */
function genTimelineHTML(L, node) {
  var chain = [{ node: node, parentId: null, refs: [] }];
  var cur = node, seen = {}, guard = 0, capped = false;
  seen[node.id] = true;
  while (guard++ < 12) {
    var rel = L.relations(cur.id);
    var fatherIds = Object.keys(rel.fathers), motherIds = Object.keys(rel.mothers);
    var parentId = fatherIds[0] || motherIds[0] || null;
    if (!parentId || !L.byId[parentId] || seen[parentId]) break;
    if (guard === 12) { capped = true; }
    seen[parentId] = true;
    chain.unshift({ node: L.byId[parentId], parentId: null, refs: [] });
    cur = L.byId[parentId];
  }
  /* Connector refs: for each entry after the first, the edge(s) from
     the entry above to this entry. */
  for (var i = 1; i < chain.length; i++) {
    chain[i].refs = L.edgeRefs(chain[i - 1].node.id, chain[i].node.id);
  }
  var people = (typeof data !== "undefined" && data.people) || [];
  var html = "<p class='page-intro'>Generations, not years — the genealogy passages give order, not dates, so this spine counts generations from the oldest named ancestor down to " +
    esc(node.name) + ". Nothing here is dated; undated generations are not a gap in the record, they are what the passages give.</p>";
  if (chain.length < 2) {
    return html + "<p>Parentage is not stated in the genealogy passages for this person, so there is no chain to lay out.</p>";
  }
  html += '<div class="tl">';
  chain.forEach(function (step, idx) {
    var n = step.node;
    if (idx > 0) {
      html += '<p class="gen-tl-conn">&darr; ' +
        (step.refs.length ? genRefsHTML(step.refs).replace(/^ /, "") : "no passage cited for this link") + "</p>";
    }
    var isLast = idx === chain.length - 1;
    var era = "";
    if (n.profileIndex !== null && n.profileIndex !== undefined && people[n.profileIndex]) {
      var te = people[n.profileIndex].TimelineEra;
      if (te) era = "<p class='gen-tl-era'>Era: " + esc(te) + "</p>";
    }
    html += '<div class="tl-node' + (isLast ? " gen-tl-current" : "") + '">' +
      '<p class="tl-date">Generation ' + (idx + 1) + (isLast ? " &middot; selected person" : "") + "</p>" +
      "<h3>" + genTreeNameHTML(L, n) + "</h3>" +
      era +
      (n.context ? "<p class='gen-context'>" + esc(n.context) + "</p>" : "") +
      ((n.alt && n.alt.length) ? "<p class='gen-context'>Also spelled: " + n.alt.map(esc).join(", ") + "</p>" : "") +
      (n.note ? "<p class='gen-note'>" + esc(n.note) + "</p>" : "") +
      ((n.profileIndex !== null && n.profileIndex !== undefined)
        ? "<p><a class='btn' href='#/people/" + n.profileIndex + "'>View full profile &rarr;</a></p>" : "") +
      "</div>";
  });
  html += "</div>";
  var top = chain[0].node;
  if (capped) {
    html += "<p class='gen-chain-note'>The chain stops at 12 generations here — open " +
      '<a href="' + L.href(top) + '">' + esc(top.name) + "</a> to continue further back.</p>";
  } else {
    html += "<p class='gen-chain-note'>Parentage beyond " + esc(top.name) +
      " is not stated in the genealogy passages, so the spine honestly stops there.</p>";
  }
  return html;
}

/* ---------- toggle + section + binding ----------------------------- */
function genModeToggleHTML() {
  function btn(mode, label) {
    return '<button type="button" data-gen-view="' + mode + '" class="' +
      (genTreeState.mode === mode ? "active" : "") + '">' + label + "</button>";
  }
  return '<div class="gen-view-toggle" role="group" aria-label="Family tree view">' +
    btn("tree", "Tree") + btn("timeline", "Timeline") + "</div>";
}
/* Person panel: toggle + interactive body + note foot. The body is
   filled by genBindInteractive (it must be called after innerHTML). */
function genInteractiveHTML(node) {
  return '<div class="gen-interactive" id="genInteractive"><h3>Interactive view</h3>' +
    genModeToggleHTML() + '<div id="genInteractiveBody"></div>' +
    '<div id="genInteractiveFoot" class="gen-tree-foot"></div></div>';
}
/* Starting-points view: the toggle alone; the choice applies to the
   next person the visitor opens (mode lives in genTreeState). */
function genModeToggleSectionHTML() {
  return '<div class="gen-interactive" id="genInteractive"><h3>Interactive view</h3>' +
    genModeToggleHTML() +
    '<p class="gen-view-hint">Choose Tree or Timeline — your choice applies to the next person you open.</p></div>';
}
function genTreeFootHTML(L, centerId) {
  var n = L.byId[centerId];
  if (!n) return "";
  var refs = [];
  L.edges.forEach(function (e) {
    if (e.child === centerId) refs = refs.concat(e.refs || []);
  });
  var seen = {};
  refs = refs.filter(function (r) { return seen[r] ? false : (seen[r] = true); });
  var html = "";
  if (refs.length) html += "<p>Record for " + esc(n.name) + ": " + genRefsHTML(refs).replace(/^ /, "") + "</p>";
  if (n.note) html += "<p class='gen-note'>" + esc(n.note) + "</p>";
  return html;
}
function genRenderInteractiveBody(node) {
  var body = document.getElementById("genInteractiveBody");
  var foot = document.getElementById("genInteractiveFoot");
  if (!body) return;
  var L = genTreeLookups();
  if (genTreeState.mode === "timeline") {
    body.innerHTML = genTimelineHTML(L, node);
    if (foot) foot.innerHTML = "";
    return;
  }
  var centerId = genTreeState.centerId && L.byId[genTreeState.centerId]
    ? genTreeState.centerId : node.id;
  genTreeState.centerId = centerId;
  body.innerHTML = genTreeBodyHTML(L, centerId);
  if (foot) foot.innerHTML = genTreeFootHTML(L, centerId);
}
/* Call after app.innerHTML is set. node may be null (starting view:
   only the toggle is bound). One delegated listener serves the
   toggle, the tree buttons, and the depth controls. */
function genBindInteractive(node) {
  var section = document.getElementById("genInteractive");
  if (!section) return;
  if (node) {
    genTreeState.centerId = node.id;
    genTreeState.nodeId = node.id;
    genRenderInteractiveBody(node);
  }
  section.addEventListener("click", function (e) {
    var viewBtn = e.target.closest ? e.target.closest("[data-gen-view]") : null;
    if (viewBtn) {
      genTreeState.mode = viewBtn.getAttribute("data-gen-view");
      var btns = section.querySelectorAll("[data-gen-view]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].className = btns[i].getAttribute("data-gen-view") === genTreeState.mode ? "active" : "";
      }
      if (node) genRenderInteractiveBody(node);
      return;
    }
    if (!node) return;
    var act = e.target.closest ? e.target.closest("[data-gen-action]") : null;
    if (!act) return;
    var action = act.getAttribute("data-gen-action");
    var nid = act.getAttribute("data-node");
    var L = genTreeLookups();
    if (action === "center" && nid && L.byId[nid]) {
      genTreeState.centerId = nid;
      genRenderInteractiveBody(node);
    } else if (action === "collapse" && nid) {
      if (genTreeState.collapsed[nid]) delete genTreeState.collapsed[nid];
      else genTreeState.collapsed[nid] = true;
      genRenderInteractiveBody(node);
    } else if (action === "note" && nid && L.byId[nid]) {
      var foot = document.getElementById("genInteractiveFoot");
      if (foot) foot.innerHTML = genTreeFootHTML(L, nid);
    } else if (action === "anc-more") {
      if (genTreeState.ancDepth < 6) genTreeState.ancDepth++;
      genRenderInteractiveBody(node);
    } else if (action === "anc-fewer") {
      if (genTreeState.ancDepth > 1) genTreeState.ancDepth--;
      genRenderInteractiveBody(node);
    } else if (action === "desc-more") {
      if (genTreeState.descDepth < 6) genTreeState.descDepth++;
      genRenderInteractiveBody(node);
    } else if (action === "desc-fewer") {
      if (genTreeState.descDepth > 1) genTreeState.descDepth--;
      genRenderInteractiveBody(node);
    }
  });
}
  /* ---------- storybook reader ---------- */
  /* Three shelves, one reader: Bible stories (the stories collection),
     plus pet stories and children's stories, which start empty and fill
     as Lorraine sends them. Shelf items share one shape: Story (title),
     Retelling (prose), Discussion (optional), Scripture (optional).
     Older stories carry Summary instead of Retelling — the reader falls
     back to it, so every story reads. */
  var STORYBOOK_SHELVES = [
    { key: "bible", label: "Bible Stories",
      blurb: "Beloved Bible stories retold — read them one page at a time.",
      items: function () { return data.stories || []; } },
    { key: "pets", label: "Pet Stories",
      blurb: "True tales and adventures of the animals we love.",
      items: function () { return petStories; } },
    { key: "children", label: "Children's Stories",
      blurb: "Gentle stories for young readers, big and small.",
      items: function () { return childStories; } }
  ];
  function storybookShelf(key) {
    for (var i = 0; i < STORYBOOK_SHELVES.length; i++) {
      if (STORYBOOK_SHELVES[i].key === key) return STORYBOOK_SHELVES[i];
    }
    return null;
  }
  /* Split prose into reading pages of about 100 words, breaking only at
     sentence ends so no page stops mid-thought. */
  function storybookPages(text) {
    var src = String(text || "");
    var sentences = src.match(/[^.!?]+[.!?]+["']?/g) || [];
    var joined = sentences.join("");
    var rest = src.slice(joined.length).trim();
    if (rest) sentences.push(rest);
    if (!sentences.length && src.trim()) sentences = [src];
    var pages = [], page = [], words = 0;
    sentences.forEach(function (s) {
      var n = s.trim().split(/\s+/).length;
      if (words > 0 && words + n > 100) { pages.push(page.join(" ")); page = []; words = 0; }
      page.push(s.trim()); words += n;
    });
    if (page.length) pages.push(page.join(" "));
    return pages.length ? pages : [""];
  }
  function storybookPara(text) {
    return String(text || "").split(/\n\s*\n/).map(function (p) {
      return "<p>" + esc(p.trim()) + "</p>";
    }).join("");
  }
  function viewStorybook(shelfKey, idx, params) {
    var shelf, items, i, html, item, pages, thinkPage, page, body, isThink;
    if (!shelfKey) {
      html = '<a class="back-link" href="#/library">&larr; Library</a><h2>Storybook Reader</h2>' +
        '<p class="page-intro">Pick a shelf, pick a story, and read it one page at a time — just like a book.</p><div class="card-grid">' +
        STORYBOOK_SHELVES.map(function (s) {
          var n = s.items().length;
          return '<a class="card" href="#/storybook/' + s.key + '"><h3>' + esc(s.label) + '</h3>' +
            '<p class="meta">' + (n ? n + (n === 1 ? " story" : " stories") : "Coming soon") + '</p>' +
            '<p class="snippet">' + esc(s.blurb) + '</p></a>';
        }).join("") + "</div>";
      app.innerHTML = html; window.scrollTo(0, 0); return;
    }
    shelf = storybookShelf(shelfKey);
    if (!shelf) return viewStorybook(null, null, params);
    items = shelf.items();
    if (idx === undefined || idx === null || idx === "") {
      html = '<a class="back-link" href="#/storybook">&larr; Storybook</a><h2>' + esc(shelf.label) + '</h2>';
      if (!items.length) {
        html += '<p class="empty">No ' + esc(shelf.label.toLowerCase()) + ' yet — new stories will appear here as they are added.</p>';
      } else {
        html += '<p class="page-intro">' + esc(shelf.blurb) + '</p><ul class="storybook-list">' +
          items.map(function (it, j) {
            return '<li><a href="#/storybook/' + shelf.key + '/' + j + '">' + esc(it.Story || ("Story " + (j + 1))) + "</a></li>";
          }).join("") + "</ul>";
      }
      app.innerHTML = html; window.scrollTo(0, 0); return;
    }
    i = parseInt(idx, 10);
    if (isNaN(i) || i < 0 || i >= items.length) return viewStorybook(shelfKey, null, params);
    item = items[i];
    if (!item.Retelling && !item.Discussion && !item.Summary) {
      app.innerHTML = '<a class="back-link" href="#/storybook/' + shelf.key + '">&larr; All ' + esc(shelf.label) + '</a>' +
        '<p class="empty">This story has no text yet.</p>';
      window.scrollTo(0, 0); return;
    }
    pages = storybookPages(item.Retelling || item.Summary || "");
    thinkPage = 0;
    if (item.Discussion) { pages.push(item.Discussion); thinkPage = pages.length; }
    page = parseInt(params.get("page") || "1", 10);
    if (isNaN(page) || page < 1) page = 1;
    if (page > pages.length) page = pages.length;
    body = pages[page - 1];
    isThink = (thinkPage > 0 && page === thinkPage);
    html = '<a class="back-link" href="#/storybook/' + shelf.key + '">&larr; All ' + esc(shelf.label) + '</a>' +
      '<article class="storybook-page"><h2>' + esc(item.Story || "") + '</h2>' +
      (item.Scripture ? '<p class="post-meta">' + esc(item.Scripture) + '</p>' : "") +
      (isThink ? "<h3>Think about it</h3>" + storybookPara(body) : storybookPara(body)) +
      '</article><div class="storybook-nav">' +
      (page > 1 ? '<a class="btn" href="#/storybook/' + shelf.key + '/' + i + '?page=' + (page - 1) + '">&larr; Previous page</a>' : '<span></span>') +
      '<span class="storybook-progress">Page ' + page + ' of ' + pages.length + '</span>' +
      (page < pages.length ? '<a class="btn" href="#/storybook/' + shelf.key + '/' + i + '?page=' + (page + 1) + '">Next page &rarr;</a>' : '<span></span>') +
      '</div>';
    if (page === pages.length && shelf.key === "bible") {
      html += '<p class="storybook-more"><a href="#/stories/' + i + '">Read the full story page &rarr;</a></p>';
    }
    html += '<p class="storybook-more"><a href="#/storybook">Back to the Storybook</a></p>';
    app.innerHTML = html;
    mountListenButton(function () { return (item.Story || "") + ". " + (isThink ? "Think about it. " : "") + body; });
    window.scrollTo(0, 0);
  }
  /* ---------- explore (v300) ----------
     Nine category cards plus an Interactive section — no full
     collection grid. Each category card links to its #/library/<key>
     page; the live filter matches a card on its title, description,
     or any member collection label, and the Interactive cards match
     on their title and description. Cards are hidden with an inline
     display style (the hidden attribute loses to .card-grid's display
     rule — v296). The Timeline collection card also stays in Biblical
     Studies; the Timeline interactive card is the same collection
     reached as a tool, per the plan. */
  /* Library landing page (v382): a Christian research library —
     hero + universal search, browse-by shortcuts, twelve department
     cards, guided study pathways, the Bible reader, interactive
     tools, and an A-Z collection index. Old bare #/bible and
     #/explore addresses redirect here. */
  var LIBRARY_PATHWAYS = [
    { title: "From Reality to Revelation",
      desc: "Begin with observable reality, investigate God's existence and attributes, evaluate competing worldviews, and investigate the claims of Christianity.",
      steps: [["#/nature", "Nature & Creation", "Start with the world we can observe"],
              ["#/god", "Who Is God?", "His names, titles, and attributes"],
              ["#/contextual-worldviews", "Apologetics by Worldview", "Weigh the competing explanations"],
              ["#/apologetics", "Defend Your Faith", "The case for Christianity"],
              ["#/books", "Books of the Bible", "Meet the revelation itself"]] },
    { title: "Can We Trust the Bible?",
      desc: "Investigate manuscripts, archaeology, prophecy, historical testimony, and biblical reliability.",
      steps: [["#/manuscripts", "Dead Sea Scrolls Manuscripts", "The text, preserved across centuries"],
              ["#/finds", "Ancient Discoveries", "Archaeology and the biblical world"],
              ["#/prophecies", "Biblical Prophecies", "Promise and fulfillment"],
              ["#/difficultpassages", "Difficult Passages", "The hard texts, faced honestly"],
              ["#/hermeneutics", "Biblical Hermeneutics", "Reading Scripture well"]] },
    { title: "Investigating Jesus Christ",
      desc: "Explore messianic prophecy, Jesus' identity, teachings, crucifixion, and resurrection.",
      steps: [["#/prophecies", "Biblical Prophecies", "What was promised beforehand"],
              ["#/typology", "Foreshadows of Christ", "Christ throughout Scripture"],
              ["#/stories", "Biblical Stories & Events", "His life and ministry"],
              ["#/objections", "Objections & Answers", "The challenges, answered"],
              ["#/people", "Biblical People", "The witnesses around Him"]] },
    { title: "The Bible from Genesis to Revelation",
      desc: "Follow the unfolding story of creation, the fall, redemption, and restoration.",
      steps: [["#/books", "Books of the Bible", "The whole shelf, book by book"],
              ["#/timeline", "Biblical Timeline", "The story in order"],
              ["#/stories", "Biblical Stories & Events", "The turning points"],
              ["#/typology", "Foreshadows of Christ", "The thread that ties it together"],
              ["#/promises", "Promises of God", "Where the story is going"]] },
    { title: "Learning to Defend Your Faith",
      desc: "Learn logic, critical thinking, contextual apologetics, evidence evaluation, and how to respond to objections.",
      steps: [["#/fallacies", "Logical Fallacies", "Reason clearly first"],
              ["#/apologetics", "Defend Your Faith", "The foundations"],
              ["#/library/contextual-apologetics", "Contextual Apologetics", "Understand the person"],
              ["#/objections", "Objections & Answers", "Answer what they actually ask"],
              ["#/perspectives", "Professional Perspectives", "Evidence through expert eyes"]] }
  ];
  function viewLibraryHome() {
    function grid(list) {
      return "<div class='card-grid'>" + list.map(function (b) {
        return "<a class='card' href='#/bible/" + b.slug + "'><h3>" + esc(b.name) + "</h3><p class='meta'>" + b.chapters + " chapters</p></a>";
      }).join("") + "</div>";
    }
    var ot = BIBLE_BOOKS.filter(function (b) { return b.testament === "Old"; });
    var nt = BIBLE_BOOKS.filter(function (b) { return b.testament === "New"; });
    var total = COLLECTIONS.reduce(function (sum, c) { return sum + (data[c.id] || []).length; }, 0);

    var html = "<section class='ctx-hero'>" +
      "<p class='ctx-eyebrow'>Hope Anchored in Christ</p>" +
      "<h2 class='ctx-title'>The Christian Research Library</h2>" +
      "<p class='ctx-intro'>Explore Scripture, investigate truth, discover " +
      "history, and deepen your understanding of the Christian faith — " +
      total.toLocaleString() + " entries across eleven departments.</p>" +
      "<form class='lib-hero-search' id='libraryHeroSearch'>" +
      "<label class='visually-hidden' for='libraryHeroSearchInput'>Search the library</label>" +
      "<input type='search' id='libraryHeroSearchInput' placeholder='Search Scripture, people, places, topics…' aria-label='Search the library'>" +
      "<button type='submit' class='btn'>Search</button></form>" +
      "<p class='ctx-actions'>" +
      "<button type='button' class='btn' data-scroll-to='libReader'>Read the Bible</button> " +
      "<button type='button' class='btn ctx-btn-ghost' data-scroll-to='libDepartments'>Explore Departments</button></p>" +
      "</section>";

    html += "<div class='lib-browse' aria-label='Browse the library'>" +
      "<span class='chip-label'>Browse by:</span> " +
      "<button type='button' class='chip' data-scroll-to='libDepartments'>Subject</button> " +
      "<button type='button' class='chip' data-scroll-to='libReader'>Scripture</button> " +
      "<a class='chip' href='#/timeline'>Timeline</a> " +
      "<a class='chip' href='#/people'>Person</a> " +
      "<a class='chip' href='#/places'>Location</a> " +
      "<a class='chip' href='#/questions'>Question</a> " +
      "<button type='button' class='chip' data-scroll-to='libPathways'>Study Path</button> " +
      "<button type='button' class='chip' data-scroll-to='libIndex'>A–Z Index</button>" +
      "</div>";

    html += "<section id='libDepartments' class='ctx-section'>" +
      "<h3 class='ctx-heading'>Explore the Library</h3>" +
      "<p class='page-intro'>Browse by department, or begin a guided study below.</p>" +
      "<div class='controls'><label class='visually-hidden' for='exploreFilter'>Find a department or collection</label>" +
      "<input type='search' id='exploreFilter' placeholder='Find a department or collection…' aria-label='Find a department or collection'></div>" +
      '<div class="controls"><span class="chip-label">Jump to a department:</span>' +
      '<select id="exploreJump"><option value="">Choose a department…</option>' +
      LIBRARY_GATEWAYS.map(function (g) {
        return '<option value="#/library/' + g.key + '">' + esc(g.title) + "</option>";
      }).join("") + "</select></div>";
    html += "<div class='card-grid' id='exploreCatGrid'>" + LIBRARY_GATEWAYS.map(function (g, gi) {
      var real = g.ids.filter(function (id) { return id !== "genealogy" && id !== "atlas"; });
      var names = g.ids.map(function (id) {
        if (id === "genealogy") return "Biblical Genealogies";
        if (id === "atlas") return "Biblical Atlas";
        var c = coll(id); return c ? c.label : id;
      });
      (g.also || []).forEach(function (a) {
        if (a.coll) { var c = coll(a.coll); if (c) names.push(c.label); }
        else if (a.title) names.push(a.title);
      });
      var searchText = (g.title + " " + g.desc + " " + names.join(" ")).toLowerCase();
      var meta = real.length
        ? real.length + (real.length === 1 ? " collection" : " collections")
        : "Growing";
      return '<a class="card explore-cat-card ctx-card" href="#/library/' + g.key + '" data-search="' + esc(searchText) + '">' +
        '<p class="meta lib-dept-num">' + (gi + 1 < 10 ? "0" : "") + (gi + 1) + "</p>" +
        "<h3>" + esc(g.title) + "</h3>" +
        '<p class="meta">' + meta + "</p>" +
        "<p class='snippet'>" + esc(g.desc) + "</p>" +
        (names.length ? "<p class='meta'>" + esc(names.join(" · ")) + "</p>" : "") +
        "<p class='ctx-explore'>Explore collection &rarr;</p></a>";
    }).join("") + "</div>" +
      "<p class='empty' id='exploreNoMatch' style='display:none'>No departments match.</p></section>";

    html += "<section id='libPathways' class='ctx-section'>" +
      "<h3 class='ctx-heading'>Guided study pathways</h3>" +
      "<p class='page-intro'>Organized journeys that bring together resources from across the departments.</p>" +
      "<div class='card-grid'>" + LIBRARY_PATHWAYS.map(function (p) {
        return "<div class='card lib-pathway'><h3>" + esc(p.title) + "</h3>" +
          "<p class='snippet'>" + esc(p.desc) + "</p><ol class='lib-steps'>" +
          p.steps.map(function (s) {
            return "<li><a href='" + s[0] + "'>" + esc(s[1]) + "</a> — " + esc(s[2]) + "</li>";
          }).join("") + "</ol></div>";
      }).join("") + "</div></section>";

    html += "<section id='libReader' class='ctx-section'>" +
      "<h3 class='ctx-heading'>Read the Bible</h3><div class='post-body'>" +
      "<p>Read the King James Version — public domain, free for everyone — with names linked to the site's articles. Tap a person, place, or event in the text to open its article.</p>" +
      "<p>Looking for another translation? The NIV and ESV are copyrighted, so this reader shows the KJV on-site; every chapter page also links to the same passage on BibleGateway in NIV and ESV.</p>" +
      '<div class="controls"><input type="search" id="bibleRef" placeholder="Go to a passage, e.g. John 3:16">' +
      '<button class="btn" id="bibleGo">Go</button></div>' +
      '<p><a class="btn" href="#/bible/topics">Bible Verses by Topic</a> Find passages by need — healing, strength, anxiety, fear, hope, and every other topic.</p>' +
      '<details class="study-section"><summary>Old Testament (' + ot.length + ' books)</summary><div class="study-body">' + grid(ot) + "</div></details>" +
      '<details class="study-section"><summary>New Testament (' + nt.length + ' books)</summary><div class="study-body">' + grid(nt) + "</div></details>" +
      "</div></section>";

    html += "<section class='ctx-section'>" +
      "<h3 class='ctx-heading'>Interactive Learning &amp; Exploration</h3>" +
      "<div class='card-grid'>" +
      "<div class='card storybook-card'><h3>Storybook Reader</h3>" +
      "<p class='snippet'>Read stories like a book — one page at a time.</p><p>" +
      STORYBOOK_SHELVES.map(function (s) {
        return '<a class="btn" href="#/storybook/' + s.key + '">' + esc(s.label) + '</a>';
      }).join(" ") + "</p></div>" +
      "</div></section>";

    var azItems = COLLECTIONS.map(function (c) {
      var n = c.id === "quizzes" ? quizGroups().length : (data[c.id] || []).length;
      return { label: c.label, html: "<li><a href='#/" + c.id + "'>" + esc(c.label) + "</a> <span class='meta'>(" + n + ")</span></li>" };
    }).concat([
      { label: "Biblical Atlas", html: "<li><a href='#/atlas'>Biblical Atlas</a></li>" },
      { label: "Biblical Genealogies", html: "<li><a href='#/genealogy'>Biblical Genealogies</a></li>" },
      { label: "Contextual Apologetics", html: "<li><a href='#/library/contextual-apologetics'>Contextual Apologetics</a></li>" },
      { label: "Verification", html: "<li><a href='#/verification'>Verification</a></li>" }
    ]).sort(function (a, b) { return a.label < b.label ? -1 : (a.label > b.label ? 1 : 0); });
    var az = azItems.map(function (i) { return i.html; }).join("");
    html += "<section id='libIndex' class='ctx-section'>" +
      "<h3 class='ctx-heading'>A–Z collection index</h3>" +
      "<ul class='lib-az'>" + az + "</ul></section>";

    app.innerHTML = html;
    app.querySelectorAll("[data-scroll-to]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var el = document.getElementById(btn.getAttribute("data-scroll-to"));
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    var heroSearch = document.getElementById("libraryHeroSearch");
    if (heroSearch) heroSearch.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("libraryHeroSearchInput").value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });
    function go() {
      var q = document.getElementById("bibleRef").value.trim();
      var ref = parseBibleRef(q);
      if (ref) location.hash = "#/bible/" + ref.slug + "/" + ref.chapter + (ref.verse ? "?v=" + ref.verse : "");
      else document.getElementById("bibleRef").focus();
    }
    document.getElementById("bibleGo").addEventListener("click", go);
    document.getElementById("bibleRef").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
    var sel = document.getElementById("exploreJump");
    if (sel) sel.addEventListener("change", function () { if (sel.value) navigate(sel.value, true); });
    var input = document.getElementById("exploreFilter");
    if (input) input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      var any = false;
      document.querySelectorAll("#exploreCatGrid .explore-cat-card").forEach(function (card) {
        var hit = !q || (card.getAttribute("data-search") || "").indexOf(q) !== -1;
        card.style.display = hit ? "" : "none";
        if (hit) any = true;
      });
      var noMatch = document.getElementById("exploreNoMatch");
      if (noMatch) noMatch.style.display = any ? "none" : "";
    });
    window.scrollTo(0, 0);
  }
  /* Blog series: posts sharing a frontmatter `series` name, ordered by
     numeric `part` (a post without a part sorts first). Series posts are
     called Parts, never Lessons — lessons belong to courses only. */
  function seriesParts(name) {
    return posts.filter(function (p) { return p.series === name; }).sort(function (a, b) {
      var pa = parseInt(a.part, 10) || 0, pb = parseInt(b.part, 10) || 0;
      if (pa !== pb) return pa - pb;
      return (a.date || "") < (b.date || "") ? -1 : ((a.date || "") > (b.date || "") ? 1 : 0);
    });
  }
  function seriesNav(post) {
    if (!post.series) return "";
    var parts = seriesParts(post.series);
    var idx = parts.indexOf(post);
    var bits = ["Series: " + esc(post.series) + (post.part ? " · Part " + esc(post.part) : "")];
    if (idx > 0) bits.push("&larr; Previous part: <a href='#/blog/" + esc(parts[idx - 1].slug) + "'>" + esc(parts[idx - 1].title) + "</a>");
    if (idx >= 0 && idx < parts.length - 1) bits.push("Next part: <a href='#/blog/" + esc(parts[idx + 1].slug) + "'>" + esc(parts[idx + 1].title) + "</a> &rarr;");
    return '<p class="post-meta">' + bits.join(" &nbsp;|&nbsp; ") + "</p>";
  }
  /* Product <-> blog post links (Lorraine 2026-11-23): product name ->
     blog post slugs. The links render themselves both ways — a "From the
     store" box at the end of the post, and a "Read more" line on the
     product page — so no post or product is edited by hand for each link.
     New products get their entry here when listed; new posts get their
     entry when published. A product with no entry shows no links, never a
     forced or wrong link. */
  var PRODUCT_POSTS = {
    "Look at the Birds of the Air Crewneck Sweatshirt": ["do-animals-go-to-heaven"],
    "Fox and Cardinal Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Deer and Birds Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Pink Evening Primrose and Firefly Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Bear Cub and Monarch Butterfly Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Chameleon and Bee Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Hummingbird and Hibiscus Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Hummingbird and Coneflower Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Wildflower Meadow Mug": ["do-animals-go-to-heaven"],
    "Chameleon and Pink Blossom Mug": ["do-animals-go-to-heaven"],
    "Birch Trees and Birds Mug": ["do-animals-go-to-heaven"],
    "Birch Trees and Birds Black Mug": ["do-animals-go-to-heaven"],
    "Praying Mantis in the Leaves Puzzle": ["do-animals-go-to-heaven"],
    "Bluebird at Sunset Puzzle": ["do-animals-go-to-heaven"],
    "Lion and Monarch Butterfly Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Cardinal and Sunflower Kiss-Cut Sticker": ["do-animals-go-to-heaven"],
    "Birds and Blooms Greeting Cards (5-Pack)": ["do-animals-go-to-heaven"],
    "Birds and Coneflowers Black Mug": ["do-animals-go-to-heaven"],
    "Funny German Shepherd Canvas Wall Art": ["do-animals-go-to-heaven"],
    "Egret Catching a Fish Canvas Wall Art": ["do-animals-go-to-heaven"],
    "Cardinal on a Sunflower in the Rain Canvas Wall Art": ["do-animals-go-to-heaven"],
    "Cardinal on a Cactus Canvas Wall Art": ["do-animals-go-to-heaven"],
    "Sunflower and Firefly Canvas Wall Art": ["do-animals-go-to-heaven"],
    "Egret with Chicks in a Nest Canvas Wall Art": ["do-animals-go-to-heaven"]
  };
  function slugifyName(s) {
    return (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "product";
  }
  var shopLinkProducts = null; // cached store.json products for post shop boxes
  function loadShopLinkProducts() {
    if (shopLinkProducts) return Promise.resolve(shopLinkProducts);
    return fetch("content/store.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : { products: [] }; }).catch(function () { return { products: [] }; }).then(function (json) {
      shopLinkProducts = json.products || [];
      return shopLinkProducts;
    });
  }
  function postShopBoxHtml(slug, products) {
    var linked = [];
    products.forEach(function (p) {
      var slugs = PRODUCT_POSTS[p.name] || [];
      if (slugs.indexOf(slug) !== -1) linked.push(p);
    });
    if (!linked.length) return "";
    var cards = linked.map(function (p) {
      var href = "#/store/" + esc(slugifyName(p.name));
      var img = p.image || "";
      return "<a class='shop-box-item' href='" + href + "'>" +
        (img ? "<img src='" + esc(img) + "' alt='" + esc(p.name) + "'>" : "") +
        "<span class='shop-box-name'>" + esc(p.name) + "</span>" +
        (p.price ? "<span class='price'>" + esc(p.price) + "</span>" : "") + "</a>";
    }).join("");
    return "<div class='shop-box'><h3>From the store</h3>" +
      "<p class='snippet'>Take the story with you:</p>" +
      "<div class='shop-box-items'>" + cards + "</div></div>";
  }
  function productReadMoreHtml(p) {
    var slugs = PRODUCT_POSTS[p.name] || [];
    var links = [];
    slugs.forEach(function (slug) {
      var post = posts.filter(function (q) { return q.slug === slug; })[0];
      if (post) links.push("<a href='#/blog/" + esc(post.slug) + "'>" + esc(post.title) + "</a>");
    });
    if (!links.length) return "";
    return "<p class='snippet store-read-more'>Read more: " + links.join(" &middot; ") + "</p>";
  }
  function viewBlog(slug, params) {
    if (slug) {
      var post = posts.filter(function (p) { return p.slug === slug; })[0];
      if (!post) return viewBlog(null);
      fetch(post.raw || (post.file + "?v=" + ASSET_V), { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(post.file); return r.text(); }).then(function (text) {
        var body = text.replace(/^---[\s\S]*?---\s*/, "");
        app.innerHTML = '<a class="back-link" href="#/blog">&larr; All posts</a><article class="post-body"><h2>' +
          esc(post.title) + '</h2><p class="post-meta">' + esc(shortDate(post.date)) +
          (post.category ? " &middot; " + esc(post.category) : "") +
          (post.scripture ? " &middot; " + linkifyScriptureRefs(post.scripture) : "") + "</p>" +
          "<div class='post-audio'><span class='post-audio-label'>Listen</span><button type='button' class='post-voice-btn active' data-voice='male'>Male</button><button type='button' class='post-voice-btn' data-voice='female'>Female</button><audio controls preload='none' src='assets/audio/" + esc(post.slug) + ".mp3?v=" + ASSET_V + "'></audio></div>" + seriesNav(post) +
          (POST_ART[post.slug] ? "<img class='post-art' src='" + esc(POST_ART[post.slug]) + "' alt=''>" : "") +
          renderMarkdown(body) + "</article>";
        (function () {
          var audioEl = app.querySelector(".post-audio audio");
          var vbtns = app.querySelectorAll(".post-voice-btn");
          vbtns.forEach(function (b) {
            b.addEventListener("click", function () {
              vbtns.forEach(function (x) { x.classList.remove("active"); });
              b.classList.add("active");
              if (!audioEl) return;
              var v = b.getAttribute("data-voice");
              audioEl.src = "assets/audio/" + post.slug + (v === "female" ? "-female" : "") + ".mp3?v=" + ASSET_V;
              audioEl.load();
              audioEl.play();
            });
          });
        })();
        loadShopLinkProducts().then(function (prods) {
          var box = postShopBoxHtml(post.slug, prods);
          if (!box) return;
          var art = document.querySelector(".post-body");
          if (art) art.insertAdjacentHTML("beforeend", box);
        });
        window.scrollTo(0, 0);
      }).catch(function () {
        app.innerHTML = '<p class="empty">That post could not be loaded.</p>';
      });
      return;
    }
    var html = "<h2>Blog</h2><p class='page-intro'>Reflections and studies from the anchored story.</p>";
    if (!posts.length) html += '<p class="empty">No posts yet.</p>';
    var seriesNames = [];
    posts.forEach(function (p) { if (p.series && seriesNames.indexOf(p.series) === -1) seriesNames.push(p.series); });
    if (seriesNames.length) {
      html += "<div class='post-body'><h3>Series</h3>" + seriesNames.map(function (name) {
        var parts = seriesParts(name);
        return "<p><strong>" + esc(name) + "</strong><br>" + parts.map(function (p) {
          return "<a href='#/blog/" + esc(p.slug) + "'>" + (p.part ? "Part " + esc(p.part) + ": " : "") + esc(p.title) + "</a>";
        }).join("<br>") + "</p>";
      }).join("") + "</div>";
    }
    var blogCats = [];
    posts.forEach(function (p) {
      var c = (p.category || "From the blog").trim();
      if (blogCats.indexOf(c) === -1) blogCats.push(c);
    });
    var blogSel = params ? (params.get("category") || "") : "";
    if (blogSel && blogCats.indexOf(blogSel) === -1) blogSel = "";
    function blogCards(cat) {
      var list = cat ? posts.filter(function (p) { return (p.category || "From the blog").trim() === cat; }) : posts;
      if (!list.length) return '<p class="empty">No posts in this category yet.</p>';
      return list.map(function (p) { return postRowCard(p); }).join("");
    }
    function blogCount(cat) {
      return posts.filter(function (p) { return (p.category || "From the blog").trim() === cat; }).length;
    }
    html += "<div class='chips' id='blogCatChips'><span class='chip-label'>Category:</span>" +
      "<button class='chip" + (blogSel === "" ? " active" : "") + "' data-cat=''>All (" + posts.length + ")</button>" +
      blogCats.map(function (c) {
        return "<button class='chip" + (blogSel === c ? " active" : "") + "' data-cat='" + esc(c) + "'>" + esc(c) + " (" + blogCount(c) + ")</button>";
      }).join("") + "</div>";
    html += "<div class='post-row-list' id='blogPostList'>" + blogCards(blogSel) + "</div>";
    app.innerHTML = html;
    var blogBar = document.getElementById("blogCatChips");
    if (blogBar) blogBar.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest("button[data-cat]") : null;
      if (!btn) return;
      blogBar.querySelectorAll(".chip").forEach(function (b) { b.classList.toggle("active", b === btn); });
      document.getElementById("blogPostList").innerHTML = blogCards(btn.getAttribute("data-cat"));
      loadExcerpts();
    });
    loadExcerpts();
    window.scrollTo(0, 0);
  }
  /* ---------- store ---------- */
  /* Store products live in content/store.json (Decap-editable), so new items
     appear without a code change. Each product: name, kind ("Physical" for
     Printify goods, "Digital" for Ko-fi downloads), category (see the
     "categories" list in store.json — Apparel, Drinkware, Stickers, Home &
     Decor, Accessories, Digital), price, desc, image (a URL, may be empty),
     url (the checkout link). The file starts empty on purpose: real products
     are added once the shops are set up, so the live page never shows fake
     items. Etsy-simple: the grid shows picture + title only; clicking a
     card opens a detail view (#/store/<slug>) with the gallery, price,
     description and buy buttons. The grid paginates at 24 per page and the
     filters combine search + category + type; sort is Newest (store.json
     order, newest first), price, or name. */
  /* Set to the Printify Pop-Up Store URL once Lorraine shares it. Empty means no shop button. */
  var STORE_URL = "https://hope-anchored-in-christ.printify.me/";
  /* Lorraine 2026-11-18: hide the buy-on-Printify options — checkout on
     this site only. Set true to show the "Visit our shop" button and the
     "buy on Printify" link again. */
  var SHOW_PRINTIFY_LINKS = false;
  /* Set to the Ko-fi shop URL once Lorraine shares it. Empty means no digital-shop button. */
  var DIGITAL_SHOP_URL = "";
  /* Set to the giving link (Ko-fi/PayPal/Stripe) once Lorraine shares it. Empty means coming soon. */
  var GIVE_URL = "";
  function viewStore(detailSlug) {
    fetch("content/store.json?v=" + ASSET_V).then(function (r) {
      return r.ok ? r.json() : { products: [] };
    }).catch(function () { return { products: [] }; }).then(function (json) {
      var products = json.products || [];
      /* Etsy-simple shareable address: #/store/<slug>. Slugs come from the
         product name at runtime, so no new field is needed in store.json. */
      function productSlug(p) {
        return slugifyName(p.name);
      }
      function productBySlug(slug) {
        var found = null;
        products.forEach(function (p) { if (!found && productSlug(p) === slug) found = p; });
        return found;
      }
      var detailProduct = detailSlug ? productBySlug(detailSlug) : null;
      /* Category scheme lives in store.json ("categories") so Lorraine can
         rename or extend it without a code change; products without a
         category show under "Uncategorized". */
      var STORE_CATEGORIES = (json.categories && json.categories.length ? json.categories : ["Apparel", "Drinkware", "Stickers", "Home & Decor", "Accessories", "Digital"]).slice();
      var PAGE_SIZE = 24;
      var state = { q: "", kind: "", category: "", sort: "newest", page: 1 };
      var GALLERY_VIEWS = [
        { key: "front", label: "Front" },
        { key: "right", label: "Right side" },
        { key: "back", label: "Back" },
        { key: "left", label: "Left side" },
        { key: "folded", label: "Folded" },
        { key: "styled", label: "Styled" },
        { key: "sizeChart", label: "Size chart" }
      ];
      /* Spin order for drag-to-rotate: the product turns front ->
         right side -> back -> left side -> front again. A product
         spins when its current colour really has at least three
         of these views (the mugs do; nothing else does yet). */
      var SPIN_VIEWS = ["front", "right", "back", "left"];
      function spinViewsFor(p, color) {
        return SPIN_VIEWS.filter(function (k) { return galleryHasView(p, color, k); });
      }
      /* Swatch hexes per colour; unknown colours fall back to a neutral in
         storeGalleryHtml, so a new product's colours never break the gallery. */
      var GALLERY_SWATCH = { "White": "#ffffff", "Sand": "#e6d3b3", "Light Pink": "#f6d3d8", "Light Blue": "#cfe3f5", "Sport Grey": "#b9bec4", "Carolina Blue": "#7aa7d9", "Coral Silk": "#f08a76", "Orange": "#e67e22", "Mint Green": "#a3e6b5", "Violet": "#8a7fd6", "Black": "#000000", "Red": "#a50926", "Maroon": "#99232a", "Golden Yellow": "#ff7a00", "Green": "#1a7f43", "Yellow": "#ffe819", "Light Green": "#7cfc00", "Blue": "#478aa7", "Cambridge Blue": "#1ba8d2", "Dark Blue": "#00008b", "Pink": "#daa2a6" };
      var galleryState = {}; // product name -> { color, view }
      /* Live colours per product, from /config (checkout.js). The gallery
         swatches come from these once loaded, so the colours on the page
         match the colours Printify has enabled right now; until then the
         store.json images keys are the fallback. */
      var liveColors = {}; // product name -> [colour, ...]
      /* Live-variant state for the product detail being viewed:
         { name, loaded } — refreshDetailOptions reads it. */
      var detailLive = { name: null, loaded: false };
      function productCategory(p) { return p.category || "Uncategorized"; }
      /* Newest product in a category (store.json is oldest-first, so the
         last one) — the picture for that category's tile. */
      function newestInCategory(cat) {
        var found = null;
        products.forEach(function (p) { if (productCategory(p) === cat) found = p; });
        return found;
      }
      function repImage(p) {
        if (!p) return "";
        return p.image || gallerySrc(p, (productColors(p)[0] || "White"), "front");
      }
      function productPrice(p) {
        var m = (p.price || "").match(/\$([\d,]+(?:\.\d+)?)/);
        return m ? parseFloat(m[1].replace(/,/g, "")) : null;
      }
      function productColors(p) {
        if (!p.images) return [];
        return Object.keys(p.images).filter(function (k) { return k !== "sizeChart" && k !== "lifestyle" && k !== "photos"; });
      }
      function galleryViewLabel(key, p) {
        if (key === "lifestyle") return "Lifestyle";
        if (key.indexOf("photo") === 0 && p && p.images && p.images.photos) {
          var ph = p.images.photos[Number(key.slice(5))];
          if (ph && ph.label) return ph.label;
        }
        var label = key;
        GALLERY_VIEWS.forEach(function (vw) { if (vw.key === key) label = vw.label; });
        return label;
      }
      function gallerySrc(p, color, view) {
        if (!p.images) return p.image || "";
        if (view === "lifestyle") return p.images.lifestyle || p.image || "";
        if (view.indexOf("photo") === 0) {
          var ph = (p.images.photos || [])[Number(view.slice(5))];
          return (ph && ph.src) || p.image || "";
        }
        if (view === "sizeChart") return p.images.sizeChart || p.image || "";
        var byColor = p.images[color];
        return (byColor && byColor[view]) || p.image || "";
      }
      /* A gallery view only shows when the product really has an image
         for it — so a product whose images drop a view (e.g. the tee's
         mockups) loses that thumbnail instead of showing the card photo
         in its place. */
      function galleryHasView(p, color, view) {
        if (!p.images) return false;
        if (view === "lifestyle") return !!p.images.lifestyle;
        if (view === "sizeChart") return !!p.images.sizeChart;
        if (view.indexOf("photo") === 0) return !!((p.images.photos || [])[Number(view.slice(5))]);
        var byColor = p.images[color];
        return !!(byColor && byColor[view]);
      }
      function storeGalleryHtml(p) {
        /* Swatch colours come from this product's own images, so a product
           with different colours (e.g. the tee's 9) just works — unless
           the live /config colours have loaded, in which case THOSE are
           the swatches, so the page matches Printify exactly. A product
           with its own lifestyle photo (p.images.lifestyle) shows it
           FIRST, as the opening gallery view and the first thumbnail,
           followed by any extra photos (p.images.photos, each with its
           own label), then only the mockup views it really has. */
        var colors = liveColors[p.name] || productColors(p);
        var photos = (p.images && p.images.photos) || [];
        var hasLifestyle = !!(p.images && p.images.lifestyle);
        /* The lifestyle photo shows the white tee, so a product that has
           one opens on White — otherwise the caption (and the checkout's
           default colour) would name a colour the photo doesn't show. */
        var defaultColor = colors[0] || "White";
        if (hasLifestyle && colors.indexOf("White") !== -1) defaultColor = "White";
        var views = [];
        if (hasLifestyle) views.push({ key: "lifestyle", label: "Lifestyle" });
        photos.forEach(function (ph, i) { views.push({ key: "photo" + i, label: (ph && ph.label) || ("Photo " + (i + 1)) }); });
        /* A mockup view is listed when ANY colour has it — the click
           handler hides it for colours that don't, so switching colours
           never leaves a view missing from the strip. */
        GALLERY_VIEWS.forEach(function (vw) {
          if (vw.key === "sizeChart") { if (galleryHasView(p, defaultColor, vw.key)) views.push(vw); return; }
          var anyColor = colors.some(function (c) { return galleryHasView(p, c, vw.key); });
          if (anyColor) views.push(vw);
        });
        var defaultView = hasLifestyle ? "lifestyle" : (photos.length ? "photo0" : "front");
        var st = galleryState[p.name];
        if (!st) st = galleryState[p.name] = { color: defaultColor, view: defaultView };
        /* A colour Printify no longer sells (e.g. dropped since the page
           first rendered) falls back to the default colour. */
        if (colors.indexOf(st.color) === -1) st.color = defaultColor;
        /* A view saved from before the product's images changed (e.g. a
           dropped mockup) falls back to the opening view. */
        if (views.every(function (vw) { return vw.key !== st.view; })) st.view = defaultView;
        /* And a view the current colour does not have (e.g. Front on a
           colour with no mockups) falls back to the first view that
           colour does have. */
        if (!galleryHasView(p, st.color, st.view)) {
          var fb = null;
          ["lifestyle", "photo0", "photo1", "photo2", "photo3", "sizeChart", "front", "right", "back", "left", "folded", "styled"].forEach(function (k) {
            if (!fb && galleryHasView(p, st.color, k)) fb = k;
          });
          if (fb) st.view = fb;
        }
        /* Drag-to-spin: a product whose current colour has at least
           three of the four side views gets the spin class and a
           hint; the drag handler on #storeGrid does the rest. */
        var spinViews = spinViewsFor(p, st.color);
        var canSpin = spinViews.length >= 3;
        /* The photo gallery, split out so a 3D mug can show it as the
           Photos mode under the 3D viewer instead. Non-mug products
           keep the original order: picture, caption, hint, swatches,
           thumbnails. */
        var mainHtml = "<img class='store-main-img' draggable='false' src='" + esc(gallerySrc(p, st.color, st.view)) + "' alt='" + esc(p.name) + "'>" +
          "<p class='store-gallery-caption'>" + esc(st.color) + " — " + esc(galleryViewLabel(st.view, p)) + "</p>" +
          (canSpin ? "<p class='store-spin-hint'>Drag the picture to spin it around</p>" : "");
        var swatchHtml = "<div class='store-swatches'>" + colors.map(function (c) {
            return "<button type='button' class='store-swatch" + (c === st.color ? " active" : "") + "' data-gallery-color='" + esc(c) + "' style='background:" + (GALLERY_SWATCH[c] || "#ddd6c8") + "' title='" + esc(c) + "' aria-label='Show " + esc(c) + "'></button>";
          }).join("") + "</div>";
        var thumbHtml = "<div class='store-thumbs'>" + views.map(function (vw) {
            return "<button type='button' class='store-thumb" + (vw.key === st.view ? " active" : "") + "' data-gallery-view='" + vw.key + "'" + (galleryHasView(p, st.color, vw.key) ? "" : " style='display:none'") + "><img src='" + esc(gallerySrc(p, st.color, vw.key)) + "' alt='" + esc(vw.label) + "'><span>" + esc(vw.label) + "</span></button>";
          }).join("") + "</div>";
        var html;
        if (p.model3d) {
          /* Real 3D mug: a 3D/Photos toggle, the 3D viewer (canvas +
             angle presets), the photo gallery hidden as Photos mode,
             and the swatches shared by both modes. */
          html = "<div class='store-gallery" + (canSpin ? " spin" : "") + "' data-gallery='" + esc(p.name) + "'>" +
            "<div class='store-view-toggle'><button type='button' class='store-view-btn active' data-view-mode='3d'>3D</button><button type='button' class='store-view-btn' data-view-mode='photos'>Photos</button></div>" +
            "<div class='store-3d-view'><div class='store-3d-canvas'><canvas></canvas></div>" +
            "<p class='store-3d-hint'>Drag to spin it around</p>" +
            "<div class='store-3d-angles'>" +
            "<button type='button' class='store-angle-btn active' data-spin-angle='0'>Front</button>" +
            "<button type='button' class='store-angle-btn' data-spin-angle='90'>Right side</button>" +
            "<button type='button' class='store-angle-btn' data-spin-angle='180'>Back</button>" +
            "<button type='button' class='store-angle-btn' data-spin-angle='270'>Left side</button>" +
            "</div></div>" +
            "<div class='store-photo-view' style='display:none'>" + mainHtml + thumbHtml + "</div>" +
            swatchHtml + "</div>";
        } else {
          html = "<div class='store-gallery" + (canSpin ? " spin" : "") + "' data-gallery='" + esc(p.name) + "'>" + mainHtml + swatchHtml + thumbHtml + "</div>";
        }
        return html;
      }
      function storeTrustHtml() {
        return "<ul class='store-trust'>" +
          "<li>Secure checkout — your card details go directly to Stripe</li>" +
          "<li>Made to order — printed just for you, nothing warehoused</li>" +
          "<li>30-day promise — damaged, defective or wrong? Reprint or full refund</li></ul>";
      }
      function renderGrid() {
        var q = state.q.trim().toLowerCase();
        /* Base set for the category counts: search + type, before the
           category filter, so each chip says how many items picking it shows. */
        var base = products.filter(function (p) {
          if (state.kind && p.kind !== state.kind) return false;
          if (!q) return true;
          return ((p.name || "") + " " + (p.desc || "")).toLowerCase().indexOf(q) !== -1;
        });
        var counts = {};
        base.forEach(function (p) {
          var c = productCategory(p);
          counts[c] = (counts[c] || 0) + 1;
        });
        /* Chip order follows the store.json scheme, then any other category
           found on a product, then Uncategorized. */
        var cats = STORE_CATEGORIES.filter(function (c) { return counts[c]; });
        Object.keys(counts).forEach(function (c) {
          if (STORE_CATEGORIES.indexOf(c) === -1 && c !== "Uncategorized") cats.push(c);
        });
        if (counts["Uncategorized"]) cats.push("Uncategorized");
        /* Category tiles (v375): one tile per category with products, plus
           All first. Counts come from the same base/counts logic the old
           chips used; the picture is the newest product in the category
           (store.json is oldest-first, so the last one). */
        var tilesEl = document.getElementById("storeCategoryTiles");
        if (tilesEl) {
          var allRep = products.length ? products[products.length - 1] : null;
          tilesEl.innerHTML = "<h3 class='store-cat-heading'>Shop by category</h3><div class='store-cat-tiles'>" +
            "<button type='button' class='store-cat-tile" + (state.category === "" ? " active" : "") + "' data-category=''>" +
            "<img src='" + esc(repImage(allRep)) + "' alt=''>" +
            "<span class='store-cat-tile-name'>All products</span>" +
            "<span class='store-cat-tile-count'>" + base.length + " product" + (base.length === 1 ? "" : "s") + "</span></button>" +
            cats.map(function (c) {
              return "<button type='button' class='store-cat-tile" + (state.category === c ? " active" : "") + "' data-category='" + esc(c) + "'>" +
                "<img src='" + esc(repImage(newestInCategory(c))) + "' alt=''>" +
                "<span class='store-cat-tile-name'>" + esc(c) + "</span>" +
                "<span class='store-cat-tile-count'>" + counts[c] + " product" + (counts[c] === 1 ? "" : "s") + "</span></button>";
            }).join("") + "</div>";
        }
        var filtered = base.filter(function (p) {
          return !state.category || productCategory(p) === state.category;
        });
        var sorted = filtered.slice();
        if (state.sort === "price-asc") {
          sorted.sort(function (a, b) {
            var pa = productPrice(a), pb = productPrice(b);
            if (pa === null && pb === null) return 0;
            if (pa === null) return 1;
            if (pb === null) return -1;
            return pa - pb;
          });
        } else if (state.sort === "price-desc") {
          sorted.sort(function (a, b) {
            var pa = productPrice(a), pb = productPrice(b);
            if (pa === null && pb === null) return 0;
            if (pa === null) return 1;
            if (pb === null) return -1;
            return pb - pa;
          });
        } else if (state.sort === "name") {
          sorted.sort(function (a, b) { return (a.name || "").localeCompare(b.name || ""); });
        } else {
          /* Newest: store.json is oldest first, so reverse it. */
          sorted.reverse();
        }
        var pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
        if (state.page > pages) state.page = pages;
        if (state.page < 1) state.page = 1;
        var start = (state.page - 1) * PAGE_SIZE;
        var pageItems = sorted.slice(start, start + PAGE_SIZE);
        var wrap = document.getElementById("storeGrid");
        if (!wrap) return;
        if (!products.length) {
          wrap.innerHTML = "<p class='empty'>Our shop is coming soon. Physical goods from our Printify store and printable downloads will be listed here as soon as they launch.</p>";
        } else if (!filtered.length) {
          wrap.innerHTML = "<p class='empty'>No products match — try a different search or category.</p>";
        } else {
          /* Reference-shop cards: picture + title + real price. No
             invented sale prices or best-seller badges — only the
             product's real price shows. The picture links to the
             detail view (the "Find your color & size" line was
             removed 2026-11-23 at Lorraine's word). */
          var countLine = "";
          if (sorted.length > 1) {
            countLine = "<p class='store-count'>Showing " + (start + 1) + "–" + Math.min(start + PAGE_SIZE, sorted.length) + " of " + sorted.length + " product" + (sorted.length === 1 ? "" : "s") + "</p>";
          }
          var pager = "";
          if (pages > 1) {
            pager = "<div class='store-pager'>" +
              "<button type='button' class='btn' data-store-page='" + (state.page - 1) + "'" + (state.page <= 1 ? " disabled" : "") + ">&larr; Prev</button>" +
              pageNumbersHtml(state.page, pages) +
              "<button type='button' class='btn' data-store-page='" + (state.page + 1) + "'" + (state.page >= pages ? " disabled" : "") + ">Next &rarr;</button>" +
              "</div>";
          }
          wrap.innerHTML = countLine + "<div class='card-grid store-grid'>" + pageItems.map(function (p) {
            var imgSrc = p.image || gallerySrc(p, (productColors(p)[0] || "White"), "front");
            var detailHref = "#/store/" + esc(productSlug(p));
            var card = "<article class='card store-card store-simple-card'>" +
              "<a class='store-simple-link' href='" + detailHref + "'>" +
              "<img src='" + esc(imgSrc) + "' alt='" + esc(p.name) + "'></a>" +
              "<h3>" + esc(p.name) + "</h3>";
            if (p.price) card += "<p class='price'>" + esc(p.price) + "</p>";
            card += "</article>";
            return card;
          }).join("") + "</div>" + pager;
        }
      }
      /* Product detail view: back link, gallery, title, price, full
         description, size + quantity, Add to cart, trust lines. Rendered
         inside #storeGrid so the gallery click handler below keeps
         working. The price line shows the selected variant's exact live
         price once /config loads (never "from"); until then it shows the
         store.json price string. Sizes come live from /config too. */
      function detailPriceText(p) {
        if (detailLive.loaded && detailLive.name === p.name && typeof hacVariantPrice === "function") {
          var st = galleryState[p.name];
          var color = st ? st.color : ((liveColors[p.name] || productColors(p))[0] || "White");
          var sizeEl = document.getElementById("detailSize");
          var size = sizeEl ? sizeEl.value : "";
          var price = size ? hacVariantPrice(color, size) : 0;
          if (price) return (typeof hacMoney === "function" ? hacMoney(price) : "$" + (price / 100).toFixed(2));
        }
        return p.price || "";
      }
      /* Refresh the detail page's size options + price line for the
         colour currently showing in the gallery. Called after /config
         loads and whenever the shopper picks another colour. */
      function refreshDetailOptions(p) {
        var sizeEl = document.getElementById("detailSize");
        var priceEl = document.getElementById("detailPrice");
        if (!sizeEl && !priceEl) return;
        var st = galleryState[p.name];
        var color = st ? st.color : ((liveColors[p.name] || productColors(p))[0] || "White");
        if (sizeEl) {
          if (detailLive.loaded && detailLive.name === p.name && typeof hacSizesForColor === "function") {
            var sizes = hacSizesForColor(color);
            var prev = sizeEl.value;
            sizeEl.innerHTML = sizes.map(function (v) {
              return "<option value='" + esc(v.size) + "'>" + esc(v.size) + " — " + (typeof hacMoney === "function" ? hacMoney(v.priceCents) : "$" + (v.priceCents / 100).toFixed(2)) + "</option>";
            }).join("");
            var kept = false;
            sizes.forEach(function (v) { if (v.size === prev) kept = true; });
            if (kept) sizeEl.value = prev;
            sizeEl.disabled = false;
          } else {
            sizeEl.innerHTML = "<option value=''>Loading sizes…</option>";
            sizeEl.disabled = true;
          }
        }
        if (priceEl) priceEl.textContent = detailPriceText(p);
      }
      /* The 3D mug viewer for the product detail being viewed (one at
         a time, kept on window so a re-render can dispose it). */
      function mug3dColours(p, color) {
        var hex = GALLERY_SWATCH[color] || "#ffffff";
        if (p.model3d && p.model3d.twoTone) return { body: "#ffffff", accent: hex };
        return { body: hex, accent: hex };
      }
      function disposeDetailMug3D() {
        var vw = window.__hacDetailMug3D;
        if (vw) { try { vw.dispose(); } catch (e) {} window.__hacDetailMug3D = null; }
      }
      function initDetailMug3D(p) {
        disposeDetailMug3D();
        if (!p || !p.model3d || typeof HacMug3D === "undefined") return;
        var container = document.querySelector(".store-3d-canvas");
        if (!container) return;
        /* No 3D (WebGL / three.js unavailable) — show the photos. */
        function showPhotoView() {
          var gal = container.closest("[data-gallery]");
          if (!gal) return;
          var v3 = gal.querySelector(".store-3d-view");
          var vph = gal.querySelector(".store-photo-view");
          if (v3) v3.style.display = "none";
          if (vph) vph.style.display = "";
          var tg = gal.querySelector(".store-view-toggle");
          if (tg) tg.style.display = "none";
        }
        var st = galleryState[p.name];
        var color = st ? st.color : ((liveColors[p.name] || productColors(p))[0] || "White");
        var cols = mug3dColours(p, color);
        var cfg = Object.assign({}, p.model3d, { accentHex: cols.accent });
        var sizeEl = document.getElementById("detailSize");
        if (sizeEl && sizeEl.value) cfg = Object.assign({}, cfg, { size: sizeEl.value });
        var viewer = HacMug3D.init(container, cfg, cols.body, ASSET_V);
        if (!viewer) { showPhotoView(); return; }
        viewer.onFail = function () { showPhotoView(); };
        viewer.onAngleChange = function (deg) {
          var gal = container.closest("[data-gallery]");
          if (!gal) return;
          gal.querySelectorAll(".store-angle-btn").forEach(function (b) {
            b.classList.toggle("active", deg !== null &&
              Number(b.getAttribute("data-spin-angle")) === deg);
          });
        };
        window.__hacDetailMug3D = viewer;
      }
      function renderDetail(p) {
        disposeDetailMug3D();
        var wrap = document.getElementById("storeGrid");
        if (!wrap) return;
        var html = "<p class='store-back'><a href='#/store'>&larr; Back to the store</a></p>";
        html += "<div class='store-featured store-card'>";
        html += "<div class='store-featured-gallery'>";
        if (p.images) html += storeGalleryHtml(p);
        else if (p.image) html += "<img src='" + esc(p.image) + "' alt='" + esc(p.name) + "'>";
        html += "</div><div class='store-featured-info'>";
        html += "<h3>" + esc(p.name) + "</h3>";
        html += "<p><span class='chip'>" + esc(p.kind || "Physical") + "</span></p>";
        html += "<p class='price' id='detailPrice'>" + esc(p.price || "") + "</p>";
        if (p.desc) html += "<p class='snippet'>" + esc(p.desc) + "</p>";
        if (p.checkout === "onsite") {
          html += "<div class='detail-options'>" +
            "<p><label>Size<br><select id='detailSize'><option value=''>Loading sizes…</option></select></label></p>" +
            "<p><label>Quantity<br><input id='detailQty' type='number' min='1' max='10' value='1'></label></p>" +
            "</div>";
          html += "<p><a class='buy-btn' href='#' data-add-to-cart='" + esc(p.name) + "'>Add to cart</a></p>";
          html += "<p id='detailCartMsg' class='empty' style='display:none'></p>";
          if (SHOW_PRINTIFY_LINKS) html += "<p class='snippet'>or <a href='" + esc(p.url) + "'>buy on Printify</a></p>";
        } else {
          html += "<p><a class='buy-btn' href='" + esc(p.url) + "'>Buy</a></p>";
        }
        html += storeTrustHtml();
        html += "</div></div>";
        html += productReadMoreHtml(p);
        wrap.innerHTML = html;
        if (p.checkout === "onsite") {
          /* Only reset the live state when the product changes — a
             re-render after /config loads must keep loaded:true, or the
             fetch below would loop forever. */
          if (detailLive.name !== p.name) detailLive = { name: p.name, loaded: false };
          refreshDetailOptions(p);
          /* The headline price must follow the size the shopper picks —
             without this the price stays at the first size's price even
             when a dearer size (e.g. sweatshirt 3XL, $42.99) is chosen. */
          var sizeEl0 = document.getElementById("detailSize");
          if (sizeEl0) sizeEl0.addEventListener("change", function () {
            refreshDetailOptions(p);
            var vw = window.__hacDetailMug3D;
            if (vw && sizeEl0.value) vw.setSize(sizeEl0.value);
          });
          /* Live colours, sizes and prices from /config. When they land,
             the gallery re-renders with the live swatches and the size
             + price refresh. Guarded against navigating away mid-load. */
          if (!detailLive.loaded && typeof hacProductVariants === "function") {
            hacProductVariants(p.name, function (err, entry) {
              if (err) return;
              if (location.hash.indexOf("#/store/" + productSlug(p)) !== 0) return;
              if (!document.getElementById("storeGrid")) return;
              var cols = [];
              (entry.variants || []).forEach(function (v) {
                if (cols.indexOf(v.color) === -1) cols.push(v.color);
              });
              if (cols.length) liveColors[p.name] = cols;
              detailLive = { name: p.name, loaded: true };
              var qtyEl = document.getElementById("detailQty");
              var qty = qtyEl ? qtyEl.value : "1";
              renderDetail(p);
              var qtyEl2 = document.getElementById("detailQty");
              if (qtyEl2) qtyEl2.value = qty;
            });
          }
        }
        initDetailMug3D(p);
      }
      /* Add the detail page's selected colour/size/qty to the cart. The
         variant must resolve live first — if /config has not loaded, it
         is fetched now; if it fails, nothing is added. */
      function handleAddToCart(p) {
        var msgEl = document.getElementById("detailCartMsg");
        function showMsg(html) {
          if (msgEl) { msgEl.style.display = "block"; msgEl.innerHTML = html; }
        }
        var st = galleryState[p.name];
        var color = st ? st.color : ((liveColors[p.name] || productColors(p))[0] || "White");
        var sizeEl = document.getElementById("detailSize");
        var size = sizeEl ? sizeEl.value : "";
        var qtyEl = document.getElementById("detailQty");
        var qty = qtyEl ? parseInt(qtyEl.value, 10) : 1;
        if (!qty || qty < 1) qty = 1;
        if (qty > 10) qty = 10;
        if (!size) { showMsg("Please pick a size first."); return; }
        function doAdd() {
          if (typeof hacVariantId !== "function" || typeof hacCartAdd !== "function") {
            showMsg("The cart is not ready yet — please try again in a moment.");
            return;
          }
          var variantId = hacVariantId(color, size);
          var priceCents = hacVariantPrice(color, size);
          if (!variantId || !priceCents) {
            showMsg("Sorry — that colour and size is not available right now. Please pick another.");
            return;
          }
          var image = p.image || gallerySrc(p, color, "front");
          var res = hacCartAdd({ name: p.name, color: color, size: size, qty: qty, image: image, priceCents: priceCents });
          if (!res.added) {
            showMsg("Your cart already holds 10 items — the most one order can hold. Check out or remove something first.");
            return;
          }
          var note = res.added < qty ? " Only " + res.added + " could be added — one order holds at most 10 items." : "";
          showMsg("Added to cart — <a href='#/cart'>View cart</a>." + note);
        }
        if (detailLive.loaded && detailLive.name === p.name) { doAdd(); return; }
        if (typeof hacProductVariants === "function") {
          showMsg("Adding to your cart…");
          hacProductVariants(p.name, function (err) {
            if (err) { showMsg("Could not reach the store — please try again."); return; }
            detailLive = { name: p.name, loaded: true };
            doAdd();
          });
        } else {
          showMsg("The cart is not ready yet — please try again in a moment.");
        }
      }
      function pageNumbersHtml(page, pages) {
        /* Compact window: first page, last page, and up to one either side of
           the current page, with an ellipsis where pages are skipped. */
        var nums = [];
        function push(n) { if (nums.indexOf(n) === -1) nums.push(n); }
        push(1);
        if (page - 1 > 1) push(page - 1);
        if (page !== 1 && page !== pages) push(page);
        if (page + 1 < pages) push(page + 1);
        push(pages);
        nums.sort(function (a, b) { return a - b; });
        var html = "";
        var prev = 0;
        nums.forEach(function (n) {
          if (prev && n - prev > 1) html += "<span class='store-page-ellipsis'>…</span>";
          html += "<button type='button' class='chip" + (n === page ? " active" : "") + "' data-store-page='" + n + "' aria-label='Page " + n + "'>" + n + "</button>";
          prev = n;
        });
        return html;
      }
      var html = "<div class='store-hero'><h2>Beautiful, faith-anchored goods</h2>" +
        "<p>Every physical item is printed on demand — nothing is mass-produced or warehoused — so your purchase supports this ministry " +
        "and arrives made just for you. Digital items download instantly for you to print at home.</p></div>" +
        "<div class='post-body'>";
      html += "<p>Shipping, returns, and refunds: see our <a href='#/store-policies'>Store Policies</a>.</p>";
      if (SHOW_PRINTIFY_LINKS && STORE_URL) html += "<p><a class='btn' href='" + esc(STORE_URL) + "'>Visit our shop</a></p>";
      html += "<p><a class='btn' href='#/art'>Browse the art</a></p>";
      if (DIGITAL_SHOP_URL) html += "<p><a class='btn' href='" + esc(DIGITAL_SHOP_URL) + "' target='_blank' rel='noopener'>Browse digital downloads</a></p>";
      if (!detailProduct && products.length > 1) html += '<div id="storeCategoryTiles"></div>' +
        '<div class="controls"><input type="search" id="storeSearch" placeholder="Search the store…">' +
        '<label class="store-sort">Sort: <select id="storeSort">' +
        '<option value="newest">Newest</option>' +
        '<option value="price-asc">Price: low to high</option>' +
        '<option value="price-desc">Price: high to low</option>' +
        '<option value="name">Name A–Z</option>' +
        '</select></label>' +
        '<div class="chips"><span class="chip-label">Type:</span>' +
        '<button class="chip active" data-kind="">All</button>' +
        '<button class="chip" data-kind="Physical">Physical</button>' +
        '<button class="chip" data-kind="Digital">Digital</button></div></div>';
      html += '<div id="storeGrid"></div>';
      if (products.length) html += "<p class='store-coming'>More goods are on the way — new designs will appear here as they launch.</p>";
      app.innerHTML = html + "</div>";
      if (detailProduct) renderDetail(detailProduct);
      else renderGrid();
      var searchEl = document.getElementById("storeSearch");
      if (searchEl) searchEl.addEventListener("input", function (e) {
        state.q = e.target.value;
        state.page = 1;
        renderGrid();
      });
      var sortEl = document.getElementById("storeSort");
      if (sortEl) sortEl.addEventListener("change", function (e) {
        state.sort = e.target.value;
        state.page = 1;
        renderGrid();
      });
      var tilesEl = document.getElementById("storeCategoryTiles");
      if (tilesEl) tilesEl.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-category]") : null;
        if (!btn) return;
        var cat = btn.getAttribute("data-category");
        /* Tapping the already-active tile clears the filter back to All. */
        state.category = (cat === state.category) ? "" : cat;
        state.page = 1;
        renderGrid();
        var grid = document.getElementById("storeGrid");
        if (grid && grid.scrollIntoView) grid.scrollIntoView();
      });
      app.querySelectorAll("[data-kind]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.kind = btn.getAttribute("data-kind");
          state.page = 1;
          btn.parentNode.querySelectorAll("[data-kind]").forEach(function (b) {
            b.classList.toggle("active", b.getAttribute("data-kind") === state.kind);
          });
          renderGrid();
        });
      });
      document.getElementById("storeGrid").addEventListener("click", function (e) {
        var t = e.target;
        var gal = t.closest ? t.closest("[data-gallery]") : null;
        var p = null;
        if (gal) {
          var gname = gal.getAttribute("data-gallery");
          products.forEach(function (it) { if (it.name === gname) p = it; });
        }
        var pageBtn = t.closest ? t.closest("[data-store-page]") : null;
        if (pageBtn) {
          var np = parseInt(pageBtn.getAttribute("data-store-page"), 10);
          if (!isNaN(np)) {
            state.page = np;
            renderGrid();
            var grid = document.getElementById("storeGrid");
            if (grid && grid.scrollIntoView) grid.scrollIntoView();
          }
          return;
        }
        var addBtn = t.closest ? t.closest("[data-add-to-cart]") : null;
        if (addBtn) {
          e.preventDefault();
          var addName = addBtn.getAttribute("data-add-to-cart");
          var addP = null;
          products.forEach(function (it) { if (it.name === addName) addP = it; });
          if (addP) handleAddToCart(addP);
          return;
        }
        /* 3D / Photos toggle on mug pages. */
        var modeBtn = t.closest ? t.closest("[data-view-mode]") : null;
        if (modeBtn) {
          if (!gal || !p || !p.model3d) return;
          var mode = modeBtn.getAttribute("data-view-mode");
          var v3 = gal.querySelector(".store-3d-view");
          var vph = gal.querySelector(".store-photo-view");
          gal.querySelectorAll(".store-view-btn").forEach(function (b) { b.classList.toggle("active", b === modeBtn); });
          if (v3) v3.style.display = mode === "3d" ? "" : "none";
          if (vph) vph.style.display = mode === "photos" ? "" : "none";
          var vw = window.__hacDetailMug3D;
          if (vw) { vw.userInteracted = true; if (mode === "3d") vw.resume(); else vw.pause(); }
          return;
        }
        /* 3D angle presets: turn the model to the named side. */
        var angleBtn = t.closest ? t.closest("[data-spin-angle]") : null;
        if (angleBtn) {
          var vw2 = window.__hacDetailMug3D;
          if (vw2) {
            vw2.setAngle(Number(angleBtn.getAttribute("data-spin-angle")) || 0);
            if (gal) gal.querySelectorAll(".store-angle-btn").forEach(function (b) { b.classList.toggle("active", b === angleBtn); });
          }
          return;
        }
        var colorBtn = t.closest ? t.closest("[data-gallery-color]") : null;
        var viewBtn = t.closest ? t.closest("[data-gallery-view]") : null;
        if (!colorBtn && !viewBtn) return;
        if (!gal) return;
        var name = gal.getAttribute("data-gallery");
        if (!p || !p.images) return;
        var st = galleryState[name] || (galleryState[name] = { color: (productColors(p)[0] || "White"), view: "front" });
        if (colorBtn) st.color = colorBtn.getAttribute("data-gallery-color");
        if (viewBtn) st.view = viewBtn.getAttribute("data-gallery-view");
        /* A colour with no mockups (e.g. a live Printify colour with no
           images in store.json) shows only the views that really exist
           for it — lifestyle, photos, size chart — never a Front thumb
           pointing at the card photo. If the view in progress is one of
           the missing ones, fall back to the first view that exists. */
        var viewOrder = ["lifestyle", "photo0", "photo1", "photo2", "photo3", "sizeChart", "front", "right", "back", "left", "folded", "styled"];
        if (!galleryHasView(p, st.color, st.view)) {
          var fallbackView = null;
          viewOrder.forEach(function (k) {
            if (!fallbackView && galleryHasView(p, st.color, k)) fallbackView = k;
          });
          if (fallbackView) st.view = fallbackView;
        }
        updateGalleryDisplay(gal, p, st);
        /* Sizes and the price depend on the colour — refresh them. */
        if (colorBtn) refreshDetailOptions(p);
        /* The 3D mug follows the colour swatch. */
        if (colorBtn && p.model3d) {
          var vw3 = window.__hacDetailMug3D;
          if (vw3) { var cols3 = mug3dColours(p, st.color); vw3.setColour(cols3.body, cols3.accent); }
        }
      });
      /* Refresh a gallery's picture, caption, swatches and
         thumbnails after its colour or view changed — shared by
         the click handler and the drag-to-spin handler. */
      function updateGalleryDisplay(gal, p, st) {
        var img = gal.querySelector(".store-main-img");
        if (img) img.src = gallerySrc(p, st.color, st.view);
        var cap = gal.querySelector(".store-gallery-caption");
        if (cap) cap.textContent = st.color + " — " + galleryViewLabel(st.view, p);
        gal.querySelectorAll("[data-gallery-color]").forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-gallery-color") === st.color);
        });
        gal.querySelectorAll("[data-gallery-view]").forEach(function (b) {
          var k = b.getAttribute("data-gallery-view");
          b.classList.toggle("active", k === st.view);
          b.style.display = galleryHasView(p, st.color, k) ? "" : "none";
          var ti = b.querySelector("img");
          if (ti) ti.src = gallerySrc(p, st.color, k);
        });
      }
      /* Drag-to-spin: on a gallery with the spin class, a sideways
         drag on the main picture turns the product through its side
         views. 120px of drag = one view; a vertical drag still
         scrolls the page (the CSS gives the picture
         touch-action: pan-y). Works with mouse and touch. */
      var spinDrag = null;
      document.getElementById("storeGrid").addEventListener("pointerdown", function (e) {
        var img = e.target && e.target.closest ? e.target.closest(".store-main-img") : null;
        if (!img) return;
        var gal = img.closest("[data-gallery]");
        if (!gal || !gal.classList.contains("spin")) return;
        var name = gal.getAttribute("data-gallery");
        var p = null;
        products.forEach(function (it) { if (it.name === name) p = it; });
        if (!p || !p.images) return;
        var st = galleryState[name];
        if (!st) return;
        var views = spinViewsFor(p, st.color);
        if (views.length < 3) return;
        var startIdx = views.indexOf(st.view);
        if (startIdx === -1) { st.view = "front"; updateGalleryDisplay(gal, p, st); startIdx = 0; }
        spinDrag = { gal: gal, p: p, st: st, views: views,
          startX: e.clientX, startIdx: startIdx,
          lastSteps: 0, pointerId: e.pointerId };
        try { img.setPointerCapture(e.pointerId); } catch (err) {}
        img.classList.add("dragging");
      });
      document.getElementById("storeGrid").addEventListener("pointermove", function (e) {
        if (!spinDrag || e.pointerId !== spinDrag.pointerId) return;
        var dx = e.clientX - spinDrag.startX;
        var steps = dx >= 0 ? Math.floor(dx / 120) : Math.ceil(dx / 120);
        if (steps === spinDrag.lastSteps) return;
        spinDrag.lastSteps = steps;
        var n = spinDrag.views.length;
        var idx = ((spinDrag.startIdx + steps) % n + n) % n;
        spinDrag.st.view = spinDrag.views[idx];
        updateGalleryDisplay(spinDrag.gal, spinDrag.p, spinDrag.st);
      });
      function endSpinDrag(e) {
        if (!spinDrag || (e && e.pointerId !== spinDrag.pointerId)) return;
        var img = spinDrag.gal.querySelector(".store-main-img");
        if (img) img.classList.remove("dragging");
        spinDrag = null;
      }
      document.getElementById("storeGrid").addEventListener("pointerup", endSpinDrag);
      document.getElementById("storeGrid").addEventListener("pointercancel", endSpinDrag);
      window.scrollTo(0, 0);
    });
  }
  /* Cart page (#/cart): every item with a thumbnail, name, colour,
     size, quantity stepper, line total and remove; subtotal; a note
     that shipping is calculated at checkout; and a Checkout button
     that opens the cart checkout overlay. Line prices come from the
     live /config variants when they load; until then the price the
     item was added at is shown. A line whose colour/size is gone in
     Printify is flagged and blocks checkout until it is removed. */
  function viewCart() {
    var livePrices = {}; // "name|color|size" -> live priceCents
    var unavailable = {}; // cart index -> true when the live variant is gone
    function lineKey(it) { return it.name + "|" + it.color + "|" + it.size; }
    function linePrice(it) {
      var k = lineKey(it);
      if (livePrices[k] != null) return livePrices[k];
      return it.priceCents || 0;
    }
    function fmt(cents) {
      return (typeof hacMoney === "function") ? hacMoney(cents) : "$" + (cents / 100).toFixed(2);
    }
    function renderCart() {
      var cur = (typeof hacCartLoad === "function") ? hacCartLoad() : [];
      if (!cur.length) {
        app.innerHTML = "<h2>Your cart</h2><div class='post-body'>" +
          "<p class='empty'>Your cart is empty.</p>" +
          "<p><a class='btn' href='#/store'>Browse the store</a></p></div>";
        window.scrollTo(0, 0);
        return;
      }
      var listEl = document.getElementById("cartList");
      var subEl = document.getElementById("cartSubtotal");
      var checkoutBtn = document.getElementById("cartCheckout");
      var subtotal = 0;
      var html = cur.map(function (it, i) {
        var unit = linePrice(it);
        subtotal += unit * it.qty;
        var gone = !!unavailable[i];
        return "<div class='cart-item'>" +
          (it.image ? "<img src='" + esc(it.image) + "' alt=''>" : "") +
          "<div class='cart-item-info'><strong>" + esc(it.name) + "</strong><br>" + esc(it.color) + ", size " + esc(it.size) +
          (gone ? "<br><span style='color:#c2185b'>No longer available — please remove it.</span>" : "") + "</div>" +
          "<div class='cart-qty'><button type='button' data-cart-dec='" + i + "' aria-label='One fewer'>&minus;</button><span>" + it.qty + "</span><button type='button' data-cart-inc='" + i + "' aria-label='One more'>+</button></div>" +
          "<div class='cart-line'>" + fmt(unit * it.qty) + "</div>" +
          "<button type='button' class='chip' data-cart-remove='" + i + "'>Remove</button>" +
          "</div>";
      }).join("");
      if (listEl) listEl.innerHTML = html;
      if (subEl) subEl.innerHTML = "Subtotal: <strong>" + fmt(subtotal) + "</strong>";
      if (checkoutBtn) checkoutBtn.disabled = Object.keys(unavailable).length > 0;
    }
    function refreshLivePrices() {
      if (typeof hacFetchConfig !== "function" || typeof hacFindProductEntry !== "function" || typeof hacFindVariant !== "function") return;
      hacFetchConfig(function (err, cfg) {
        if (err) return;
        if (location.hash !== "#/cart") return;
        if (!document.getElementById("cartList")) return;
        var cur = hacCartLoad();
        cur.forEach(function (it, i) {
          var entry = hacFindProductEntry(cfg, it.name);
          var v = hacFindVariant(entry, it.color, it.size);
          if (v) { livePrices[lineKey(it)] = v.priceCents; delete unavailable[i]; }
          else unavailable[i] = true;
        });
        renderCart();
      });
    }
    app.innerHTML = "<h2>Your cart</h2><div class='post-body'>" +
      "<div id='cartList'></div>" +
      "<p class='cart-subtotal' id='cartSubtotal'></p>" +
      "<p class='snippet'>Shipping calculated at checkout.</p>" +
      "<p><button class='btn' id='cartCheckout' type='button'>Checkout</button> " +
      "<a class='btn' href='#/store'>Continue shopping</a></p></div>";
    renderCart();
    refreshLivePrices();
    var wrap = document.getElementById("cartList");
    if (wrap) wrap.addEventListener("click", function (e) {
      var t = e.target;
      var inc = t.closest ? t.closest("[data-cart-inc]") : null;
      var dec = t.closest ? t.closest("[data-cart-dec]") : null;
      var rem = t.closest ? t.closest("[data-cart-remove]") : null;
      if (!inc && !dec && !rem) return;
      var idx = parseInt((inc || dec || rem).getAttribute(inc ? "data-cart-inc" : (dec ? "data-cart-dec" : "data-cart-remove")), 10);
      var cur = hacCartLoad();
      if (!cur[idx]) return;
      if (inc) hacCartSetQty(idx, cur[idx].qty + 1);
      else if (dec) hacCartSetQty(idx, cur[idx].qty - 1);
      else hacCartRemove(idx);
      /* Indices shift after a remove, so the unavailable flags are
         re-checked rather than trusted. */
      unavailable = {};
      renderCart();
      refreshLivePrices();
    });
    var coBtn = document.getElementById("cartCheckout");
    if (coBtn) coBtn.addEventListener("click", function () {
      if (typeof hacOpenCartCheckout === "function") hacOpenCartCheckout();
    });
    window.scrollTo(0, 0);
  }
  function viewConnect() {
    app.innerHTML = "<h2>Connect</h2><div class='post-body'>" +
      "<p>Hope Anchored in Christ is growing beyond the blog. This is where you'll find us everywhere else — our social media and our podcast — as they launch.</p>" +
      "<h3>Social Media</h3>" +
      "<p class='empty'>We're not on social media yet. When our accounts launch, you'll find them right here.</p>" +
      "<h3>Podcast</h3>" +
      "<p class='empty'>The Hope Anchored in Christ podcast is coming — conversations about Scripture, hope, and everyday faith. Episodes will be listed here as they're released.</p>" +
      "<p>Until then, the blog and the study collections are the best place to stay connected.</p>" +
      "</div>";
    window.scrollTo(0, 0);
  }
  function viewGive() {
    app.innerHTML = "<h2>Give</h2><div class='post-body'>" +
      "<p>Donations support the ministry and keep it going.</p>" +
      "<p>Your gifts keep the blog free for everyone, cover the costs of running the site, " +
      "and fund future content including the podcast.</p>" +
      (GIVE_URL ? "<p><a class='btn' href='" + esc(GIVE_URL) + "' target='_blank' rel='noopener'>Give to support this ministry</a></p>" :
      "<p class='empty'>Giving options are coming soon. Check back shortly.</p>") +
      "</div>";
    window.scrollTo(0, 0);
  }
  /* ---------- Bible (KJV, public domain) ---------- */
  /* The full King James text lives in content/bible/<slug>.json, one file per
     book, generated from the public-domain 1769 text. Names in the text link
     to the site's people, place, and story articles through the same link
     index the collections use; other collections attach at the chapter level
     through the scripture references already on their entries. NIV and ESV
     are copyrighted, so they are reached through BibleGateway links, not
     copied here. */
  var BIBLE_BOOKS = [
    { slug: "genesis", name: "Genesis", chapters: 50, testament: "Old" },
    { slug: "exodus", name: "Exodus", chapters: 40, testament: "Old" },
    { slug: "leviticus", name: "Leviticus", chapters: 27, testament: "Old" },
    { slug: "numbers", name: "Numbers", chapters: 36, testament: "Old" },
    { slug: "deuteronomy", name: "Deuteronomy", chapters: 34, testament: "Old" },
    { slug: "joshua", name: "Joshua", chapters: 24, testament: "Old" },
    { slug: "judges", name: "Judges", chapters: 21, testament: "Old" },
    { slug: "ruth", name: "Ruth", chapters: 4, testament: "Old" },
    { slug: "1-samuel", name: "1 Samuel", chapters: 31, testament: "Old" },
    { slug: "2-samuel", name: "2 Samuel", chapters: 24, testament: "Old" },
    { slug: "1-kings", name: "1 Kings", chapters: 22, testament: "Old" },
    { slug: "2-kings", name: "2 Kings", chapters: 25, testament: "Old" },
    { slug: "1-chronicles", name: "1 Chronicles", chapters: 29, testament: "Old" },
    { slug: "2-chronicles", name: "2 Chronicles", chapters: 36, testament: "Old" },
    { slug: "ezra", name: "Ezra", chapters: 10, testament: "Old" },
    { slug: "nehemiah", name: "Nehemiah", chapters: 13, testament: "Old" },
    { slug: "esther", name: "Esther", chapters: 10, testament: "Old" },
    { slug: "job", name: "Job", chapters: 42, testament: "Old" },
    { slug: "psalms", name: "Psalms", chapters: 150, testament: "Old" },
    { slug: "proverbs", name: "Proverbs", chapters: 31, testament: "Old" },
    { slug: "ecclesiastes", name: "Ecclesiastes", chapters: 12, testament: "Old" },
    { slug: "song-of-solomon", name: "Song of Solomon", chapters: 8, testament: "Old" },
    { slug: "isaiah", name: "Isaiah", chapters: 66, testament: "Old" },
    { slug: "jeremiah", name: "Jeremiah", chapters: 52, testament: "Old" },
    { slug: "lamentations", name: "Lamentations", chapters: 5, testament: "Old" },
    { slug: "ezekiel", name: "Ezekiel", chapters: 48, testament: "Old" },
    { slug: "daniel", name: "Daniel", chapters: 12, testament: "Old" },
    { slug: "hosea", name: "Hosea", chapters: 14, testament: "Old" },
    { slug: "joel", name: "Joel", chapters: 3, testament: "Old" },
    { slug: "amos", name: "Amos", chapters: 9, testament: "Old" },
    { slug: "obadiah", name: "Obadiah", chapters: 1, testament: "Old" },
    { slug: "jonah", name: "Jonah", chapters: 4, testament: "Old" },
    { slug: "micah", name: "Micah", chapters: 7, testament: "Old" },
    { slug: "nahum", name: "Nahum", chapters: 3, testament: "Old" },
    { slug: "habakkuk", name: "Habakkuk", chapters: 3, testament: "Old" },
    { slug: "zephaniah", name: "Zephaniah", chapters: 3, testament: "Old" },
    { slug: "haggai", name: "Haggai", chapters: 2, testament: "Old" },
    { slug: "zechariah", name: "Zechariah", chapters: 14, testament: "Old" },
    { slug: "malachi", name: "Malachi", chapters: 4, testament: "Old" },
    { slug: "matthew", name: "Matthew", chapters: 28, testament: "New" },
    { slug: "mark", name: "Mark", chapters: 16, testament: "New" },
    { slug: "luke", name: "Luke", chapters: 24, testament: "New" },
    { slug: "john", name: "John", chapters: 21, testament: "New" },
    { slug: "acts", name: "Acts", chapters: 28, testament: "New" },
    { slug: "romans", name: "Romans", chapters: 16, testament: "New" },
    { slug: "1-corinthians", name: "1 Corinthians", chapters: 16, testament: "New" },
    { slug: "2-corinthians", name: "2 Corinthians", chapters: 13, testament: "New" },
    { slug: "galatians", name: "Galatians", chapters: 6, testament: "New" },
    { slug: "ephesians", name: "Ephesians", chapters: 6, testament: "New" },
    { slug: "philippians", name: "Philippians", chapters: 4, testament: "New" },
    { slug: "colossians", name: "Colossians", chapters: 4, testament: "New" },
    { slug: "1-thessalonians", name: "1 Thessalonians", chapters: 5, testament: "New" },
    { slug: "2-thessalonians", name: "2 Thessalonians", chapters: 3, testament: "New" },
    { slug: "1-timothy", name: "1 Timothy", chapters: 6, testament: "New" },
    { slug: "2-timothy", name: "2 Timothy", chapters: 4, testament: "New" },
    { slug: "titus", name: "Titus", chapters: 3, testament: "New" },
    { slug: "philemon", name: "Philemon", chapters: 1, testament: "New" },
    { slug: "hebrews", name: "Hebrews", chapters: 13, testament: "New" },
    { slug: "james", name: "James", chapters: 5, testament: "New" },
    { slug: "1-peter", name: "1 Peter", chapters: 5, testament: "New" },
    { slug: "2-peter", name: "2 Peter", chapters: 3, testament: "New" },
    { slug: "1-john", name: "1 John", chapters: 5, testament: "New" },
    { slug: "2-john", name: "2 John", chapters: 1, testament: "New" },
    { slug: "3-john", name: "3 John", chapters: 1, testament: "New" },
    { slug: "jude", name: "Jude", chapters: 1, testament: "New" },
    { slug: "revelation", name: "Revelation", chapters: 22, testament: "New" }
  ];
  function bibleBookBySlug(slug) {
    for (var i = 0; i < BIBLE_BOOKS.length; i++) if (BIBLE_BOOKS[i].slug === slug) return BIBLE_BOOKS[i];
    return null;
  }
  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  var bibleLinkCache = null;
  /* Words that must never link on their own in verse text, even if some
     title proposes them: generic role nouns and function words. A primary
     article name is never stopped — only these bare words are. This is
     what kept "people" linking to "Esther Saves Her People" and
     "Canaanite" linking to "Shuah the Canaanite": both came from
     first/last-word fragments of titles, not from articles about them. */
  var BIBLE_STOP = { "no": true, "people": true, "woman": true, "women": true,
    "man": true, "men": true, "child": true, "children": true, "son": true,
    "daughter": true, "father": true, "mother": true, "brother": true,
    "sister": true, "servant": true, "king": true, "queen": true,
    "her": true, "his": true, "him": true, "he": true, "she": true,
    "it": true, "they": true, "them": true, "we": true, "us": true,
    "you": true, "the": true, "and": true, "for": true, "with": true,
    "from": true, "that": true, "this": true, "saves": true, "seed": true,
    "simeon": true, "hadar": true };
  /* Word-study transliterations that must never link from verse text,
     even though the KJV spells a word the same way. "a" is the English
     article, not Alpha; "day" is the translation of yom, not H1767;
     "bath", "bag", "mad", "bad" and the rest are English words or name
     fragments (Bar-jesus, Rab-shakeh, Beth-shemesh) that merely coincide
     with a Hebrew or Greek transliteration. The transliterated words the
     KJV genuinely leaves untranslated (selah, hesed, shalom, mishpat)
     are deliberately NOT in this list, so they keep linking. */
  var BIBLE_WORDSTUDY_STOP = { "a": true, "bad": true, "bag": true,
    "bar": true, "bath": true, "baz": true, "bether": true, "day": true,
    "en": true, "geber": true, "geder": true, "ho": true, "leshem": true,
    "mad": true, "mar": true, "metheg": true, "nether": true,
    "pannag": true, "path": true, "rab": true, "rachab": true,
    "shemer": true, "shemesh": true, "telem": true };
  /* Verse-text people overrides and safe aliases. WHY THIS EXISTS: the
     comma-alias rule lets a sole comma-profile capture a bare name that
     usually means someone else, because regnal profiles ("King X") have
     no comma and propose nothing — so bare "Saul" linked to Saul, King
     of Edom (416 anchors), "Ahab" to Ahab, Son of Kolaiah (90), and
     "Josiah" to Josiah, Son of Zephaniah (49). Every entry here was
     verified against the verse text: the override target is the
     referent of the bare form in the overwhelming majority of verses,
     and the chapter rules below cover the exceptions. An override
     beats the alias rule and beats a non-people exact key, but only
     for the listed forms — it never reorders the global passes, so
     place-wins ("Haran", "Midian", "Shechem") is untouched. */
  var BIBLE_PEOPLE_OVERRIDE = {
    "saul": "King Saul", "ahab": "King Ahab", "josiah": "King Josiah",
    "abram": "Abraham", "satan": "Satan",
    "david": "King David", "solomon": "King Solomon", "christ": "Jesus",
    "peter": "Simon Peter", "esther": "Queen Esther", "pilate": "Pontius Pilate",
    "nebuchadnezzar": "King Nebuchadnezzar", "nebuchadrezzar": "King Nebuchadnezzar",
    "cyrus": "Cyrus the Great", "sarai": "Sarah", "noe": "Noah",
    "nachor": "Nahor, Father of Terah", "saruch": "Serug", "thara": "Terah",
    "sem": "Shem", "core": "Korah, Son of Izhar", "apollyon": "Abaddon",
    /* Hyphenated text forms whose profile drops the hyphen or the title:
       "Pharaoh-hophra" (Jer 44:30) -> Hophra; "Pharaoh-necho" (Jer 46:2,
       no final h) -> Pharaoh-nechoh; "Regem-melech" (Zech 7:2) ->
       Regemmelech. Each form occurs in exactly one verse. */
    "pharaoh-hophra": "Hophra", "pharaoh-necho": "Pharaoh-nechoh",
    "regem-melech": "Regemmelech"
  };
  /* Chapter/verse-scoped rules, checked before the override table.
     target null means: link NOTHING here (plain verdict) — used where
     the bare form means a different man, a tribe, or a kingdom in that
     passage (Ezra 10's two list-Men named Manasseh are not Joseph's
     son and not the king, so they stay plain). chapters "all" means
     every chapter of the book; verses, when present, restricts the
     rule to those verses of the listed chapters. */
  var BIBLE_CONTEXT_RULES = [
    { form: "saul", target: "Saul, King of Edom", book: "Genesis", chapters: [36] },
    { form: "saul", target: "Paul", book: "Acts", chapters: "all" },
    { form: "ahab", target: "Ahab, Son of Kolaiah", book: "Jeremiah", chapters: [29] },
    { form: "manasseh", target: "Manasseh, King of Judah", book: "2 Kings", chapters: [20, 21, 23, 24] },
    { form: "manasseh", target: "Manasseh, King of Judah", book: "2 Chronicles", chapters: [32, 33] },
    { form: "manasseh", target: "Manasseh, King of Judah", book: "1 Chronicles", chapters: [3] },
    { form: "manasseh", target: null, book: "Ezra", chapters: [10] },
    { form: "gad", target: "Gad, David's Seer", book: "1 Samuel", chapters: [22] },
    /* 2 Samuel 24 is verse-restricted: 24:5 is "the river of Gad"
       (the tribe's territory), not the seer — a whole-chapter rule
       would link it to the wrong man. */
    { form: "gad", target: "Gad, David's Seer", book: "2 Samuel", chapters: [24], verses: [11, 13, 14, 18, 19] },
    { form: "gad", target: "Gad, David's Seer", book: "1 Chronicles", chapters: [21, 29] },
    { form: "gad", target: "Gad, David's Seer", book: "2 Chronicles", chapters: [29] },
    { form: "joseph", target: "Joseph, Son of Jacob", book: "Genesis", chapters: "all" },
    { form: "joseph", target: "Joseph, Son of Jacob", book: "Acts", chapters: [7] },
    { form: "joseph", target: "Joseph, Son of Jacob", book: "Hebrews", chapters: [11] },
    { form: "joseph", target: "Joseph, Son of Jacob", book: "John", chapters: [4], verses: [5] },
    { form: "joseph", target: "Joseph, Husband of Mary", book: "Matthew", chapters: [1, 2] },
    { form: "joseph", target: "Joseph, Husband of Mary", book: "Luke", chapters: [1, 2, 4] },
    { form: "joseph", target: "Joseph, Husband of Mary", book: "Luke", chapters: [3], verses: [23] },
    { form: "joseph", target: "Joseph, Husband of Mary", book: "John", chapters: [1, 6] },
    { form: "hezekiah", target: "King Hezekiah", book: "2 Kings", chapters: [16, 18, 19, 20, 21] },
    { form: "hezekiah", target: "King Hezekiah", book: "2 Chronicles", chapters: [28, 29, 30, 31, 32, 33] },
    { form: "hezekiah", target: "King Hezekiah", book: "Isaiah", chapters: [1, 36, 37, 38, 39] },
    { form: "hezekiah", target: "King Hezekiah", book: "1 Chronicles", chapters: [4] },
    { form: "hezekiah", target: "King Hezekiah", book: "Jeremiah", chapters: [26] },
    { form: "hezekiah", target: "King Hezekiah", book: "Hosea", chapters: [1] },
    { form: "hezekiah", target: "King Hezekiah", book: "Micah", chapters: [1] },
    { form: "hezekiah", target: "King Hezekiah", book: "Proverbs", chapters: [25] },
    { form: "mary", target: "Mary, Mother of Jesus", book: "Matthew", chapters: [1, 2, 13] },
    { form: "mary", target: "Mary, Mother of Jesus", book: "Luke", chapters: [1, 2] },
    { form: "mary", target: "Mary of Bethany", book: "John", chapters: [11, 12] },
    { form: "abimelech", target: "Abimelech, King of Gerar", book: "Genesis", chapters: "all" },
    { form: "abimelech", target: "Abimelech, Son of Gideon", book: "Judges", chapters: [8, 9, 10] },
    { form: "abimelech", target: "Abimelech, Son of Gideon", book: "2 Samuel", chapters: [11] },
    { form: "lamech", target: "Lamech, Son of Methusael", book: "Genesis", chapters: [4] },
    { form: "lamech", target: "Lamech, Father of Noah", book: "Genesis", chapters: [5] },
    { form: "lamech", target: "Lamech, Father of Noah", book: "1 Chronicles", chapters: [1] },
    { form: "lamech", target: "Lamech, Father of Noah", book: "Luke", chapters: [3] },
    { form: "korah", target: "Korah, Son of Esau", book: "Genesis", chapters: [36] },
    { form: "korah", target: "Korah, Son of Esau", book: "1 Chronicles", chapters: [1] },
    { form: "korah", target: "Korah, Son of Izhar", book: "Exodus", chapters: [6] },
    { form: "korah", target: "Korah, Son of Izhar", book: "Numbers", chapters: [16, 26, 27] },
    { form: "korah", target: "Korah, Son of Izhar", book: "1 Chronicles", chapters: [6, 9] },
    { form: "korah", target: "Korah, Son of Hebron", book: "1 Chronicles", chapters: [2] },
    { form: "jehoshaphat", target: "King Jehoshaphat", book: "1 Kings", chapters: [15, 22] },
    { form: "jehoshaphat", target: "King Jehoshaphat", book: "2 Kings", chapters: [1, 3, 8, 12] },
    { form: "jehoshaphat", target: "King Jehoshaphat", book: "1 Chronicles", chapters: [3] },
    { form: "jehoshaphat", target: "King Jehoshaphat", book: "2 Chronicles", chapters: [17, 18, 19, 20, 21, 22] }
  ];
  /* Link-only forms: these link ONLY inside their verified set and stay
     plain everywhere else, even though an exact key exists. "Judah"
     is the patriarch in Genesis and Ruth 4:12, but a tribe, land, or
     kingdom in nearly every other book — linking those would point
     700+ kingdom/tribe mentions at one man. "Michael" is the archangel
     in Daniel, Jude, and Revelation, but a dozen minor men in the
     genealogies — the exact key alone would capture all of them. */
  var BIBLE_LINK_ONLY = {
    "judah": { target: "Judah", books: { "Genesis": "all", "Ruth": [4] } },
    "michael": { target: "Michael", books: { "Daniel": [10, 12], "Jude": [1], "Revelation": [12] } }
  };
  /* Verse-only forms: these link ONLY in the exact verses listed and stay
     plain everywhere else, even though a map key exists. Without this,
     every preposition "on" in the whole Bible linked to the city On
     (1,968 false anchors) and every sentence-initial "So" linked to So,
     King of Egypt (622 false anchors). The genuine uses are exactly:
     On — Genesis 41:45, 41:50, 46:20 ("priest of On"); So — 2 Kings 17:4
     ("So king of Egypt"). In an allowed verse the normal map hit applies,
     so the collection and index come from the map itself. */
  var BIBLE_VERSE_ONLY = {
    "on": { "Genesis": { 41: [45, 50], 46: [20] } },
    "so": { "2 Kings": { 17: [4] } }
  };
  /* Multi-word phrases whose meaning changes with case stay
     case-sensitive even though the multi pass is now case-insensitive:
     Ezekiel's "son of man" (the prophet, 93 times) is not the "Son of
     Man" topic, and Adam in Luke 3:38 is "the son of God" without
     being the "Son of God" topic. */
  var BIBLE_CASE_SENSITIVE_MULTI = { "son of man": true, "son of god": true };
  var biblePeopleByName = null;
  function peopleIndexByName(name) {
    if (!biblePeopleByName) {
      biblePeopleByName = {};
      (data.people || []).forEach(function (row, idx) {
        var n = val(row, "Name");
        if (n && !(n in biblePeopleByName)) biblePeopleByName[n] = idx;
      });
    }
    return (name in biblePeopleByName) ? biblePeopleByName[name] : -1;
  }
  function overrideTarget(formLower) {
    var name = BIBLE_PEOPLE_OVERRIDE[formLower];
    if (!name) return null;
    var idx = peopleIndexByName(name);
    return idx === -1 ? null : { coll: "people", idx: idx };
  }
  /* Returns {coll, idx}, {plain: true}, or null (no rule for this form
     in this passage). A null target in a rule is a deliberate plain
     verdict, not a miss. */
  function contextVerdict(formLower, book, chapter, verse) {
    for (var i = 0; i < BIBLE_CONTEXT_RULES.length; i++) {
      var r = BIBLE_CONTEXT_RULES[i];
      if (r.form !== formLower || r.book !== book) continue;
      if (r.chapters !== "all" && r.chapters.indexOf(chapter) === -1) continue;
      if (r.verses && r.verses.indexOf(verse) === -1) continue;
      if (!r.target) return { plain: true };
      var idx = peopleIndexByName(r.target);
      return idx === -1 ? { plain: true } : { coll: "people", idx: idx };
    }
    return null;
  }
  function linkOnlyVerdict(formLower, book, chapter) {
    var s = BIBLE_LINK_ONLY[formLower];
    if (!s) return null;
    var chs = s.books[book];
    if (chs && (chs === "all" || chs.indexOf(chapter) !== -1)) {
      var idx = peopleIndexByName(s.target);
      return idx === -1 ? { plain: true } : { coll: "people", idx: idx };
    }
    return { plain: true };
  }
  function isOldTestament(bookName) {
    for (var i = 0; i < BIBLE_BOOKS.length; i++) {
      if (BIBLE_BOOKS[i].name === bookName) return BIBLE_BOOKS[i].testament === "Old";
    }
    return false;
  }
  function bibleLinkData() {
    if (bibleLinkCache) return bibleLinkCache;
    /* Only words with a corresponding article link: a person, story,
       theme, topic, event (timeline), place, or word study. The map is
       built from the loaded aggregates every page load, so a new entry
       links automatically the moment its collection data ships — nothing
       is hand-listed here. Keys are exact article names, plus the
       first part of a comma-qualified name ("Jabin, King of Hazor" ->
       "Jabin") when exactly one entry proposes it. Title fragments
       ("People" from "Esther Saves Her People") never become keys. */
    var allowed = { people: true, places: true, stories: true, themes: true,
      topics: true, timeline: true, wordstudies: true };
    var map = {};
    /* Three passes, in claim order: other collections first (places
       still beat people for shared names — "Haran", "Midian",
       "Shechem" are cities far more often than men), then people, then
       word studies last, so a name with a profile never loses its
       verse link to a dictionary entry for the same word. Word-study
       rows are also skipped when they are proper names (the profile
       owns the name) or when their transliteration is on the stop list
       above. Person links are otherwise unaffected: RelatedPeople
       tokens still resolve people-first in the separate link index,
       and a person's full name ("Shechem the son of Hamor") still
       resolves by the phrase pass below. */
    ["other", "people", "wordstudies"].forEach(function (pass) {
      COLLECTIONS.forEach(function (c) {
        if (!allowed[c.id]) return;
        var kind = c.id === "people" ? "people" : (c.id === "wordstudies" ? "wordstudies" : "other");
        if (kind !== pass) return;
        (data[c.id] || []).forEach(function (row, idx) {
          if (c.id === "wordstudies") {
            if (BIBLE_WORDSTUDY_STOP[val(row, "Transliteration").toLowerCase()]) return;
            if (val(row, "PartOfSpeech").indexOf("proper noun") === 0) return;
          }
          var p = val(row, c.primary);
          if (!isEmpty(p) && !map[p]) map[p] = { coll: c.id, idx: idx };
          if (c.id === "wordstudies") {
            var w = val(row, "Word");
            if (!isEmpty(w) && !map[w]) map[w] = { coll: c.id, idx: idx };
          }
        });
      });
    });
    /* Alternate names the KJV itself uses: Matthew's own KeyVerses cite
       Luke 5:27-28, where he is called Levi the son of Alphaeus, so
       that phrase resolves to Matthew's profile. (Bare "Levi" still
       means Jacob's son, as in most verses.) */
    (data.people || []).forEach(function (row, idx) {
      if (val(row, "Name") === "Matthew" && !map["Levi, Son of Alphaeus"]) {
        map["Levi, Son of Alphaeus"] = { coll: "people", idx: idx };
      }
      /* Jeremiah 15:4 names Manasseh as "the son of Hezekiah" — the
         king, not Joseph's son — so the phrase needs its own key, or
         the phrase pass falls back to the bare exact key and links
         the verse to Joseph's son. */
      if (val(row, "Name") === "Manasseh, King of Judah" && !map["Manasseh, Son of Hezekiah"]) {
        map["Manasseh, Son of Hezekiah"] = { coll: "people", idx: idx };
      }
    });
    var proposed = {};
    COLLECTIONS.forEach(function (c) {
      if (!allowed[c.id]) return;
      /* Timeline event TITLES must not propose aliases: a title like
         "Abram, Lot, and Melchizedek" captured the bare name "Abram"
         61 times and pointed it at an event instead of Abraham. Only
         article names propose aliases. */
      if (c.id === "timeline") return;
      (data[c.id] || []).forEach(function (row, idx) {
        var p = val(row, c.primary);
        if (isEmpty(p) || p.indexOf(",") === -1) return;
        var a = p.split(",")[0].trim();
        if (!a || a.length < 2) return;
        if (!proposed[a]) proposed[a] = {};
        proposed[a][p] = { coll: c.id, idx: idx };
      });
    });
    Object.keys(proposed).forEach(function (a) {
      var owners = Object.keys(proposed[a]);
      if (owners.length !== 1 || map[a]) return;
      if (BIBLE_STOP[a.toLowerCase()]) return;
      map[a] = proposed[a][owners[0]];
    });
    var keys = Object.keys(map).filter(function (k) { return !BIBLE_STOP[k.toLowerCase()]; });
    var terms = keys.sort(function (a, b) { return b.length - a.length; });
    /* Override, context-rule, and link-only forms must ALSO be regex
       terms: a form with no map key (David, Joseph, Hezekiah…) would
       otherwise never reach the callbacks that resolve it, so the
       override table alone cannot create a link — it can only
       redirect one that already matches. */
    var virtualTerms = {};
    Object.keys(BIBLE_PEOPLE_OVERRIDE).forEach(function (f) { virtualTerms[f] = true; });
    BIBLE_CONTEXT_RULES.forEach(function (r) { virtualTerms[r.form] = true; });
    Object.keys(BIBLE_LINK_ONLY).forEach(function (f) { virtualTerms[f] = true; });
    Object.keys(virtualTerms).forEach(function (f) {
      if (terms.indexOf(f) === -1 && !BIBLE_STOP[f]) terms.push(f);
    });
    terms.sort(function (a, b) { return b.length - a.length; });
    var multi = terms.filter(function (t) { return t.indexOf(" ") !== -1; });
    var single = terms.filter(function (t) { return t.indexOf(" ") === -1; });
    var lower = {};
    keys.forEach(function (key) {
      var lk = key.toLowerCase();
      if (!lower[lk]) lower[lk] = map[key];
    });
    bibleLinkCache = {
      map: map,
      lower: lower,
      reMulti: new RegExp("(<a\\b[^>]*>.*?</a>)|\\b(" + multi.map(escapeRegExp).join("|") + ")\\b", "gi"),
      reSingle: new RegExp("(<a\\b[^>]*>.*?</a>)|\\b(" + single.map(escapeRegExp).join("|") + ")\\b", "gi")
    };
    return bibleLinkCache;
  }
  /* book/chapter/verse thread the chapter rules (BIBLE_CONTEXT_RULES
     and BIBLE_LINK_ONLY) into the linker; callers that omit them get
     the old context-free behaviour. */
  function linkifyVerseText(text, book, chapter, verse) {
    var t = bibleLinkData();
    var safe = esc(text).replace(/\[([^\]]+)\]/g, "<em>$1</em>");
    /* Phrase-pass lookup: qualified keys first, then the bare name.
       A bare fallback consults the override table (so "Saul the son
       of Cis" in Acts 13:21 still resolves to King Saul — the phrase
       itself disambiguates, and the Acts chapter rule must NOT
       override it to Paul). Chapter rules are deliberately NOT
       consulted here: they govern bare occurrences, and a qualified
       phrase carries its own disambiguation. A bare fallback for a
       link-only form (Judah, Michael) resolves only inside its
       verified set and otherwise counts as no hit. */
    function phraseHit(keys) {
      for (var i = 0; i < keys.length; i++) {
        if (keys[i].indexOf(",") === -1) {
          /* Bare fallback: link-only verdict first (a Judah/Michael
             fallback outside its verified set is no hit at all),
             then the override table — which must beat the stale
             sole-owner alias key, or "X the son of Josiah" would
             link its father to Josiah, Son of Zephaniah instead of
             King Josiah — then the map. */
          var lo = linkOnlyVerdict(keys[i].toLowerCase(), book, chapter);
          if (lo) return lo.plain ? null : lo;
          var ov = overrideTarget(keys[i].toLowerCase());
          if (ov) return ov;
        }
        var hit = t.map[keys[i]] || t.lower[keys[i].toLowerCase()];
        if (hit && !BIBLE_STOP[keys[i].toLowerCase()]) return hit;
      }
      return null;
    }
    /* Phrase pass, first: "Jahaziel the son of Zechariah" links as a
       whole, with each person going to the context-correct profile —
       the son to "Jahaziel, Son of Zechariah" when it exists, the
       father to "Zechariah, Father of Jahaziel" when it exists — and
       the connector ("the son of") stays inside the first link, so no
       word of the name stands plain. The same pass handles "X the
       daughter of Y" and "X the mother of Y" ("Mary the mother of
       Jesus" -> Mary, Mother of Jesus, and Jesus), and now also
       husband, wife, brother, sister, and father ("Joseph the husband
       of Mary" -> Joseph, Husband of Mary, and Mary). A chain
       ("Achan the son of Carmi, the son of Zabdi") resolves the middle
       name against the name that follows it, so Carmi goes to Carmi,
       Son of Zabdi, not to Carmi son of Reuben. Falls back to the
       plain names when no qualified profile exists, and to one link
       over the first name plus its connector when only the first name
       resolves — except for the new kin terms, which never swallow:
       returning the phrase untouched lets the single pass resolve
       each side on its own (Matthew 1:16 links Joseph by the Matthew 1
       rule and Mary by the Matthew 1 rule, instead of swallowing Mary
       into Joseph's anchor). A name that resolves to nothing is left
       untouched, and a stopped bare name (an ambiguous one, like
       Simeon) never wins a fallback. */
    safe = safe.replace(/\b([A-Z][A-Za-z]+),? the (son|daughter|mother|husband|wife|brother|sister|father) of ([A-Z][A-Za-z]+)(, the (son|daughter) of ([A-Z][A-Za-z]+))?\b/g, function (m, x, rel, y, chain, rel2, z) {
      var xKeys, yKeys;
      if (rel === "son") xKeys = [x + ", Son of " + y, x];
      else if (rel === "daughter") xKeys = [x + ", Daughter of " + y, x];
      else if (rel === "mother") xKeys = [x + ", Mother of " + y, x];
      else if (rel === "husband") xKeys = [x + ", Husband of " + y, x];
      else if (rel === "wife") xKeys = [x + ", Wife of " + y, x];
      else if (rel === "brother") xKeys = [x + ", Brother of " + y, x];
      else if (rel === "sister") xKeys = [x + ", Sister of " + y, x];
      else xKeys = [x + ", Father of " + y, x];
      yKeys = [];
      if (chain && (rel2 === "son" || rel2 === "daughter")) yKeys.push(y + (rel2 === "son" ? ", Son of " : ", Daughter of ") + z);
      if (rel === "son") yKeys.push(y + ", Father of " + x, y);
      else if (rel === "daughter") yKeys.push(y + ", Father of " + x, y + ", Mother of " + x, y);
      else if (rel === "mother") yKeys.push(y + ", Son of " + x, y + ", Daughter of " + x, y);
      else if (rel === "husband") yKeys.push(y + ", Wife of " + x, y);
      else if (rel === "wife") yKeys.push(y + ", Husband of " + x, y);
      else if (rel === "brother") yKeys.push(y + ", Brother of " + x, y);
      else if (rel === "sister") yKeys.push(y + ", Sister of " + x, y);
      else yKeys.push(y + ", Son of " + x, y + ", Daughter of " + x, y);
      var xHit = phraseHit(xKeys), yHit = phraseHit(yKeys);
      if (!xHit) return m;
      var yPos = m.indexOf(y, x.length);
      var connector = m.slice(x.length, yPos);
      var tail = m.slice(yPos + y.length);
      if (!yHit) {
        if (rel === "husband" || rel === "wife" || rel === "brother" || rel === "sister" || rel === "father") return m;
        return '<a href="#/' + xHit.coll + '/' + xHit.idx + '">' + esc(x + connector + y) + '</a>' + esc(tail);
      }
      return '<a href="#/' + xHit.coll + '/' + xHit.idx + '">' + esc(x + connector) + '</a>' +
        '<a href="#/' + yHit.coll + '/' + yHit.idx + '">' + esc(y) + '</a>' + esc(tail);
    });
    safe = safe.replace(t.reMulti, function (m, anchor, term, offset, str) {
      if (anchor) return anchor;
      /* Hyphen guard (see single pass): never link half of a
         hyphenated name. */
      if ((offset > 0 && str[offset - 1] === "-") || str[offset + m.length] === "-") return term;
      /* "Angel of the LORD" is an Old Testament theophany figure; the
         New Testament's "angel of the Lord" is an ordinary angel, so
         it never links to that profile even though the multi pass is
         now case-insensitive. */
      if (term.toLowerCase() === "angel of the lord" && !isOldTestament(book)) return term;
      var hit = t.map[term];
      if (hit) return '<a href="#/' + hit.coll + '/' + hit.idx + '">' + esc(term) + '</a>';
      if (BIBLE_CASE_SENSITIVE_MULTI[term.toLowerCase()]) return term;
      hit = t.lower[term.toLowerCase()];
      if (!hit) return m;
      return '<a href="#/' + hit.coll + '/' + hit.idx + '">' + esc(term) + '</a>';
    });
    safe = safe.replace(t.reSingle, function (m, anchor, term, offset, str) {
      if (anchor) return anchor;
      /* Hyphen guard: \b treats "-" as a word boundary, so without
         this a hyphenated name fractures — Jeremiah 39:3 used to
         render plain "Samgar-" plus a wrong "nebo" link to the place
         Nebo. A single-word match immediately adjacent to "-" on
         either side is rejected unless the full hyphenated term is
         itself the key (in which case the longer term matched first
         and this branch never runs for its parts). */
      if ((offset > 0 && str[offset - 1] === "-") || str[offset + m.length] === "-") return term;
      var fl = term.toLowerCase();
      var vo = BIBLE_VERSE_ONLY[fl];
      if (vo) {
        var chs = vo[book];
        var vs = chs && chs[chapter];
        if (!vs || vs.indexOf(verse) === -1) return term;
      }
      var lo = linkOnlyVerdict(fl, book, chapter);
      if (lo) return lo.plain ? term : '<a href="#/people/' + lo.idx + '">' + esc(term) + '</a>';
      var cv = contextVerdict(fl, book, chapter, verse);
      if (cv) return cv.plain ? term : '<a href="#/people/' + cv.idx + '">' + esc(term) + '</a>';
      var ov = overrideTarget(fl);
      if (ov) return '<a href="#/people/' + ov.idx + '">' + esc(term) + '</a>';
      var hit = t.map[term] || t.lower[fl];
      if (!hit) return term;
      return '<a href="#/' + hit.coll + '/' + hit.idx + '">' + esc(term) + '</a>';
    });
    return safe;
  }
  /* Cross references for a chapter, drawn from the site's own articles:
     every passage that an article cites alongside this chapter. An
     article citing "Numbers 21" and "John 3" links those two chapters
     to each other, so the bronze serpent chapter points at John 3:14
     without anyone hand-writing a cross-reference list. Ranges expand
     up to ten chapters ("Numbers 22-24" counts for 22, 23, and 24). */
  function refsInValue(value) {
    var out = [];
    var lastBook = null;
    String(value).split(";").forEach(function (part) {
      var p = part.trim();
      if (!p) return;
      var found = bibleBookByNameStart(p);
      var book = found ? found.book : lastBook;
      var rest = found ? found.rest : p;
      if (found) lastBook = book;
      if (!book || !rest) return;
      var lastChapter = null, lastHadVerse = false;
      rest.split(",").forEach(function (item) {
        var it = item.trim();
        var m = it.match(/^(\d+)(?::(\d+))?/);
        if (!m) return;
        var ch = +m[1];
        var remapped = false;
        if (!m[2] && lastChapter !== null && lastHadVerse) {
          /* Verse continuation, same rule as linkifyScriptureRefs:
             "Numbers 13:22, 28, 33" cites chapter 13 three times, not
             chapters 28 and 33. */
          ch = lastChapter; remapped = true;
        } else if (book.chapters === 1 && !m[2] && ch !== 1) {
          /* Single-chapter book cited by verse alone ("Jude 22"). */
          ch = 1; remapped = true;
        }
        if (ch < 1 || ch > book.chapters) return;
        out.push({ slug: book.slug, name: book.name, chapter: ch });
        if (m[2]) { lastChapter = ch; lastHadVerse = true; }
        else if (remapped) { /* chapter unchanged */ }
        else { lastChapter = ch; lastHadVerse = false; }
        if (remapped) return;
        var rm = it.match(/^(\d+)\s*-\s*(\d+)/);
        if (rm) {
          var a = +rm[1], b = +rm[2];
          if (b > a && b - a <= 10) {
            for (var k = a + 1; k <= b && k <= book.chapters; k++) {
              out.push({ slug: book.slug, name: book.name, chapter: k });
            }
          }
        }
      });
    });
    return out;
  }
  function crossRefsForChapter(bookName, chapter) {
    var bookSlug = null;
    BIBLE_BOOKS.forEach(function (b) { if (b.name === bookName) bookSlug = b.slug; });
    var seen = {}, list = [];
    COLLECTIONS.forEach(function (c) {
      if (c.id === "quizzes") return;
      (data[c.id] || []).forEach(function (row) {
        var refs = [];
        SCRIPTURE_FIELDS.forEach(function (f) {
          var v = val(row, f);
          if (!isEmpty(v)) refs = refs.concat(refsInValue(v));
        });
        var citesHere = refs.some(function (r) { return r.slug === bookSlug && r.chapter === chapter; });
        if (!citesHere) return;
        var added = {};
        refs.forEach(function (r) {
          if (r.slug === bookSlug && r.chapter === chapter) return;
          var key = r.slug + "/" + r.chapter;
          if (added[key]) return;
          added[key] = true;
          if (!seen[key]) { seen[key] = { ref: r, count: 0 }; list.push(seen[key]); }
          seen[key].count++;
        });
      });
    });
    var order = {};
    BIBLE_BOOKS.forEach(function (b, i) { order[b.slug] = i; });
    list.sort(function (a, b) {
      return (b.count - a.count) ||
        (order[a.ref.slug] - order[b.ref.slug]) ||
        (a.ref.chapter - b.ref.chapter);
    });
    return list.slice(0, 24).map(function (x) { return x.ref; });
  }
  function parseBibleRef(q) {
    var low = q.toLowerCase();
    if (low.indexOf("psalm ") === 0) q = "Psalms " + q.slice(6);
    else if (low.indexOf("song of songs ") === 0) q = "Song of Solomon " + q.slice(14);
    else if (low.indexOf("song ") === 0) q = "Song of Solomon " + q.slice(5);
    var books = BIBLE_BOOKS.slice().sort(function (a, b) { return b.name.length - a.name.length; });
    for (var i = 0; i < books.length; i++) {
      var name = books[i].name;
      if (q.toLowerCase().indexOf(name.toLowerCase()) === 0) {
        var rest = q.slice(name.length).trim();
        var m = rest.match(/^(\d+)(?::(\d+))?/);
        if (m && +m[1] >= 1 && +m[1] <= books[i].chapters) {
          return { slug: books[i].slug, chapter: +m[1], verse: m[2] ? +m[2] : null };
        }
        return null;
      }
    }
    return null;
  }
  /* Bible Verses by Topic: every Topics and Themes entry's KeyPassages,
     rendered as links straight into this reader. No new data, no new
     collection — the reader reuses the topics already on the site. */
  function viewBibleTopics() {
    var NEEDS = ["Healing", "Strength", "Anxiety", "Fear", "Hope", "Peace", "Love", "Forgiveness", "Comfort", "Courage", "Grief", "Joy", "Refuge"];
    var rows = (data.topics || []).map(function (t, i) { return { t: t, i: i }; })
      .filter(function (x) { return x.t.KeyPassages && x.t.KeyPassages.trim(); });
    function card(x) {
      var refs = x.t.KeyPassages.split(";").map(function (s) { return s.trim(); }).filter(Boolean);
      return "<div class='card bible-topic-card' data-name='" + esc(x.t.Topic.toLowerCase()) + "'>" +
        "<h3><a href='#/topics/" + x.i + "'>" + esc(x.t.Topic) + "</a></h3>" +
        "<p class='meta'>" + refs.length + (refs.length === 1 ? " passage" : " passages") + "</p>" +
        "<p>" + linkifyScriptureRefs(x.t.KeyPassages) + "</p></div>";
    }
    var html = "<h2>Bible Verses by Topic</h2><div class='post-body'>" +
      "<p>Find passages by what you need. Tap a passage to read it in the Bible reader; tap a topic name to open its full article.</p>" +
      '<div class="controls"><input type="search" id="bibleTopicSearch" placeholder="Search topics, e.g. healing">' +
      '<div class="filter-menu"><button class="btn" id="bibleTopicFilterMenuBtn" type="button" ' +
      'aria-expanded="false" aria-controls="bibleTopicFilterPanel">Filter</button>' +
      '<div class="filter-panel" id="bibleTopicFilterPanel"><p>Find passages by what you need:</p><p>' + NEEDS.map(function (n) {
        return '<button class="chip bible-topic-need" data-need="' + esc(n.toLowerCase()) + '">' + esc(n) + "</button>";
      }).join(" ") + "</p>" +
      "<p class='filter-count' id='bibleTopicCount'>" + rows.length + " topics</p>" +
      '<p><button class="btn" id="bibleTopicFilterClearBtn" type="button">Clear all filters</button></p>' +
      "</div></div></div>" +
      "<div class='card-grid' id='bibleTopicGrid'>" + rows.map(card).join("") + "</div>" +
      "<p id='bibleTopicEmpty' style='display:none'>No topics match that search.</p></div>";
    app.innerHTML = html;
    var input = document.getElementById("bibleTopicSearch");
    function filter() {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      Array.prototype.forEach.call(document.querySelectorAll(".bible-topic-card"), function (el) {
        var ok = !q || el.getAttribute("data-name").indexOf(q) !== -1;
        el.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      document.getElementById("bibleTopicEmpty").style.display = shown ? "none" : "";
      document.getElementById("bibleTopicCount").textContent = shown === rows.length ? rows.length + " topics" : shown + " of " + rows.length + " topics";
    }
    input.addEventListener("input", filter);
    Array.prototype.forEach.call(document.querySelectorAll(".bible-topic-need"), function (btn) {
      btn.addEventListener("click", function () { input.value = btn.getAttribute("data-need"); filter(); input.focus(); });
    });
    var bibleTopicMenuBtn = document.getElementById("bibleTopicFilterMenuBtn");
    var bibleTopicPanel = document.getElementById("bibleTopicFilterPanel");
    if (bibleTopicMenuBtn && bibleTopicPanel) {
      bibleTopicMenuBtn.addEventListener("click", function () {
        var open = bibleTopicPanel.classList.toggle("open");
        bibleTopicMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      bibleTopicPanel.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          bibleTopicPanel.classList.remove("open");
          bibleTopicMenuBtn.setAttribute("aria-expanded", "false");
          bibleTopicMenuBtn.focus();
        }
      });
      var bibleTopicClear = document.getElementById("bibleTopicFilterClearBtn");
      if (bibleTopicClear) bibleTopicClear.addEventListener("click", function () { input.value = ""; filter(); });
    }
    window.scrollTo(0, 0);
  }
  /* ---------- Dead Sea Scrolls passage lookup ---------- */
  /* Type a passage; list the manuscripts whose preserved passages cover
     it, earliest first. Verse-aware, where refsInValue records chapters
     only: it mirrors refsInValue's context rules (book names carry
     across ";" segments, chapter/verse context resets at each ";"
     segment, a bare number after a chapter:verse item is a verse of
     that chapter, a bare range with no verse context is a chapter
     range), plus verse ranges, cross-chapter ranges, single-chapter
     books cited by verse alone, and the one prose range in the data
     ("Chiefly Psalms 101-150"). Parenthetical notes are dropped
     unless they hold a passage of their own; a "[lacking ...]" note
     subtracts exactly those verses. A "?" reading matches like any
     other; the card always shows the manuscript's own preserved
     text, so readers see the uncertainty mark themselves. */
  function parsePreserved(value) {
    var out = [];
    function push(book, ch, vs, ve) {
      if (ch < 1 || ch > book.chapters) return;
      out.push({ slug: book.slug, chapter: ch, vs: vs, ve: ve });
    }
    /* Parenthetical passages become segments of their own; other
       parenthetical notes are dropped. */
    var text = String(value).replace(/[–—]/g, "-").replace(/\(([^)]*)\)/g, function (m, inner) {
      var t = inner.trim();
      return bibleBookByNameStart(t) ? "; " + t + " ;" : "";
    });
    var lastBook = null;
    text.split(";").forEach(function (part) {
      var p = part.trim();
      if (!p) return;
      var found = bibleBookByNameStart(p);
      var book = found ? found.book : lastBook;
      if (found) lastBook = book;
      if (!book) {
        /* Prose range with no book at the start, e.g. "Chiefly Psalms
           101-150": take every Psalm chapter or range named in it. */
        var ps = bookByName("Psalms");
        var m2, any = false, re = /psalms?\s+(\d+)(?:\s*-\s*(\d+))?/gi;
        while ((m2 = re.exec(p)) !== null) {
          any = true;
          var a = +m2[1], b = m2[2] ? +m2[2] : a;
          for (var k = a; k <= b; k++) push(ps, k, null, null);
        }
        return;
      }
      var rest = found ? found.rest : p;
      if (!rest) return;
      var lastChapter = null, lastHadVerse = false;
      rest.split(",").forEach(function (item) {
        var it = item.trim();
        if (!it) return;
        /* A "[lacking ...]" note subtracts exactly those verses. */
        var lacking = null, bm = it.match(/\[([^\]]*)\]/);
        if (bm) {
          var lm = bm[1].match(/lacking\s+(?:(\d+):)?(\d+)\s*-\s*(\d+)/i);
          if (lm) lacking = { ch: lm[1] ? +lm[1] : null, vs: +lm[2], ve: +lm[3] };
          it = it.replace(/\[[^\]]*\]/g, "").trim();
        }
        it = it.replace(/\?/g, "");
        if (!it) return;
        var m = it.match(/^(\d+)(?::(\d+))?(?:\s*-\s*(\d+)(?::(\d+))?)?$/);
        if (!m) return;
        var a = +m[1], b = m[2] ? +m[2] : null, c = m[3] ? +m[3] : null, d = m[4] ? +m[4] : null;
        var before = out.length;
        if (b !== null) {
          if (d !== null) {
            push(book, a, b, null);
            for (var k = a + 1; k < c; k++) push(book, k, null, null);
            push(book, c, 1, d);
            lastChapter = c; lastHadVerse = true;
          } else if (c !== null) {
            push(book, a, b, c);
            lastChapter = a; lastHadVerse = true;
          } else {
            push(book, a, b, b);
            lastChapter = a; lastHadVerse = true;
          }
        } else if (lastHadVerse) {
          if (d !== null) {
            /* "27-21:4" after chapter 20 verses: 20:27 to 21:4. */
            push(book, lastChapter, a, null);
            for (var j = lastChapter + 1; j < c; j++) push(book, j, null, null);
            push(book, c, 1, d);
            lastChapter = c; lastHadVerse = true;
          } else {
            push(book, lastChapter, a, c !== null ? c : a);
          }
        } else if (book.chapters === 1) {
          /* Single-chapter book cited by verse alone ("Obadiah 1-5"). */
          push(book, 1, a, c !== null ? c : a);
          lastChapter = 1; lastHadVerse = true;
        } else if (c !== null) {
          for (var n = a; n <= c; n++) push(book, n, null, null);
          lastChapter = null; lastHadVerse = false;
        } else {
          push(book, a, null, null);
          lastChapter = a; lastHadVerse = false;
        }
        if (lacking) {
          var lc = lacking.ch !== null ? lacking.ch : lastChapter;
          var kept = [];
          for (var s2 = before; s2 < out.length; s2++) {
            var seg = out[s2];
            if (seg.chapter !== lc || seg.vs === null) { kept.push(seg); continue; }
            var lo = seg.vs, hi = seg.ve === null ? 9999 : seg.ve;
            if (lacking.ve < lo || lacking.vs > hi) { kept.push(seg); continue; }
            if (lacking.vs > lo) kept.push({ slug: seg.slug, chapter: seg.chapter, vs: lo, ve: lacking.vs - 1 });
            if (lacking.ve < hi) kept.push({ slug: seg.slug, chapter: seg.chapter, vs: lacking.ve + 1, ve: seg.ve });
          }
          out.splice.apply(out, [before, out.length - before].concat(kept));
        }
      });
    });
    return out;
  }
  /* Biblical Atlas: 12 verified places on a Leaflet map + filterable list.
     Leaflet loads lazily on first #/atlas visit so every other page stays
     untouched; the text list below the map is the fallback if the map CDN
     is unreachable, and the only atlas-side action is "View place page". */
  var ATLAS_ERA_ORDER = ["Primeval / Patriarchs", "Exodus and Wilderness", "Conquest and Judges", "United Monarchy", "Divided Monarchy", "Exile", "Return and Second Temple", "Life of Christ", "Early Church"];
  var atlasTestament = "all", atlasEvidence = "all", atlasEra = "all", atlasQuery = "";
  var atlasMap = null, atlasMarkerLayer = null, atlasLeafletState = "idle";
  var atlasPendingFocus = null;
  var atlasJourney = "all"; // "all" or a journeys index: the Atlas journey picker
  var atlasJourneyLineLayer = null; // Leaflet layer group holding the current journey's verified route segments
  function atlasRowForPlaceName(name) {
    var n = (name || "").trim();
    var i;
    for (i = 0; i < atlasItems.length; i++) if (atlasItems[i].placeName === n) return atlasItems[i];
    for (i = 0; i < atlasItems.length; i++) if ((atlasItems[i].altNames || []).indexOf(n) !== -1) return atlasItems[i];
    var slug = n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    for (i = 0; i < atlasItems.length; i++) if (atlasItems[i].placeSlug === slug) return atlasItems[i];
    return null;
  }
  function atlasJourneySelected() {
    if (atlasJourney === "all") return null;
    var rows = data.journeys || [];
    var idx = parseInt(atlasJourney, 10);
    if (isNaN(idx) || idx < 0 || idx >= rows.length) return null;
    return { row: rows[idx], idx: idx };
  }
  function atlasJourneyStages() {
    var sel = atlasJourneySelected();
    if (!sel) return [];
    return val(sel.row, "Stages").split(";").map(function (s) { return s.trim(); }).filter(function (s) { return !!s; }).map(function (name) {
      var row = atlasRowForPlaceName(name);
      var mapped = !!(row && row.lat !== null && row.lat !== undefined && row.lon !== null && row.lon !== undefined);
      return { name: name, row: row, mapped: mapped };
    });
  }
  /* Verified route segments: adjacent stage pairs where BOTH stops have a
     Confirmed/Probable map point. A segment never touches a Disputed or
     Unknown stop and never skips over an unverified stop, so a gap in the
     line honestly shows where the mapped route breaks. Each entry carries
     its stage index i so the drawing code can look up legs[i] in the
     road-paths data (pair objects are rebuilt on every call, so object
     identity must NOT be used to match pairs back to stages). */
  function atlasJourneyVerifiedSegments() {
    var stages = atlasJourneyStages();
    var out = [];
    for (var i = 0; i + 1 < stages.length; i++) {
      var a = stages[i], b = stages[i + 1];
      if (!a.mapped || !b.mapped) continue;
      if ((a.row.evidence !== "Confirmed" && a.row.evidence !== "Probable") ||
          (b.row.evidence !== "Confirmed" && b.row.evidence !== "Probable")) continue;
      out.push({ a: a, b: b, i: i });
    }
    return out;
  }
  function atlasJourneyPanelHTML() {
    var sel = atlasJourneySelected();
    if (!sel) return "";
    var row = sel.row;
    var stages = atlasJourneyStages();
    var who = [];
    var trav = val(row, "Travelers"), grp = val(row, "Group");
    if (trav) who.push("Travelers: " + esc(trav));
    if (grp && grp !== "No") who.push("Group: " + esc(grp));
    function placeLink(name) {
      var r = atlasRowForPlaceName(name);
      return r ? "<a href='#/places/" + r.placeIndex + "'>" + esc(name) + "</a>" : esc(name);
    }
    var html = "<div class='card'><h3>" + esc(val(row, "Journey")) + "</h3>";
    if (who.length) html += "<p class='meta'>" + who.join(" · ") + "</p>";
    html += "<p class='meta'>" + placeLink(val(row, "FromPlace")) + " &rarr; " + placeLink(val(row, "ToPlace")) + "</p>";
    html += "<ol>" + stages.map(function (st) {
      var link = st.row ? "<a href='#/places/" + st.row.placeIndex + "'>" + esc(st.name) + "</a>" : esc(st.name);
      return "<li>" + link + (st.row && !st.mapped ? " <span class='meta'>(no map marker)</span>" : "") + "</li>";
    }).join("") + "</ol>";
    var verifiedCount = stages.filter(function (st) { return st.mapped && (st.row.evidence === "Confirmed" || st.row.evidence === "Probable"); }).length;
    html += "<p class='meta'>" + verifiedCount + " of " + stages.length + " stages verified on the map.</p>";
    html += "<p class='meta'>Lines join verified stops only — a gap means a stop between them isn't verified on the map.</p>";
    if (journeyRoadPaths && journeyRoadPaths.journeys) {
      var roadEntryForPanel = journeyRoadPaths.journeys[val(row, "Slug")];
      var roadLegsForPanel = (roadEntryForPanel && roadEntryForPanel.legs) ? roadEntryForPanel.legs : [];
      var roadDrawn = 0;
      for (var ri = 0; ri + 1 < stages.length; ri++) {
        var rs = stages[ri], rn = stages[ri + 1];
        var rVerified = rs.mapped && rn.mapped &&
          (rs.row.evidence === "Confirmed" || rs.row.evidence === "Probable") &&
          (rn.row.evidence === "Confirmed" || rn.row.evidence === "Probable");
        if (rVerified && roadLegsForPanel[ri] && roadLegsForPanel[ri].outcome === "road") roadDrawn++;
      }
      if (roadDrawn > 0) {
        html += "<p class='meta'>" + roadDrawn + (roadDrawn === 1 ? " leg follows reconstructed Roman roads." : " legs follow reconstructed Roman roads.") + "</p>";
        html += "<p class='meta'>Route follows reconstructed Roman roads (Itiner-e, CC BY 4.0). Road reconstructions are scholarly reconstructions, mostly conjectural — a plausible route, not the exact road taken.</p>";
      } else {
        html += "<p class='meta'>No road-following path is available for this journey — straight lines join verified stops only.</p>";
      }
    }
    html += "<p>Scripture: " + linkifyScriptureRefs(val(row, "Scripture")) + "</p>";
    html += "<p><a class='btn' href='#/journeys/" + sel.idx + "'>Open full journey page &rarr;</a></p></div>";
    return html;
  }
  function atlasFiltered() {
    var q = atlasQuery.toLowerCase();
    return atlasItems.filter(function (it) {
      if (q) {
        var hay = (it.placeName + " " + it.modernName + " " + (it.altNames || []).join(" ")).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (atlasTestament === "old" && !(it.testament === "Old" || it.testament === "Both")) return false;
      if (atlasTestament === "new" && !(it.testament === "New" || it.testament === "Both")) return false;
      if (atlasTestament === "both" && it.testament !== "Both") return false;
      if (atlasEra !== "all" && (it.periods || []).indexOf(atlasEra) === -1) return false;
      if (atlasEvidence !== "all" && it.evidence !== atlasEvidence) return false;
      return true;
    });
  }
  function atlasRow(it) {
    var known = it.lat !== null && it.lat !== undefined && it.lon !== null && it.lon !== undefined;
    var nameHtml = known
      ? "<button class='atlas-name-btn' data-idx='" + it.placeIndex + "' title='Show on map'><strong>" + esc(it.placeName) + "</strong></button>"
      : "<a href='#/places/" + it.placeIndex + "'><strong>" + esc(it.placeName) + "</strong></a>";
    return "<div class='atlas-row'>" + nameHtml +
      "<span class='atlas-badge" + (it.evidence === "Unknown" ? " unknown" : "") + "'>" + esc(it.evidence) + "</span>" +
      "<p class='meta'>" + esc(it.modernName) + " · " + esc((it.periods || []).join(", ")) + "</p>" +
      "<p class='atlas-note'>" + esc(it.confidenceNote) + "</p>" +
      "<p><a href='#/places/" + it.placeIndex + "'>View place page →</a></p></div>";
  }
  var atlasMarkerByIndex = {};
  function atlasRefreshMarkers(rows) {
    if (!atlasMap || !window.L) return;
    if (atlasMarkerLayer) atlasMap.removeLayer(atlasMarkerLayer);
    if (atlasJourneyLineLayer) { atlasMap.removeLayer(atlasJourneyLineLayer); atlasJourneyLineLayer = null; }
    atlasMarkerLayer = window.L.layerGroup();
    atlasMarkerByIndex = {};
    /* Journey highlight: stage markers get a navy pin with a rose ring,
       sit above the other markers, and name their stage in the popup;
       stages with no map point get no marker at all. Verified route
       lines are drawn separately below (adjacent verified stops only). */
    var journeySel = atlasJourneySelected();
    var stageSet = {}, stageNum = {};
    var stages = atlasJourneyStages();
    stages.forEach(function (st, n) { if (st.mapped) { stageSet[st.row.placeIndex] = true; stageNum[st.row.placeIndex] = n + 1; } });
    var markerRows = rows.slice();
    if (journeySel) stages.forEach(function (st) { if (st.mapped && markerRows.indexOf(st.row) === -1) markerRows.push(st.row); });
    var bounds = [];
    var stageBounds = [];
    markerRows.forEach(function (it) {
      if (it.lat === null || it.lat === undefined || it.lon === null || it.lon === undefined) return;
      var isStage = !!stageSet[it.placeIndex];
      var icon = window.L.divIcon({ className: "atlas-pin-wrap", html: '<span class="atlas-pin' + (it.evidence === "Probable" ? " probable" : "") + '"' + (isStage ? ' style="background:#1B2A4E;border:3px solid #e91e63;"' : "") + '></span>', iconSize: [22, 22], iconAnchor: [11, 11] });
      var popup = "<strong>" + esc(it.placeName) + "</strong><br>" + esc(it.modernName) +
        "<br><span class='atlas-badge'>" + esc(it.evidence) + "</span><br><span class='atlas-note'>" + esc(it.confidenceNote) + "</span>" +
        (isStage ? "<br><span class='meta'>Stage " + stageNum[it.placeIndex] + " of " + esc(val(journeySel.row, "Journey")) + "</span>" : "") +
        "<br><a href='#/places/" + it.placeIndex + "'>View place page →</a>";
      var marker = window.L.marker([it.lat, it.lon], { icon: icon, zIndexOffset: isStage ? 1000 : 0 }).bindPopup(popup);
      marker.addTo(atlasMarkerLayer);
      atlasMarkerByIndex[it.placeIndex] = marker;
      bounds.push([it.lat, it.lon]);
      if (isStage) stageBounds.push([it.lat, it.lon]);
    });
    atlasMarkerLayer.addTo(atlasMap);
    /* Verified route lines, one segment per qualifying adjacent pair
       (see atlasJourneyVerifiedSegments). No segment touches or skips
       over an unverified stop, so gaps stay open on purpose. */
    var segments = atlasJourneyVerifiedSegments();
    /* Road-following lines (v192): for each qualifying adjacent pair, a
       road path from content/journey_road_paths.json replaces the straight
       segment when that leg's outcome is "road". Paths are stored [lon, lat]
       and converted to Leaflet [lat, lon]. Each pair already passed the
       Confirmed/Probable check inside atlasJourneyVerifiedSegments; the
       evidence check below re-verifies it before any road path is drawn.
       Missing data falls back to the v190 straight segments. */
    var roadLegs = null;
    if (journeySel && journeyRoadPaths && journeyRoadPaths.journeys) {
      var roadEntry = journeyRoadPaths.journeys[val(journeySel.row, "Slug")];
      if (roadEntry && roadEntry.legs) roadLegs = roadEntry.legs;
    }
    if (segments.length) {
      atlasJourneyLineLayer = window.L.layerGroup();
      segments.forEach(function (seg) {
        var pair = [seg.a, seg.b];
        var leg = roadLegs ? (roadLegs[seg.i] || null) : null;
        var bothVerified = (pair[0].row.evidence === "Confirmed" || pair[0].row.evidence === "Probable") &&
          (pair[1].row.evidence === "Confirmed" || pair[1].row.evidence === "Probable");
        if (leg && leg.outcome === "road" && leg.path && leg.path.length && bothVerified) {
          window.L.polyline(leg.path.map(function (pt) { return [pt[1], pt[0]]; }), { color: "#e91e63", weight: 3, opacity: 0.8 }).addTo(atlasJourneyLineLayer);
        } else {
          window.L.polyline([[pair[0].row.lat, pair[0].row.lon], [pair[1].row.lat, pair[1].row.lon]], { color: "#e91e63", weight: 3, opacity: 0.8 }).addTo(atlasJourneyLineLayer);
        }
      });
      atlasJourneyLineLayer.addTo(atlasMap);
    }
    if (stageBounds.length > 1) atlasMap.fitBounds(stageBounds, { padding: [30, 30] });
    else if (stageBounds.length === 1) atlasMap.setView(stageBounds[0], 8);
    else if (bounds.length > 1) atlasMap.fitBounds(bounds, { padding: [30, 30] });
    else if (bounds.length === 1) atlasMap.setView(bounds[0], 8);
    if (atlasPendingFocus !== null && atlasMarkerByIndex[atlasPendingFocus]) {
      var fIt = null;
      for (var k = 0; k < atlasItems.length; k++) if (atlasItems[k].placeIndex === atlasPendingFocus) { fIt = atlasItems[k]; break; }
      if (fIt) { atlasMap.setView([fIt.lat, fIt.lon], 10); atlasMarkerByIndex[atlasPendingFocus].openPopup(); }
      atlasPendingFocus = null;
    }
  }
  function atlasSyncFilterUi(count) {
    var btn = document.getElementById("atlasFilterMenuBtn");
    if (btn) {
      var n = 0;
      if (atlasTestament !== "all") n++;
      if (atlasEra !== "all") n++;
      if (atlasEvidence !== "all") n++;
      btn.textContent = "Filter" + (n ? " (" + n + ")" : "");
    }
    var ce = document.getElementById("atlasFilterCount");
    if (ce) ce.textContent = count + " places match";
  }
  function atlasRefresh() {
    var list = document.getElementById("atlasList");
    var count = document.getElementById("atlasCount");
    if (!list) return;
    var rows = atlasFiltered();
    if (count) count.textContent = "Showing " + rows.length + " of " + atlasItems.length + " places";
    atlasSyncFilterUi(rows.length);
    list.innerHTML = rows.length ? rows.map(atlasRow).join("") : "<p class='empty'>No places match those filters.</p>";
    var jp = document.getElementById("atlasJourneyPanel");
    if (jp) jp.innerHTML = atlasJourneyPanelHTML();
    list.querySelectorAll(".atlas-name-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var idx = +b.getAttribute("data-idx");
        var it = null;
        for (var k = 0; k < atlasItems.length; k++) if (atlasItems[k].placeIndex === idx) { it = atlasItems[k]; break; }
        var mapEl = document.getElementById("atlasMap");
        if (mapEl) {
          var top = mapEl.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo(0, top < 0 ? 0 : top);
        }
        var marker = atlasMarkerByIndex[idx];
        if (atlasMap && marker && it) { atlasMap.setView([it.lat, it.lon], 10); marker.openPopup(); }
      });
    });
    atlasRefreshMarkers(rows);
  }
  function atlasInitMap() {
    var el = document.getElementById("atlasMap");
    if (!el) return;
    if (atlasLeafletState === "failed") { el.innerHTML = "<p class='empty'>The map could not load — the list below still works.</p>"; return; }
    if (!window.L) {
      if (atlasLeafletState === "loading") return;
      atlasLeafletState = "loading";
      var link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
      var script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = function () { atlasLeafletState = "ready"; atlasInitMap(); };
      script.onerror = function () { atlasLeafletState = "failed"; atlasInitMap(); };
      document.head.appendChild(script);
      return;
    }
    atlasLeafletState = "ready";
    if (atlasMap) { atlasMap.remove(); atlasMap = null; atlasMarkerLayer = null; atlasJourneyLineLayer = null; }
    atlasMap = window.L.map(el).setView([35, 30], 4);
    var ancientLayer = window.L.tileLayer("https://dh.gu.se/tiles/imperium/{z}/{x}/{y}.png", {
      maxZoom: 11,
      attribution: 'Ancient map: <a href="http://imperium.ahlfeldt.se">Digital Atlas of the Roman Empire</a> (CC BY-SA 3.0)'
    });
    var modernLayer = window.L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Tiles courtesy of <a href="https://www.hotosm.org/">Humanitarian OpenStreetMap Team</a>'
    });
    ancientLayer.addTo(atlasMap);
    window.L.control.layers({ "Ancient": ancientLayer, "Modern": modernLayer }).addTo(atlasMap);
    atlasRefreshMarkers(atlasFiltered());
  }
  function viewAtlas(params) {
    atlasPendingFocus = null;
    var focusItem = null;
    if (params) {
      var p = parseInt(params.get("place"), 10);
      if (!isNaN(p)) {
        for (var fi = 0; fi < atlasItems.length; fi++) if (atlasItems[fi].placeIndex === p) { focusItem = atlasItems[fi]; break; }
      }
    }
    if (focusItem) { atlasTestament = "all"; atlasEvidence = "all"; atlasEra = "all"; atlasQuery = (focusItem.lat === null || focusItem.lat === undefined) ? focusItem.placeName : ""; }
    var eras = ATLAS_ERA_ORDER.filter(function (e) {
      return atlasItems.some(function (it) { return (it.periods || []).indexOf(e) !== -1; });
    });
    var mappedPlaces = atlasItems.filter(function (it) {
      return it.lat !== null && it.lat !== undefined && it.lon !== null && it.lon !== undefined;
    }).sort(function (a, b) { return a.placeName < b.placeName ? -1 : a.placeName > b.placeName ? 1 : 0; });
    var atlasBoxesHtml = "<div class='card'><label class='filter-field'><span>Biblical Places</span><select id='atlasPlaceBox'><option value=''>All places</option>" +
      mappedPlaces.map(function (it) { return "<option value='" + it.placeIndex + "'>" + esc(it.placeName) + "</option>"; }).join("") + "</select></label></div>" +
      "<div class='card'><label class='filter-field'><span>Biblical Journeys</span><select id='atlasJourneyBox'><option value='all'" + (atlasJourney === "all" ? " selected" : "") + ">All journeys</option>" +
      (data.journeys || []).map(function (j, ji) {
        var grp = val(j, "Group"), trav = val(j, "Travelers");
        var who = (grp && grp !== "No") ? grp : trav;
        return "<option value='" + ji + "'" + (atlasJourney === String(ji) ? " selected" : "") + ">" + esc(val(j, "Journey")) + (who ? " — " + esc(who) : "") + "</option>";
      }).join("") + "</select></label></div>";
    var html = "<h2>Biblical Atlas</h2><p class='page-intro'>All " + atlasItems.length + " places from Biblical Places. Markers show the places whose locations are verified; every row links to its place page, tapping a place name shows it on the map, and the Biblical Journeys box below highlights one journey's stages on the map.</p>";
    if (!atlasItems.length) {
      html += "<p class='empty'>The atlas data is not available right now.</p>";
    } else {
      html += "<div class='controls'><input id='atlasSearch' type='search' placeholder='Search places…' value='" + esc(atlasQuery).replace(/'/g, "&#39;") + "'>" +
        '<div class="filter-menu"><button class="btn" id="atlasFilterMenuBtn" type="button" ' +
        'aria-expanded="false" aria-controls="atlasFilterPanel">Filter</button>' +
        '<div class="filter-panel" id="atlasFilterPanel">' +
        '<div class="filter-field"><span>Testament</span><span class="chips">' +
        [["all", "All"], ["old", "Old Testament"], ["new", "New Testament"], ["both", "Both Testaments"]].map(function (t) {
          return "<button class='chip atlas-test-chip" + (atlasTestament === t[0] ? " active" : "") + "' data-t='" + t[0] + "'>" + t[1] + "</button>";
        }).join("") + "</span></div>" +
        '<label class="filter-field"><span>Era</span><select id="atlasEra"><option value="all">All eras</option>' +
        eras.map(function (e) { return "<option value='" + esc(e) + "'" + (atlasEra === e ? " selected" : "") + ">" + esc(e) + "</option>"; }).join("") + "</select></label>" +
        '<div class="filter-field"><span>Evidence</span><span class="chips">' +
        [["all", "All"], ["Confirmed", "Confirmed"], ["Probable", "Probable"], ["Disputed", "Disputed"], ["Unknown", "Unknown"]].map(function (t) {
          return "<button class='chip atlas-ev-chip" + (atlasEvidence === t[0] ? " active" : "") + "' data-v='" + t[0] + "'>" + t[1] + "</button>";
        }).join("") + "</span></div>" +
        '<p class="filter-count" id="atlasFilterCount"></p>' +
        '<p><button class="btn" id="atlasFilterClearBtn" type="button">Clear all filters</button></p>' +
        "</div></div></div>" +
        atlasBoxesHtml +
        "<div class='atlas-map' id='atlasMap'></div>" +
        "<p class='meta'>Rose = Confirmed · Navy = Probable — Capernaum's marker shows its primary candidate, Tell Hum. Tap a place name to show it on the map. Switch Ancient / Modern with the layers button at the top right of the map.</p>" +
        "<div id='atlasJourneyPanel'></div>" +
        "<p class='meta' id='atlasCount'></p><div id='atlasList'></div>";
    }
    html += "<p class='meta'>Place locations: <a href='https://www.openbible.info/geo/'>OpenBible.info Bible Geocoding</a> (CC BY 4.0). Cross-checks: <a href='https://pleiades.stoa.org/'>Pleiades</a> (CC BY 3.0). Ancient base map: <a href='http://imperium.ahlfeldt.se'>Digital Atlas of the Roman Empire</a> (CC BY-SA 3.0); modern base map: Humanitarian OpenStreetMap (© OpenStreetMap contributors). Ancient geography is approximate; disputed locations are labelled, never hidden.</p>";
    app.innerHTML = html;
    if (atlasItems.length) {
      atlasRefresh();
      if (focusItem && focusItem.lat !== null && focusItem.lat !== undefined) atlasPendingFocus = focusItem.placeIndex;
      atlasInitMap();
      var search = document.getElementById("atlasSearch");
      if (search) search.addEventListener("input", function () { atlasQuery = search.value.trim(); atlasRefresh(); });
      var era = document.getElementById("atlasEra");
      if (era) era.addEventListener("change", function () { atlasEra = era.value; atlasRefresh(); });
      var jbox = document.getElementById("atlasJourneyBox");
      if (jbox) jbox.addEventListener("change", function () { atlasJourney = jbox.value; atlasRefresh(); });
      var pbox = document.getElementById("atlasPlaceBox");
      if (pbox) pbox.addEventListener("change", function () {
        var v = pbox.value;
        if (!v) return;
        var idx = parseInt(v, 10);
        var it = null;
        for (var k = 0; k < atlasItems.length; k++) if (atlasItems[k].placeIndex === idx) { it = atlasItems[k]; break; }
        if (!it || it.lat === null || it.lat === undefined || it.lon === null || it.lon === undefined) return;
        atlasTestament = "all"; atlasEra = "all"; atlasEvidence = "all"; atlasQuery = "";
        document.querySelectorAll(".atlas-test-chip").forEach(function (x) { x.classList.toggle("active", x.getAttribute("data-t") === "all"); });
        document.querySelectorAll(".atlas-ev-chip").forEach(function (x) { x.classList.toggle("active", x.getAttribute("data-v") === "all"); });
        var e2 = document.getElementById("atlasEra"); if (e2) e2.value = "all";
        var s2 = document.getElementById("atlasSearch"); if (s2) s2.value = "";
        var mapEl = document.getElementById("atlasMap");
        if (mapEl) { var top = mapEl.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo(0, top < 0 ? 0 : top); }
        atlasPendingFocus = idx;
        atlasRefresh();
      });
      document.querySelectorAll(".atlas-test-chip").forEach(function (b) {
        b.addEventListener("click", function () {
          atlasTestament = b.getAttribute("data-t");
          document.querySelectorAll(".atlas-test-chip").forEach(function (x) { x.classList.toggle("active", x === b); });
          atlasRefresh();
        });
      });
      document.querySelectorAll(".atlas-ev-chip").forEach(function (b) {
        b.addEventListener("click", function () {
          atlasEvidence = b.getAttribute("data-v");
          document.querySelectorAll(".atlas-ev-chip").forEach(function (x) { x.classList.toggle("active", x === b); });
          atlasRefresh();
        });
      });
      var atlasMenuBtn = document.getElementById("atlasFilterMenuBtn");
      var atlasPanel = document.getElementById("atlasFilterPanel");
      if (atlasMenuBtn && atlasPanel) {
        atlasMenuBtn.addEventListener("click", function () {
          var open = atlasPanel.classList.toggle("open");
          atlasMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        atlasPanel.addEventListener("keydown", function (e) {
          if (e.key === "Escape") {
            atlasPanel.classList.remove("open");
            atlasMenuBtn.setAttribute("aria-expanded", "false");
            atlasMenuBtn.focus();
          }
        });
        var atlasClear = document.getElementById("atlasFilterClearBtn");
        if (atlasClear) atlasClear.addEventListener("click", function () {
          atlasTestament = "all"; atlasEra = "all"; atlasEvidence = "all";
          document.querySelectorAll(".atlas-test-chip").forEach(function (x) { x.classList.toggle("active", x.getAttribute("data-t") === "all"); });
          document.querySelectorAll(".atlas-ev-chip").forEach(function (x) { x.classList.toggle("active", x.getAttribute("data-v") === "all"); });
          var e2 = document.getElementById("atlasEra"); if (e2) e2.value = "all";
          atlasRefresh();
        });
      }
    }
    window.scrollTo(0, 0);
    if (focusItem && (focusItem.lat === null || focusItem.lat === undefined)) {
      var listEl = document.getElementById("atlasList");
      if (listEl && listEl.scrollIntoView) listEl.scrollIntoView();
    }
  }
  function viewLookup(params) {
    var rows = data.manuscripts || [];
    var dates = {};
    (lookupDates || []).forEach(function (d) { dates[d.manuscriptId] = d; });
    var BASIS_RANK = { "palaeography + radiocarbon": 0, "palaeography": 1, "unknown": 2, "period label": 3 };
    function yearText(y) { return y < 0 ? (-y) + " BC" : "AD " + y; }
    function rangeText(d) {
      if (d.dateMin === null || d.dateMin === undefined || d.dateMax === null || d.dateMax === undefined) return "";
      if (d.dateMin === d.dateMax) return yearText(d.dateMin);
      if (d.dateMin < 0 && d.dateMax < 0) return (-d.dateMin) + "–" + (-d.dateMax) + " BC";
      if (d.dateMin < 0) return (-d.dateMin) + " BC–" + yearText(d.dateMax);
      return "AD " + d.dateMin + "–" + d.dateMax;
    }
    function bookName(slug) {
      var n = "";
      BIBLE_BOOKS.forEach(function (b) { if (b.slug === slug) n = b.name; });
      return n;
    }
    function run(q) {
      var out = document.getElementById("lookupResults");
      var ref = parseBibleRef(q);
      if (!ref) {
        out.innerHTML = '<p class="empty">Enter a passage like Isaiah 53:5 or Psalm 22.</p>';
        return;
      }
      if (!lookupDates.length) {
        out.innerHTML = '<p class="empty">The manuscript date data is not available right now.</p>';
        return;
      }
      var dated = [], undated = [];
      rows.forEach(function (row, i) {
        var hit = parsePreserved(val(row, "PreservedPassages")).some(function (s) {
          if (s.slug !== ref.slug || s.chapter !== ref.chapter) return false;
          if (ref.verse === null) return true;
          if (s.vs === null) return true;
          if (s.ve === null) return ref.verse >= s.vs;
          return ref.verse >= s.vs && ref.verse <= s.ve;
        });
        if (!hit) return;
        var d = dates[val(row, "ManuscriptID")] || null;
        var item = { row: row, idx: i, d: d };
        if (d && d.dateMin !== null && d.dateMin !== undefined) dated.push(item);
        else undated.push(item);
      });
      dated.sort(function (x, y) {
        return (x.d.dateMin - y.d.dateMin) ||
          ((BASIS_RANK[x.d.datingBasis] === undefined ? 9 : BASIS_RANK[x.d.datingBasis]) - (BASIS_RANK[y.d.datingBasis] === undefined ? 9 : BASIS_RANK[y.d.datingBasis])) ||
          (val(x.row, "Manuscript") < val(y.row, "Manuscript") ? -1 : (val(x.row, "Manuscript") > val(y.row, "Manuscript") ? 1 : 0));
      });
      undated.sort(function (x, y) { return val(x.row, "Manuscript") < val(y.row, "Manuscript") ? -1 : 1; });
      var label = bookName(ref.slug) + " " + ref.chapter + (ref.verse ? ":" + ref.verse : "");
      var reader = "#/bible/" + ref.slug + "/" + ref.chapter + (ref.verse ? "?v=" + ref.verse : "");
      function card(item) {
        var row = item.row, d = item.d;
        var dateParts = [];
        var da = val(row, "DateApprox");
        if (da) dateParts.push(esc(da));
        if (d) {
          var r = rangeText(d);
          if (r) dateParts.push(esc(r));
          if (d.datingBasis === "period label") dateParts.push("period-derived date");
          if (d.confidence === "disputed") dateParts.push("<strong>Dating disputed</strong>");
        }
        var dateLine = dateParts.join(" · ");
        return "<div class='card'><h3><a href='#/manuscripts/" + item.idx + "'>" + esc(val(row, "Manuscript")) + "</a></h3>" +
          "<p class='meta'>" + esc(val(row, "ManuscriptID")) + " · " + esc(val(row, "Cave")) + " · " + esc(val(row, "Completeness")) + "</p>" +
          "<p class='meta'>" + dateLine + "</p>" +
          (d && d.confidence === "disputed" && d.note ? "<p>" + esc(d.note) + "</p>" : "") +
          "<p>Preserves: " + linkifyScriptureRefs(val(row, "PreservedPassages")) + "</p>" +
          "<p><a href='" + reader + "'>Read " + esc(label) + " in the Bible reader</a></p></div>";
      }
      var html = "";
      if (!dated.length && !undated.length) {
        html += "<p class='empty'>No manuscript in this database preserves " + esc(label) + ". That means no catalogued Qumran biblical manuscript here preserves it — it may survive in no Qumran copy, or in one not yet catalogued here.</p>";
      } else {
        if (dated.length) {
          html += "<p class='meta'>Earliest among manuscripts currently in this database — " + dated.length + " dated manuscript" + (dated.length === 1 ? "" : "s") + " preserve" + (dated.length === 1 ? "s" : "") + " " + esc(label) + ".</p>";
          html += "<div class='card-grid'>" + dated.map(card).join("") + "</div>";
        } else {
          html += "<p class='meta'>No dated manuscript preserves " + esc(label) + ", but undated ones do — listed below.</p>";
        }
        if (undated.length) {
          html += "<h3>Undated manuscripts that preserve " + esc(label) + "</h3><p class='meta'>These manuscripts have no date range in the data, so they are listed separately instead of being guessed into the order.</p><div class='card-grid'>" + undated.map(card).join("") + "</div>";
        }
      }
      out.innerHTML = html;
      window.scrollTo(0, 0);
    }
    var q0 = params.get("q") || "";
    var html = "<h2>Manuscript Passage Lookup</h2><div class='post-body'>" +
      "<p>Type a passage to find the earliest surviving manuscripts that contain it. Results are sorted earliest first, and labelled honestly: these are the earliest among the manuscripts currently in this database — not a claim about manuscripts not yet catalogued here.</p>" +
      '<div class="controls"><input type="search" id="lookupInput" placeholder="e.g. Isaiah 53:5" value="' + esc(q0) + '">' +
      '<button class="btn" id="lookupGo">Find manuscripts</button></div>' +
      "<p class='meta'>Try: <button class='chip lookup-example' data-q='Isaiah 53:5'>Isaiah 53:5</button> <button class='chip lookup-example' data-q='Psalm 22'>Psalm 22</button> <button class='chip lookup-example' data-q='Genesis 1:1'>Genesis 1:1</button></p>" +
      "<div id='lookupResults'></div></div>";
    app.innerHTML = html;
    function go() {
      var q = document.getElementById("lookupInput").value.trim();
      if (q) run(q); else document.getElementById("lookupInput").focus();
    }
    document.getElementById("lookupGo").addEventListener("click", go);
    document.getElementById("lookupInput").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
    Array.prototype.forEach.call(document.querySelectorAll(".lookup-example"), function (btn) {
      btn.addEventListener("click", function () { document.getElementById("lookupInput").value = btn.getAttribute("data-q"); go(); });
    });
    if (q0) run(q0);
    window.scrollTo(0, 0);
  }
  function viewBibleBook(slug) {
    var book = bibleBookBySlug(slug);
    if (!book) return viewLibraryHome();
    var html = '<a class="back-link" href="#/library">&larr; Library</a><h2>' + esc(book.name) + "</h2><div class='post-body'>" +
      "<p class='page-intro'>" + esc(book.testament === "Old" ? "Old Testament" : "New Testament") + " &middot; " + book.chapters + " chapters &middot; King James Version</p>";
    var artIdx = -1;
    (data.books || []).forEach(function (r, i) { if (val(r, "Book") === book.name) artIdx = i; });
    if (artIdx !== -1) html += "<p><a class='btn' href='#/books/" + artIdx + "'>About " + esc(book.name) + " &rarr;</a></p>";
    html += "<p>Also read " + esc(book.name) + " on BibleGateway: " +
      "<a href='https://www.biblegateway.com/passage/?search=" + encodeURIComponent(book.name) + "&version=NIV' target='_blank' rel='noopener'>NIV</a> &middot; " +
      "<a href='https://www.biblegateway.com/passage/?search=" + encodeURIComponent(book.name) + "&version=ESV' target='_blank' rel='noopener'>ESV</a></p>";
    html += '<div class="chips">';
    for (var c = 1; c <= book.chapters; c++) html += '<a class="chip" href="#/bible/' + slug + '/' + c + '">' + c + '</a>';
    html += "</div>";
    if (artIdx !== -1) {
      var row = data.books[artIdx];
      var tab = function (title, inner, open) {
        if (!inner) return "";
        return '<details class="study-section"' + (open ? " open" : "") + "><summary>" + title + "</summary><div class='study-body'>" + inner + "</div></details>";
      };
      var meta = "Author: " + esc(val(row, "TraditionalAuthor")) + " &middot; Written: " + esc(val(row, "DateApprox")) +
        " &middot; Category: " + esc(val(row, "Category")) + " &middot; Era: " + esc(val(row, "TimelineEra"));
      var overview = "<p>" + meta + "</p>" +
        "<p>" + esc(val(row, "Summary")) + "</p>" +
        "<p><strong>Purpose:</strong> " + esc(val(row, "Purpose")) + "</p>" +
        "<p><strong>Key theme:</strong> " + esc(val(row, "KeyTheme")) + "</p>";
      html += '<div class="study">' +
        tab("Book Overview", overview, true) +
        tab("Outline", "<p>" + esc(val(row, "Outline")) + "</p>") +
        tab("Key Verses", "<p>" + renderValue("KeyVerses", val(row, "KeyVerses")) + "</p>") +
        tab("Key People", "<p>" + renderValue("KeyPeople", val(row, "KeyPeople")) + "</p>") +
        tab("Themes", "<p>" + renderValue("Themes", val(row, "Themes")) + "</p>") +
        tab("Historical Context", "<p>" + esc(val(row, "HistoricalContext")) + "</p>") +
        (isEmpty(val(row, "CulturalBackground")) ? "" : tab("Cultural Backgrounds", "<p>" + esc(val(row, "CulturalBackground")) + "</p>")) +
        (isEmpty(val(row, "Places")) ? "" : tab("Places", "<p>" + renderValue("Places", val(row, "Places")) + "</p>")) +
        (isEmpty(val(row, "RelatedEvents")) ? "" : tab("Related Events", "<p>" + renderValue("RelatedEvents", val(row, "RelatedEvents")) + "</p>")) +
        (isEmpty(val(row, "LifeApplication")) ? "" : tab("Life Application", "<p>" + esc(val(row, "LifeApplication")) + "</p>")) +
        "</div>";
    }
    html += "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function articlesForChapter(bookName, chapter) {
    /* Scripture fields are parsed properly (book inheritance, verse
       continuations, ranges), so "1 John 1:9" counts for 1 John 1 and
       never for John 1, and "Numbers 1:5; 7:30-35" counts for Numbers
       7 as well as Numbers 1. Other fields (prose that mentions a
       passage) still match by text, except a numbered book's chapter
       is never claimed from its numbered sibling's reference. */
    var numbered = ["Samuel", "Kings", "Chronicles", "Corinthians",
      "Thessalonians", "Timothy", "Peter", "John"];
    var stripRe = numbered.indexOf(bookName) !== -1
      ? new RegExp("[123] " + escapeRegExp(bookName) + " " + chapter + "(?![0-9])", "gi") : null;
    var variants = [bookName];
    if (bookName === "Psalms") variants.push("Psalm");
    if (bookName === "Song of Solomon") variants.push("Song of Songs", "Song");
    var res = variants.map(function (v) {
      return new RegExp("(^|[^0-9A-Za-z])" + escapeRegExp(v) + " " + chapter + "(?![0-9])", "i");
    });
    var out = [];
    COLLECTIONS.forEach(function (c) {
      if (c.id === "quizzes") return;
      (data[c.id] || []).forEach(function (row, i) {
        var hit = SCRIPTURE_FIELDS.some(function (f) {
          var v = val(row, f);
          if (isEmpty(v)) return false;
          return refsInValue(v).some(function (r) { return r.name === bookName && r.chapter === chapter; });
        });
        if (!hit) {
          hit = Object.keys(row).some(function (k) {
            if (SCRIPTURE_FIELDS.indexOf(k) !== -1) return false;
            var text = " " + val(row, k);
            if (stripRe) text = text.replace(stripRe, " ");
            return res.some(function (re) { return re.test(text); });
          });
        }
        if (hit) out.push({ c: c, row: row, idx: i });
      });
    });
    return out;
  }
  function notesForChapter(bookName, chapter, collIds) {
    /* Study-Bible reverse links: entries in the given collections whose
       scripture fields cite this exact chapter. Parsed refs only, so a
       prose mention never creates a false note. */
    var out = [];
    collIds.forEach(function (id) {
      var c = coll(id);
      if (!c) return;
      (data[id] || []).forEach(function (row, i) {
        var hit = SCRIPTURE_FIELDS.some(function (f) {
          var v = val(row, f);
          if (isEmpty(v)) return false;
          return refsInValue(v).some(function (r) { return r.name === bookName && r.chapter === chapter; });
        });
        if (hit) out.push({ c: c, row: row, idx: i });
      });
    });
    return out;
  }
  function textMatchForChapter(row, bookName, chapter) {
    /* articlesForChapter's prose fallback, for collections whose refs live
       in prose rather than scripture fields (Heretical Teachings): a
       "Book chapter" mention counts, except a numbered book's chapter is
       never claimed from its numbered sibling's reference. */
    var numbered = ["Samuel", "Kings", "Chronicles", "Corinthians",
      "Thessalonians", "Timothy", "Peter", "John"];
    var stripRe = numbered.indexOf(bookName) !== -1
      ? new RegExp("[123] " + escapeRegExp(bookName) + " " + chapter + "(?![0-9])", "gi") : null;
    var variants = [bookName];
    if (bookName === "Psalms") variants.push("Psalm");
    if (bookName === "Song of Solomon") variants.push("Song of Songs", "Song");
    var res = variants.map(function (v) {
      return new RegExp("(^|[^0-9A-Za-z])" + escapeRegExp(v) + " " + chapter + "(?![0-9])", "i");
    });
    return Object.keys(row).some(function (k) {
      if (SCRIPTURE_FIELDS.indexOf(k) !== -1) return false;
      var text = " " + val(row, k);
      if (stripRe) text = text.replace(stripRe, " ");
      return res.some(function (re) { return re.test(text); });
    });
  }
  function notesForChapterText(bookName, chapter, collId) {
    var out = [];
    var c = coll(collId);
    if (!c) return out;
    (data[collId] || []).forEach(function (row, i) {
      if (textMatchForChapter(row, bookName, chapter)) out.push({ c: c, row: row, idx: i });
    });
    return out;
  }
  /* The six study-Bible layers on chapter pages. colls = parsed scripture
     refs (chapter + verse); textColls = prose mentions (chapter only). */
  var STUDY_LAYERS = [
    { title: "Apologetics study notes", empty: "No apologetics notes cite this chapter yet.", colls: ["apologetics", "objections"], textColls: [], panel: "Apologetics" },
    { title: "Cultural background notes", empty: "No cultural background notes cite this chapter yet.", colls: ["jewishculture"], textColls: [], panel: "Cultural backgrounds" },
    { title: "Life application notes", empty: "No life application notes cite this chapter yet.", colls: ["people", "studyguides"], textColls: [], panel: "Life application" },
    { title: "Archaeology notes", empty: "No archaeology notes cite this chapter yet.", colls: ["finds"], textColls: [], panel: "Archaeology" },
    { title: "Biblical theology notes", empty: "No biblical theology notes cite this chapter yet.", colls: ["topics", "doctrines"], textColls: [], panel: "Biblical theology" },
    { title: "Hermeneutics notes", empty: "No hermeneutics notes cite this chapter yet.", colls: ["hermeneutics", "perspectives"], textColls: ["heresies"], panel: "Hermeneutics" },
    { title: "Geographical notes", empty: "No geographical notes cite this chapter yet.", colls: ["places"], textColls: [], panel: "Geography", geo: true, intro: "Maps: American Bible Society, 1888 — public domain." },
    { title: "Expository notes", empty: "No expository notes cite this chapter yet.", colls: [], textColls: [], posts: true, panel: "Exposition" },
    { title: "Devotional notes", empty: "No devotional notes cite this chapter yet.", colls: ["hymns"], textColls: [], panel: "Devotion" }
  ];
  function postSlug(p) {
    if (p.slug) return p.slug;
    var m = String(p.file || "").match(/([^\/]+)\.md$/);
    return m ? m[1] : "";
  }
  function postTitle(p) { return val(p, "title") || val(p, "Title"); }
  function postScripture(p) { return val(p, "scripture") || val(p, "Scripture"); }
  function notesForChapterPosts(bookName, chapter) {
    /* Blog posts that expound a passage, from the boot-loaded posts list. */
    var out = [];
    (typeof posts !== "undefined" ? posts : []).forEach(function (p) {
      var s = postScripture(p);
      if (isEmpty(s)) return;
      if (refsInValue(s).some(function (r) { return r.name === bookName && r.chapter === chapter; })) {
        out.push({ c: { id: "blog", label: "Blog", primary: "title" }, row: p, idx: postSlug(p), href: "#/blog/" + postSlug(p) });
      }
    });
    return out;
  }
  function notesForVersePosts(bookName, chapter, verse) {
    var out = [];
    (typeof posts !== "undefined" ? posts : []).forEach(function (p) {
      var s = postScripture(p);
      if (isEmpty(s)) return;
      if (verseRefsInValue(s).some(function (r) { return r.name === bookName && r.chapter === chapter && r.verse === verse; })) {
        out.push({ c: { id: "blog", label: "Blog", primary: "title" }, row: p, idx: postSlug(p), href: "#/blog/" + postSlug(p) });
      }
    });
    return out;
  }
  function verseRefsInValue(value) {
    /* Like refsInValue, but returns explicit verses: {slug, name, chapter, verse}.
       Bare-chapter refs mark no verse (they stay chapter-level); verse ranges
       expand up to 50 verses; verse continuations ("13:22, 28, 33") count as
       verses of the same chapter, and a verse alone in a single-chapter book
       ("Jude 22") counts as chapter 1, verse 22. */
    var out = [];
    var lastBook = null;
    String(value).split(";").forEach(function (part) {
      var p = part.trim();
      if (!p) return;
      var found = bibleBookByNameStart(p);
      var book = found ? found.book : lastBook;
      var rest = found ? found.rest : p;
      if (found) lastBook = book;
      if (!book || !rest) return;
      var lastChapter = null, lastHadVerse = false;
      rest.split(",").forEach(function (item) {
        var it = item.trim();
        var m = it.match(/^(\d+)(?::(\d+))?/);
        if (!m) return;
        var ch = +m[1];
        var remapped = false;
        if (!m[2] && lastChapter !== null && lastHadVerse) { ch = lastChapter; remapped = true; }
        else if (book.chapters === 1 && !m[2] && ch !== 1) { ch = 1; remapped = true; }
        if (ch < 1 || ch > book.chapters) return;
        if (m[2]) {
          lastChapter = ch; lastHadVerse = true;
          var vm = it.match(/^\d+\s*:\s*(\d+)\s*-\s*(\d+)/);
          if (vm) {
            var a = +vm[1], b = +vm[2];
            if (b > a && b - a <= 50) { for (var v = a; v <= b; v++) out.push({ slug: book.slug, name: book.name, chapter: ch, verse: v }); }
            else out.push({ slug: book.slug, name: book.name, chapter: ch, verse: a });
          } else {
            out.push({ slug: book.slug, name: book.name, chapter: ch, verse: +m[2] });
          }
        } else if (remapped) {
          out.push({ slug: book.slug, name: book.name, chapter: ch, verse: +m[1] });
        } else {
          lastChapter = ch; lastHadVerse = false;
        }
      });
    });
    return out;
  }
  function notesForVerse(bookName, chapter, verse, collIds) {
    var out = [];
    collIds.forEach(function (id) {
      var c = coll(id);
      if (!c) return;
      (data[id] || []).forEach(function (row, i) {
        var hit = SCRIPTURE_FIELDS.some(function (f) {
          var v = val(row, f);
          if (isEmpty(v)) return false;
          return verseRefsInValue(v).some(function (r) { return r.name === bookName && r.chapter === chapter && r.verse === verse; });
        });
        if (hit) out.push({ c: c, row: row, idx: i });
      });
    });
    return out;
  }
  function viewBibleChapter(slug, chapter, params) {
    var book = bibleBookBySlug(slug);
    if (!book) return viewLibraryHome();
    fetch("content/bible/" + slug + ".json?v=" + ASSET_V).then(function (r) {
      if (!r.ok) throw new Error("book");
      return r.json();
    }).then(function (bj) {
      var chaps = bj.chapters;
      var verses = chaps[chapter];
      if (!verses) return viewBibleBook(slug);
      var nums = Object.keys(chaps).map(function (n) { return +n; }).sort(function (a, b) { return a - b; });
      var ci = nums.indexOf(+chapter);
      var prev = ci > 0 ? nums[ci - 1] : null;
      var next = ci < nums.length - 1 ? nums[ci + 1] : null;
      /* Verses with study notes (apologetics or cultural entries citing the
         exact verse) get a † marker; tapping it opens the notes panel. */
      var marked = {};
      ["apologetics", "objections", "jewishculture", "people", "studyguides", "finds", "topics", "doctrines", "hermeneutics", "perspectives", "places", "hymns"].forEach(function (id) {
        (data[id] || []).forEach(function (row) {
          SCRIPTURE_FIELDS.forEach(function (f) {
            var v = val(row, f);
            if (isEmpty(v)) return;
            verseRefsInValue(v).forEach(function (r) {
              if (r.name === book.name && r.chapter === +chapter) marked[r.verse] = true;
            });
          });
        });
      });
      (typeof posts !== "undefined" ? posts : []).forEach(function (p) {
        var s = postScripture(p);
        if (isEmpty(s)) return;
        verseRefsInValue(s).forEach(function (r) {
          if (r.name === book.name && r.chapter === +chapter) marked[r.verse] = true;
        });
      });
      var paras = [""];
      Object.keys(verses).sort(function (a, b) { return +a - +b; }).forEach(function (n) {
        var txt = verses[n];
        if (txt.indexOf("# ") === 0) { txt = txt.slice(2); paras.push(""); }
        var marker = marked[+n] ? '<button type="button" class="verse-note" data-v="' + n + '" aria-label="Study notes for verse ' + n + '">†</button>' : "";
        paras[paras.length - 1] += '<span class="verse" id="v' + n + '"><sup>' + n + '</sup>' + marker + ' ' + linkifyVerseText(txt, book.name, +chapter, +n) + '</span> ';
      });
      var html = '<a class="back-link" href="#/library">&larr; Library</a><h2>' + esc(book.name) + " " + esc(chapter) + "</h2><div class='post-body'>" +
        "<p class='page-intro'>King James Version &middot; " + esc(book.testament === "Old" ? "Old Testament" : "New Testament") + "</p>";
      html += "<p>";
      if (prev) html += "<a class='btn' href='#/bible/" + slug + "/" + prev + "'>&larr; Chapter " + prev + "</a> ";
      html += "<a class='btn' href='#/bible/" + slug + "'>All chapters</a>";
      if (next) html += " <a class='btn' href='#/bible/" + slug + "/" + next + "'>Chapter " + next + " &rarr;</a>";
      html += "</p>";
      html += "<p>Also read this passage on BibleGateway: " +
        "<a href='https://www.biblegateway.com/passage/?search=" + encodeURIComponent(book.name + " " + chapter) + "&version=NIV' target='_blank' rel='noopener'>NIV</a> &middot; " +
        "<a href='https://www.biblegateway.com/passage/?search=" + encodeURIComponent(book.name + " " + chapter) + "&version=ESV' target='_blank' rel='noopener'>ESV</a></p>";
      html += "<div class='bible-verses'>" + paras.map(function (p) { return "<p>" + p + "</p>"; }).join("") + "</div>";
      html += '<div id="verseStudy"></div>';
      var arts = articlesForChapter(book.name, +chapter);
      if (arts.length) {
        html += "<h3>Articles about this chapter</h3><div class='card-grid'>" + arts.map(function (a) {
          return "<a class='card' href='#/" + a.c.id + "/" + a.idx + "'><h3>" + esc(val(a.row, a.c.primary)) + "</h3><p class='meta'>" + esc(a.c.label) + "</p></a>";
        }).join("") + "</div>";
      }
      var xrefs = crossRefsForChapter(book.name, +chapter);
      if (xrefs.length) {
        html += "<h3>Cross references</h3><p class='page-intro'>Other passages the site's articles cite alongside this chapter.</p><p>" +
          xrefs.map(function (r) {
            return "<a href='#/bible/" + r.slug + "/" + r.chapter + "'>" + esc(r.name) + " " + r.chapter + "</a>";
          }).join(" &middot; ") + "</p>";
      }
      var noteCards = function (list, L) {
        return "<div class='card-grid'>" + list.map(function (a) {
          var href = a.href || ("#/" + a.c.id + "/" + a.idx);
          var thumb = "";
          if (L && L.geo) {
            var mapIds = splitList(val(a.row, "Maps"));
            for (var mi = 0; mi < mapIds.length; mi++) {
              var m = typeof maps !== "undefined" ? maps[mapIds[mi]] : null;
              if (m) { thumb = '<img class="geo-thumb" src="' + esc(m.file) + '" alt="' + esc(m.title) + '">'; break; }
            }
          }
          var title = a.c.id === "blog" ? postTitle(a.row) : val(a.row, a.c.primary);
          return "<a class='card' href='" + href + "'>" + thumb + "<h3>" + esc(title) + "</h3><p class='meta'>" + esc(a.c.label) + "</p></a>";
        }).join("") + "</div>";
      };
      STUDY_LAYERS.forEach(function (L) {
        var list = notesForChapter(book.name, +chapter, L.colls);
        L.textColls.forEach(function (id) { list = list.concat(notesForChapterText(book.name, +chapter, id)); });
        if (L.posts) list = list.concat(notesForChapterPosts(book.name, +chapter));
        html += '<details class="study-section"><summary>' + L.title + (list.length ? ' (' + list.length + ')' : '') + '</summary><div class="study-body">' +
          (list.length ? (L.intro ? '<p class="page-intro">' + L.intro + '</p>' : '') + noteCards(list, L) : '<p>' + L.empty + '</p>') + '</div></details>';
      });
      html += "</div>";
      app.innerHTML = html;
      mountListenButton(function () {
        var spoken = book.name + " " + chapter + ". ";
        Object.keys(verses).sort(function (a, b) { return +a - +b; }).forEach(function (n) {
          var t = verses[n];
          if (t.indexOf("# ") === 0) t = t.slice(2);
          spoken += t + " ";
        });
        return spoken;
      });
      app.querySelectorAll(".verse-note").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var vn = +btn.getAttribute("data-v");
          var panel = document.getElementById("verseStudy");
          if (!panel) return;
          var group = function (title, list) {
            if (!list.length) return "";
            return "<h4>" + title + "</h4><ul>" + list.map(function (x) {
              var href = x.href || ("#/" + x.c.id + "/" + x.idx);
              var t = x.c.id === "blog" ? postTitle(x.row) : val(x.row, x.c.primary);
              return "<li><a href='" + href + "'>" + esc(t) + "</a> <span class='meta'>" + esc(x.c.label) + "</span></li>";
            }).join("") + "</ul>";
          };
          var groups = "";
          STUDY_LAYERS.forEach(function (L) {
            var list = notesForVerse(book.name, +chapter, vn, L.colls);
            if (L.posts) list = list.concat(notesForVersePosts(book.name, +chapter, vn));
            groups += group(L.panel, list);
          });
          panel.innerHTML = '<details class="study-section" open><summary>Study notes for ' + esc(book.name) + ' ' + chapter + ':' + vn + '</summary><div class="study-body">' + groups + '</div></details>';
          panel.scrollIntoView();
        });
      });
      var v = params && params.get ? params.get("v") : null;
      if (v) { var el = document.getElementById("v" + v); if (el) el.scrollIntoView(); }
      else window.scrollTo(0, 0);
    }).catch(function () {
      app.innerHTML = "<h2>" + esc(book.name) + " " + esc(chapter) + "</h2><p class='empty'>This chapter could not be loaded. Please try again.</p>";
    });
  }
  /* ---------- terms, privacy, FAQ ---------- */
  /* These pages are written in code, like the About page — they are not
     Decap-editable. Wording changes go through chat. */

  var VERIF_MEANING = {
    "Verified": "Checked against the sources listed below. Its core claims — identification, dates, and cited passages — were matched to a scholarly or primary source.",
    "Awaiting Review": "Not yet checked against scholarly sources. Treat its claims as provisional until this entry is reviewed.",
    "Scholarly Debate": "Scholars disagree about a key claim in this entry. The entry text states the disagreement; read it as contested, not settled."
  };
  function verificationBox(row) {
    var status = val(row, "VerificationStatus") || "Awaiting Review";
    var cls = status === "Verified" ? "fulfilled" : (status === "Scholarly Debate" ? "debated" : "future");
    var html = '<div class="verif-box"><span class="badge ' + cls + '">' + esc(status) + '</span> ' +
      '<span class="verif-meaning">' + esc(VERIF_MEANING[status] || VERIF_MEANING["Awaiting Review"]) + '</span> ' +
      '<a href="#/verification">About verification</a>';
    var src = val(row, "Sources");
    if (src) html += '<div class="verif-sources"><strong>Sources:</strong> ' + renderValue("Sources", src) + '</div>';
    var rev = val(row, "LastReviewed");
    html += '<div class="verif-reviewed">Last reviewed: ' + (rev ? esc(rev) : 'not yet reviewed') + '</div>';
    return html + '</div>';
  }
  function viewVerification() {
    var html = "<h2>Source Verification</h2><div class='post-body'>" +
      "<p class='page-intro'>Every factual entry on this site carries a verification status. Nothing here is marked verified by default — a status is earned by checking the entry against a traceable source.</p>" +
      "<h3>The three statuses</h3>" +
      "<p><span class='badge fulfilled'>Verified</span> — the entry's core claims (identification, dates, cited passages) were checked against a scholarly or primary source, and that source is listed on the entry page.</p>" +
      "<p><span class='badge future'>Awaiting Review</span> — the entry has not yet been checked against scholarly sources. This is the default for all new and unreviewed entries. It does not mean the entry is wrong; it means its claims should still be treated as provisional.</p>" +
      "<p><span class='badge debated'>Scholarly Debate</span> — scholars disagree about a key claim in the entry. The entry itself states the disagreement, so readers can see what is contested rather than settled.</p>" +
      "<h3>What counts as a source</h3>" +
      "<p>Sources are ranked. First: primary sources and official records — the biblical text itself, the Discoveries in the Judaean Desert (DJD) volumes, museum and archive catalogues such as the Israel Antiquities Authority's Leon Levy Dead Sea Scrolls Digital Library, and excavation reports. Second: peer-reviewed scholarship and recognised academic institutions. Third: reference works, used only as cross-checks, never as the sole basis for a Verified status.</p>" +
      "<h3>What the statuses distinguish</h3>" +
      "<p>Established evidence (an inscription, a manuscript, a dated artefact) is not the same as a scholarly interpretation of it, and neither is the same as a theological conclusion drawn from Scripture. Entries keep those apart: evidence is stated as evidence, interpretations are attributed, disputed points are flagged Scholarly Debate, and theological reflections are presented as reflections, not as historical proof.</p>" +
      "<h3>Nothing invented, nothing auto-verified</h3>" +
      "<p>No discovery, date, biblical reference, manuscript identification, or citation is invented to fill a gap. Where adequate sources have not been found, the field stays blank and the entry stays Awaiting Review. Content drafted with AI assistance is never automatically marked verified — it earns Verified only after a source check, like any other entry.</p>" +
      "<h3>Coverage today</h3>" +
      "<p>Of 25,495 database entries, 24 are Verified, 6 are Scholarly Debate, and 25,465 are Awaiting Review. The Verified entries are the Dead Sea Scrolls manuscripts audited field by field against DJD, Tov, and Ulrich in October 2026. The debated entries are the three manuscripts whose identification, dating, or provenance scholars dispute, and the three archaeological finds classed as Disputed evidence. Review continues entry by entry, and a status changes whenever new evidence or a correction warrants it.</p>" +
      "<p>Browse the lists: <a href='#/manuscripts'>Manuscripts</a> &middot; <a href='#/finds'>Ancient Discoveries</a></p>" +
      "<h3>Corrections</h3>" +
      "<p>Entries can be corrected and updated at any time. Corrections go through the site editor or through the site owner, and a corrected entry keeps its sources and review date visible so readers can see what changed and when it was last checked.</p>" +
      "<h3>What is not status-tagged</h3>" +
      "<p>The Bible reader text is the primary source itself, so it carries no status. Blog posts are study writing rather than database entries, and their Scripture references link into the reader for checking. Store products and gallery pieces are products and artwork, not factual claims.</p>" +
      "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewTerms() {
    var html = "<h2>Terms &amp; Conditions</h2><div class='post-body'>" +
      "<p class='page-intro'>Last updated: November 12, 2026.</p>" +
      "<h3>About this site</h3>" +
      "<p>Hope Anchored in Christ is an independent Bible study ministry website, run by Lorraine Cole. By using this site, you agree to these terms. If you do not agree, please do not use the site.</p>" +
      "<h3>What this site is for</h3>" +
      "<p>Everything here is offered freely for Bible study, encouragement, and learning. The content is prepared carefully, but it is study material, not pastoral counseling, and not medical, legal, or financial advice.</p>" +
      "<h3>Using the content</h3>" +
      "<p>You are welcome to read everything on the site, share links to any page, and quote brief passages with credit to Hope Anchored in Christ. Please do not republish whole articles, copy the artwork, or present the site's content as your own. The King James Bible text in the Bible reader is in the public domain; other Bible translations are not reproduced here — the reader links to them on BibleGateway, where they are licensed.</p>" +
      "<h3>Buying from the Store</h3>" +
      "<p>Physical goods in the Store are sold by Hope Anchored in Christ through our own checkout on this site. Payment is processed securely by Stripe, and orders are printed and shipped for us by our print partner, Printify. You are buying from Hope Anchored in Christ — not from Stripe or Printify — and these terms, together with our <a href='#/store-policies'>Store Policies</a>, govern your order.</p>" +
      "<p>Prices are shown in US dollars and are the prices at the time you place your order. Shipping is quoted live at checkout. When you place an order, you are offering to buy; we accept your order when your payment succeeds and we send your receipt. We may cancel an order before it goes into production — for example, if an item becomes unavailable or a price was shown in error — and refund you in full.</p>" +
      "<p>Your card details go directly to Stripe and are never seen or stored by this site. Items are made to order, so production and delivery take time; tracking is emailed when your order ships. Delivery estimates are estimates, not guarantees. Cancellations, returns, and refunds are covered in our <a href='#/store-policies'>Store Policies</a>.</p>" +
      "<p>Sales tax is not currently added at checkout.</p>" +
      "<h3>Giving</h3>" +
      "<p>When donations are offered, giving happens through the giving provider linked on the Give page, and donations are governed by that provider's own terms.</p>" +
      "<h3>Links to other sites</h3>" +
      "<p>This site links to outside websites, including BibleGateway and any future store or giving providers. We are not responsible for the content, policies, or practices of those sites.</p>" +
      "<h3>No warranties</h3>" +
      "<p>This site is provided as-is. We do not guarantee that it will always be available or free of errors, and we are not liable for any loss arising from your use of it. Nothing in these terms limits any rights you have under consumer law that cannot be limited by agreement.</p>" +
      "<h3>Changes to these terms</h3>" +
      "<p>These terms may be updated from time to time. Continued use of the site after an update means you accept the updated terms.</p>" +
      "<p>Questions about these terms or about an order: email <a href='mailto:Hopeanchoredinchrist@gmail.com'>Hopeanchoredinchrist@gmail.com</a>.</p>" +
      "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewPrivacy() {
    var html = "<h2>Privacy Policy</h2><div class='post-body'>" +
      "<p class='page-intro'>Last updated: November 12, 2026. The short version: reading this site collects nothing from you directly. Ordering from the Store collects only what is needed to take your payment and deliver your order.</p>" +
      "<h3>Reading the site</h3>" +
      "<p>There is no sign-up, no comment form, and no newsletter on this site, so reading it does not ask for your name, email address, or any other information. The site sets no tracking cookies. The only thing stored in your browser is a display preference — whether you chose the dark or light view.</p>" +
      "<h3>What we collect when you order</h3>" +
      "<p>When you place an order in the Store, we collect your name, email address, shipping address, phone number if you give one, and the details of your order. We use this to process your payment, print and ship your order, send your receipt and tracking, and answer questions about your order.</p>" +
      "<h3>Who receives your order information</h3>" +
      "<p>Your payment is processed by Stripe. Your card details go directly to Stripe and are never stored on this site. Your name, shipping address, and order details are shared with Printify and the print provider that makes and ships your order, so they can fulfil it. We do not sell your information, and we do not share it for advertising.</p>" +
      "<h3>How long we keep it</h3>" +
      "<p>We keep order information for as long as needed to fulfil your order, handle any return or question about it, and meet tax and accounting record-keeping requirements.</p>" +
      "<h3>Your choices</h3>" +
      "<p>You can ask for a copy of the order information we hold about you, or ask us to delete it, by emailing <a href='mailto:Hopeanchoredinchrist@gmail.com'>Hopeanchoredinchrist@gmail.com</a>. Some records, such as payment records needed for tax and accounting, cannot be deleted while they are legally required to be kept.</p>" +
      "<h3>What happens automatically</h3>" +
      "<p>This site is hosted on GitHub Pages. Like most web hosts, GitHub may collect standard server logs when you visit (such as your IP address, browser type, and the pages you view) under GitHub's own privacy statement. The blog list is loaded from GitHub's public system, which also involves a request to GitHub when you open the blog. The editor sign-in tool (Netlify Identity) loads on the site so the site's editor can sign in; it only handles sign-in details when someone actually signs in as an editor — ordinary readers are never signed in.</p>" +
      "<h3>No analytics or advertising</h3>" +
      "<p>We do not currently run analytics, advertising, or third-party trackers on this site.</p>" +
      "<h3>Links to other sites</h3>" +
      "<p>Clicking a link to another site — such as BibleGateway, a store, or a giving provider — takes you under that site's privacy policy, not this one.</p>" +
      "<h3>Children</h3>" +
      "<p>Reading this site collects no information from anyone, including children. The Store is intended for adults; if you are under 18, please have a parent or guardian place any order.</p>" +
      "<h3>Changes to this policy</h3>" +
      "<p>This policy may be updated from time to time. The date at the top shows when it was last updated. Questions about your information or an order: email <a href='mailto:Hopeanchoredinchrist@gmail.com'>Hopeanchoredinchrist@gmail.com</a>.</p>" +
      "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewStorePolicies() {
    var html = "<h2>Store Policies</h2><div class='post-body'>" +
      "<p class='page-intro'>Last updated: November 12, 2026. These policies cover orders placed through the Store on this site. They sit alongside our <a href='#/terms'>Terms &amp; Conditions</a>.</p>" +
      "<h3>How ordering works</h3>" +
      "<p>Every physical item is printed on demand, made just for you — nothing is mass-produced or warehoused. When you order, you are buying from Hope Anchored in Christ. Your payment is processed securely by Stripe, and your order is printed and shipped for us by our print partner, Printify. You will receive a receipt by email, and tracking information when your order ships.</p>" +
      "<h3>Prices and payment</h3>" +
      "<p>Prices are shown in US dollars. Shipping is quoted live at checkout, based on your address and the items in your order. Sales tax is not currently added at checkout. We accept the card payment methods shown at checkout, processed by Stripe. Your card details go directly to Stripe and are never stored on this site.</p>" +
      "<h3>Shipping</h3>" +
      "<p>Items are printed after you order, so please allow a few business days for production before your order ships. Standard shipping is used for all orders. Delivery times are estimates and are not guaranteed. If your order has not arrived within the estimated time, email us and we will look into it.</p>" +
      "<h3>Changing or cancelling an order</h3>" +
      "<p>If you need to change or cancel an order, email us as soon as possible at <a href='mailto:Hopeanchoredinchrist@gmail.com'>Hopeanchoredinchrist@gmail.com</a>, quoting your order number from your receipt. Orders can be changed or cancelled free of charge any time before they go into production. Once production has started, an order cannot be changed or cancelled.</p>" +
      "<h3>Returns and refunds</h3>" +
      "<p>If your order arrives damaged, defective, or wrong, please email us within 30 days of delivery, with a photo if you can. We will reprint the item or give you a full refund — your choice.</p>" +
      "<p>Because every item is printed just for you, we cannot accept returns or offer refunds where you ordered the wrong size, colour, or item, or where you have changed your mind. Please check the size and colour carefully before ordering. If you are unsure about a size, email us before you order and we will help.</p>" +
      "<p>Refunds are issued in full to your original payment method. Please allow 5-10 business days for your bank to show the refund.</p>" +
      "<p>To request a return or refund, email <a href='mailto:Hopeanchoredinchrist@gmail.com'>Hopeanchoredinchrist@gmail.com</a> with your order number and, for a damaged or defective item, a photo.</p>" +
      "<h3>Digital items</h3>" +
      "<p>When digital items are offered, they are delivered by download. Digital items are non-refundable once downloaded, except where the file itself is defective.</p>" +
      "<h3>Contact</h3>" +
      "<p>For any question about an order, shipping, a return, or a refund, email <a href='mailto:Hopeanchoredinchrist@gmail.com'>Hopeanchoredinchrist@gmail.com</a>, quoting your order number where you have one.</p>" +
      "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewFaq() {
    var faqs = [
      ["What is Hope Anchored in Christ?", "An independent Bible study blog built around Hebrews 6:19 — \u201CWe have this hope as an anchor for the soul, firm and secure.\u201D It offers Bible studies, articles, and reference collections to help readers know Scripture and hold fast to hope in Christ."],
      ["What Bible translation does the Bible reader use?", "The on-site reader uses the King James Version, which is in the public domain, so the full text can live here freely. The NIV and ESV are copyrighted, so every chapter page also links to the same passage on BibleGateway in NIV and ESV."],
      ["Is everything on the site free?", "Reading is free — every article, study, and collection on this site is free to read. The Store sells physical goods through our own checkout, and any future paid courses will be clearly marked. Buying is always separate from the free reading."],
      ["How do the links inside the Bible text work?", "Names in the Bible text link to the site's own articles: tap a person, place, or event and you land on that article. Below each chapter, \u201CArticles about this chapter\u201D lists questions, word studies, topics, and other entries that point at that chapter."],
      ["Can I share or reprint something from the site?", "Please do share links to any page. You may also quote brief passages with credit to Hope Anchored in Christ. Whole articles and the artwork should not be republished without permission."],
      ["How can I support the ministry?", "The Store page lists products — every purchase supports the ministry — and the Give page explains giving. Giving links will be added when they are ready."],
      ["What if my order arrives damaged or wrong?", "Email us within 30 days of delivery, with a photo if you can. We will reprint the item or give you a full refund — your choice. Full details are in our Store Policies."],
      ["Can I cancel or change my order?", "Yes, free of charge, any time before the order goes into production. Email us as soon as possible with your order number. Once production has started, an order cannot be changed or cancelled."],
      ["Do you have social media or a podcast?", "Not yet. The Connect page will list them as soon as they launch."],
      ["Can I suggest a topic or ask a question?", "For questions about an order, email Hopeanchoredinchrist@gmail.com. For topic suggestions, there is no contact form on the site right now — contact options will come with the social pages on the Connect page."],
      ["Where do the maps and artwork come from?", "The Bible maps are public-domain maps from 1888. The artwork, including the banner and collection tiles, is made by Lorraine herself — no stock photos are used."],
      ["Is this site connected to a church or denomination?", "No. It is an independent, Bible-centered ministry, not affiliated with a particular church or denomination."],
      ["Is there an app?", "There is no app. The site works in any browser on a phone, tablet, or computer, and you can add it to your home screen for app-like access."]
    ];
    var html = "<h2>Frequently Asked Questions</h2><div class='post-body'>" +
      faqs.map(function (f) { return "<h3>" + esc(f[0]) + "</h3><p>" + esc(f[1]) + "</p>"; }).join("") +
      "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewAbout() {
    var total = COLLECTIONS.reduce(function (sum, c) { return sum + (data[c.id] || []).length; }, 0);
    app.innerHTML = "<h2>About</h2><div class='post-body about-page'>" +
      "<figure class='about-photo-frame'><img class='about-photo' src='assets/about-photo.jpg' alt='Lorraine and her husband outdoors'></figure>" +
      '<div class="verse-band">&ldquo;We have this hope as an anchor for the soul, firm and secure.&rdquo; &mdash; Hebrews 6:19</div>' +
      "<h3>Our Story</h3>" +
      "<p class='about-lead'>Our story begins with two very different but deeply meaningful paths that God wove together for a purpose bigger than ourselves. " +
      "I was raised by my grandmother, a strong, faithful woman who stepped in when both my parents — due to mental illness and " +
      "instability — were unable to care for me. Though she had already faced the pain of divorce and thought her season of raising " +
      "children had ended, she took on the enormous responsibility of raising her grandchild with unwavering love and dedication.</p>" +
      "<p>My upbringing was sheltered in many ways — we lived simply, my social world was small, and many of the opportunities other " +
      "kids had were not part of my childhood. But I look back not with bitterness or regret, but with a heart full of gratitude. " +
      "I see now that God was using those years to shape me. My grandmother gave me the gift of faith, a love for learning, and a hunger " +
      "for truth. I spent much of that quiet time diving into books, Scripture, art, science, history, and apologetics. I was given time, " +
      "and I used it to sharpen my mind and my heart. That time wasn't wasted — it was an investment I now pour into this blog, hoping " +
      "to encourage others, just as my grandmother encouraged me.</p>" +
      "<p>My husband's story is a beautiful complement to mine. He was raised in the church, surrounded by a family who loved the Lord, " +
      "and his love for Christ was planted early. Like me, he also grew up sheltered — protected from many of the world's influences, " +
      "raised with strong values, and taught to keep God at the center of life. This is one area where we deeply connected. We both " +
      "understood what it was like to grow up outside the mainstream, with fewer social experiences but a richer focus on faith, family, " +
      "and personal growth. While others may have seen our sheltered upbringings as limitations, we both came to see them as blessings — " +
      "foundations that protected and prepared us for a purpose greater than ourselves.</p>" +
      "<p>From a young age, music became one of his greatest passions — especially the guitar. While he didn't sing, he found joy and " +
      "worship through playing, using music as a quiet, personal way to connect with God and process life. His journey, like mine, hasn't " +
      "been without its struggles, but through each season, his faith has grown stronger. Together, we've come to see that our experiences — " +
      "though different in some ways — were both orchestrated by God to prepare us for this very purpose: to share His truth, love, and " +
      "beauty with others. Whether it's through writing, photography, art, or music, our desire is to point people back to the One who " +
      "anchors us through every storm: Christ. This blog, Hope Anchored in Christ, is a reflection of all we've learned, all we continue " +
      "to discover, and all the hope we hold onto as we live, create, and serve together.</p>" +
      "<h3>What you will find on this blog</h3>" +
      "<p>Hope Anchored in Christ is a place where faith meets thoughtful reflection, and where deep questions are met with biblical truth " +
      "and grace. This blog is built to encourage, challenge, and equip you in your walk with Christ by exploring the richness of Scripture " +
      "and the world around us. Whether you're seeking spiritual growth, biblical answers, or simply a deeper understanding of God's truth " +
      "in a complex world, there's something here for you.</p>" +
      "<p>Here you'll find a variety of content including blog posts, devotionals, Bible studies, and scripture reflections that draw you " +
      "into a deeper relationship with God. We offer apologetics resources to help defend the faith with gentleness and respect, and explore " +
      "theology in an approachable and meaningful way. You'll also find thoughtful questions and answers, free and paid courses, quizzes and " +
      "reflections on how Christian truth interacts with history, culture, science, philosophy, psychology, and art. Each topic is approached " +
      "with the goal of encouraging truth-seeking, grounded faith, and thoughtful living. Whether you're new in your walk or have been on the " +
      "journey for years, this space is for those hungry to grow in truth and hope — anchored firmly in Christ.</p>" +
      '<div class="stats">' +
      '<div class="stat"><strong>' + COLLECTIONS.length + "</strong><span>collections</span></div>" +
      '<div class="stat"><strong>' + total + "</strong><span>entries</span></div>" +
      '<div class="stat"><strong>' + (data.books || []).length + "</strong><span>books of the Bible</span></div>" +
      '<div class="stat"><strong>' + quizGroups().length + "</strong><span>quizzes</span></div></div>" +
      '<div class="about-actions"><a class="btn" href="#/library">Explore the Library</a><a class="btn" href="#/blog">Visit the blog</a></div>' +
      "<h3>The meaning behind our name</h3>" +
      "<p>The name Hope Anchored in Christ comes from a deep place in both of our hearts and stories. Life has brought storms, heartache, " +
      "questions, and seasons of waiting — but through it all, one thing has remained constant: the hope we have in Jesus. It's not a shallow " +
      "hope or wishful thinking. It's a confident assurance grounded in who Christ is, what He has done, and what He promises still to do. " +
      "Just as an anchor holds a ship steady in the wind and waves, Christ holds our souls firm and secure, no matter what comes. " +
      "The inspiration comes directly from Hebrews 6:19, which says, &ldquo;We have this hope as an anchor for the soul, firm and secure.&rdquo; " +
      "That verse spoke to our hearts and became a foundation for everything we want to share through this blog.</p>" +
      "<p>We arrived at the name Hope Anchored in Christ because it captures both our personal testimony and our mission. From my sheltered " +
      "but spiritually rich upbringing with my grandmother to my husband's early life in the church and passion for music, we both experienced " +
      "seasons where we had to learn to trust God in the unknown. We realized that no matter our background, struggles, or questions, the only " +
      "unshakable anchor we have is Jesus. As we began creating this blog, we wanted a name that would reflect not just our content, but our " +
      "purpose: to encourage others to place their hope where it won't be moved — in Christ alone. Every part of this blog is shaped by that truth.</p>" +
      "<h3>Why We Started This Blog</h3>" +
      "<p>We started Hope Anchored in Christ because we've seen a growing need for deeper, more thoughtful conversations about faith — the kind " +
      "that aren't afraid to wrestle with hard questions or dive beneath the surface. So many people today, especially young adults and teens, " +
      "are walking away from Christianity. And not necessarily because they hate God or don't care, but because they had real, difficult questions — " +
      "and the answers they found outside the faith seemed more satisfying, more thoughtful, or simply more honest than what they heard in church. " +
      "That broke our hearts.</p>" +
      "<p>We believe the Christian faith is not only true but also intellectually and spiritually satisfying. God is not afraid of our questions — " +
      "and neither are we. This blog was born from our desire to help others dig deeper, to find solid, biblically sound answers, and to see that " +
      "hope in Christ is not blind — it's anchored. We want to create a space that brings together faith and reason, where people can explore " +
      "theology, Scripture, apologetics, philosophy, science, culture, history, and more — all through a lens grounded in God's Word. Our hope is " +
      "that this blog can be a light to those who are searching, doubting, or growing, and a reminder that the Christian faith is strong enough " +
      "to hold the weight of real life, real questions, and real hope.</p>" +
      "<p>If this ministry has blessed you and you'd like to help keep it going, visit our <a href=\"#/give\">Give page</a>.</p></div>";
    window.scrollTo(0, 0);
  }
  function viewSearch(params) {
    var q = (params.get("q") || "").trim().toLowerCase();
    var html = "<h2>Search results</h2>";
    if (!q) { html += '<p class="empty">Type something in the search box above.</p>'; app.innerHTML = html; return; }
    html += "<p class='page-intro'>Results for &ldquo;" + esc(params.get("q")) + "&rdquo;</p>";
    var any = false;
    COLLECTIONS.forEach(function (c) {
      var hits = (data[c.id] || []).map(function (r, i) { return { row: r, idx: i }; }).filter(function (item) {
        return Object.keys(item.row).some(function (k) { return val(item.row, k).toLowerCase().indexOf(q) !== -1; });
      });
      if (!hits.length) return;
      any = true;
      html += "<h3>" + esc(c.label) + " (" + hits.length + ")</h3><div class='card-grid'>" +
        hits.slice(0, 8).map(function (item) {
          if (c.id === "quizzes") {
            return '<a class="card" href="#/quizzes/play/' + encodeURIComponent(val(item.row, "Quiz")) + '"><h3>' +
              esc(val(item.row, "Quiz")) + "</h3><p class='snippet'>" + esc(val(item.row, "Question")) + "</p></a>";
          }
          return cardFor(c, item.row, item.idx);
        }).join("") + "</div>";
      if (hits.length > 8) html += "<p><a href='#/" + c.id + "?q=" + encodeURIComponent(params.get("q")) +
        "'>See all " + hits.length + " in " + esc(c.label) + " &rarr;</a></p>";
    });
    if (!any) html += '<p class="empty">No results found. Try another word.</p>';
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function renderMarkdown(src) {
    var lines = src.replace(/\r\n/g, "\n").split("\n");
    var out = [], i = 0;
    function inline(t) {
      var h = esc(t);
      h = h.replace(/\\\./g, ".");
      h = h.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">');
      h = h.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
      h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      h = h.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      return h;
    }
    function isTableStart(idx) {
      if (idx + 1 >= lines.length) return false;
      if (!/^\s*\|/.test(lines[idx])) return false;
      return /^\s*\|[\s:|\-]+\|\s*$/.test(lines[idx + 1]) && /-/.test(lines[idx + 1]);
    }
    function splitRow(row) {
      return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(function (c) { return c.trim(); });
    }
    while (i < lines.length) {
      var line = lines[i];
      if (/^#{1,3}\s/.test(line)) {
        var level = line.match(/^#+/)[0].length;
        out.push("<h" + (level + 1) + ">" + inline(line.replace(/^#+\s*/, "")) + "</h" + (level + 1) + ">");
        i++;
      } else if (/^\s*---\s*$/.test(line)) {
        out.push("<hr>"); i++;
      } else if (/^\s*>\s?/.test(line)) {
        var quote = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) { quote.push(lines[i].replace(/^\s*>\s?/, "")); i++; }
        out.push("<blockquote><p>" + inline(quote.join(" ")) + "</p></blockquote>");
      } else if (/^\s*[-*]\s+/.test(line)) {
        var items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, "")); i++; }
        out.push("<ul>" + items.map(function (t) { return "<li>" + inline(t) + "</li>"; }).join("") + "</ul>");
      } else if (line.trim() === "") {
        i++;
      } else if (isTableStart(i)) {
        var head = splitRow(lines[i]); i += 2;
        var body = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { body.push(splitRow(lines[i])); i++; }
        var thead = "<thead><tr>" + head.map(function (c) { return "<th>" + inline(c) + "</th>"; }).join("") + "</tr></thead>";
        var tbody = "<tbody>" + body.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
        out.push('<div class="study-table"><table>' + thead + tbody + "</table></div>");
      } else if (/^\s*\d+\\?\.\s+/.test(line)) {
        var items = [];
        while (i < lines.length && /^\s*\d+\\?\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\\?\.\s+/, "")); i++; }
        out.push("<ol>" + items.map(function (t) { return "<li>" + inline(t) + "</li>"; }).join("") + "</ol>");
      } else {
        var para = [];
        while (i < lines.length && lines[i].trim() !== "" && !/^#{1,3}\s/.test(lines[i]) &&
               !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*>\s?/.test(lines[i]) && !/^\s*---\s*$/.test(lines[i]) &&
               !isTableStart(i) && !/^\s*\d+\\?\.\s+/.test(lines[i])) {
          para.push(lines[i]); i++;
        }
        out.push("<p>" + inline(para.join(" ")) + "</p>");
      }
    }
    return out.join("\n");
  }

  /* ---------- Examine the Evidence (Objections & Answers) ----------
     App-only views (no static pages, no sitemap change), same pattern
     as storybook/atlas/lookup. The walkthrough teaches reasoning: the
     objection is stated fairly first, then the passages, then related
     evidence, then both sides at their strongest, and only then the
     site's conclusion. Nothing is invented here — related material
     comes only from fields already on the entries, and a slot with no
     related material says so honestly. Step 4 quotes the reply rather
     than paraphrasing it, so no new claims are introduced. ---------- */
  function examineRelatedSlot(row, field, labelText) {
    var v = val(row, field);
    if (isEmpty(v)) return "<h4>" + esc(labelText) + "</h4><p>No related entry on this point yet.</p>";
    return "<h4>" + esc(labelText) + "</h4><p>" + renderValue(field, v) + "</p>";
  }
  function examineFirstParagraph(response) {
    var paras = String(response).split(/\n\s*\n/).filter(function (p) { return p.trim() !== ""; });
    if (!paras.length) return "";
    var para = paras[0];
    return "<p>" + linkifyUrls(linkifyScriptureProse(para)).replace(/\n/g, "<br>") + "</p>";
  }
  function viewExamineLanding() {
    var rows = data.objections || [];
    var html = '<a class="back-link" href="#/objections">&larr; Objections &amp; Answers</a>';
    html += "<h2>Examine the Evidence</h2>";
    html += "<p class='page-intro'>Pick an objection and work through it step by step: the objection at its strongest, the passages it rests on, the evidence and context, the competing arguments, and only then the conclusion. The point is to learn how to weigh each step for yourself — not simply to accept the ending.</p>";
    html += "<p class='page-intro'>Each walkthrough states the objection fairly first, shows what the Bible actually says, brings in related evidence, sets out both sides at their strongest, and ends with where this site lands and why. At every step, ask what would count for or against each side before you move on.</p>";
    if (!rows.length) {
      html += '<p class="empty">No objections to examine yet.</p>';
    } else {
      html += '<div class="card-grid">' + rows.map(function (r, i) {
        var s = val(r, "ObjectionSummary");
        if (s.length > 170) s = s.slice(0, 170).replace(/\s+\S*$/, "") + "…";
        return '<a class="card" href="#/objections/examine/' + i + '">' +
          "<h3>" + esc(val(r, "Objection")) + "</h3>" +
          '<p class="meta">' + esc(val(r, "Worldview")) + "</p>" +
          "<p class='snippet'>" + esc(s) + "</p></a>";
      }).join("") + "</div>";
    }
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewExamineWalkthrough(idx, params) {
    var rows = data.objections || [];
    var row = rows[idx];
    if (!row) return viewExamineLanding();
    var step = parseInt(params.get("step") || "1", 10);
    if (!(step >= 1 && step <= 5)) step = 1;
    var title = val(row, "Objection");
    var stepTitles = ["The objection, stated fairly", "What the Bible actually says", "Evidence and context", "Competing arguments", "Conclusion"];
    var html = '<a class="back-link" href="#/objections/examine">&larr; Back to all objections</a>';
    html += "<h2>Examine the Evidence: " + esc(title) + "</h2>";
    html += "<p class='page-intro'>Step " + step + " of 5 — " + esc(stepTitles[step - 1]) + "</p>";
    if (step === 1) {
      html += "<h3>Step 1 — The objection, stated fairly</h3>";
      html += "<p>Here is the challenge at its strongest, as its own side would state it — not a weakened version. Read it on its own terms before anything answers it.</p>";
      html += "<p><strong>" + esc(title) + "</strong></p>";
      html += "<p>" + esc(val(row, "ObjectionSummary")) + "</p>";
      html += "<p>Objection raised from: <strong>" + esc(val(row, "Worldview")) + "</strong></p>";
    } else if (step === 2) {
      html += "<h3>Step 2 — What the Bible actually says</h3>";
      html += "<p>The passages this question turns on. Each reference opens in the Bible reader, so you can read the passage in its own context rather than taking a quotation on trust.</p>";
      var scr = val(row, "Scripture");
      if (isEmpty(scr)) html += "<p>No passages listed for this objection yet.</p>";
      else html += '<p><span class="related">' + linkifyScriptureRefs(scr) + "</span></p>";
    } else if (step === 3) {
      html += "<h3>Step 3 — Evidence and context</h3>";
      html += "<p>Related material already on this site that bears on the question. Nothing here is new evidence invented for this walkthrough — every link goes to an existing page.</p>";
      html += examineRelatedSlot(row, "RelatedTopics", "Related topics");
      html += examineRelatedSlot(row, "RelatedPeople", "Related people");
      html += examineRelatedSlot(row, "RelatedEvents", "Related events");
      var myTopics = splitList(val(row, "RelatedTopics"));
      var bearing = [];
      (data.apologetics || []).forEach(function (a, ai) {
        var at = splitList(val(a, "RelatedTopics"));
        if (myTopics.some(function (t) { return at.indexOf(t) !== -1; })) bearing.push({ idx: ai, title: val(a, "Argument") });
      });
      if (!bearing.length) {
        html += "<h4>Arguments that bear on this question</h4><p>No related entry on this point yet.</p>";
      } else {
        html += "<h4>Arguments that bear on this question</h4><ul>" + bearing.map(function (b) {
          return '<li><a href="#/apologetics/' + b.idx + '">' + esc(b.title) + "</a></li>";
        }).join("") + "</ul>";
      }
    } else if (step === 4) {
      html += "<h3>Step 4 — Competing arguments</h3>";
      html += "<p>Both sides at their strongest, before any conclusion. Weigh each one — and ask what would count against it — before you move to Step 5.</p>";
      html += "<h4>The case for the objection</h4>";
      html += "<p>" + esc(val(row, "ObjectionSummary")) + "</p>";
      html += "<h4>The case in reply</h4>";
      var resp = val(row, "Response");
      if (isEmpty(resp)) {
        html += "<p>No related entry on this point yet.</p>";
      } else {
        html += "<p><em>The reply in its own words — its opening. The full reply is Step 5.</em></p>";
        html += examineFirstParagraph(resp);
      }
      html += "<h4>How to reason about this</h4>";
      html += "<p>Apply these questions to “" + esc(title) + "” before you decide:</p><ul>" +
        "<li>What does the passage actually say, in its own context — not just the quoted line?</li>" +
        "<li>What is the strongest form of the objection, and what would have to be true for it to hold?</li>" +
        "<li>What would count against each side — what evidence would change your mind either way?</li>" +
        "<li>Are you weighing the strongest version of each side, or the weakest?</li></ul>";
    } else {
      html += "<h3>Step 5 — Conclusion</h3>";
      html += "<p><em>Where this site lands, and why — the site's reasoned position after the steps above. It is not presented as neutral, and not as the only possible reading: it is the conclusion this site reaches from the passages, evidence, and arguments you have just worked through.</em></p>";
      html += renderValue("Response", val(row, "Response"));
      html += "<h4>Go further</h4><ul>";
      html += '<li><a href="#/objections/' + idx + '">Read the full objection page</a></li>';
      if (!isEmpty(val(row, "RelatedTopics"))) html += "<li>Related topics: " + renderValue("RelatedTopics", val(row, "RelatedTopics")) + "</li>";
      if (idx + 1 < rows.length) html += '<li><a href="#/objections/examine/' + (idx + 1) + '">Next objection to examine: ' + esc(val(rows[idx + 1], "Objection")) + "</a></li>";
      else html += '<li><a href="#/objections/examine">Back to all objections</a></li>';
      html += "</ul>";
    }
    var nav = "<p>";
    if (step > 1) nav += '<a class="btn" href="#/objections/examine/' + idx + "?step=" + (step - 1) + '">&larr; Previous step</a> ';
    if (step < 5) nav += '<a class="btn" href="#/objections/examine/' + idx + "?step=" + (step + 1) + '">Next step &rarr;</a>';
    else nav += '<a class="btn" href="#/objections/examine">Back to all objections</a>';
    nav += "</p>";
    html += nav;
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------- router + boot ---------- */
  /* ---------- read aloud (Listen, v229; realistic-voice preference v230) ----------
     Browser-native speechSynthesis: no audio files, no service, no cost,
     no account. Voice: the most human-sounding built-in English voice
     available — Natural / Neural / WaveNet / Premium / Enhanced names
     first, then Google US / UK English, then any en-US / en-GB voice,
     then the browser default voice when it is English; a non-English
     voice is never assigned. The voice is chosen fresh for EVERY
     utterance (not once at mount time) because browsers load voices
     asynchronously and getVoices() often returns empty on first call;
     a voiceschanged listener primes the list so late-loaded voices get
     used by the next chunk. The Listen button is mounted ONLY on reading pages
     (blog post detail, Bible chapter, story detail, storybook page,
     generic entry detail) — never on list, Explore, home, Atlas,
     Genealogy, Timeline, quiz, Store, Give, or Connect pages, because
     those views never call mountListenButton. Long text is split into
     sentence chunks of at most ~200 characters so no browser utterance
     limit cuts a passage off. Navigating stops reading: render() calls
     stopReading() on every route change. If speechSynthesis is
     unavailable, mountListenButton silently mounts nothing. */
  var listenSynth = (typeof window !== "undefined" && window.speechSynthesis) ? window.speechSynthesis : null;
  var listenQueue = [];
  var listenIndex = 0;
  var listenActive = false;
  var listenPaused = false;
  var listenRate = 1;
  var listenEpoch = 0;
  var listenRates = [1, 1.25, 1.5];
  var audioBar = document.getElementById("audioBar");
  var audioStatus = document.getElementById("audioStatus");
  var audioVoiceSelect = document.getElementById("audioVoiceSelect");
  var audioPauseBtn = document.getElementById("audioPauseBtn");
  var audioStopBtn = document.getElementById("audioStopBtn");
  var audioSpeedBtn = document.getElementById("audioSpeedBtn");
  function listenSupported() { return !!listenSynth && typeof SpeechSynthesisUtterance !== "undefined"; }
  function showAudioBar() { if (audioBar) audioBar.hidden = false; }
  function hideAudioBar() { if (audioBar) audioBar.hidden = true; }
  function setAudioStatus(t) { if (audioStatus) audioStatus.textContent = t; }
  function syncAudioButtons() {
    if (audioPauseBtn) {
      audioPauseBtn.textContent = listenPaused ? "▶ Resume" : "⏸ Pause";
      audioPauseBtn.setAttribute("aria-label", listenPaused ? "Resume reading" : "Pause reading");
    }
    if (audioSpeedBtn) audioSpeedBtn.textContent = listenRate + "x";
  }
  function speechClean(text) {
    return String(text)
      .replace(/<[^>]*>/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[#*_`>~]/g, "")
      .replace(/&[a-zA-Z]+;/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function chunkSpeechText(text) {
    var clean = speechClean(text);
    if (!clean) return [];
    var sentences = [], tail = "", consumed = 0;
    var re = /[^.!?]+[.!?]+["'”’)\]]*/g, m;
    while ((m = re.exec(clean)) !== null) sentences.push(m[0]);
    sentences.forEach(function (s) { consumed += s.length; });
    tail = clean.slice(consumed).trim();
    if (tail) sentences.push(tail);
    if (!sentences.length) sentences = [clean];
    var chunks = [], cur = "";
    function push(s) {
      if (cur && cur.length + 1 + s.length > 200) { chunks.push(cur); cur = s; }
      else cur = cur ? cur + " " + s : s;
    }
    sentences.forEach(function (s) {
      s = s.trim();
      if (!s) return;
      if (s.length > 200) {
        s.split(/;\s*|,\s*/).forEach(function (part) {
          part = part.trim();
          if (part) push(part);
        });
      } else push(s);
    });
    if (cur) chunks.push(cur);
    return chunks;
  }
  /* Pick the most human-sounding built-in English voice from a voice
     list, in preference order: (1) an English voice whose name contains
     natural, neural, wavenet, premium, or enhanced — the device's most
     human-sounding voices (e.g. Microsoft Natural, Google natural
     voices) — preferring en-US / en-GB within that tier; (2) Google US
     English / Google UK English; (3) any other en-US or en-GB voice;
     (4) the browser default voice, but only when it is English. A
     non-English voice is never returned, so the caller leaves the
     utterance voice unset (browser default) rather than assigning a
     foreign voice to English text. */
  /* Voice gender: browsers do not label a voice male or female, so gender
     is read from the voice's name tokens (whole words only, so
     "Samantha" never matches "man"). Google's US English voice is
     female-sounding and is treated as female. Names with no gender clue
     return null and fall back to the best US voice below. */
  var FEMALE_VOICE_TOKENS = ["female", "woman", "samantha", "aria", "jenny", "michelle", "emma", "olivia", "ava", "allison", "joana", "zira", "susan", "kate", "serena", "veena", "tessa", "fiona", "moira", "sara", "sarah", "karen", "melina", "luciana", "victoria", "amara", "natasha"];
  var MALE_VOICE_TOKENS = ["male", "man", "alex", "guy", "davis", "ryan", "daniel", "fred", "aaron", "matthew", "james", "david", "mark", "paul", "thomas", "rishi", "jorge", "diego", "john", "robert", "michael", "christopher", "george", "henry", "tom", "ben", "adam", "luke", "owen", "ethan", "jacob", "joseph"];
  function voiceGender(v) {
    var tokens = String(v.name || "").toLowerCase().split(/[^a-z]+/).filter(Boolean);
    var i;
    for (i = 0; i < tokens.length; i++) {
      if (FEMALE_VOICE_TOKENS.indexOf(tokens[i]) !== -1) return "female";
    }
    for (i = 0; i < tokens.length; i++) {
      if (MALE_VOICE_TOKENS.indexOf(tokens[i]) !== -1) return "male";
    }
    if (/google\s+us\s+english/.test(String(v.name || "").toLowerCase())) return "female";
    return null;
  }
  /* Pick one American English voice of the requested gender, most
     book-like first: a Natural/Neural voice, then Google US English,
     then any US voice. If no voice of that gender is found, fall back
     to the best US voice so reading still works. Never a non-US voice:
     when no US voice exists at all, the caller leaves the voice unset
     and sets lang en-US on the utterance. */
  function pickUSVoice(gender) {
    if (!listenSynth || !listenSynth.getVoices) return null;
    var list = [], us = [], matched = [], pool = [], i, v, lang, name, natural;
    try { list = listenSynth.getVoices() || []; } catch (e) { return null; }
    for (i = 0; i < list.length; i++) {
      v = list[i];
      lang = String(v.lang || "").toLowerCase().replace("_", "-");
      if (lang === "en-us") us.push(v);
    }
    for (i = 0; i < us.length; i++) {
      if (voiceGender(us[i]) === gender) matched.push(us[i]);
    }
    pool = matched.length ? matched : us;
    var tier1 = null, tier2 = null, tier3 = null;
    for (i = 0; i < pool.length; i++) {
      v = pool[i];
      name = String(v.name || "").toLowerCase();
      natural = /natural|neural|wavenet|premium|enhanced/.test(name);
      if (natural && !tier1) tier1 = v;
      else if (/google\s+us\s+english/.test(name) && !tier2) tier2 = v;
      else if (!tier3) tier3 = v;
    }
    return tier1 || tier2 || tier3 || null;
  }
  /* Chosen at SPEAK time (called from speakNext for every utterance),
     so voices that load late are picked up by the next chunk. The
     reader's Male/Female choice (saved in localStorage, default
     female) decides which US voice is picked. */
  function listenGender() {
    try {
      var g = localStorage.getItem("listenVoiceGender") || "";
      return (g === "male" || g === "female") ? g : "female";
    } catch (e) { return "female"; }
  }
  function pickBestVoice() {
    return pickUSVoice(listenGender());
  }
  /* The dropdown holds exactly two options (Female / Male voice), so
     syncing it just means showing the saved choice. */
  function syncVoiceSelect() {
    if (audioVoiceSelect) audioVoiceSelect.value = listenGender();
  }
  /* Prime the voice list: some browsers only populate getVoices() after
     the voiceschanged event fires. Selection still happens per utterance,
     so this is a warm-up, not the selection point. */
  if (listenSynth) {
    try {
      var primeListenVoices = function () {
        try { listenSynth.getVoices(); } catch (e) {}
        syncVoiceSelect();
      };
      if (listenSynth.addEventListener) listenSynth.addEventListener("voiceschanged", primeListenVoices);
      else listenSynth.onvoiceschanged = primeListenVoices;
    } catch (e) {}
  }
  function stopReading() {
    listenActive = false;
    listenPaused = false;
    if (listenSynth) { try { listenSynth.cancel(); } catch (e) {} }
    hideAudioBar();
  }
  function speakNext() {
    if (!listenActive || listenPaused) return;
    if (listenIndex >= listenQueue.length) { stopReading(); return; }
    var epoch = listenEpoch, u;
    try { u = new SpeechSynthesisUtterance(listenQueue[listenIndex]); }
    catch (e) { stopReading(); return; }
    var v = pickBestVoice();
    if (v) { u.voice = v; u.lang = v.lang; }
    else u.lang = "en-US";
    u.rate = listenRate;
    var started = false;
    u.onstart = function () {
      started = true;
      if (epoch === listenEpoch && listenActive) setAudioStatus("Reading…");
    };
    u.onend = function () {
      if (epoch !== listenEpoch || !listenActive) return;
      listenIndex++;
      speakNext();
    };
    u.onerror = function () {
      if (epoch !== listenEpoch || !listenActive) return;
      /* Do NOT hide the bar: a silent failure is worse than a visible
         message. The bar stays with Stop to dismiss it. */
      listenActive = false;
      try { listenSynth.cancel(); } catch (e) {}
      setAudioStatus("Reading couldn't start in this browser.");
    };
    try { listenSynth.speak(u); } catch (e) {
      listenActive = false;
      setAudioStatus("Reading couldn't start in this browser.");
      return;
    }
    /* Watchdog: some browsers (notably voiceless headless ones) accept
       speak() yet never fire onstart, onend, or onerror, which used to
       leave the reader stuck with no visible state. If nothing starts
       within 3 seconds, say so instead of hanging silently. */
    setTimeout(function () {
      if (epoch !== listenEpoch || !listenActive || listenPaused || started) return;
      listenActive = false;
      try { listenSynth.cancel(); } catch (e) {}
      setAudioStatus("Reading couldn't start in this browser.");
    }, 3000);
  }
  function startReading(text) {
    if (!listenSupported()) return;
    stopReading();
    listenQueue = chunkSpeechText(text);
    if (!listenQueue.length) return;
    listenIndex = 0;
    listenActive = true;
    listenPaused = false;
    listenEpoch++;
    showAudioBar();
    setAudioStatus("Reading…");
    syncVoiceSelect();
    syncAudioButtons();
    speakNext();
  }
  function toggleListenPause() {
    if (!listenActive || !listenSynth) return;
    try {
      if (listenPaused) { listenSynth.resume(); listenPaused = false; }
      else { listenSynth.pause(); listenPaused = true; }
    } catch (e) {}
    syncAudioButtons();
  }
  function cycleListenSpeed() {
    var i = listenRates.indexOf(listenRate);
    listenRate = listenRates[(i + 1) % listenRates.length];
    syncAudioButtons();
    /* Restart the current chunk at the new rate. The epoch guard makes
       the cancelled utterance's onend/onerror harmless; when paused, the
       rate simply applies to the following chunks on resume. */
    if (listenActive && listenSynth && !listenPaused) {
      listenEpoch++;
      try { listenSynth.cancel(); } catch (e) {}
      speakNext();
    }
  }
  if (audioPauseBtn) audioPauseBtn.addEventListener("click", toggleListenPause);
  if (audioStopBtn) audioStopBtn.addEventListener("click", stopReading);
  if (audioSpeedBtn) audioSpeedBtn.addEventListener("click", cycleListenSpeed);
  if (audioVoiceSelect) audioVoiceSelect.addEventListener("change", function () {
    try { localStorage.setItem("listenVoiceGender", audioVoiceSelect.value); } catch (e) {}
    /* Restart the current chunk at once so she hears the new voice
       immediately instead of waiting for the next chunk or page. */
    if (listenActive && listenSynth && !listenPaused) {
      listenEpoch++;
      try { listenSynth.cancel(); } catch (e) {}
      speakNext();
    }
  });
  function mountListenButton(getText) {
    if (!listenSupported()) return;
    var h2 = app.querySelector("h2");
    if (!h2 || !h2.parentNode) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn listen-btn";
    btn.setAttribute("aria-label", "Listen to this page read aloud");
    btn.textContent = "🔊 Listen";
    btn.addEventListener("click", function () { startReading(getText()); });
    h2.parentNode.insertBefore(btn, h2.nextSibling);
  }
  function detailSpeechText(c, row) {
    if (c.id === "stories") {
      var main = val(row, "Retelling") || val(row, "Summary") || "";
      var disc = val(row, "Discussion") || "";
      return [val(row, c.primary), main, disc].filter(Boolean).join(". ");
    }
    var parts = [val(row, c.primary)];
    Object.keys(row).forEach(function (field) {
      if (SKIP_FIELDS.indexOf(field) !== -1) return;
      if (VERIF_FIELDS.indexOf(field) !== -1) return;
      if (STUDY_FIELDS.indexOf(field) !== -1 || field === "StudyIntroduction") return;
      var v = val(row, field);
      if (isEmpty(v)) return;
      if (field === "Group" && v === "No") return;
      parts.push(label(field) + ": " + v);
    });
    return parts.join(". ");
  }

  /* ---------- The Havenbrook Chronicles (app-only fiction, v243) ----------
     Like Storybook: a custom section, NOT a COLLECTIONS entry — the
     fictional roster never enters the Bible reference totals (the
     verification total stays 25,495) and gets no static pages or sitemap
     entries. Data lives in content/havenbrook.json: series facts,
     families, teams, and the 88 characters (85 human + 3 animal).
     Connection strings resolve to roster characters by stripping
     honorific titles (Dr., Pastor, Mayor, …) and a small alias table;
     anything that does not resolve renders as plain text, never a
     wrong link. */
  var HAVENBROOK_TITLES = ["County Commissioner", "Councilwoman", "Councilman", "Commissioner", "Representative", "Detective", "Professor", "Pastor", "Officer", "Mayor", "Judge", "Captain", "Dr.", "Mrs.", "Mr."];
  var HAVENBROOK_ALIASES = { "Mercer": "Gabriel Mercer", "Benji Cole": 'Benjamin "Benji" Cole', "David Callahan": 'David "Dave" Callahan' };
  function havenbrookChars() { return (havenbrookData && havenbrookData.characters) || []; }
  function havenbrookByNumber(n) {
    var rows = havenbrookChars();
    for (var i = 0; i < rows.length; i++) if (rows[i].number === n) return rows[i];
    return null;
  }
  function havenbrookResolve(name) {
    var t = (name || "").trim(), i, p;
    for (i = 0; i < HAVENBROOK_TITLES.length; i++) {
      p = HAVENBROOK_TITLES[i];
      if (t.indexOf(p + " ") === 0) { t = t.slice(p.length + 1); break; }
    }
    var rows = havenbrookChars();
    for (i = 0; i < rows.length; i++) if (rows[i].name === t) return rows[i];
    if (HAVENBROOK_ALIASES[t]) {
      for (i = 0; i < rows.length; i++) if (rows[i].name === HAVENBROOK_ALIASES[t]) return rows[i];
    }
    return null;
  }
  function havenbrookCharLink(name) {
    var r = havenbrookResolve(name);
    return r ? "<a href='#/havenbrook/characters/" + r.number + "'>" + esc(name) + "</a>" : esc(name);
  }
  function havenbrookFamily(name) {
    var fams = (havenbrookData && havenbrookData.families) || [];
    for (var i = 0; i < fams.length; i++) if (fams[i].name === name) return fams[i];
    return null;
  }
  function havenbrookTeam(name) {
    var teams = (havenbrookData && havenbrookData.teams) || [];
    for (var i = 0; i < teams.length; i++) if (teams[i].name === name) return teams[i];
    return null;
  }
  function havenbrookCard(ch) {
    var meta = [];
    if (ch.age !== null && ch.age !== undefined) meta.push("Age " + ch.age);
    if (ch.family) meta.push(esc(ch.family) + " family");
    if (ch.kind === "animal") meta.push("Animal character");
    var body = '<div><h3>' + esc(ch.name) + '</h3>' +
      '<p class="meta">' + esc(ch.role) + (meta.length ? " &middot; " + meta.join(" &middot; ") : "") + '</p></div>';
    if (ch.thumb) return '<a class="card havenbrook-card" href="#/havenbrook/characters/' + ch.number + '"><img class="havenbrook-thumb" src="' + esc(ch.thumb) + "?v=" + ASSET_V + '" alt="' + esc(ch.name) + '">' + body + '</a>';
    return '<a class="card" href="#/havenbrook/characters/' + ch.number + '">' + body + '</a>';
  }
  function havenbrookMemberLinks(numbers) {
    return numbers.map(function (n) {
      var ch = havenbrookByNumber(n);
      return ch ? '<a href="#/havenbrook/characters/' + ch.number + '">' + esc(ch.name) + '</a>' : "";
    }).filter(Boolean).join(", ");
  }
  function viewHavenbrook() {
    var d = havenbrookData || {};
    var chars = havenbrookChars();
    var humans = chars.filter(function (c) { return c.kind === "human"; }).length;
    var animals = chars.filter(function (c) { return c.kind === "animal"; }).length;
    var html = '<a class="back-link" href="#/">&larr; Home</a><h2>The Havenbrook Chronicles</h2>' +
      "<p class='page-intro'>An original story world in the Adventures in Odyssey tradition — mystery, adventure, and faith in " + esc(d.setting || "Havenbrook, a small fictional Texas town") + ".</p>" +
      "<p class='page-intro'>The stories center on " + esc(d.headquarters || "The Lantern House Research Center & Museum") + ", home of the Gateway — " + esc(d.invention || "a teleportation machine") + "</p>" +
      "<p>" + [["#/havenbrook/characters", "Meet the characters"], ["#/havenbrook/families", "Families"], ["#/havenbrook/teams", "Groups & teams"], ["#/havenbrook/webtoons", "Webtoon stories"]].map(function (l) { return "<a class='btn' href='" + l[0] + "'>" + l[1] + "</a>"; }).join(" ") + "</p>" +
      "<p class='page-intro'>" + chars.length + " characters (" + humans + " people and " + animals + " animals) in " + ((d.families || []).length) + " families and " + ((d.teams || []).length) + " groups &amp; teams.</p>" +
      "<p class='page-intro'>Themes: " + ((d.themes || []).map(function (t) { return esc(t); }).join(", ")) + ".</p>" +
      "<p class='page-intro'>The Havenbrook Chronicles is a work of fiction created for Hope Anchored in Christ. The characters and town are invented; any resemblance to real people is coincidental.</p>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewHavenbrookCharacters(params) {
    var rows = havenbrookChars();
    var fams = (havenbrookData && havenbrookData.families) || [];
    var teams = (havenbrookData && havenbrookData.teams) || [];
    var state = { q: (params.get("q") || ""), family: (params.get("f_Family") || ""), team: (params.get("f_Team") || "") };
    function filtered() {
      var q = state.q.toLowerCase();
      return rows.filter(function (ch) {
        if (state.family && ch.family !== state.family) return false;
        if (state.team && (ch.groups || []).indexOf(state.team) === -1) return false;
        if (q) {
          var hay = [ch.name, ch.role, ch.family || "", ch.description || ""].join(" ").toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });
    }
    function activeCount() { return (state.family ? 1 : 0) + (state.team ? 1 : 0); }
    function renderList() {
      var shown = filtered();
      var wrap = document.getElementById("havenbrookWrap");
      if (!wrap) return;
      var ce = document.getElementById("havenbrookFilterCount");
      if (ce) ce.textContent = shown.length + " characters match";
      var nb = document.getElementById("havenbrookFilterMenuBtn");
      if (nb) nb.textContent = "Filter" + (activeCount() ? " (" + activeCount() + ")" : "");
      if (!shown.length) {
        wrap.innerHTML = '<p class="empty">Nothing matches. Try clearing the search or filters.</p>';
      } else {
        wrap.innerHTML = '<div class="card-grid">' + shown.map(function (ch) { return havenbrookCard(ch); }).join("") + "</div>";
      }
    }
    function syncUrl() {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      if (state.family) p.set("f_Family", state.family);
      if (state.team) p.set("f_Team", state.team);
      var s = p.toString();
      history.replaceState(null, "", "#/havenbrook/characters" + (s ? "?" + s : ""));
    }
    function selectHtml(id, label, values, current) {
      var h = '<label class="filter-field"><span>' + esc(label) + '</span><select id="' + id + '"><option value="">All</option>';
      values.forEach(function (v) {
        h += '<option value="' + esc(v) + '"' + (v === current ? " selected" : "") + ">" + esc(v) + "</option>";
      });
      return h + "</select></label>";
    }
    var html = '<a class="back-link" href="#/havenbrook">&larr; The Havenbrook Chronicles</a><h2>Havenbrook Characters</h2>' +
      "<p class='page-intro'>" + rows.length + " characters. Tap a card to open a character's page.</p>" +
      '<div class="controls"><input type="search" id="havenbrookSearch" placeholder="Search characters…" value="' + esc(state.q) + '">' +
      '<div class="filter-menu"><button class="btn" id="havenbrookFilterMenuBtn" type="button" ' +
      'aria-expanded="false" aria-controls="havenbrookFilterPanel">Filter' + (activeCount() ? " (" + activeCount() + ")" : "") + "</button>" +
      '<div class="filter-panel" id="havenbrookFilterPanel">' +
      selectHtml("havenbrookFamilySel", "Family", fams.map(function (f) { return f.name; }), state.family) +
      selectHtml("havenbrookTeamSel", "Group / Team", teams.map(function (t) { return t.name; }), state.team) +
      '<p class="filter-count" id="havenbrookFilterCount"></p>' +
      '<p><button class="btn" id="havenbrookFilterClearBtn" type="button">Clear all filters</button></p>' +
      "</div></div></div><div id=\"havenbrookWrap\"></div>";
    app.innerHTML = html;
    renderList();
    document.getElementById("havenbrookSearch").addEventListener("input", function (e) {
      state.q = e.target.value;
      syncUrl();
      renderList();
    });
    document.getElementById("havenbrookFamilySel").addEventListener("change", function (e) {
      state.family = e.target.value;
      syncUrl();
      renderList();
    });
    document.getElementById("havenbrookTeamSel").addEventListener("change", function (e) {
      state.team = e.target.value;
      syncUrl();
      renderList();
    });
    var hbBtn = document.getElementById("havenbrookFilterMenuBtn");
    var hbPanel = document.getElementById("havenbrookFilterPanel");
    if (hbBtn && hbPanel) {
      hbBtn.addEventListener("click", function () {
        var open = hbPanel.classList.toggle("open");
        hbBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      hbPanel.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          hbPanel.classList.remove("open");
          hbBtn.setAttribute("aria-expanded", "false");
          hbBtn.focus();
        }
      });
      var hbClear = document.getElementById("havenbrookFilterClearBtn");
      if (hbClear) hbClear.addEventListener("click", function () {
        state.family = "";
        state.team = "";
        document.getElementById("havenbrookFamilySel").value = "";
        document.getElementById("havenbrookTeamSel").value = "";
        syncUrl();
        renderList();
      });
    }
    window.scrollTo(0, 0);
  }
  function viewHavenbrookCharacter(num) {
    var ch = havenbrookByNumber(num);
    if (!ch) return viewHavenbrookCharacters(new URLSearchParams(""));
    var html = '<a class="back-link" href="#/havenbrook/characters">&larr; All characters</a><h2>' + esc(ch.name) + "</h2>" +
      '<p class="meta">' + esc(ch.role) +
      ((ch.age !== null && ch.age !== undefined) ? " &middot; Age " + ch.age : "") +
      (ch.kind === "animal" ? " &middot; Animal character" : "") + "</p>" +
      (ch.image ? '<figure class="havenbrook-portrait"><img src="' + esc(ch.image) + "?v=" + ASSET_V + '" alt="' + esc(ch.name) + '"></figure>' : "") +
      "<p>" + esc(ch.description) + "</p>";
    if (ch.quote) html += '<p><em>"' + esc(ch.quote) + '"</em></p>';
    if ((ch.interests || []).length) html += "<h3>Interests</h3><p>" + ch.interests.map(function (t) { return esc(t); }).join(", ") + "</p>";
    if ((ch.personality || []).length) html += "<h3>Personality</h3><ul>" + ch.personality.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    if ((ch.growingIn || []).length) html += "<h3>Growing In</h3><ul>" + ch.growingIn.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    if (ch.verse) html += "<h3>Favorite verse</h3><p><em>" + esc(ch.verse) + "</em></p>";
    if (ch.family) {
      var fam = havenbrookFamily(ch.family);
      html += "<h3>Family</h3><p><a href='#/havenbrook/families/" + encodeURIComponent(ch.family) + "'>" + esc(ch.family) + " family</a>";
      if (fam) {
        var others = fam.members.filter(function (n) { return n !== ch.number; });
        if (others.length) html += ": " + havenbrookMemberLinks(others);
        if ((fam.animals || []).length && ch.kind !== "animal") html += "<br>Family animals: " + havenbrookMemberLinks(fam.animals);
      }
      html += "</p>";
    }
    if ((ch.connections || []).length) {
      html += "<h3>Connections</h3><p>" + ch.connections.map(function (n) { return havenbrookCharLink(n); }).join(", ") + "</p>";
    }
    if ((ch.groups || []).length) {
      html += "<h3>Groups &amp; teams</h3><p>" + ch.groups.map(function (g) {
        return "<a href='#/havenbrook/teams/" + encodeURIComponent(g) + "'>" + esc(g) + "</a>";
      }).join(", ") + "</p>";
    }
    var chEps = webtoonEpisodes().filter(function (ep) { return (ep.cast || []).indexOf(ch.number) !== -1; });
    if (chEps.length) {
      html += "<h3>Webtoon episodes</h3><p>" + chEps.map(function (ep) {
        var isFocus = (ep.focus || []).indexOf(ch.number) !== -1;
        return "<a href='#/havenbrook/webtoons/" + ep.id + "'>" + esc(ep.title) + "</a>" + (isFocus ? " (focus character)" : "") + " — " + esc(ep.subtitle || "");
      }).join("<br>") + "</p>";
    }
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function havenbrookFamilyCard(fam) {
    var html = '<div class="card"><h3><a href="#/havenbrook/families/' + encodeURIComponent(fam.name) + '">' + esc(fam.name) + " family</a></h3>" +
      "<p>" + havenbrookMemberLinks(fam.members) + "</p>";
    if ((fam.animals || []).length) html += "<p class='meta'>Animals: " + havenbrookMemberLinks(fam.animals) + "</p>";
    if ((fam.connections || []).length) html += "<p class='meta'>Connections: " + fam.connections.map(function (n) { return havenbrookCharLink(n); }).join(", ") + "</p>";
    return html + "</div>";
  }
  function viewHavenbrookFamilies() {
    var fams = (havenbrookData && havenbrookData.families) || [];
    var html = '<a class="back-link" href="#/havenbrook">&larr; The Havenbrook Chronicles</a><h2>Families of Havenbrook</h2>' +
      "<p class='page-intro'>" + fams.length + " families. Tap a family name for its full page.</p>" +
      '<div class="card-grid">' + fams.map(function (f) { return havenbrookFamilyCard(f); }).join("") + "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewHavenbrookFamily(name) {
    var fam = havenbrookFamily(name);
    if (!fam) return viewHavenbrookFamilies();
    var html = '<a class="back-link" href="#/havenbrook/families">&larr; All families</a><h2>' + esc(fam.name) + " family</h2>" +
      havenbrookFamilyCard(fam);
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function havenbrookTeamCard(team) {
    return '<div class="card"><h3><a href="#/havenbrook/teams/' + encodeURIComponent(team.name) + '">' + esc(team.name) + "</a></h3>" +
      "<p class='meta'>" + team.members.length + " members</p>" +
      "<p>" + havenbrookMemberLinks(team.members) + "</p></div>";
  }
  function viewHavenbrookTeams() {
    var teams = (havenbrookData && havenbrookData.teams) || [];
    var html = '<a class="back-link" href="#/havenbrook">&larr; The Havenbrook Chronicles</a><h2>Groups &amp; teams</h2>' +
      "<p class='page-intro'>" + teams.length + " groups &amp; teams. Tap a team name for its full page.</p>" +
      '<div class="card-grid">' + teams.map(function (t) { return havenbrookTeamCard(t); }).join("") + "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function viewHavenbrookTeam(name) {
    var team = havenbrookTeam(name);
    if (!team) return viewHavenbrookTeams();
    var html = '<a class="back-link" href="#/havenbrook/teams">&larr; All groups &amp; teams</a><h2>' + esc(team.name) + "</h2>" +
      "<p class='meta'>" + team.members.length + " members</p>" +
      '<div class="card-grid">' + team.members.map(function (n) { var ch = havenbrookByNumber(n); return ch ? havenbrookCard(ch) : ""; }).join("") + "</div>";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  /* ---------- Havenbrook webtoons (app-only fiction, v277) ----------
     Episode scripts live in content/webtoons.json, separate from the
     artwork in assets/havenbrook/webtoons/panels/ — so words can be
     edited without touching the pictures. Panels are plain images;
     captions and speech bubbles render from the JSON. */
  function webtoonEpisodes() { return (webtoonsData && webtoonsData.episodes) || []; }
  function webtoonById(id) {
    var eps = webtoonEpisodes();
    for (var i = 0; i < eps.length; i++) if (eps[i].id === id) return eps[i];
    return null;
  }
  function webtoonPanelCount(ep) {
    var n = 0, i, j;
    for (i = 0; i < (ep.scenes || []).length; i++) n += ((ep.scenes[i].panels || []).length);
    return n;
  }
  function webtoonCastLinks(ep) {
    return (ep.cast || []).map(function (n) { var ch = havenbrookByNumber(n); return ch ? '<a href="#/havenbrook/characters/' + ch.number + '">' + esc(ch.name) + '</a>' : ""; }).filter(Boolean).join(", ");
  }
  function webtoonShared(a, b) {
    var shared = [];
    (a.cast || []).forEach(function (n) {
      if ((b.cast || []).indexOf(n) !== -1) { var ch = havenbrookByNumber(n); if (ch) shared.push("Also features " + ch.name); }
    });
    (a.locations || []).forEach(function (l) { if ((b.locations || []).indexOf(l) !== -1) shared.push("Same place: " + l); });
    (a.families || []).forEach(function (f) { if ((b.families || []).indexOf(f) !== -1) shared.push("Same family: " + f); });
    if (a.thread && a.thread === b.thread) shared.push("Same storyline: " + a.thread);
    return shared;
  }
  function webtoonCard(ep) {
    var focus = (ep.focus || []).map(function (n) { var ch = havenbrookByNumber(n); return ch ? ch.name : ""; }).filter(Boolean).join(", ");
    var tags = [];
    if (focus) tags.push("Focus: " + focus);
    if ((ep.locations || []).length) tags.push(ep.locations[0]);
    if (ep.thread) tags.push("Storyline: " + ep.thread);
    return '<a class="card" href="#/havenbrook/webtoons/' + ep.id + '">' +
      (ep.cover ? '<img class="webtoon-cover" src="' + esc(ep.cover) + "?v=" + ASSET_V + '" alt="">' : "") +
      "<div><h3>" + esc(ep.title) + "</h3>" +
      "<p class='meta'>" + esc(ep.subtitle || "") + "</p>" +
      "<p class='meta'>" + webtoonPanelCount(ep) + " panels" + (tags.length ? " &middot; " + esc(tags.join(" · ")) : "") + "</p></div></a>";
  }
  function viewHavenbrookWebtoons(params) {
    params = params || new URLSearchParams("");
    var eps = webtoonEpisodes();
    var state = { character: (params.get("character") || ""), place: (params.get("place") || ""), family: (params.get("family") || ""), thread: (params.get("thread") || "") };
    function uniq(list) { var out = []; list.forEach(function (v) { if (out.indexOf(v) === -1) out.push(v); }); return out; }
    var charNums = uniq(eps.reduce(function (acc, ep) { return acc.concat(ep.cast || []); }, []));
    var places = uniq(eps.reduce(function (acc, ep) { return acc.concat(ep.locations || []); }, []));
    var fams = uniq(eps.reduce(function (acc, ep) { return acc.concat(ep.families || []); }, []));
    var threads = uniq(eps.map(function (ep) { return ep.thread || ""; }).filter(Boolean));
    function filtered() {
      return eps.filter(function (ep) {
        if (state.character && (ep.cast || []).indexOf(parseInt(state.character, 10)) === -1) return false;
        if (state.place && (ep.locations || []).indexOf(state.place) === -1) return false;
        if (state.family && (ep.families || []).indexOf(state.family) === -1) return false;
        if (state.thread && ep.thread !== state.thread) return false;
        return true;
      });
    }
    function activeCount() { return (state.character ? 1 : 0) + (state.place ? 1 : 0) + (state.family ? 1 : 0) + (state.thread ? 1 : 0); }
    function renderList() {
      var shown = filtered();
      var wrap = document.getElementById("webtoonWrap");
      if (!wrap) return;
      var ce = document.getElementById("webtoonFilterCount");
      if (ce) ce.textContent = shown.length + " episode" + (shown.length === 1 ? "" : "s") + " match";
      var nb = document.getElementById("webtoonFilterMenuBtn");
      if (nb) nb.textContent = "Filter" + (activeCount() ? " (" + activeCount() + ")" : "");
      if (!shown.length) {
        wrap.innerHTML = '<p class="empty">Nothing matches. Try clearing the filters.</p>';
      } else {
        wrap.innerHTML = '<div class="card-grid">' + shown.map(function (ep) { return webtoonCard(ep); }).join("") + "</div>";
      }
    }
    function syncUrl() {
      var p = new URLSearchParams();
      if (state.character) p.set("character", state.character);
      if (state.place) p.set("place", state.place);
      if (state.family) p.set("family", state.family);
      if (state.thread) p.set("thread", state.thread);
      var s = p.toString();
      history.replaceState(null, "", "#/havenbrook/webtoons" + (s ? "?" + s : ""));
    }
    function selectHtml(id, label, options, current) {
      var h = '<label class="filter-field"><span>' + esc(label) + '</span><select id="' + id + '"><option value="">All</option>';
      options.forEach(function (o) {
        h += '<option value="' + esc(o.v) + '"' + (o.v === current ? " selected" : "") + ">" + esc(o.label) + "</option>";
      });
      return h + "</select></label>";
    }
    var html = '<a class="back-link" href="#/havenbrook">&larr; The Havenbrook Chronicles</a><h2>Webtoon stories</h2>' +
      "<p class='page-intro'>Original comic episodes from Havenbrook. Read top to bottom, one panel at a time. Browse by character, place, family, or storyline — episodes that share one connect to each other.</p>" +
      '<div class="controls"><div class="filter-menu"><button class="btn" id="webtoonFilterMenuBtn" type="button" ' +
      'aria-expanded="false" aria-controls="webtoonFilterPanel">Filter' + (activeCount() ? " (" + activeCount() + ")" : "") + "</button>" +
      '<div class="filter-panel" id="webtoonFilterPanel">' +
      selectHtml("webtoonCharSel", "Character", charNums.map(function (n) { var ch = havenbrookByNumber(n); return { v: String(n), label: ch ? ch.name : String(n) }; }), state.character) +
      selectHtml("webtoonPlaceSel", "Place", places.map(function (l) { return { v: l, label: l }; }), state.place) +
      selectHtml("webtoonFamSel", "Family", fams.map(function (f) { return { v: f, label: f + " family" }; }), state.family) +
      selectHtml("webtoonThreadSel", "Storyline", threads.map(function (t) { return { v: t, label: t }; }), state.thread) +
      '<p class="filter-count" id="webtoonFilterCount"></p>' +
      '<p><button class="btn" id="webtoonFilterClearBtn" type="button">Clear all filters</button></p>' +
      "</div></div></div><div id=\"webtoonWrap\"></div>";
    app.innerHTML = html;
    renderList();
    [["webtoonCharSel", "character"], ["webtoonPlaceSel", "place"], ["webtoonFamSel", "family"], ["webtoonThreadSel", "thread"]].forEach(function (pair) {
      document.getElementById(pair[0]).addEventListener("change", function (e) {
        state[pair[1]] = e.target.value;
        syncUrl();
        renderList();
      });
    });
    var wBtn = document.getElementById("webtoonFilterMenuBtn");
    var wPanel = document.getElementById("webtoonFilterPanel");
    if (wBtn && wPanel) {
      wBtn.addEventListener("click", function () {
        var open = wPanel.classList.toggle("open");
        wBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      wPanel.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          wPanel.classList.remove("open");
          wBtn.setAttribute("aria-expanded", "false");
          wBtn.focus();
        }
      });
      document.getElementById("webtoonFilterClearBtn").addEventListener("click", function () {
        state.character = ""; state.place = ""; state.family = ""; state.thread = "";
        document.getElementById("webtoonCharSel").value = "";
        document.getElementById("webtoonPlaceSel").value = "";
        document.getElementById("webtoonFamSel").value = "";
        document.getElementById("webtoonThreadSel").value = "";
        syncUrl();
        renderList();
      });
    }
    window.scrollTo(0, 0);
  }
  function viewHavenbrookWebtoon(id) {
    var ep = webtoonById(id);
    if (!ep) return viewHavenbrookWebtoons();
    var eps = webtoonEpisodes();
    var idx = eps.indexOf(ep);
    var prev = idx > 0 ? eps[idx - 1] : null;
    var next = idx < eps.length - 1 ? eps[idx + 1] : null;
    var nav = '<p class="webtoon-nav">' +
      (prev ? '<a class="btn" href="#/havenbrook/webtoons/' + prev.id + '">&larr; ' + esc(prev.title) + '</a>' : "") +
      '<a class="btn" href="#/havenbrook/webtoons">All episodes</a>' +
      (next ? '<a class="btn" href="#/havenbrook/webtoons/' + next.id + '">' + esc(next.title) + ' &rarr;</a>' : "<span class='meta'>Next episode coming soon</span>") + "</p>";
    var body = "";
    (ep.scenes || []).forEach(function (sc) {
      body += '<div class="webtoon-scene"><span>' + esc(sc.title || "") + "</span></div>";
      (sc.panels || []).forEach(function (p) {
        body += '<figure class="webtoon-panel"><img src="' + esc(p.img) + "?v=" + ASSET_V + '" alt=""></figure>';
        if (p.narration) body += '<div class="webtoon-caption">' + esc(p.narration) + "</div>";
        (p.lines || []).forEach(function (ln, li) {
          body += '<div class="webtoon-bubble' + (li % 2 ? " right" : "") + '"><strong>' + havenbrookCharLink(ln.who) + "</strong> " + esc(ln.text) + "</div>";
        });
      });
    });
    var cast = webtoonCastLinks(ep);
    var focusLinks = (ep.focus || []).map(function (n) { var ch = havenbrookByNumber(n); return ch ? '<a href="#/havenbrook/characters/' + ch.number + '">' + esc(ch.name) + '</a>' : ""; }).filter(Boolean).join(", ");
    var placeLinks = (ep.locations || []).map(function (l) { return '<a href="#/havenbrook/webtoons?place=' + encodeURIComponent(l) + '">' + esc(l) + '</a>'; }).join(", ");
    var famLinks = (ep.families || []).map(function (f) { return '<a href="#/havenbrook/webtoons?family=' + encodeURIComponent(f) + '">' + esc(f) + ' family</a>'; }).join(", ");
    var threadLink = ep.thread ? '<a href="#/havenbrook/webtoons?thread=' + encodeURIComponent(ep.thread) + '">' + esc(ep.thread) + '</a>' : "";
    var connected = eps.filter(function (o) { return o.id !== ep.id && webtoonShared(ep, o).length; });
    var connectedHtml = "";
    if (connected.length) {
      connectedHtml = "<h3>Connected episodes</h3><p class='page-intro'>Episodes that share characters, places, families, or a storyline with this one.</p>" +
        '<div class="card-grid">' + connected.map(function (o) {
          return '<a class="card" href="#/havenbrook/webtoons/' + o.id + '"><div><h3>' + esc(o.title) + "</h3>" +
            "<p class='meta'>" + esc(webtoonShared(ep, o).join(" · ")) + "</p></div></a>";
        }).join("") + "</div>";
    }
    var html = '<a class="back-link" href="#/havenbrook/webtoons">&larr; Webtoon stories</a><h2>' + esc(ep.title) + "</h2>" +
      "<p class='meta'>" + esc(ep.subtitle || "") + "</p>" +
      (cast ? "<p class='meta'>Starring: " + cast + "</p>" : "") +
      (focusLinks ? "<p class='meta'>Focus: " + focusLinks + "</p>" : "") +
      (placeLinks ? "<p class='meta'>Places: " + placeLinks + "</p>" : "") +
      (famLinks ? "<p class='meta'>Families: " + famLinks + "</p>" : "") +
      (threadLink ? "<p class='meta'>Storyline: " + threadLink + "</p>" : "") + nav +
      '<div class="webtoon-reader">' + body + "</div>" +
      (ep.ending ? '<div class="webtoon-scene"><span>' + esc(ep.ending) + "</span></div>" : "") + connectedHtml + nav;
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function render() {
    stopReading();
    var raw = (location.hash || "#/").replace(/^#/, "");
    var parts = raw.split("?");
    var path = parts[0].split("/").filter(Boolean);
    var params = new URLSearchParams(parts[1] || "");
    document.body.classList.toggle("is-home", path.length === 0);
    document.body.classList.toggle("is-store", path[0] === "store" || path[0] === "cart");
    if (path.length === 0) return viewHome();
    if (path[0] === "explore") { location.hash = "#/library"; return; }
    if (path[0] === "library") {
      if (!path[1]) return viewLibraryHome();
      return viewLibrary(decodeURIComponent(path[1]));
    }
    if (path[0] === "blog") return viewBlog(path[1] ? decodeURIComponent(path[1]) : null, params);
    if (path[0] === "about") return viewAbout();
    if (path[0] === "store") return viewStore(path[1] ? decodeURIComponent(path[1]) : null);
    if (path[0] === "cart") return viewCart();
    if (path[0] === "store-policies") return viewStorePolicies();
    if (path[0] === "connect") return viewConnect();
    if (path[0] === "give") return viewGive();
    if (path[0] === "bible") {
      if (!path[1]) { location.hash = "#/library"; return; }
      if (path[1] === "topics") return viewBibleTopics();
      if (!path[2]) return viewBibleBook(path[1]);
      return viewBibleChapter(path[1], path[2], params);
    }
    if (path[0] === "terms") return viewTerms();
    if (path[0] === "privacy") return viewPrivacy();
    if (path[0] === "faq") return viewFaq();
    if (path[0] === "verification") return viewVerification();
    if (path[0] === "search") return viewSearch(params);
    if (path[0] === "quizzes" && path[1] === "play") return viewQuizPlay(path[2] ? decodeURIComponent(path[2]) : "", params);
    if (path[0] === "storybook") return viewStorybook(path[1] ? decodeURIComponent(path[1]) : null, path[2] ? decodeURIComponent(path[2]) : null, params);
    if (path[0] === "gallery" || path[0] === "art") return viewGallery();
    if (path[0] === "lookup") return viewLookup(params);
    if (path[0] === "genealogy") return viewGenealogy(path[1] ? decodeURIComponent(path[1]) : null, params);
    if (path[0] === "atlas") return viewAtlas(params);
    if (path[0] === "objections" && path[1] === "examine") return path[2] ? viewExamineWalkthrough(parseInt(decodeURIComponent(path[2]), 10), params) : viewExamineLanding();
    if (path[0] === "havenbrook") {
      if (!path[1]) return viewHavenbrook();
      if (path[1] === "characters") {
        if (path[2]) return viewHavenbrookCharacter(parseInt(decodeURIComponent(path[2]), 10));
        return viewHavenbrookCharacters(params);
      }
      if (path[1] === "families") return path[2] ? viewHavenbrookFamily(decodeURIComponent(path[2])) : viewHavenbrookFamilies();
      if (path[1] === "teams") return path[2] ? viewHavenbrookTeam(decodeURIComponent(path[2])) : viewHavenbrookTeams();
      if (path[1] === "webtoons") return path[2] ? viewHavenbrookWebtoon(parseInt(decodeURIComponent(path[2]), 10)) : viewHavenbrookWebtoons(params);
      return viewHavenbrook();
    }
    if (path[0] === "moses-jesus-parallels") return viewMosesParallels();
    if (path[0] === "isaiah-53-suffering-servant") return viewIsaiah53();
    if (path[0] === "prophecies-examined" && path[1]) return viewProphecyExamined(decodeURIComponent(path[1]));
    if (path[0] === "prophecies-examined") return viewPropheciesExamined();
    if (path[0] === "courses" && path[1] && path[2] === "lesson") {
      return viewLesson(parseInt(decodeURIComponent(path[1]), 10), parseInt(decodeURIComponent(path[3] || "0"), 10));
    }
    if (path[0] === "courses" && path[1]) return viewCourse(parseInt(decodeURIComponent(path[1]), 10));
    var c = coll(path[0]);
    if (c) return viewCollection(c.id, path[1] ? decodeURIComponent(path[1]) : null, params);
    return viewHome();
  }
  document.getElementById("headerSearch").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = document.getElementById("headerSearchInput").value.trim();
    if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
  });
  /* Theme toggle: the pre-paint script in <head> already applied a saved
     dark choice before first paint, so this only syncs the button label
     and handles clicks. Default is light; nothing is stored until the
     reader toggles. The documentElement guard keeps vm harnesses (no
     documentElement stub) from tripping over this block. */
  var themeToggle = document.getElementById("themeToggle");
  var themeRoot = document.documentElement;
  function syncThemeButton() {
    if (!themeToggle || !themeRoot) return;
    var dark = themeRoot.getAttribute("data-theme") === "dark";
    themeToggle.setAttribute("aria-pressed", dark ? "true" : "false");
    themeToggle.setAttribute("aria-label", dark ? "Switch to light view" : "Switch to dark view");
    themeToggle.innerHTML = dark ? "☀️ Light" : "🌙 Dark";
  }
  if (themeToggle && themeRoot) {
    syncThemeButton();
    themeToggle.addEventListener("click", function () {
      var dark = themeRoot.getAttribute("data-theme") !== "dark";
      if (dark) themeRoot.setAttribute("data-theme", "dark");
      else themeRoot.removeAttribute("data-theme");
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
      syncThemeButton();
    });
  }
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mainNav.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A") {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }
  /* More dropdown (v297, desktop only): Art Gallery, Store, Connect,
     Give live here instead of in the top bar. Click toggles; Escape,
     an outside click, or picking a link closes it. The whole control
     is hidden on phone widths (CSS), where Store has its own menu
     link and the other three stay reachable from the footer. */
  var navMoreBtn = document.getElementById("navMoreBtn");
  var navMore = navMoreBtn ? navMoreBtn.parentElement : null;
  if (navMoreBtn && navMore) {
    navMoreBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = navMore.classList.toggle("open");
      navMoreBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navMore.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A") {
        navMore.classList.remove("open");
        navMoreBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", function (e) {
      if (navMore.classList.contains("open") && !navMore.contains(e.target)) {
        navMore.classList.remove("open");
        navMoreBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navMore.classList.contains("open")) {
        navMore.classList.remove("open");
        navMoreBtn.setAttribute("aria-expanded", "false");
        navMoreBtn.focus();
      }
    });
  }
  document.getElementById("footerNav").innerHTML =
    COLLECTIONS.map(function (c) { return '<a href="#/' + c.id + '">' + esc(c.label) + "</a>"; }).join("") +
    '<a href="#/blog">Blog</a><a href="#/library">Library</a><a href="#/about">About</a><a href="#/store">Store</a><a href="#/connect">Connect</a><a href="#/give">Give</a><a href="#/storybook">Storybook</a><a href="#/art">Art</a><a href="#/genealogy">Biblical Genealogies</a><a href="#/lookup">Manuscript Lookup</a><a href="#/atlas">Atlas</a><a href="#/havenbrook">Havenbrook Chronicles</a>';

  app.innerHTML = '<p class="loading">Loading the collections…</p>';
  var jobs = COLLECTIONS.map(function (c) {
    return fetch(c.file + "?v=" + ASSET_V).then(function (r) {
      if (!r.ok) throw new Error(c.file);
      return r.json();
    }).then(function (rows) { data[c.id] = rows; });
  });
  jobs.push(loadPostsFromGithub().catch(function () {
    return fetch("content/posts.json?v=" + ASSET_V).then(function (r) { return r.json(); });
  }).then(function (p) { posts = p; }));
  jobs.push(fetch("content/course-lessons.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : {}; }).then(function (m) { courseLessons = m; }).catch(function () { courseLessons = {}; }));
  jobs.push(fetch("content/maps.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : {}; }).then(function (m) { maps = m; }).catch(function () { maps = {}; }));
  jobs.push(fetch("content/pages/explore.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : {}; }).then(function (p) { explorePage = p; }).catch(function () { explorePage = {}; }));
  jobs.push(fetch("content/petstories.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : []; }).then(function (p) { petStories = p; }).catch(function () { petStories = []; }));
  jobs.push(fetch("content/childrenstories.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : []; }).then(function (p) { childStories = p; }).catch(function () { childStories = []; }));
  jobs.push(fetch("content/gallery.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : []; }).then(function (g) { galleryItems = g.pieces || g; }).catch(function () { galleryItems = []; }));
  jobs.push(fetch("content/dss_lookup_dates.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : []; }).then(function (d) { lookupDates = d; }).catch(function () { lookupDates = []; }));
  jobs.push(fetch("content/genealogy.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : { nodes: [], edges: [] }; }).then(function (g) { genealogyData = g; }).catch(function () { genealogyData = { nodes: [], edges: [] }; }));
  jobs.push(fetch("content/atlas.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : []; }).then(function (a) { atlasItems = a; }).catch(function () { atlasItems = []; }));
  jobs.push(fetch("content/havenbrook.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : null; }).then(function (h) { havenbrookData = h; }).catch(function () { havenbrookData = null; }));
  jobs.push(fetch("content/webtoons.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : null; }).then(function (w) { webtoonsData = w; }).catch(function () { webtoonsData = null; }));
  jobs.push(fetch("content/journey_road_paths.json?v=" + ASSET_V).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { journeyRoadPaths = d; }).catch(function () { journeyRoadPaths = null; }));
  Promise.all(jobs).then(function () {
    buildLinkIndex();
    window.addEventListener("hashchange", render);
    render();
  }).catch(function (err) {
    app.innerHTML = '<p class="empty">Could not load site data (' + esc(err.message) + "). " +
      "This site must be served over http(s) — opening index.html directly from disk (file://) blocks the data files.</p>";
  });

  /* Static-build hook: a vm harness may define __hopeStatic before this
     script runs; the hook then exposes the people-section helpers for
     the static generator and for validation harnesses. In browsers
     __hopeStatic is undefined, so this block never runs and changes
     nothing on the live site. */
  if (typeof __hopeStatic !== "undefined" && __hopeStatic) {
    __hopeStatic.computePersonVerses = computePersonVerses;
    __hopeStatic.personTimelineItems = personTimelineItems;
    __hopeStatic.personFamilyHTML = personFamilyHTML;
    __hopeStatic.personPlacesHTML = personPlacesHTML;
    __hopeStatic.personEventsHTML = personEventsHTML;
    __hopeStatic.personCivHTML = personCivHTML;
    __hopeStatic.timelineVizData = timelineVizData;
    __hopeStatic.timelineVizDetail = timelineVizDetail;
    __hopeStatic.personSectionsHTML = personSectionsHTML;
  }
})();

