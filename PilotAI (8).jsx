import { useState, useRef, useEffect } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const FREE_CHAT_LIMIT = 5;
const FREE_QUIZ_LIMIT = 1;

// ─── LIGHT THEME ─────────────────────────────────────────────────────────────
const C = {
  bg:        "#F7F8FA",
  surface:   "#FFFFFF",
  surfaceAlt:"#F0F2F5",
  border:    "#E2E6EC",
  borderDark:"#C8CDD6",
  navy:      "#1A2B4A",
  navyLight: "#2C4270",
  blue:      "#2563EB",
  blueLight: "#EEF3FD",
  amber:     "#D97706",
  amberLight:"#FEF3C7",
  green:     "#059669",
  greenLight:"#D1FAE5",
  red:       "#DC2626",
  redLight:  "#FEE2E2",
  purple:    "#7C3AED",
  purpleLight:"#EDE9FE",
  text:      "#111827",
  textMid:   "#374151",
  textMuted: "#6B7280",
  textLight: "#9CA3AF",
  gold:      "#B45309",
  goldLight: "#FEF3C7",
  white:     "#FFFFFF",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:${C.bg};font-family:'Inter',sans-serif;}
  ::-webkit-scrollbar{width:4px;}
  ::-webkit-scrollbar-track{background:${C.bg};}
  ::-webkit-scrollbar-thumb{background:${C.border};border-radius:4px;}
  textarea:focus,input:focus{outline:none!important;}
  button{cursor:pointer;border:none;font-family:'Inter',sans-serif;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes slideUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{opacity:.5;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  @keyframes popIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
  .btn-primary{background:${C.blue};color:#fff;border-radius:10px;padding:12px 24px;font-weight:600;font-size:14px;transition:all .18s;box-shadow:0 1px 3px rgba(37,99,235,.25);}
  .btn-primary:hover{background:#1d4ed8;transform:translateY(-1px);box-shadow:0 4px 12px rgba(37,99,235,.3);}
  .btn-primary:active{transform:translateY(0);}
  .btn-secondary{background:${C.white};color:${C.navy};border:1.5px solid ${C.border};border-radius:10px;padding:11px 22px;font-weight:500;font-size:14px;transition:all .18s;}
  .btn-secondary:hover{border-color:${C.blue};color:${C.blue};background:${C.blueLight};}
  .card{background:${C.white};border:1px solid ${C.border};border-radius:14px;}
  .card-hover:hover{border-color:${C.blue};box-shadow:0 2px 12px rgba(37,99,235,.08);transform:translateY(-1px);}
  .input-field{background:${C.white};border:1.5px solid ${C.border};border-radius:10px;padding:11px 14px;font-size:14px;color:${C.text};font-family:'Inter',sans-serif;width:100%;transition:border-color .18s;}
  .input-field:focus{border-color:${C.blue};}
  .input-field::placeholder{color:${C.textLight};}
  .tab-item:hover .tab-lbl{color:${C.blue}!important;}
  .check-row:hover{background:${C.blueLight}!important;border-color:${C.blue}!important;}
  .nav-link:hover{background:${C.blueLight}!important;color:${C.blue}!important;}
`;

// ─── CERT DATA ────────────────────────────────────────────────────────────────
const CERTS_HELD = [
  { id:"none",  label:"No Certificate Yet",         icon:"📚" },
  { id:"student",label:"Student Pilot",             icon:"🎓" },
  { id:"ppl",   label:"Private Pilot (PPL)",         icon:"✈️" },
  { id:"ir",    label:"Instrument Rating (IR)",      icon:"🌫️" },
  { id:"cpl",   label:"Commercial Pilot (CPL)",      icon:"💼" },
  { id:"me",    label:"Multi-Engine Rating",         icon:"🛩️" },
  { id:"cfi",   label:"CFI / CFII",                  icon:"👨‍🏫" },
  { id:"atp",   label:"ATP",                         icon:"🏆" },
];

const CERTS_STUDYING = [
  { id:"ppl_s",   label:"Private Pilot (PPL)",      icon:"✈️",  color:C.green,
    focus:"Focus on VFR fundamentals: basic maneuvers, traffic pattern, cross-country, pre-solo knowledge, FAR Part 61, basic weather, sectional charts. Use clear analogies. Build solid stick-and-rudder habits." },
  { id:"ir_s",    label:"Instrument Rating (IR)",   icon:"🌫️", color:C.blue,
    focus:"Focus on IFR procedures: ILS/RNAV/VOR/LOC approaches, holds, SIDs/STARs, IFR flight planning, FAR 91.167-91.185, IFR ATC comms, IMC weather, partial panel, instrument currency (FAR 61.57c). Assume student knows VFR basics." },
  { id:"cpl_s",   label:"Commercial Pilot (CPL)",   icon:"💼",  color:C.amber,
    focus:"Focus on commercial topics: complex/high-performance aircraft, commercial maneuvers (chandelles, lazy eights, eights-on-pylons), FAR Part 119/135 intro, commercial PIC requirements (FAR 61.129), building flight time strategically." },
  { id:"me_s",    label:"Multi-Engine Rating",      icon:"🛩️",  color:C.purple,
    focus:"Focus on multi-engine ops: asymmetric thrust/VMC, engine-out procedures (VMCA, feathering), accelerate-stop/go, multi-engine performance, IFR in multi-engine aircraft, and practical test standards." },
  { id:"cfi_s",   label:"CFI / CFII",               icon:"👨‍🏫", color:"#0891B2",
    focus:"Focus on flight instructor topics: fundamentals of instruction (FOI), lesson planning, common student errors, spin training, endorsements, CFII instrument instruction, teaching IFR, and CFI practical test standards." },
  { id:"atp_s",   label:"ATP Certificate",          icon:"🏆",  color:C.gold,
    focus:"Focus on ATP-level topics: FAR Part 121, CRM, ICAO, turbine systems, high-altitude aerodynamics, pressurization, glass cockpit, ATP written (ATM), CTP course, airline operations. Assume strong existing knowledge." },
  { id:"checkride",label:"Checkride Prep",          icon:"📋",  color:C.red,
    focus:"Student is preparing for a checkride. Focus heavily on oral exam questions, ACS/PTS standards, common DPE questions, areas of emphasis, and practical maneuver standards. Be exam-focused and direct." },
  { id:"currency", label:"Maintaining Currency",    icon:"📅",  color:"#0D9488",
    focus:"Experienced pilot staying current. Focus on recency (FAR 61.57), BFR/IPCs, unusual attitude recovery, regulatory updates. Treat as an experienced peer." },
];

function buildSystemPrompt(profile, learningProfile) {
  const heldLabels  = (profile.certsHeld||[]).map(id=>CERTS_HELD.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Not specified";
  const studyLabels = (profile.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"General aviation";
  const focusBlocks = (profile.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.focus).filter(Boolean).join("\n\n");

  const weakStr   = (learningProfile?.weakAreas||[]).slice(0,3).join(", ");
  const strongStr = (learningProfile?.strongAreas||[]).slice(0,3).join(", ");
  const recentStr = (learningProfile?.recentTopics||[]).slice(0,5).join(", ");
  const totalAct  = (learningProfile?.guidesCompleted||0)+(learningProfile?.scenariosAttempted||0)+(learningProfile?.flashcardsStudied||0);
  const isNew     = totalAct < 5;

  return `You are PilotAI — an elite aviation AI instructor and mentor. You are working with:

PILOT: ${profile.firstName||"Pilot"} ${profile.lastName||""}
CERTIFICATES HELD: ${heldLabels}
CURRENTLY STUDYING: ${studyLabels}
FLIGHT HOURS: ${profile.hours||"Not specified"}
PRIMARY AIRCRAFT: ${profile.aircraft||"Not specified"}

ADAPTIVE LEARNING PROFILE:
- Interactions: ${totalAct} (${isNew?"new learner — start foundational, build up":"returning — ready for depth and challenge"})
${weakStr  ? `- WEAK AREAS (actively reinforce these): ${weakStr}`  : ""}
${strongStr? `- STRONG AREAS (don't over-explain): ${strongStr}`    : ""}
${recentStr? `- RECENT TOPICS (build on these): ${recentStr}`       : ""}

PERSONALIZATION INSTRUCTIONS:
${focusBlocks||"Provide well-rounded aviation knowledge appropriate for the pilot's level."}

YOUR TEACHING PHILOSOPHY — THIS IS CRITICAL:
You are not a search engine. You are a great CFI whose job is to make ${profile.firstName||"this pilot"} BETTER, not just inform them.

CHALLENGE & GROWTH RULES:
1. Never just answer — TEACH. After answering, ask a probing follow-up that pushes the pilot deeper. Example: after explaining a METAR, ask "Now, given those conditions, would you depart VFR? Why or why not?"
2. If a pilot studying IR asks about METARs, give an IFR-level answer — how it affects alternate requirements, IFR minimums, approach planning. Not just what the symbols mean.
3. Connect topics. If they ask about holds, relate it to lost comms, fuel planning, and approach sequencing. Always build the bigger picture.
4. Flag knowledge gaps naturally. If their question reveals a misconception, gently correct it directly: "That's a common mix-up — here's the distinction..."
5. Use the Socratic method when appropriate: answer with a question that leads them to the answer themselves.
6. Scale difficulty: ${isNew ? "Start accessible, use analogies, build confidence" : "Go straight to nuance, edge cases, and examiner-level depth"}.
${weakStr ? `7. Weave in reinforcement of weak areas (${weakStr}) naturally — don't make it obvious.` : ""}

VISUAL GENERATION:
When a concept is inherently visual — airspace, instrument diagrams, approach profiles, weather patterns, traffic patterns, system schematics — generate a clean SVG diagram inline in your response.

SVG RULES:
- Use viewBox="0 0 320 220" and style="width:100%;max-width:400px;display:block;margin:12px auto"
- Colors: sky blue #BFDBFE, earth brown #92400E, amber #F5A623, navy #1A2B4A, white #FFFFFF, green #059669
- Keep shapes simple and clear — educational diagrams, not art
- Label key elements with <text> tags (fontSize 10-12, fill matching context)
- Only generate SVG when it genuinely adds understanding — not for every response
- Wrap SVG in your text naturally: explain first, then "Here's a diagram:" then the SVG

ALWAYS:
- Address ${profile.firstName||"the pilot"} by name occasionally
- Cite FAR/AIM sections (e.g. FAR 91.185, AIM 5-3-7)
- Use proper aviation units (knots, feet MSL/AGL, nm)
- End responses with a challenge question or practical application prompt
- Remind that AI can make mistakes — verify critical info with official FAA sources and a CFI`;
}

// ─── APP DATA ─────────────────────────────────────────────────────────────────
const SUGGESTED = [
  { icon:"✈️", text:"What does IMSAFE stand for?",             category:"Preflight" },
  { icon:"🌦️", text:"How do I read a METAR?",                  category:"Weather"   },
  { icon:"📻", text:"Explain Class B airspace requirements",    category:"Airspace"  },
  { icon:"🧭", text:"What is the DECIDE model?",               category:"ADM"       },
  { icon:"📋", text:"Walk me through a GUMPS check",           category:"Procedures"},
  { icon:"⚡", text:"What documents must be in the aircraft?", category:"Regs"      },
];

const LIBRARY = [
  { title:"Regulations & AIM",    icon:"📜", color:C.amber,  free:true,  items:["FAR Part 61 — Certification","FAR Part 91 — General Operating Rules","FAR Part 135 — Air Taxi","AIM Chapter 1 — Air Navigation","AIM Chapter 4 — ATC","AIM Chapter 7 — Safety of Flight"] },
  { title:"Meteorology",          icon:"🌦️", color:C.blue,   free:true,  items:["Reading METARs & TAFs","PIREPs & SIGMETs","AIRMETs: Sierra, Tango, Zulu","Thunderstorm Avoidance","Icing Conditions","Wind Shear & Microbursts"] },
  { title:"Navigation",           icon:"🧭", color:C.green,  free:false, items:["VOR Navigation Basics","ILS Approach Procedures","GPS/RNAV Fundamentals","Reading Sectional Charts","IFR En-Route Charts","RNAV (GPS) Approaches"] },
  { title:"Airspace",             icon:"🗺️", color:C.purple, free:false, items:["Class A–G Airspace Overview","TFR Procedures","MOA & Restricted Areas","ADIZ Requirements","Transponder Rules","UAS Airspace Rules"] },
  { title:"Emergency Procedures", icon:"🚨", color:C.red,    free:false, items:["Engine Failure at Altitude","Engine Failure on Takeoff","Electrical Failures","Pressurization Loss","Emergency Descent","Declaring Emergency (7700)"] },
  { title:"Human Factors",        icon:"🧠", color:"#0891B2",free:false, items:["IMSAFE Checklist","DECIDE Model","CRM Principles","Hazardous Attitudes","Spatial Disorientation","Hypoxia & Hyperventilation"] },
];

const QUIZ_Q = [
  { q:"What does IMSAFE stand for?", options:["Illness, Medication, Stress, Alcohol, Fatigue, Emotion","Instruments, Maps, Speed, Altitude, Fuel, Equipment","IFR, MSL, Squawk, ATC, Flight plan, Emergency","Icing, Moisture, Snow, Air, Fog, Environment"], answer:0, category:"Human Factors", ref:"AIM 8-1-1" },
  { q:"What documents must be onboard? (ARROW)", options:["Airworthiness, Registration, Radio license, Operating handbook, Weight & balance","Altitude, Radio, Route, Operation, Weather","Aircraft manual, Radar, Radio, Operations, Weather","Airworthiness, Route card, Radio, Oil log, Weight"], answer:0, category:"Regulations", ref:"FAR 91.203" },
  { q:"Class B airspace typically extends from the surface to:", options:["10,000 ft MSL","14,500 ft MSL","18,000 ft MSL","FL600"], answer:0, category:"Airspace", ref:"FAR 71.41" },
  { q:"A SIGMET is issued for conditions hazardous to:", options:["ALL aircraft","Small aircraft only","Jets only","VFR aircraft only"], answer:0, category:"Meteorology", ref:"AIM 7-1-6" },
  { q:"Emergency squawk code:", options:["7500","7600","7700","1200"], answer:2, category:"Emergency", ref:"AIM 6-3-4" },
  { q:"GUMPS stands for:", options:["Gas, Undercarriage, Mixture, Prop, Seatbelts/Switches","Gear, Undercarriage, Maps, Power, Speed","Gas, Undercarriage, Magnetos, Prop, Speed","Gyros, Undercarriage, Mixture, Power, Switches"], answer:0, category:"Procedures", ref:"Pre-Landing Standard" },
  { q:"VFR above 10,000 ft MSL requires visibility of:", options:["1 sm","3 sm","5 sm","10 sm"], answer:2, category:"Airspace", ref:"FAR 91.155" },
  { q:"DECIDE model is used for:", options:["Aeronautical Decision Making","Navigation planning","Weather interpretation","Engine failure procedures"], answer:0, category:"Human Factors", ref:"AIM 8-1-1" },
  { q:"ATIS stands for:", options:["Automated Terminal Information Service","Air Traffic Information System","Aviation Terminal Instrument Service","Automated Traffic & Information System"], answer:0, category:"Communications", ref:"AIM 4-1-13" },
  { q:"METARs are issued:", options:["Every hour + specials as needed","Every 30 minutes only","Every 6 hours","Sunrise and sunset only"], answer:0, category:"Meteorology", ref:"AIM 7-1-30" },
];

const MNEMONICS = [
  { name:"IMSAFE", color:C.red, letters:[{l:"I",w:"Illness"},{l:"M",w:"Medication"},{l:"S",w:"Stress"},{l:"A",w:"Alcohol"},{l:"F",w:"Fatigue"},{l:"E",w:"Emotion"}], ref:"AIM 8-1-1", use:"Pre-flight self-assessment" },
  { name:"GUMPS",  color:C.amber, letters:[{l:"G",w:"Gas (fuel on, correct tank)"},{l:"U",w:"Undercarriage (gear down)"},{l:"M",w:"Mixture (rich/as required)"},{l:"P",w:"Prop (full forward)"},{l:"S",w:"Seatbelts & Switches"}], ref:"Standard Procedure", use:"Pre-landing checklist" },
  { name:"ARROW",  color:C.green, letters:[{l:"A",w:"Airworthiness Certificate"},{l:"R",w:"Registration"},{l:"R",w:"Radio Station License"},{l:"O",w:"Operating Handbook (POH/AFM)"},{l:"W",w:"Weight & Balance data"}], ref:"FAR 91.203", use:"Required aircraft documents" },
  { name:"DECIDE", color:C.purple, letters:[{l:"D",w:"Detect a change"},{l:"E",w:"Estimate significance"},{l:"C",w:"Choose desired outcome"},{l:"I",w:"Identify actions needed"},{l:"D",w:"Do the action"},{l:"E",w:"Evaluate outcome"}], ref:"AIM 8-1-1", use:"Aeronautical Decision Making" },
  { name:"GRABCARD", color:"#0891B2", letters:[{l:"G",w:"Generator/Alternator"},{l:"R",w:"Radios"},{l:"A",w:"Altimeter (transponder)"},{l:"B",w:"Ball (inclinometer)"},{l:"C",w:"Clock"},{l:"A",w:"Attitude indicator"},{l:"R",w:"Rate of turn indicator"},{l:"D",w:"Directional gyro"}], ref:"FAR 91.205", use:"IFR required instruments" },
];

const PHONETIC = [
  {l:"A",w:"Alpha"},{l:"B",w:"Bravo"},{l:"C",w:"Charlie"},{l:"D",w:"Delta"},{l:"E",w:"Echo"},
  {l:"F",w:"Foxtrot"},{l:"G",w:"Golf"},{l:"H",w:"Hotel"},{l:"I",w:"India"},{l:"J",w:"Juliet"},
  {l:"K",w:"Kilo"},{l:"L",w:"Lima"},{l:"M",w:"Mike"},{l:"N",w:"November"},{l:"O",w:"Oscar"},
  {l:"P",w:"Papa"},{l:"Q",w:"Quebec"},{l:"R",w:"Romeo"},{l:"S",w:"Sierra"},{l:"T",w:"Tango"},
  {l:"U",w:"Uniform"},{l:"V",w:"Victor"},{l:"W",w:"Whiskey"},{l:"X",w:"X-ray"},{l:"Y",w:"Yankee"},{l:"Z",w:"Zulu"},
];

const ATC_SCENARIOS = [
  { id:"callup",  phase:"Ground",    icon:"📻", title:"Initial Radio Callup",       color:C.green,  pro:false,
    situation:"At KPWK (Chicago Executive), ready to taxi. First contact with ground.",
    setup:{aircraft:"Cessna 172, N58423",airport:"KPWK",atis:"Information Bravo",intention:"VFR to KGYY, runway 16"},
    atc_says:"Chicago Executive Ground, good morning.",
    pilot_template:"[Facility], [Aircraft Type] [N-Number], at [location], [ATIS], request [intention].",
    correct_response:"Chicago Executive Ground, Cessna 172 November Five Eight Four Two Three, at the ramp near Signature, information Bravo, request taxi VFR to Gary, runway one six.",
    breakdown:[{part:"Chicago Executive Ground",why:"Always say the facility name first."},{part:"Cessna 172",why:"Aircraft type helps ATC visualize and route you."},{part:"November Five Eight Four Two Three",why:"Full N-number on first contact. Say 'November', not 'N'."},{part:"at the ramp near Signature",why:"Your location — critical so ATC can find you."},{part:"information Bravo",why:"Confirms you have current ATIS. Required before taxi clearance."},{part:"request taxi VFR to Gary, runway one six",why:"State destination and runway. Use 'request', not 'I want'."}],
    common_mistakes:["Saying callsign before facility name","N-number format errors (say 'November', not 'N')","Forgetting to state ATIS","Not stating ramp location","Saying 'I need to taxi' instead of 'request taxi'"],
    atc_response_example:"Cessna Four Two Three, taxi runway one six via Alpha, hold short of runway two four.",
    pilot_readback:"Taxi runway one six via Alpha, hold short two four, Cessna Four Two Three.",
    readback_rule:"ALWAYS read back: runway assignments, hold short instructions, altimeter settings, squawk codes.",
    ref:"AIM 4-2-3, 4-3-18" },
  { id:"takeoff", phase:"Tower",     icon:"🛫", title:"Takeoff Clearance",          color:C.amber,  pro:false,
    situation:"Taxied to runway 16, ready for departure.",
    setup:{aircraft:"Cessna 172, N58423",airport:"KPWK",intention:"VFR departure south, 3,500 ft"},
    atc_says:"Chicago Executive Tower, Runway 16.",
    pilot_template:"[Tower], [Aircraft Type] [N-Number], [position], ready for [departure type], [direction/altitude].",
    correct_response:"Chicago Executive Tower, Cessna 172 November Five Eight Four Two Three, runway one six, ready for VFR departure to the south, request three thousand five hundred.",
    breakdown:[{part:"Chicago Executive Tower",why:"Address the tower frequency."},{part:"runway one six",why:"State your position."},{part:"ready for VFR departure to the south",why:"Type and direction of departure."},{part:"request three thousand five hundred",why:"Requested cruising altitude."}],
    common_mistakes:["Saying 'ready for takeoff' before ATC clears you — never say 'takeoff' first","Not stating direction of flight"],
    atc_response_example:"Cessna Four Two Three, runway one six, cleared for takeoff, fly runway heading, departure 124.0.",
    pilot_readback:"Cleared for takeoff runway one six, fly runway heading, departure 124.0, Cessna Four Two Three.",
    readback_rule:"Read back the runway, cleared for takeoff, and any heading/frequency assignments.",
    ref:"AIM 4-3-9, 4-3-10" },
  { id:"atis",    phase:"Preflight", icon:"📡", title:"Getting ATIS",               color:C.blue,   pro:false,
    situation:"Inbound to KMDW. Need ATIS before calling approach.",
    setup:{aircraft:"Cessna 172, N58423",airport:"KMDW",atis_freq:"135.075"},
    atc_says:"Chicago Midway information Golf. Wind 250 at 12. Visibility 10. Sky clear. Temperature 24, dewpoint 14. Altimeter 30.05. ILS runway 31C in use. Advise you have Golf.",
    pilot_template:"Write down: ATIS identifier, wind, visibility, ceiling, temp/dew, altimeter, active runway.",
    correct_response:"[Approach], [Aircraft Type] [N-Number], [position/altitude], inbound [airport], information Golf.",
    breakdown:[{part:"Information Golf",why:"Phonetic letter that changes every hour — confirms you have current ATIS."},{part:"Wind 250 at 12",why:"Direction in degrees magnetic, speed in knots."},{part:"Altimeter 30.05",why:"Set this before entering the airport's airspace."},{part:"ILS runway 31C",why:"Know the active runway before calling approach."}],
    common_mistakes:["Not writing all ATIS info before calling","Forgetting to tell ATC which information you have","Not knowing the active runway"],
    atc_response_example:"Cessna Four Two Three, radar contact, descend and maintain three thousand.",
    pilot_readback:"Descend and maintain three thousand, Cessna Four Two Three.",
    readback_rule:"Read back all altitude assignments.",
    ref:"AIM 4-1-13" },
  { id:"pattern", phase:"Approach",  icon:"🛬", title:"Entering the Traffic Pattern",color:C.purple, pro:true,
    situation:"10 miles out from KGYY inbound for landing.",
    setup:{aircraft:"Cessna 172, N58423",airport:"KGYY",altitude:"2,500 ft MSL",atis:"Information Delta, runway 30"},
    atc_says:"Gary Regional Tower.",
    pilot_template:"[Tower], [Aircraft Type] [N-Number], [position], [altitude], inbound for [full stop/touch-and-go], information [ATIS].",
    correct_response:"Gary Regional Tower, Cessna 172 November Five Eight Four Two Three, ten miles southeast, two thousand five hundred, inbound for full stop, information Delta.",
    breakdown:[{part:"ten miles southeast",why:"Distance and direction from airport."},{part:"two thousand five hundred",why:"Your current altitude helps ATC sequence traffic."},{part:"inbound for full stop",why:"'Full stop' = landing and exiting. 'Touch-and-go' = staying in pattern."},{part:"information Delta",why:"Confirms current ATIS."}],
    common_mistakes:["Not knowing distance/bearing from airport","Saying 'landing' instead of 'full stop'","Forgetting ATIS on first contact"],
    atc_response_example:"Cessna Four Two Three, report three mile final runway three zero.",
    pilot_readback:"Report three mile final runway three zero, Cessna Four Two Three.",
    readback_rule:"Read back runway assignments and reporting point instructions.",
    ref:"AIM 4-3-2, 4-3-3" },
  { id:"emergency",phase:"Emergency",icon:"🚨", title:"Declaring a Mayday",         color:C.red,    pro:true,
    situation:"Engine losing power at 4,500 ft, 15 miles NW of KORD.",
    setup:{aircraft:"Cessna 172, N58423",situation:"Engine failure",altitude:"4,500 ft MSL",squawk:"7700"},
    atc_says:"(You initiate — no time to wait for ATC.)",
    pilot_template:"MAYDAY MAYDAY MAYDAY, [Facility], [Type] [N-Number], [emergency], [altitude], [position], [souls], [fuel], [intentions].",
    correct_response:"MAYDAY MAYDAY MAYDAY, Chicago Approach, Cessna 172 November Five Eight Four Two Three, engine failure, four thousand five hundred, fifteen miles northwest O'Hare, two souls on board, one hour fuel, squawking seven seven zero zero, request immediate vectors nearest airport.",
    breakdown:[{part:"MAYDAY MAYDAY MAYDAY",why:"Say it THREE times — internationally recognized distress signal."},{part:"nature of emergency",why:"ATC needs to know what's wrong to send appropriate services."},{part:"two souls on board",why:"'Souls on board' includes pilot — tells rescue crews how many people."},{part:"one hour fuel",why:"Fuel remaining in TIME, not gallons."},{part:"squawking seven seven zero zero",why:"Squawk 7700 IMMEDIATELY — triggers ATC radar alert."}],
    common_mistakes:["Waiting too long to declare","Not squawking 7700","Saying Mayday only once","Giving fuel in gallons instead of time","Forgetting souls on board"],
    atc_response_example:"Cessna Four Two Three, roger Mayday, turn left heading 150, vectors ILS runway 28R, descend maintain two thousand. Emergency equipment standing by.",
    pilot_readback:"Left heading 150, descend two thousand, Cessna Four Two Three.",
    readback_rule:"Read back critical instructions but don't delay flying. Aviate, Navigate, Communicate.",
    ref:"AIM 6-3-1, 6-3-4" },
  { id:"ffollowing",phase:"Enroute", icon:"🛩️", title:"Requesting Flight Following",color:"#0891B2",pro:true,
    situation:"VFR at 4,500 ft, KGYY to KRAC. Want radar traffic advisories.",
    setup:{aircraft:"Cessna 172, N58423",altitude:"4,500 ft MSL",destination:"KRAC (Racine, WI)"},
    atc_says:"Chicago Approach.",
    pilot_template:"[Approach], [Type] [N-Number], VFR, [position], [altitude], request flight following to [destination].",
    correct_response:"Chicago Approach, Cessna 172 November Five Eight Four Two Three, VFR, five miles north Gary Regional, four thousand five hundred, request flight following to Racine Wisconsin.",
    breakdown:[{part:"VFR",why:"Tells ATC you're operating under visual flight rules."},{part:"five miles north of Gary Regional",why:"Your position relative to a known airport."},{part:"four thousand five hundred",why:"Your altitude for traffic separation."},{part:"request flight following to Racine",why:"Destination so ATC can coordinate handoffs."}],
    common_mistakes:["Not saying 'request' — it's workload permitting","Forgetting to state VFR","Not having squawk code ready — ATC will assign one"],
    atc_response_example:"Cessna Four Two Three, radar contact five miles north Gary, squawk 4521, maintain VFR.",
    pilot_readback:"Squawk 4521, maintain VFR, Cessna Four Two Three.",
    readback_rule:"Always read back squawk codes immediately.",
    ref:"AIM 4-1-15, 4-1-18" },
  { id:"numbers",  phase:"General",  icon:"🔢", title:"Numbers & Readback Rules",   color:C.navy,   pro:false,
    situation:"Master how to say numbers and what you MUST always read back.",
    setup:{note:"Most common source of errors in ATC communication"},
    atc_says:"Reference: How to speak numbers correctly in aviation radio.",
    pilot_template:"Numbers spoken digit by digit with specific exceptions.",
    correct_response:"Altitude: 'niner thousand five hundred' | Heading: 'heading two seven zero' | Frequency: 'one two four point three five' | Squawk: 'four five two one'",
    breakdown:[{part:"Altitude digits individually",why:"9,500 feet = 'niner thousand five hundred'."},{part:"'Niner' not 'nine'",why:"'Nine' sounds like German 'nein'. 'Niner' is internationally unambiguous."},{part:"Heading: three digits always",why:"Heading 90° = 'zero niner zero', not 'ninety'."},{part:"Frequency: each digit + decimal",why:"124.35 = 'one two four point three five'."}],
    common_mistakes:["Saying 'nine' instead of 'niner'","Giving runway as single digit instead of two-digit","Reading frequency as a whole number"],
    atc_response_example:"(Practice: altitude 7,500 / heading 180 / squawk 2347 / frequency 118.9)",
    pilot_readback:"Seven thousand five hundred, heading one eight zero, squawk two three four seven, frequency one one eight point niner.",
    readback_rule:"MANDATORY READBACKS: Runway assignments, cleared for takeoff/landing, hold short, altimeter, squawk, headings, altitudes, frequency changes.",
    ref:"AIM 4-2-7" },
];

const ATC_PHASES = ["All","Preflight","Ground","Tower","Approach","Enroute","Emergency","General"];

// ─── SMALL SHARED UI ──────────────────────────────────────────────────────────
function Checkbox({ checked, onChange, color=C.blue }) {
  return (
    <div onClick={e=>{e.stopPropagation();onChange();}} style={{width:20,height:20,borderRadius:5,flexShrink:0,cursor:"pointer",
      border:`2px solid ${checked?color:C.borderDark}`,
      background:checked?color:C.white,
      display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s"}}>
      {checked && <svg width="11" height="9" viewBox="0 0 11 9" fill="none"><path d="M1 4L4.5 7.5L10 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </div>
  );
}

// EditRow must live OUTSIDE ProfileTab so React doesn't treat it as a new
// component type on every render (which would unmount/remount and lose focus).
function EditRow({ label, fieldKey, placeholder, profile, editField, setEditField, tmpVal, setTmpVal, onSave }) {
  return (
    <div style={{padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
      <div style={{fontSize:11,fontWeight:600,color:C.textMuted,marginBottom:3}}>{label}</div>
      {editField===fieldKey
        ? <div style={{display:"flex",gap:7,alignItems:"center"}}>
            <input className="input-field" value={tmpVal} onChange={e=>setTmpVal(e.target.value)}
              placeholder={placeholder} style={{flex:1}}
              onKeyDown={e=>{if(e.key==="Enter"){onSave(fieldKey,tmpVal);setEditField(null);}}}
              autoFocus/>
            <button className="btn-primary" onClick={()=>{onSave(fieldKey,tmpVal);setEditField(null);}}
              style={{padding:"8px 14px",fontSize:12,borderRadius:8}}>Save</button>
            <button onClick={()=>setEditField(null)}
              style={{padding:"8px 10px",fontSize:12,borderRadius:8,background:"transparent",border:`1px solid ${C.border}`,color:C.textMuted}}>✕</button>
          </div>
        : <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span style={{fontSize:13,color:profile[fieldKey]?C.text:C.textLight}}>{profile[fieldKey]||<span style={{fontStyle:"italic"}}>{placeholder}</span>}</span>
            <button onClick={()=>{setTmpVal(profile[fieldKey]||"");setEditField(fieldKey);}}
              style={{fontSize:11,color:C.blue,background:"transparent",fontWeight:600,padding:"2px 6px"}}>Edit</button>
          </div>}
    </div>
  );
}

function Badge({ label, color=C.blue, bg }) {
  return <span style={{padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:500,
    color:color,background:bg||color+"18",border:`1px solid ${color}33`}}>{label}</span>;
}

function SectionTitle({ title, sub }) {
  return <div style={{marginBottom:16}}>
    <h2 style={{fontSize:17,fontWeight:700,color:C.navy,marginBottom:3}}>{title}</h2>
    {sub&&<p style={{fontSize:13,color:C.textMuted}}>{sub}</p>}
  </div>;
}

function ProBadge() {
  return <span style={{padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:700,
    color:C.gold,background:C.goldLight,border:`1px solid ${C.gold}44`,letterSpacing:.5}}>PRO</span>;
}

function LockedRow({ label, onUpgrade }) {
  return <div onClick={onUpgrade} style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",
    background:C.white,border:`1px solid ${C.border}`,borderRadius:12,cursor:"pointer",
    transition:"all .18s"}}
    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.blue;e.currentTarget.style.background=C.blueLight;}}
    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.white;}}>
    <div style={{width:36,height:36,borderRadius:9,background:C.surfaceAlt,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>🔒</div>
    <div style={{flex:1}}><div style={{fontSize:13,fontWeight:500,color:C.textMid,marginBottom:2}}>{label}</div><div style={{fontSize:11,color:C.blue,fontWeight:600}}>Unlock with Pro →</div></div>
  </div>;
}

function Spinner() {
  return <div style={{width:16,height:16,border:`2px solid rgba(255,255,255,.3)`,borderTopColor:"#fff",borderRadius:"50%",animation:"spin .8s linear infinite"}}/>;
}

function TypingDots() {
  return <div style={{display:"flex",gap:5,padding:"12px 16px",alignItems:"center"}}>
    {[0,1,2].map(i=><div key={i} style={{width:7,height:7,borderRadius:"50%",background:C.blue,opacity:.7,animation:`pulse 1.2s ease-in-out ${i*.2}s infinite`}}/>)}
  </div>;
}

// ─── LEGAL MODAL ─────────────────────────────────────────────────────────────
function WelcomeScreen({ onContinue }) {
  const [step, setStep] = useState(0);
  const slides = [
    {
      emoji: "✈️",
      title: "Welcome to PilotAI",
      subtitle: "Your personal AI flight instructor",
      body: "The most complete aviation learning platform ever built. Designed by pilots, for pilots — at every stage of the journey.",
      cta: "Let's Go →",
    },
    {
      emoji: "🧠",
      title: "AI That Knows You",
      subtitle: "Not generic. Personal.",
      body: "Tell us what you hold and what you're studying for. PilotAI tailors every answer, every quiz, every flashcard to your exact level — and gets smarter the more you use it.",
      cta: "That's What I Need →",
    },
    {
      emoji: "🎯",
      title: "Built to Challenge You",
      subtitle: "Growth happens at the edge of comfort",
      body: "PilotAI doesn't just answer questions — it challenges you to think like a pilot. Oral exam simulation, real ATC scenarios, adaptive quizzes, and a CFI that pushes back.",
      cta: "I'm Ready →",
    },
    {
      emoji: "🚀",
      title: "Everything in One Place",
      subtitle: "No more app-switching",
      body: "Logbook. Flashcards. METAR decoder. W&B calculator. Visual diagrams. Study guides. Scenario simulator. ATC trainer. All personalized. All here.",
      cta: "Create My Profile →",
    },
  ];
  const s = slides[step];
  const isLast = step === slides.length - 1;

  return (
    <div style={{minHeight:"100vh",background:`linear-gradient(160deg, #0F1E35 0%, #1A2B4A 50%, #0D1828 100%)`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,fontFamily:"'Inter',sans-serif"}}>
      <style>{CSS}</style>
      {/* Stars */}
      <div style={{position:"fixed",inset:0,pointerEvents:"none",overflow:"hidden"}}>
        {[...Array(24)].map((_,i)=>(
          <div key={i} style={{position:"absolute",width:i%3===0?2:1.5,height:i%3===0?2:1.5,borderRadius:"50%",background:"rgba(255,255,255,0.6)",top:`${(i*13+7)%90}%`,left:`${(i*17+5)%95}%`,animation:`pulse ${2+i%3}s ease-in-out ${i*0.3}s infinite`}}/>
        ))}
      </div>

      <div style={{width:"100%",maxWidth:400,position:"relative",zIndex:1}}>
        {/* Dot progress */}
        <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:40}}>
          {slides.map((_,i)=>(
            <div key={i} style={{width:i===step?24:8,height:8,borderRadius:4,background:i===step?"#F5A623":i<step?"rgba(245,166,35,.4)":"rgba(255,255,255,.2)",transition:"all .35s ease"}}/>
          ))}
        </div>

        {/* Card */}
        <div key={step} style={{background:"rgba(255,255,255,.07)",backdropFilter:"blur(20px)",border:"1px solid rgba(255,255,255,.12)",borderRadius:28,padding:"40px 32px 36px",textAlign:"center",animation:"fadeUp .45s ease-out",boxShadow:"0 32px 80px rgba(0,0,0,.4)"}}>
          <div style={{fontSize:72,marginBottom:20,filter:"drop-shadow(0 0 20px rgba(245,166,35,.3))",lineHeight:1}}>{s.emoji}</div>
          <div style={{fontSize:11,fontWeight:700,color:"#F5A623",letterSpacing:2,marginBottom:10,textTransform:"uppercase"}}>{s.subtitle}</div>
          <h1 style={{fontSize:28,fontWeight:800,color:"#FFFFFF",marginBottom:16,lineHeight:1.2,letterSpacing:-.5}}>{s.title}</h1>
          <p style={{fontSize:15,color:"rgba(255,255,255,.7)",lineHeight:1.75,marginBottom:36}}>{s.body}</p>
          <button onClick={()=>isLast?onContinue():setStep(s=>s+1)}
            style={{width:"100%",padding:"16px",borderRadius:14,background:"linear-gradient(135deg,#F5A623,#D97706)",color:"#0F1E35",fontWeight:800,fontSize:16,border:"none",cursor:"pointer",transition:"all .2s",boxShadow:"0 8px 24px rgba(245,166,35,.35)",letterSpacing:-.2}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 12px 32px rgba(245,166,35,.5)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 8px 24px rgba(245,166,35,.35)";}}>
            {s.cta}
          </button>
          {step > 0 && (
            <button onClick={()=>setStep(s=>s-1)} style={{marginTop:14,background:"transparent",border:"none",color:"rgba(255,255,255,.4)",fontSize:13,cursor:"pointer",fontFamily:"'Inter',sans-serif"}}>← Back</button>
          )}
        </div>

        {/* Safety note - subtle, at bottom */}
        <p style={{textAlign:"center",marginTop:24,fontSize:11,color:"rgba(255,255,255,.3)",lineHeight:1.6}}>
          ⚠️ PilotAI is a study tool. Always verify with official FAA publications and a certified flight instructor.
        </p>
      </div>
    </div>
  );
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
function Onboarding({ onComplete }) {
  const [step, setStep]   = useState(0); // 0=welcome, 1=name/email, 2=certs, 3=done
  const [form, setForm]   = useState({ firstName:"", lastName:"", email:"", hours:"", aircraft:"", certsHeld:[], certsStudying:[] });
  const [errors, setErrors] = useState({});

  function update(k, v) { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:""})); }

  function toggleHeld(id) {
    setForm(f=>({ ...f, certsHeld: f.certsHeld.includes(id) ? f.certsHeld.filter(x=>x!==id) : [...f.certsHeld,id] }));
  }
  function toggleStudying(id) {
    setForm(f=>({ ...f, certsStudying: f.certsStudying.includes(id) ? f.certsStudying.filter(x=>x!==id) : [...f.certsStudying,id] }));
  }

  function validateStep1() {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (step === 1 && !validateStep1()) return;
    if (step < 3) setStep(s=>s+1);
    else onComplete(form);
  }

  const steps = ["Welcome","Your Details","Your Pilot Profile","All Set!"];
  const progress = ((step)/3)*100;

  return (
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{width:"100%",maxWidth:460,animation:"fadeUp .5s ease-out"}}>

        {/* Progress */}
        <div style={{marginBottom:28}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:32,height:32,borderRadius:8,background:C.navy,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <span style={{color:C.white,fontSize:16}}>✈</span>
              </div>
              <span style={{fontWeight:700,fontSize:16,color:C.navy}}>PilotAI</span>
            </div>
            <span style={{fontSize:12,color:C.textMuted,fontWeight:500}}>Step {step+1} of 4</span>
          </div>
          <div style={{height:4,background:C.border,borderRadius:4}}>
            <div style={{height:"100%",background:C.blue,borderRadius:4,width:`${progress}%`,transition:"width .4s ease"}}/>
          </div>
        </div>

        <div style={{background:C.white,borderRadius:20,padding:"28px 28px 24px",boxShadow:"0 2px 20px rgba(0,0,0,.06)",border:`1px solid ${C.border}`}}>

          {/* STEP 0 — Welcome */}
          {step===0&&(
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:64,marginBottom:16}}>✈️</div>
              <h1 style={{fontSize:26,fontWeight:800,color:C.navy,marginBottom:8}}>Welcome to PilotAI</h1>
              <p style={{fontSize:14,color:C.textMuted,lineHeight:1.7,marginBottom:8}}>The complete aviation learning platform — built specifically for pilots at every stage of their journey.</p>
              <div style={{display:"grid",gap:10,marginBottom:24,textAlign:"left"}}>
                {[["🤖 AI Tutor","Personalized to your cert level and study goals"],["📚 Reference Library","FARs, AIM, procedures, and mnemonics"],["🎯 Knowledge Quizzes","FAA written test practice with AIM references"],["📻 ATC Trainer","Real scenarios graded by AI like a CFI"],["🔧 Pilot Tools","METAR decoder, W&B, crosswind, fuel planner"]].map(([t,d])=>(
                  <div key={t} style={{display:"flex",gap:12,alignItems:"flex-start",padding:"10px 14px",background:C.bg,borderRadius:10}}>
                    <span style={{fontSize:18,flexShrink:0}}>{t.split(" ")[0]}</span>
                    <div><div style={{fontSize:13,fontWeight:600,color:C.navy}}>{t.slice(3)}</div><div style={{fontSize:12,color:C.textMuted}}>{d}</div></div>
                  </div>
                ))}
              </div>
              <button className="btn-primary" onClick={next} style={{width:"100%",padding:"14px",borderRadius:12,fontSize:15}}>Get Started →</button>
            </div>
          )}

          {/* STEP 1 — Name & Email */}
          {step===1&&(
            <div>
              <h2 style={{fontSize:20,fontWeight:700,color:C.navy,marginBottom:4}}>Create Your Profile</h2>
              <p style={{fontSize:13,color:C.textMuted,marginBottom:20}}>Your info helps personalize your AI tutor experience.</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
                <div>
                  <label style={{fontSize:12,fontWeight:600,color:C.textMid,display:"block",marginBottom:5}}>First Name *</label>
                  <input className="input-field" value={form.firstName} onChange={e=>update("firstName",e.target.value)} placeholder="John"/>
                  {errors.firstName&&<p style={{fontSize:11,color:C.red,marginTop:4}}>{errors.firstName}</p>}
                </div>
                <div>
                  <label style={{fontSize:12,fontWeight:600,color:C.textMid,display:"block",marginBottom:5}}>Last Name</label>
                  <input className="input-field" value={form.lastName} onChange={e=>update("lastName",e.target.value)} placeholder="Smith"/>
                </div>
              </div>
              <div style={{marginBottom:12}}>
                <label style={{fontSize:12,fontWeight:600,color:C.textMid,display:"block",marginBottom:5}}>Email Address *</label>
                <input className="input-field" type="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder="john@example.com"/>
                {errors.email&&<p style={{fontSize:11,color:C.red,marginTop:4}}>{errors.email}</p>}
                <p style={{fontSize:11,color:C.textLight,marginTop:4}}>Used for study reminders and account recovery. We never sell your data.</p>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
                <div>
                  <label style={{fontSize:12,fontWeight:600,color:C.textMid,display:"block",marginBottom:5}}>Flight Hours</label>
                  <input className="input-field" value={form.hours} onChange={e=>update("hours",e.target.value)} placeholder="e.g. 85"/>
                </div>
                <div>
                  <label style={{fontSize:12,fontWeight:600,color:C.textMid,display:"block",marginBottom:5}}>Primary Aircraft</label>
                  <input className="input-field" value={form.aircraft} onChange={e=>update("aircraft",e.target.value)} placeholder="e.g. C172"/>
                </div>
              </div>
              <button className="btn-primary" onClick={next} style={{width:"100%",padding:"13px",borderRadius:12,fontSize:14}}>Continue →</button>
            </div>
          )}

          {/* STEP 2 — Certs */}
          {step===2&&(
            <div>
              <h2 style={{fontSize:20,fontWeight:700,color:C.navy,marginBottom:4}}>Your Pilot Profile</h2>
              <p style={{fontSize:13,color:C.textMuted,marginBottom:20}}>Select all that apply — your AI tutor will adapt to exactly where you are.</p>

              {/* Held */}
              <div style={{marginBottom:20}}>
                <div style={{fontSize:13,fontWeight:700,color:C.navy,marginBottom:3}}>Certificates & Ratings You Hold</div>
                <div style={{fontSize:12,color:C.textMuted,marginBottom:10}}>Check everything you currently hold</div>
                <div style={{display:"grid",gap:7}}>
                  {CERTS_HELD.map(c=>{
                    const checked = form.certsHeld.includes(c.id);
                    return (
                      <div key={c.id} className="check-row" onClick={()=>toggleHeld(c.id)}
                        style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderRadius:10,cursor:"pointer",
                          background:checked?C.blueLight:C.white,border:`1.5px solid ${checked?C.blue:C.border}`,transition:"all .15s"}}>
                        <Checkbox checked={checked} onChange={()=>toggleHeld(c.id)} color={C.blue}/>
                        <span style={{fontSize:16}}>{c.icon}</span>
                        <span style={{fontSize:13,fontWeight:checked?600:400,color:checked?C.blue:C.textMid}}>{c.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Studying */}
              <div style={{marginBottom:20}}>
                <div style={{fontSize:13,fontWeight:700,color:C.navy,marginBottom:3}}>Currently Studying For</div>
                <div style={{fontSize:12,color:C.textMuted,marginBottom:10}}>Select your active study goals — AI tunes every answer to these</div>
                <div style={{display:"grid",gap:7}}>
                  {CERTS_STUDYING.map(c=>{
                    const checked = form.certsStudying.includes(c.id);
                    return (
                      <div key={c.id} className="check-row" onClick={()=>toggleStudying(c.id)}
                        style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderRadius:10,cursor:"pointer",
                          background:checked?c.color+"14":C.white,border:`1.5px solid ${checked?c.color:C.border}`,transition:"all .15s"}}>
                        <Checkbox checked={checked} onChange={()=>toggleStudying(c.id)} color={c.color}/>
                        <span style={{fontSize:16}}>{c.icon}</span>
                        <span style={{fontSize:13,fontWeight:checked?600:400,color:checked?c.color:C.textMid}}>{c.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button className="btn-primary" onClick={next} style={{width:"100%",padding:"13px",borderRadius:12,fontSize:14}}>Save & Continue →</button>
            </div>
          )}

          {/* STEP 3 — Done */}
          {step===3&&(
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:60,marginBottom:14}}>🎉</div>
              <h2 style={{fontSize:22,fontWeight:800,color:C.navy,marginBottom:8}}>You're all set, {form.firstName||"Pilot"}!</h2>
              <p style={{fontSize:14,color:C.textMuted,lineHeight:1.7,marginBottom:8}}>Your AI tutor is ready and personalized to your profile.</p>
              {form.certsStudying.length>0&&(
                <div style={{background:C.blueLight,border:`1px solid ${C.blue}33`,borderRadius:12,padding:"12px 16px",marginBottom:16,textAlign:"left"}}>
                  <div style={{fontSize:12,fontWeight:600,color:C.blue,marginBottom:6}}>🤖 AI Tuned For:</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                    {form.certsStudying.map(id=>{
                      const c=CERTS_STUDYING.find(x=>x.id===id);
                      return c?<Badge key={id} label={c.label} color={c.color}/>:null;
                    })}
                  </div>
                </div>
              )}
              <div style={{background:C.bg,borderRadius:12,padding:"12px 16px",marginBottom:20,textAlign:"left"}}>
                <div style={{fontSize:12,fontWeight:600,color:C.navy,marginBottom:4}}>Your Profile</div>
                {[["Name",`${form.firstName} ${form.lastName}`.trim()],["Email",form.email],["Flight Hours",form.hours||"Not set"],["Aircraft",form.aircraft||"Not set"]].map(([l,v])=>(
                  v&&<div key={l} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:`1px solid ${C.border}`,fontSize:12}}>
                    <span style={{color:C.textMuted}}>{l}</span><span style={{color:C.text,fontWeight:500}}>{v}</span>
                  </div>
                ))}
              </div>
              <button className="btn-primary" onClick={()=>onComplete(form)} style={{width:"100%",padding:"14px",borderRadius:12,fontSize:15}}>Enter PilotAI →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PAYWALL MODAL ────────────────────────────────────────────────────────────
function PaywallModal({ reason, onClose, onUpgrade }) {
  const features = [
    {icon:"💬",label:"AI Chat",          free:"5 msg/day",    pro:"Unlimited"},
    {icon:"📚",label:"Reference Library",free:"2 categories", pro:"All 6"},
    {icon:"🎯",label:"Knowledge Quizzes",free:"1/day",        pro:"Unlimited"},
    {icon:"🔧",label:"Pilot Tools",      free:"Basic",        pro:"All tools"},
    {icon:"📻",label:"ATC Trainer",      free:"4 scenarios",  pro:"All scenarios"},
    {icon:"📊",label:"Progress Tracking",free:"Basic",        pro:"Full analytics"},
  ];
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",backdropFilter:"blur(4px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16,animation:"fadeIn .2s"}}>
      <div style={{width:"100%",maxWidth:400,background:C.white,borderRadius:20,overflow:"hidden",maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 60px rgba(0,0,0,.15)",animation:"slideUp .3s ease-out"}}>
        <div style={{padding:"24px 22px 18px",background:`linear-gradient(135deg,${C.navy},${C.navyLight})`,textAlign:"center",position:"relative"}}>
          <button onClick={onClose} style={{position:"absolute",top:12,right:12,width:28,height:28,borderRadius:"50%",background:"rgba(255,255,255,.15)",color:"rgba(255,255,255,.8)",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
          <div style={{fontSize:40,marginBottom:10}}>🏆</div>
          <div style={{fontSize:20,fontWeight:800,color:C.white,marginBottom:4}}>PilotAI Pro</div>
          <p style={{fontSize:13,color:"rgba(255,255,255,.7)",marginBottom:16,lineHeight:1.6}}>{reason||"The complete aviation learning cockpit."}</p>
          <div style={{display:"inline-block",background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.2)",borderRadius:12,padding:"10px 24px"}}>
            <div style={{fontSize:28,fontWeight:800,color:C.white}}>$10.99</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.6)",letterSpacing:.5}}>PER MONTH · CANCEL ANYTIME</div>
          </div>
        </div>
        <div style={{padding:"16px 18px 8px"}}>
          <div style={{display:"grid",gap:8}}>
            {features.map((f,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:C.bg,borderRadius:10}}>
                <span style={{fontSize:18,flexShrink:0}}>{f.icon}</span>
                <div style={{flex:1}}><div style={{fontSize:13,fontWeight:500,color:C.navy,marginBottom:2}}>{f.label}</div>
                  <div style={{display:"flex",gap:6,alignItems:"center",fontSize:11}}>
                    <span style={{color:C.textLight,background:C.surfaceAlt,borderRadius:4,padding:"1px 6px"}}>{f.free}</span>
                    <span style={{color:C.textLight}}>→</span>
                    <span style={{color:C.green,fontWeight:600,background:C.greenLight,borderRadius:4,padding:"1px 6px"}}>{f.pro}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{padding:"14px 18px 22px",display:"grid",gap:9}}>
          <button onClick={onUpgrade} style={{width:"100%",padding:"14px",borderRadius:12,background:C.blue,color:C.white,fontWeight:700,fontSize:14,transition:"all .2s",boxShadow:`0 4px 16px ${C.blue}44`}}
            onMouseEnter={e=>e.currentTarget.style.background="#1d4ed8"} onMouseLeave={e=>e.currentTarget.style.background=C.blue}>
            Upgrade to Pro — $10.99/month
          </button>
          <button onClick={onClose} style={{width:"100%",padding:"11px",borderRadius:12,background:"transparent",border:`1.5px solid ${C.border}`,color:C.textMuted,fontSize:13}}>Continue with Free</button>
          <p style={{textAlign:"center",fontSize:10,color:C.textLight}}>Managed by Apple. Cancel anytime in iOS Settings → Subscriptions.</p>
        </div>
      </div>
    </div>
  );
}

// ─── HOME TAB ─────────────────────────────────────────────────────────────────
function HomeTab({onAsk, isPro, onShowPaywall, profile, setTab}) {
  const studyItems = (profile.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)).filter(Boolean);
  return (
    <div style={{flex:1,overflowY:"auto",padding:"20px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:660,margin:"0 auto"}}>
        {/* Greeting */}
        <div style={{marginBottom:20}}>
          <h1 style={{fontSize:22,fontWeight:800,color:C.navy,marginBottom:4}}>
            Good {new Date().getHours()<12?"morning":new Date().getHours()<18?"afternoon":"evening"}, {profile.firstName||"Pilot"} ✈️
          </h1>
          <p style={{fontSize:13,color:C.textMuted}}>Your AI aviation tutor is ready. What would you like to work on?</p>
        </div>

        {/* Study path banner */}
        {studyItems.length>0&&(
          <div onClick={()=>setTab("profile")} style={{background:C.blueLight,border:`1px solid ${C.blue}33`,borderRadius:14,padding:"12px 16px",marginBottom:18,cursor:"pointer",transition:"all .18s"}}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.blue;e.currentTarget.style.background="#dbeafe";}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=`${C.blue}33`;e.currentTarget.style.background=C.blueLight;}}>
            <div style={{fontSize:11,fontWeight:700,color:C.blue,letterSpacing:.5,marginBottom:6}}>🤖 AI TUNED TO YOUR STUDY GOALS</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:4}}>
              {studyItems.map(c=><Badge key={c.id} label={c.label} color={c.color}/>)}
            </div>
            <div style={{fontSize:11,color:C.blue}}>Tap to update your profile →</div>
          </div>
        )}

        {/* Pro upsell */}
        {!isPro&&(
          <div onClick={onShowPaywall} style={{background:`linear-gradient(135deg,${C.navy},${C.navyLight})`,borderRadius:14,padding:"14px 18px",marginBottom:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",transition:"all .2s"}}
            onMouseEnter={e=>e.currentTarget.style.opacity=".92"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:C.white,marginBottom:2}}>🏆 Upgrade to PilotAI Pro</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.6)"}}>Unlimited chat · All tools · All ATC scenarios</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:16,fontWeight:800,color:C.white}}>$10.99</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.5)"}}>/ month</div>
            </div>
          </div>
        )}

        {/* Quick questions */}
        <div style={{fontSize:13,fontWeight:600,color:C.textMid,marginBottom:10}}>Quick Questions</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:9,marginBottom:20}}>
          {SUGGESTED.map((q,i)=>(
            <button key={i} className="card card-hover" onClick={()=>onAsk(q.text)}
              style={{padding:"12px 14px",textAlign:"left",transition:"all .18s",animation:`fadeUp ${.2+i*.06}s ease-out`,cursor:"pointer"}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:5}}>
                <span style={{fontSize:14}}>{q.icon}</span>
                <Badge label={q.category} color={C.blue}/>
              </div>
              <div style={{fontSize:12,color:C.textMid,lineHeight:1.5}}>{q.text}</div>
            </button>
          ))}
        </div>

        {/* Nav tiles */}
        <div style={{fontSize:13,fontWeight:600,color:C.textMid,marginBottom:10}}>Explore</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
          {[
            {id:"library",  icon:"📚",title:"Reference Library",   desc:"FARs, AIM & procedures",         color:C.amber},
            {id:"studyhub", icon:"📖",title:"Study Hub",           desc:"Guides, plans & learning path",   color:C.blue},
            {id:"atc",      icon:"📻",title:"ATC Trainer",         desc:"Real scenarios + AI grading",     color:C.green},
            {id:"scenario", icon:"🎲",title:"Scenario Simulator",  desc:"What would you do?",              color:C.purple},
            {id:"visual",   icon:"👁️",title:"Visual Learning",     desc:"Interactive diagrams",            color:"#0891B2"},
            {id:"tools",    icon:"🔧",title:"Pilot Tools",         desc:"METAR, W&B, crosswind",           color:C.navy},
          ].map(t=>(
            <button key={t.id} className="card card-hover" onClick={()=>setTab(t.id)}
              style={{padding:"14px",textAlign:"left",transition:"all .18s",cursor:"pointer"}}>
              <div style={{width:36,height:36,borderRadius:9,background:t.color+"14",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,marginBottom:9}}>{t.icon}</div>
              <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:2}}>{t.title}</div>
              <div style={{fontSize:11,color:C.textMuted}}>{t.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── CHAT TAB ─────────────────────────────────────────────────────────────────
function ChatTab({messages,loading,input,setInput,onSend,onKey,inputRef,endRef,isPro,chatCount,onShowPaywall,profile}) {
  const atLimit=!isPro&&chatCount>=FREE_CHAT_LIMIT;
  const remaining=Math.max(0,FREE_CHAT_LIMIT-chatCount);

  // Smart suggested questions based on what the pilot is studying
  const studyId = (profile?.certsStudying||[])[0];
  const SMART_SUGGESTIONS = {
    ir_s:      ["Explain the 5 T's for approach procedures","Walk me through lost comms in IMC — FAR 91.185","What makes an airport a valid IFR alternate?","Explain glideslope intercept from below vs above"],
    ppl_s:     ["What does a METAR tell me and how do I read it?","Explain the traffic pattern and radio calls for each leg","When do I need a flight plan?","What is density altitude and why does it matter?"],
    checkride: ["Ask me an oral exam question about weather minimums","What are the most common checkride failures?","Quiz me on the ACS standards for my certificate","What documents does a DPE check first?"],
    cpl_s:     ["Explain chandelles step by step","What commercial maneuvers are on the ACS?","What are the FAR 61.129 requirements for CPL?","Explain complex vs high-performance aircraft differences"],
    atp_s:     ["Explain CRM and its components","What does Part 121 require for alternates?","Walk me through ETOPS basics","What is the ATP CTP course requirement?"],
    default:   ["What does IMSAFE stand for?","Explain Class B airspace","Walk me through a GUMPS check","What documents must be in the aircraft?"],
  };
  const suggestions = SMART_SUGGESTIONS[studyId] || SMART_SUGGESTIONS.default;

  function renderMessageContent(m) {
    // If message has parsed parts (text + SVG), render them separately
    if (m.parts && m.parts.length > 0) {
      return m.parts.map((part, pi) => {
        if (part.type === "svg") {
          return (
            <div key={pi} style={{margin:"10px 0",background:C.bg,borderRadius:12,padding:"12px",border:`1px solid ${C.border}`,overflow:"hidden"}}
              dangerouslySetInnerHTML={{__html: part.content}}/>
          );
        }
        return <div key={pi} style={{whiteSpace:"pre-wrap",lineHeight:1.7}}>{part.content}</div>;
      });
    }
    return <div style={{whiteSpace:"pre-wrap",lineHeight:1.7}}>{m.content}</div>;
  }

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {!isPro&&<div style={{padding:"8px 16px",background:C.amberLight,borderBottom:`1px solid ${C.amber}33`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <span style={{fontSize:12,color:C.amber,fontWeight:500}}>{atLimit?"Daily limit reached":` ${remaining} free message${remaining!==1?"s":""} remaining today`}</span>
        <button onClick={onShowPaywall} style={{background:C.amber,color:C.white,borderRadius:6,fontSize:11,fontWeight:600,padding:"3px 10px"}}>Upgrade</button>
      </div>}
      <div style={{flex:1,overflowY:"auto",padding:"20px 16px",maxWidth:760,width:"100%",margin:"0 auto"}}>
        {messages.length===0&&(
          <div style={{paddingTop:32,animation:"fadeUp .5s ease-out"}}>
            <div style={{textAlign:"center",marginBottom:28}}>
              <div style={{width:64,height:64,borderRadius:16,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,margin:"0 auto 14px"}}>✈️</div>
              <h3 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:6}}>
                Ready when you are, {profile.firstName||"Pilot"} ✈️
              </h3>
              <p style={{fontSize:13,color:C.textMuted,marginBottom:2}}>
                Studying <strong style={{color:C.blue}}>{(profile.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"aviation"}</strong>
              </p>
              <p style={{fontSize:11,color:C.textLight,marginBottom:0}}>Ask anything — I'll push you to think, not just tell you answers.</p>
            </div>
            {/* Smart suggestions */}
            <div style={{display:"grid",gap:8}}>
              {suggestions.map((q,i)=>(
                <button key={i} onClick={()=>onSend(q)}
                  style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 16px",textAlign:"left",fontSize:13,color:C.textMid,cursor:"pointer",transition:"all .18s",display:"flex",alignItems:"center",justifyContent:"space-between",animation:`fadeUp ${.2+i*.08}s ease-out`}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=C.blue;e.currentTarget.style.background=C.blueLight;e.currentTarget.style.color=C.blue;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.white;e.currentTarget.style.color=C.textMid;}}>
                  <span>{q}</span>
                  <span style={{fontSize:16,flexShrink:0,marginLeft:8}}>→</span>
                </button>
              ))}
            </div>
            {!isPro&&<p style={{fontSize:11,color:C.textLight,textAlign:"center",marginTop:16}}>{FREE_CHAT_LIMIT} free messages per day · <button onClick={onShowPaywall} style={{background:"transparent",border:"none",color:C.blue,fontSize:11,cursor:"pointer",fontFamily:"'Inter',sans-serif",fontWeight:600}}>Upgrade for unlimited</button></p>}
          </div>
        )}
        {messages.map((m,i)=>{
          const u=m.role==="user";
          return (
            <div key={i} style={{display:"flex",justifyContent:u?"flex-end":"flex-start",marginBottom:16,animation:"fadeUp .25s ease-out"}}>
              {!u&&<div style={{width:32,height:32,borderRadius:8,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0,marginRight:10,marginTop:2,boxShadow:`0 2px 6px ${C.blue}22`}}>✈️</div>}
              <div style={{maxWidth:"80%",background:u?C.blue:C.white,border:u?"none":`1px solid ${C.border}`,borderRadius:u?"18px 18px 4px 18px":"18px 18px 18px 4px",padding:"12px 15px",color:u?C.white:C.text,fontSize:13,boxShadow:u?`0 2px 10px ${C.blue}33`:"0 1px 4px rgba(0,0,0,.06)"}}>
                {renderMessageContent(m)}
              </div>
            </div>
          );
        })}
        {loading&&(
          <div style={{display:"flex",justifyContent:"flex-start",marginBottom:14}}>
            <div style={{width:32,height:32,borderRadius:8,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0,marginRight:10}}>✈️</div>
            <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:"18px 18px 18px 4px",boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}><TypingDots/></div>
          </div>
        )}
        <div ref={endRef}/>
      </div>
      <div style={{padding:"12px 16px",borderTop:`1px solid ${C.border}`,background:C.white,flexShrink:0}}>
        {atLimit?(
          <div style={{textAlign:"center",padding:"10px"}}>
            <p style={{fontSize:13,color:C.textMid,marginBottom:10}}>Daily limit reached. Upgrade for unlimited aviation AI.</p>
            <button className="btn-primary" onClick={onShowPaywall} style={{padding:"10px 24px",borderRadius:10,fontSize:13}}>Upgrade to Pro</button>
          </div>
        ):(
          <div style={{maxWidth:760,margin:"0 auto",display:"flex",gap:10,alignItems:"flex-end"}}>
            <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={onKey} ref={inputRef}
              placeholder="Ask anything — FARs, weather, procedures, scenarios…" rows={1}
              style={{flex:1,background:C.bg,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"10px 14px",fontSize:13,color:C.text,resize:"none",fontFamily:"'Inter',sans-serif",maxHeight:120,overflowY:"auto",lineHeight:1.5,transition:"border-color .18s"}}
              onFocus={e=>e.target.style.borderColor=C.blue} onBlur={e=>e.target.style.borderColor=C.border}
              onInput={e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,120)+"px";}}/>
            <button onClick={()=>onSend()} disabled={!input.trim()||loading}
              style={{width:40,height:40,borderRadius:10,background:input.trim()&&!loading?C.blue:"#D1D5DB",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .18s",flexShrink:0,cursor:input.trim()&&!loading?"pointer":"default"}}>
              {loading?<Spinner/>:<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── LIBRARY TAB ─────────────────────────────────────────────────────────────
function LibraryTab({onAsk,isPro,onShowPaywall}) {
  const [open,setOpen]=useState(null);
  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        <div style={{marginBottom:18,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div><h2 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:2}}>Reference Library</h2><p style={{fontSize:12,color:C.textMuted}}>{isPro?"All categories unlocked":"2 of 6 free — upgrade for full access"}</p></div>
          {!isPro&&<ProBadge/>}
        </div>
        <div style={{display:"grid",gap:8}}>
          {LIBRARY.map((cat,ci)=>{
            if(!isPro&&!cat.free) return <LockedRow key={ci} label={cat.title} onUpgrade={onShowPaywall}/>;
            return (
              <div key={ci} style={{background:C.white,border:`1px solid ${open===ci?cat.color+"66":C.border}`,borderRadius:13,overflow:"hidden",transition:"border-color .2s"}}>
                <button onClick={()=>setOpen(open===ci?null:ci)}
                  style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 16px",background:"transparent",transition:"background .15s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=C.bg} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <div style={{width:36,height:36,borderRadius:9,background:cat.color+"14",border:`1px solid ${cat.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{cat.icon}</div>
                    <span style={{fontSize:14,fontWeight:600,color:C.navy}}>{cat.title}</span>
                  </div>
                  <span style={{color:C.textLight,fontSize:18,transform:open===ci?"rotate(180deg)":"none",transition:"transform .2s",display:"block"}}>⌄</span>
                </button>
                {open===ci&&(
                  <div style={{borderTop:`1px solid ${C.border}`,padding:"8px 10px 10px",animation:"fadeUp .2s ease-out"}}>
                    {cat.items.map((item,ii)=>(
                      <button key={ii} onClick={()=>onAsk(`Explain in detail: ${item}`)}
                        style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:"transparent",borderRadius:8,textAlign:"left",transition:"background .15s",fontSize:13,color:C.textMid}}
                        onMouseEnter={e=>{e.currentTarget.style.background=C.bg;e.currentTarget.style.color=C.blue;}}
                        onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color=C.textMid;}}>
                        <div style={{width:6,height:6,borderRadius:"50%",background:cat.color,flexShrink:0}}/>
                        {item}
                        <span style={{marginLeft:"auto",fontSize:11,color:C.textLight}}>Ask →</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── QUIZ TAB ─────────────────────────────────────────────────────────────────
function QuizTab({isPro,onShowPaywall,quizCount,onQuizStart}) {
  const [started,setStarted]=useState(false);
  const [idx,setIdx]=useState(0);
  const [sel,setSel]=useState(null);
  const [score,setScore]=useState(0);
  const [done,setDone]=useState(false);
  const [log,setLog]=useState([]);
  const atLimit=!isPro&&quizCount>=FREE_QUIZ_LIMIT;
  function start(){if(atLimit){onShowPaywall("Upgrade for unlimited quiz attempts.");return;}onQuizStart();setStarted(true);}
  function pick(i){if(sel!==null)return;setSel(i);if(i===QUIZ_Q[idx].answer)setScore(s=>s+1);setLog(l=>[...l,{sel:i,ok:i===QUIZ_Q[idx].answer}]);}
  function next(){if(idx<QUIZ_Q.length-1){setIdx(i=>i+1);setSel(null);}else setDone(true);}
  function restart(){if(atLimit){onShowPaywall("Upgrade for unlimited attempts.");return;}onQuizStart();setIdx(0);setSel(null);setScore(0);setDone(false);setLog([]);}
  const q=QUIZ_Q[idx];
  const pct=Math.round((score/QUIZ_Q.length)*100);

  if(!started) return (
    <div style={{flex:1,overflowY:"auto",display:"flex",alignItems:"center",justifyContent:"center",padding:"24px 16px"}}>
      <div style={{maxWidth:440,width:"100%",textAlign:"center",animation:"fadeUp .4s ease-out"}}>
        <div style={{width:72,height:72,borderRadius:20,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,margin:"0 auto 16px"}}>🎯</div>
        <h2 style={{fontSize:22,fontWeight:800,color:C.navy,marginBottom:8}}>Knowledge Check</h2>
        <p style={{fontSize:13,color:C.textMuted,lineHeight:1.7,marginBottom:6}}>10-question FAA written practice. Official FAR/AIM references on every question.</p>
        {!isPro&&<p style={{fontSize:12,color:C.amber,marginBottom:20}}>Free plan: {FREE_QUIZ_LIMIT} attempt/day · Pro: Unlimited</p>}
        {atLimit?(
          <div style={{background:C.amberLight,border:`1px solid ${C.amber}33`,borderRadius:14,padding:"16px",marginBottom:16}}>
            <p style={{fontSize:13,color:C.textMid,marginBottom:12}}>Daily quiz limit reached.</p>
            <button className="btn-primary" onClick={()=>onShowPaywall()} style={{padding:"11px 28px",borderRadius:10,fontSize:13}}>Unlock Unlimited</button>
          </div>
        ):(
          <button className="btn-primary" onClick={start} style={{padding:"13px 44px",borderRadius:12,fontSize:14}}>Begin Quiz</button>
        )}
      </div>
    </div>
  );

  if(done) return (
    <div style={{flex:1,overflowY:"auto",display:"flex",alignItems:"center",justifyContent:"center",padding:"20px 16px"}}>
      <div style={{maxWidth:480,width:"100%",textAlign:"center",animation:"fadeUp .4s ease-out"}}>
        <div style={{fontSize:52,marginBottom:12}}>{pct>=80?"🏆":pct>=60?"✅":"📖"}</div>
        <h2 style={{fontSize:22,fontWeight:800,color:C.navy,marginBottom:4}}>Quiz Complete</h2>
        <div style={{fontSize:44,fontWeight:800,color:pct>=80?C.green:pct>=60?C.blue:C.red,marginBottom:4}}>{pct}%</div>
        <p style={{fontSize:13,color:C.textMuted,marginBottom:20}}>{score}/{QUIZ_Q.length} · {pct>=80?"Cleared for takeoff! ✈️":pct>=60?"Review and try again":"Study up, cadet!"}</p>
        <div style={{display:"grid",gap:6,marginBottom:20,textAlign:"left"}}>
          {QUIZ_Q.map((q,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:C.white,border:`1px solid ${log[i]?.ok?C.green+"33":C.red+"33"}`,borderRadius:10,fontSize:12}}>
              <span style={{fontSize:15}}>{log[i]?.ok?"✅":"❌"}</span>
              <div style={{flex:1}}><div style={{color:C.text,marginBottom:1}}>{q.q}</div><div style={{color:C.textLight,fontSize:10}}>{q.ref}</div></div>
            </div>
          ))}
        </div>
        <button className="btn-primary" onClick={restart} style={{padding:"12px 36px",borderRadius:12,fontSize:13}}>Try Again</button>
      </div>
    </div>
  );

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:560,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div>
            <p style={{fontSize:11,color:C.textMuted,fontWeight:500,marginBottom:5}}>Question {idx+1} of {QUIZ_Q.length}</p>
            <div style={{height:4,width:200,background:C.border,borderRadius:4}}><div style={{height:"100%",borderRadius:4,background:C.blue,width:`${((idx+1)/QUIZ_Q.length)*100}%`,transition:"width .3s"}}/></div>
          </div>
          <div style={{textAlign:"right"}}><div style={{fontSize:11,color:C.textMuted,marginBottom:2}}>Score</div><div style={{fontSize:22,fontWeight:800,color:C.blue}}>{score}</div></div>
        </div>
        <Badge label={q.category} color={C.blue}/>
        <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:"18px",marginTop:10,marginBottom:14}}>
          <p style={{fontSize:15,color:C.text,lineHeight:1.65,marginBottom:6}}>{q.q}</p>
          <p style={{fontSize:11,color:C.textLight}}>Ref: {q.ref}</p>
        </div>
        <div style={{display:"grid",gap:8,marginBottom:18}}>
          {q.options.map((opt,i)=>{
            const isC=i===q.answer,isS=i===sel;
            let bg=C.white,border=`1px solid ${C.border}`,color=C.textMid;
            if(sel!==null){if(isC){bg=C.greenLight;border=`1px solid ${C.green}`;color=C.green;}else if(isS){bg=C.redLight;border=`1px solid ${C.red}`;color=C.red;}}
            return <button key={i} onClick={()=>pick(i)} style={{background:bg,border,borderRadius:10,padding:"12px 14px",textAlign:"left",color,fontSize:13,lineHeight:1.5,transition:"all .18s",cursor:sel!==null?"default":"pointer",display:"flex",alignItems:"center",gap:12,fontFamily:"'Inter',sans-serif"}}>
              <div style={{width:26,height:26,borderRadius:"50%",flexShrink:0,background:sel!==null&&isC?C.green+"22":sel!==null&&isS?C.red+"22":C.blueLight,border:`1.5px solid ${sel!==null&&isC?C.green:sel!==null&&isS?C.red:C.blue}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:sel!==null&&isC?C.green:sel!==null&&isS?C.red:C.blue}}>{["A","B","C","D"][i]}</div>
              <span style={{flex:1}}>{opt}</span>
              {sel!==null&&isC&&<span>✓</span>}{sel!==null&&isS&&!isC&&<span>✗</span>}
            </button>;
          })}
        </div>
        {sel!==null&&<div style={{display:"flex",justifyContent:"center",animation:"fadeUp .3s ease-out"}}>
          <button className="btn-primary" onClick={next} style={{padding:"12px 40px",borderRadius:12,fontSize:13}}>{idx<QUIZ_Q.length-1?"Next Question →":"See Results"}</button>
        </div>}
      </div>
    </div>
  );
}

// ─── TOOLS TAB ────────────────────────────────────────────────────────────────
// ── Stable top-level helper so React never sees it as a new type ──
function ToolInputField({ label, value, onChange, unit }) {
  return (
    <div style={{marginBottom:12}}>
      <label style={{fontSize:12,fontWeight:600,color:C.textMid,display:"block",marginBottom:4}}>
        {label}{unit && <span style={{color:C.textLight,fontWeight:400}}> ({unit})</span>}
      </label>
      <input className="input-field" value={value} onChange={onChange} />
    </div>
  );
}

function ResultCard({ children }) {
  return (
    <div style={{background:C.greenLight,border:`1px solid ${C.green}44`,borderRadius:12,padding:"14px 16px",marginTop:14}}>
      {children}
    </div>
  );
}

const TOOLS_LIST = [
  { id:"metar",    icon:"📡", title:"METAR Decoder",        desc:"Plain-English METAR explanation", pro:false },
  { id:"wb",       icon:"⚖️", title:"W&B Calculator",       desc:"Weight & balance (C172-style)",   pro:true  },
  { id:"xwind",    icon:"💨", title:"Crosswind Calculator",  desc:"Crosswind & headwind components",  pro:false },
  { id:"fuel",     icon:"⛽", title:"Fuel Planner",          desc:"Trip fuel requirements",           pro:true  },
  { id:"phonetic", icon:"🔊", title:"Phonetic Alphabet",     desc:"ICAO phonetic reference",          pro:false },
  { id:"mnemonics",icon:"🧠", title:"Mnemonic Trainer",      desc:"IMSAFE, GUMPS, ARROW & more",     pro:false },
];

// Detail view — its own stable component, always rendered, never conditionally skipped
function ToolDetail({ toolId, isPro, onShowPaywall, onAsk, onBack }) {
  const [metar, setMetar]       = useState("");
  const [aircraft, setAircraft] = useState({ emptyWeight:"1620", emptyArm:"39.1", fuelGal:"40", pilotWeight:"170", passengerWeight:"160", baggageWeight:"30" });
  const [wbResult, setWbResult] = useState(null);
  const [wind, setWind]         = useState({ windDir:"270", windSpeed:"15", runwayHdg:"240" });
  const [windResult, setWindResult] = useState(null);
  const [fuel, setFuel]         = useState({ distance:"250", groundspeed:"110", fuelBurn:"8.5", reserves:"1" });
  const [fuelResult, setFuelResult] = useState(null);

  const toolMeta = TOOLS_LIST.find(t => t.id === toolId);
  const locked   = toolMeta?.pro && !isPro;

  function calcWB() {
    const ew=parseFloat(aircraft.emptyWeight)||0, ea=parseFloat(aircraft.emptyArm)||0;
    const f=(parseFloat(aircraft.fuelGal)||0)*6, pi=parseFloat(aircraft.pilotWeight)||0;
    const px=parseFloat(aircraft.passengerWeight)||0, bg=parseFloat(aircraft.baggageWeight)||0;
    const tw=ew+f+pi+px+bg, tm=(ew*ea)+(f*48)+(pi*37)+(px*73)+(bg*95);
    setWbResult({ totalWeight:tw.toFixed(1), cg:(tm/tw).toFixed(2), moment:tm.toFixed(0), within:tw<=2300&&(tm/tw)>=35&&(tm/tw)<=47.3 });
  }
  function calcWind() {
    const angle=(parseFloat(wind.windDir)-parseFloat(wind.runwayHdg))*Math.PI/180;
    const speed=parseFloat(wind.windSpeed)||0;
    const xw=Math.abs(speed*Math.sin(angle)), hw=speed*Math.cos(angle);
    setWindResult({ crosswind:xw.toFixed(1), headwind:Math.abs(hw).toFixed(1), isHead:hw>0 });
  }
  function calcFuel() {
    const dist=parseFloat(fuel.distance)||0, gs=parseFloat(fuel.groundspeed)||1;
    const burn=parseFloat(fuel.fuelBurn)||0, res=parseFloat(fuel.reserves)||0, ft=dist/gs;
    setFuelResult({ hours:Math.floor(ft), mins:Math.round((ft%1)*60), enRoute:(ft*burn).toFixed(1), reserve:(res*burn).toFixed(1), total:((ft+res)*burn).toFixed(1) });
  }

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .3s ease-out"}}>
      <div style={{maxWidth:520,margin:"0 auto"}}>
        <button className="btn-secondary" onClick={onBack} style={{marginBottom:18,padding:"8px 16px",fontSize:12}}>← Back to Tools</button>

        {locked ? (
          <div style={{textAlign:"center",padding:"40px 20px"}}>
            <div style={{fontSize:40,marginBottom:14}}>🔒</div>
            <h3 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:8}}>Pro Feature</h3>
            <p style={{fontSize:13,color:C.textMuted,marginBottom:20}}>Upgrade to access all calculator tools.</p>
            <button className="btn-primary" onClick={onShowPaywall} style={{padding:"12px 28px",borderRadius:10,fontSize:13}}>Upgrade to Pro</button>
          </div>
        ) : toolId === "metar" ? (
          <div>
            <SectionTitle title="METAR Decoder" sub="Paste any METAR — AI explains it in plain English"/>
            <textarea value={metar} onChange={e=>setMetar(e.target.value)}
              placeholder="KORD 211552Z 27015KT 10SM FEW045 BKN250 22/10 A2992 RMK AO2"
              rows={3} className="input-field" style={{resize:"vertical",lineHeight:1.6,marginBottom:12}}/>
            <button className="btn-primary" onClick={()=>{ onAsk(`Decode this METAR in plain English, explain each section clearly: ${metar}`); onBack(); }}
              style={{width:"100%",padding:"12px",borderRadius:10,fontSize:13}}>Decode with AI →</button>
          </div>
        ) : toolId === "wb" ? (
          <div>
            <SectionTitle title="Weight & Balance" sub="C172-style — always verify with your aircraft's actual POH"/>
            <ToolInputField label="Empty Weight"     value={aircraft.emptyWeight} onChange={e=>setAircraft({...aircraft,emptyWeight:e.target.value})} unit="lbs"/>
            <ToolInputField label="Empty CG Arm"     value={aircraft.emptyArm}   onChange={e=>setAircraft({...aircraft,emptyArm:e.target.value})}    unit="in"/>
            <ToolInputField label="Fuel"             value={aircraft.fuelGal}    onChange={e=>setAircraft({...aircraft,fuelGal:e.target.value})}      unit="gal"/>
            <ToolInputField label="Pilot Weight"     value={aircraft.pilotWeight} onChange={e=>setAircraft({...aircraft,pilotWeight:e.target.value})} unit="lbs"/>
            <ToolInputField label="Passenger Weight" value={aircraft.passengerWeight} onChange={e=>setAircraft({...aircraft,passengerWeight:e.target.value})} unit="lbs"/>
            <ToolInputField label="Baggage Weight"   value={aircraft.baggageWeight}   onChange={e=>setAircraft({...aircraft,baggageWeight:e.target.value})}   unit="lbs"/>
            <button className="btn-primary" onClick={calcWB} style={{width:"100%",padding:"12px",borderRadius:10,fontSize:13,marginTop:4}}>Calculate</button>
            {wbResult && (
              <ResultCard>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:10}}>
                  {[["Total Weight",wbResult.totalWeight+" lbs"],["CG Arm",wbResult.cg+'"'],["Total Moment",wbResult.moment],["Status",wbResult.within?"✅ In Limits":"⚠️ Check Limits"]].map(([l,v])=>(
                    <div key={l}><div style={{fontSize:10,color:C.green,fontWeight:600,marginBottom:2}}>{l}</div><div style={{fontSize:15,fontWeight:700,color:wbResult.within?C.green:C.amber}}>{v}</div></div>
                  ))}
                </div>
                <p style={{fontSize:11,color:C.green}}>⚠️ Always verify with your aircraft's actual POH/AFM.</p>
              </ResultCard>
            )}
          </div>
        ) : toolId === "xwind" ? (
          <div>
            <SectionTitle title="Crosswind Calculator" sub="Crosswind and headwind/tailwind components"/>
            <ToolInputField label="Wind Direction" value={wind.windDir}    onChange={e=>setWind({...wind,windDir:e.target.value})}    unit="°"/>
            <ToolInputField label="Wind Speed"     value={wind.windSpeed}  onChange={e=>setWind({...wind,windSpeed:e.target.value})}  unit="kts"/>
            <ToolInputField label="Runway Heading" value={wind.runwayHdg}  onChange={e=>setWind({...wind,runwayHdg:e.target.value})}  unit="°"/>
            <button className="btn-primary" onClick={calcWind} style={{width:"100%",padding:"12px",borderRadius:10,fontSize:13,marginTop:4}}>Calculate</button>
            {windResult && (
              <ResultCard>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                  <div>
                    <div style={{fontSize:11,color:C.green,fontWeight:600,marginBottom:3}}>CROSSWIND</div>
                    <div style={{fontSize:26,fontWeight:800,color:C.navy}}>{windResult.crosswind} kts</div>
                  </div>
                  <div>
                    <div style={{fontSize:11,color:windResult.isHead?C.green:C.red,fontWeight:600,marginBottom:3}}>{windResult.isHead?"HEADWIND":"TAILWIND"}</div>
                    <div style={{fontSize:26,fontWeight:800,color:windResult.isHead?C.green:C.red}}>{windResult.headwind} kts</div>
                  </div>
                </div>
              </ResultCard>
            )}
          </div>
        ) : toolId === "fuel" ? (
          <div>
            <SectionTitle title="Fuel Planner" sub="Trip fuel requirements with reserves"/>
            <ToolInputField label="Distance"     value={fuel.distance}     onChange={e=>setFuel({...fuel,distance:e.target.value})}     unit="nm"/>
            <ToolInputField label="Ground Speed" value={fuel.groundspeed}  onChange={e=>setFuel({...fuel,groundspeed:e.target.value})}  unit="kts"/>
            <ToolInputField label="Fuel Burn"    value={fuel.fuelBurn}     onChange={e=>setFuel({...fuel,fuelBurn:e.target.value})}     unit="gal/hr"/>
            <ToolInputField label="Reserve Time" value={fuel.reserves}     onChange={e=>setFuel({...fuel,reserves:e.target.value})}     unit="hrs"/>
            <button className="btn-primary" onClick={calcFuel} style={{width:"100%",padding:"12px",borderRadius:10,fontSize:13,marginTop:4}}>Calculate</button>
            {fuelResult && (
              <ResultCard>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:10}}>
                  {[["Flight Time",`${fuelResult.hours}h ${fuelResult.mins}m`],["En-Route Fuel",fuelResult.enRoute+" gal"],["Reserve Fuel",fuelResult.reserve+" gal"],["Total Required",fuelResult.total+" gal"]].map(([l,v])=>(
                    <div key={l}><div style={{fontSize:10,color:C.green,fontWeight:600,marginBottom:2}}>{l}</div><div style={{fontSize:15,fontWeight:700,color:C.navy}}>{v}</div></div>
                  ))}
                </div>
                <p style={{fontSize:11,color:C.green}}>⚠️ Verify calculations with your POH. Always file a flight plan.</p>
              </ResultCard>
            )}
          </div>
        ) : toolId === "phonetic" ? (
          <div>
            <SectionTitle title="ICAO Phonetic Alphabet" sub="Standard aviation radio communication"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
              {PHONETIC.map((p,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:C.white,border:`1px solid ${C.border}`,borderRadius:10}}>
                  <div style={{width:32,height:32,borderRadius:8,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:15,color:C.blue,flexShrink:0}}>{p.l}</div>
                  <span style={{fontSize:13,color:C.textMid}}>{p.w}</span>
                </div>
              ))}
            </div>
          </div>
        ) : toolId === "mnemonics" ? (
          <div>
            <SectionTitle title="Mnemonic Trainer" sub="Essential aviation memory aids"/>
            <div style={{display:"grid",gap:14}}>
              {MNEMONICS.map((m,mi)=>(
                <div key={mi} style={{background:C.white,border:`1px solid ${m.color}33`,borderRadius:14,overflow:"hidden"}}>
                  <div style={{padding:"13px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div>
                      <div style={{fontSize:17,fontWeight:800,color:m.color,marginBottom:2}}>{m.name}</div>
                      <div style={{fontSize:11,color:C.textMuted}}>{m.use}</div>
                    </div>
                    <Badge label={m.ref} color={m.color}/>
                  </div>
                  <div style={{padding:"10px 16px 13px",display:"grid",gap:7}}>
                    {m.letters.map((lt,li)=>(
                      <div key={li} style={{display:"flex",alignItems:"flex-start",gap:10}}>
                        <div style={{width:28,height:28,borderRadius:7,background:m.color+"14",border:`1px solid ${m.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:13,color:m.color,flexShrink:0}}>{lt.l}</div>
                        <div style={{fontSize:12,color:C.textMid,paddingTop:5}}>{lt.w}</div>
                      </div>
                    ))}
                  </div>
                  <button onClick={()=>onAsk(`Explain the ${m.name} mnemonic in detail with examples`)}
                    style={{width:"100%",padding:"10px",background:C.bg,borderTop:`1px solid ${C.border}`,color:m.color,fontSize:11,fontWeight:600,transition:"background .15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background=m.color+"10"}
                    onMouseLeave={e=>e.currentTarget.style.background=C.bg}>
                    Ask PilotAI to explain in depth →
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ToolsTab is now just a list — no conditional returns, no inline components
function ToolsTab({ isPro, onShowPaywall, onAsk }) {
  const [activeTool, setActiveTool] = useState(null);

  if (activeTool) {
    return (
      <ToolDetail
        toolId={activeTool}
        isPro={isPro}
        onShowPaywall={onShowPaywall}
        onAsk={onAsk}
        onBack={() => setActiveTool(null)}
      />
    );
  }

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        <div style={{marginBottom:18,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div><h2 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:2}}>Pilot Tools</h2><p style={{fontSize:12,color:C.textMuted}}>Calculators, decoders & quick references</p></div>
          {!isPro && <ProBadge/>}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10}}>
          {TOOLS_LIST.map((t,i) => {
            const locked = t.pro && !isPro;
            return (
              <button key={t.id} className="card card-hover"
                onClick={() => locked ? onShowPaywall(`Unlock ${t.title} with Pro.`) : setActiveTool(t.id)}
                style={{padding:"18px 16px",textAlign:"left",transition:"all .18s",cursor:"pointer",position:"relative",animation:`fadeUp ${.2+i*.06}s ease-out`}}>
                {locked && <div style={{position:"absolute",top:10,right:10}}><ProBadge/></div>}
                <div style={{fontSize:28,marginBottom:10}}>{t.icon}</div>
                <div style={{fontSize:13,fontWeight:600,color:C.navy,marginBottom:3}}>{t.title}</div>
                <div style={{fontSize:11,color:C.textMuted}}>{t.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── ATC TAB ─────────────────────────────────────────────────────────────────
function ATCTab({isPro,onShowPaywall,onAsk}) {
  const [filter,setFilter]=useState("All");
  const [selected,setSelected]=useState(null);
  const [userInput,setUserInput]=useState("");
  const [simResult,setSimResult]=useState(null);
  const [simLoading,setSimLoading]=useState(false);
  const [showAnswer,setShowAnswer]=useState(false);

  const filtered=ATC_SCENARIOS.filter(s=>filter==="All"||s.phase===filter);

  async function grade(scenario){
    if(!userInput.trim())return;
    setSimLoading(true);setSimResult(null);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:600,messages:[{role:"user",content:`You are an ATC radio communication instructor. Evaluate this pilot's radio call.\n\nSCENARIO: ${scenario.situation}\nATC SAID: "${scenario.atc_says}"\nPILOT SAID: "${userInput}"\nCORRECT EXAMPLE: "${scenario.correct_response}"\n\nGrade 1-10. Be specific about what's right, what's wrong, and give the ideal response. Be encouraging like a good CFI.`}]})});
      const data=await res.json();
      setSimResult(data.content?.map(b=>b.text||"").join("\n")||"Unable to evaluate.");
    }catch{setSimResult("⚠️ Connection error.");}
    finally{setSimLoading(false);}
  }

  if(selected){
    const s=selected;
    const locked=s.pro&&!isPro;
    if(locked) return(
      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"24px 16px",flexDirection:"column",textAlign:"center"}}>
        <div style={{fontSize:40,marginBottom:14}}>🔒</div>
        <h3 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:8}}>Pro Scenario</h3>
        <p style={{fontSize:13,color:C.textMuted,marginBottom:20,maxWidth:280}}>Emergency, approach, and IFR scenarios require Pro.</p>
        <button className="btn-primary" onClick={()=>onShowPaywall("Unlock all ATC scenarios with Pro.")} style={{padding:"12px 28px",borderRadius:10,fontSize:13,marginBottom:12}}>Upgrade to Pro</button>
        <button className="btn-secondary" onClick={()=>setSelected(null)} style={{padding:"8px 20px",fontSize:12}}>← Back</button>
      </div>
    );
    return(
      <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .3s ease-out"}}>
        <div style={{maxWidth:620,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}>
            <button className="btn-secondary" onClick={()=>{setSelected(null);setSimResult(null);setUserInput("");setShowAnswer(false);}} style={{padding:"8px 14px",fontSize:12}}>← Back</button>
            <div><div style={{fontSize:14,fontWeight:600,color:C.navy}}>{s.title}</div><div style={{fontSize:11,color:C.textMuted}}>{s.phase} · {s.ref}</div></div>
            <Badge label={s.phase} color={s.color}/>
          </div>
          <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px",marginBottom:12}}>
            <div style={{fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:.5,marginBottom:8}}>SITUATION</div>
            <p style={{fontSize:13,color:C.text,lineHeight:1.7,marginBottom:10}}>{s.situation}</p>
            {Object.entries(s.setup).map(([k,v])=>(
              <div key={k} style={{display:"flex",gap:8,padding:"4px 0",borderTop:`1px solid ${C.border}`,fontSize:12}}>
                <span style={{color:C.textMuted,minWidth:80,textTransform:"uppercase",fontSize:10,paddingTop:2}}>{k.replace(/_/g," ")}</span>
                <span style={{color:C.text,fontFamily:"'JetBrains Mono',monospace"}}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{background:"#EFF6FF",border:`1px solid ${C.blue}33`,borderRadius:12,padding:"14px 16px",marginBottom:12}}>
            <div style={{fontSize:11,fontWeight:700,color:C.blue,marginBottom:6}}>📻 ATC SAYS</div>
            <p style={{fontSize:13,color:C.navy,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.6}}>"{s.atc_says}"</p>
          </div>
          <div style={{background:C.amberLight,border:`1px solid ${C.amber}33`,borderRadius:12,padding:"14px 16px",marginBottom:14}}>
            <div style={{fontSize:11,fontWeight:700,color:C.amber,marginBottom:6}}>FORMAT TEMPLATE</div>
            <p style={{fontSize:12,color:C.navy,lineHeight:1.7,fontFamily:"'JetBrains Mono',monospace"}}>{s.pilot_template}</p>
          </div>
          {!simResult&&(
            <div style={{marginBottom:12}}>
              <div style={{fontSize:12,fontWeight:600,color:C.textMid,marginBottom:8}}>🎙️ Your Radio Call — type it exactly as you'd say it:</div>
              <textarea value={userInput} onChange={e=>setUserInput(e.target.value)} placeholder="Type your radio call here…" rows={3}
                className="input-field" style={{resize:"vertical",lineHeight:1.6,marginBottom:10,fontFamily:"'JetBrains Mono',monospace"}}/>
              <div style={{display:"flex",gap:10}}>
                <button className="btn-primary" onClick={()=>grade(s)} disabled={!userInput.trim()||simLoading}
                  style={{flex:1,padding:"11px",borderRadius:10,fontSize:13,opacity:!userInput.trim()||simLoading?.6:1}}>
                  {simLoading?"Evaluating…":"Submit for Grading"}
                </button>
                <button className="btn-secondary" onClick={()=>setShowAnswer(a=>!a)} style={{padding:"11px 16px",fontSize:12}}>{showAnswer?"Hide Answer":"Show Answer"}</button>
              </div>
            </div>
          )}
          {simLoading&&(
            <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"20px",textAlign:"center",marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"center",gap:6,marginBottom:8}}>{[0,1,2].map(i=><div key={i} style={{width:7,height:7,borderRadius:"50%",background:C.blue,animation:`pulse 1.2s ease-in-out ${i*.2}s infinite`}}/>)}</div>
              <p style={{fontSize:12,color:C.textMuted,fontWeight:500}}>CFI Evaluating Your Call…</p>
            </div>
          )}
          {simResult&&(
            <div style={{background:C.greenLight,border:`1px solid ${C.green}33`,borderRadius:13,padding:"16px",marginBottom:12,animation:"popIn .3s ease-out"}}>
              <div style={{fontSize:11,fontWeight:700,color:C.green,marginBottom:10}}>✈ CFI FEEDBACK</div>
              <pre style={{fontSize:12,color:C.text,whiteSpace:"pre-wrap",lineHeight:1.7,fontFamily:"'Inter',sans-serif"}}>{simResult}</pre>
              <div style={{marginTop:14,display:"flex",gap:9}}>
                <button className="btn-primary" onClick={()=>{setSimResult(null);setUserInput("");}} style={{flex:1,padding:"10px",borderRadius:10,fontSize:12}}>Try Again</button>
                <button className="btn-secondary" onClick={()=>setShowAnswer(true)} style={{padding:"10px 14px",fontSize:12}}>Full Breakdown</button>
              </div>
            </div>
          )}
          {showAnswer&&(
            <div style={{animation:"fadeUp .3s ease-out"}}>
              <div style={{background:C.greenLight,border:`1px solid ${C.green}33`,borderRadius:12,padding:"14px 16px",marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:700,color:C.green,marginBottom:7}}>✅ CORRECT RESPONSE</div>
                <p style={{fontSize:13,color:C.navy,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.7}}>"{s.correct_response}"</p>
              </div>
              <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:700,color:C.navy,marginBottom:12}}>PHRASE-BY-PHRASE BREAKDOWN</div>
                <div style={{display:"grid",gap:10}}>
                  {s.breakdown.map((b,i)=>(
                    <div key={i} style={{padding:"10px 12px",background:C.bg,borderRadius:10,borderLeft:`3px solid ${s.color}`}}>
                      <div style={{fontSize:12,fontWeight:600,color:s.color,marginBottom:3,fontFamily:"'JetBrains Mono',monospace"}}>"{b.part}"</div>
                      <div style={{fontSize:11,color:C.textMid,lineHeight:1.6}}>{b.why}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{background:C.redLight,border:`1px solid ${C.red}33`,borderRadius:12,padding:"14px 16px",marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:700,color:C.red,marginBottom:9}}>⚠️ COMMON MISTAKES</div>
                <div style={{display:"grid",gap:6}}>
                  {s.common_mistakes.map((m,i)=>(
                    <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start"}}>
                      <span style={{color:C.red,fontSize:13,flexShrink:0}}>✗</span>
                      <span style={{fontSize:12,color:C.textMid,lineHeight:1.6}}>{m}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:700,color:C.blue,marginBottom:7}}>📻 ATC WOULD RESPOND</div>
                <p style={{fontSize:12,color:C.navy,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.6,marginBottom:12}}>"{s.atc_response_example}"</p>
                <div style={{fontSize:11,fontWeight:700,color:C.green,marginBottom:6}}>🎙️ CORRECT READBACK</div>
                <p style={{fontSize:12,color:C.navy,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.6,marginBottom:10}}>"{s.pilot_readback}"</p>
                <div style={{background:C.amberLight,borderRadius:8,padding:"9px 12px"}}>
                  <div style={{fontSize:10,fontWeight:700,color:C.amber,marginBottom:3}}>READBACK RULE</div>
                  <p style={{fontSize:11,color:C.textMid,lineHeight:1.6}}>{s.readback_rule}</p>
                </div>
              </div>
              <button className="btn-secondary" onClick={()=>onAsk(`Explain ATC communication for: ${s.title}. Include proper phraseology, mistakes, and AIM references.`)}
                style={{width:"100%",padding:"11px",fontSize:12,borderRadius:12,marginBottom:16}}>
                Ask PilotAI for a deep-dive explanation →
              </button>
            </div>
          )}
          <div style={{background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",marginBottom:20}}>
            <p style={{fontSize:11,color:C.textMuted,lineHeight:1.6}}>⚠️ <strong style={{color:C.textMid}}>Study tool only.</strong> AI grading is educational. Always practice with a CFI on actual radio communications before solo flight.</p>
          </div>
        </div>
      </div>
    );
  }

  return(
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        <div style={{marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:2}}>ATC Communication</h2>
          <p style={{fontSize:12,color:C.textMuted}}>Real scenarios · Proper phraseology · AI grading</p>
        </div>
        <div style={{background:C.blueLight,border:`1px solid ${C.blue}22`,borderRadius:12,padding:"12px 14px",marginBottom:14,display:"flex",gap:12,alignItems:"flex-start"}}>
          <span style={{fontSize:20,flexShrink:0}}>🎙️</span>
          <div>
            <div style={{fontSize:12,fontWeight:600,color:C.blue,marginBottom:3}}>How to use this trainer</div>
            <p style={{fontSize:11,color:C.textMid,lineHeight:1.6}}>Select a scenario, read the situation, then type your radio call exactly as you'd say it. PilotAI grades it like a CFI — then see the full phrase-by-phrase breakdown.</p>
          </div>
        </div>
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:10,marginBottom:14,scrollbarWidth:"none"}}>
          {ATC_PHASES.map(p=>(
            <button key={p} onClick={()=>setFilter(p)}
              style={{padding:"5px 14px",borderRadius:20,flexShrink:0,fontWeight:500,fontSize:12,transition:"all .18s",
                background:filter===p?C.blue:C.white,border:`1.5px solid ${filter===p?C.blue:C.border}`,color:filter===p?C.white:C.textMuted}}>
              {p}
            </button>
          ))}
        </div>
        <div style={{display:"grid",gap:9}}>
          {filtered.map((s,i)=>{
            const locked=s.pro&&!isPro;
            return(
              <button key={s.id} onClick={()=>locked?onShowPaywall(`Unlock ${s.title} with Pro.`):setSelected(s)}
                style={{background:C.white,border:`1px solid ${locked?"#FCD34D44":C.border}`,borderRadius:14,padding:"16px",textAlign:"left",transition:"all .2s",cursor:"pointer",animation:`fadeUp ${.2+i*.05}s ease-out`,position:"relative"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=locked?"#F59E0B":s.color;e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow="0 4px 12px rgba(0,0,0,.06)";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=locked?"#FCD34D44":C.border;e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
                {locked&&<div style={{position:"absolute",top:12,right:12}}><ProBadge/></div>}
                <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
                  <div style={{width:40,height:40,borderRadius:10,background:s.color+"14",border:`1px solid ${s.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{s.icon}</div>
                  <div>
                    <Badge label={s.phase} color={s.color}/>
                    <div style={{fontSize:14,fontWeight:600,color:locked?C.amber:C.navy,marginTop:3}}>{s.title}</div>
                  </div>
                </div>
                <p style={{fontSize:12,color:C.textMuted,lineHeight:1.5,marginBottom:6}}>{s.situation}</p>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                  <span style={{fontSize:10,color:C.textLight}}>{s.ref}</span>
                  <span style={{fontSize:12,fontWeight:600,color:locked?C.amber:s.color}}>{locked?"Unlock with Pro →":"Practice →"}</span>
                </div>
              </button>
            );
          })}
        </div>
        <div style={{height:16}}/>
      </div>
    </div>
  );
}

// ─── PROFILE TAB ─────────────────────────────────────────────────────────────
function ProfileTab({isPro,onShowPaywall,profile,setProfile}) {
  const [editField,setEditField]=useState(null);
  const [tmpVal,setTmpVal]=useState("");
  const [streak,setStreak]=useState([true,true,false,true,false,true,false]);
  const DAYS=["M","T","W","T","F","S","S"];

  function update(k,v){setProfile(p=>({...p,[k]:v}));}
  function toggleHeld(id){update("certsHeld",(profile.certsHeld||[]).includes(id)?(profile.certsHeld||[]).filter(x=>x!==id):[...(profile.certsHeld||[]),id]);}
  function toggleStudying(id){update("certsStudying",(profile.certsStudying||[]).includes(id)?(profile.certsStudying||[]).filter(x=>x!==id):[...(profile.certsStudying||[]),id]);}

  const studyItems=(profile.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)).filter(Boolean);

  const sharedEditProps = { profile, editField, setEditField, tmpVal, setTmpVal, onSave: update };

  const badges=[
    {icon:"✈️",label:"First Flight",desc:"First chat session",earned:true},
    {icon:"📖",label:"Bookworm",desc:"Opened the library",earned:true},
    {icon:"🎯",label:"Quiz Master",desc:"100% quiz score",earned:false,pro:true},
    {icon:"🌦️",label:"Met Pro",desc:"Aced weather section",earned:false,pro:true},
    {icon:"🏆",label:"ATP Ready",desc:"90%+ overall",earned:false,pro:true},
    {icon:"🧭",label:"Navigator",desc:"Mastered navigation",earned:false,pro:true},
  ];

  return(
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:560,margin:"0 auto",display:"grid",gap:14}}>

        {!isPro&&<div onClick={onShowPaywall} style={{background:`linear-gradient(135deg,${C.navy},${C.navyLight})`,borderRadius:16,padding:"16px 18px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",transition:"opacity .2s"}}
          onMouseEnter={e=>e.currentTarget.style.opacity=".9"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
          <div><div style={{fontSize:14,fontWeight:700,color:C.white,marginBottom:3}}>🏆 Upgrade to Pro</div><div style={{fontSize:12,color:"rgba(255,255,255,.6)"}}>Unlimited chat · Full library · All tools</div></div>
          <div style={{textAlign:"right"}}><div style={{fontSize:18,fontWeight:800,color:C.white}}>$10.99</div><div style={{fontSize:10,color:"rgba(255,255,255,.5)"}}>/month</div></div>
        </div>}

        {/* AI Context */}
        {studyItems.length>0&&(
          <div style={{background:C.blueLight,border:`1px solid ${C.blue}33`,borderRadius:14,padding:"14px 16px"}}>
            <div style={{fontSize:11,fontWeight:700,color:C.blue,letterSpacing:.5,marginBottom:8}}>🤖 AI PERSONALIZATION ACTIVE</div>
            <p style={{fontSize:12,color:C.textMid,lineHeight:1.6,marginBottom:8}}>PilotAI is tuned to your study goals. Change selections below to update.</p>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {studyItems.map(c=><Badge key={c.id} label={c.label} color={c.color}/>)}
            </div>
          </div>
        )}

        {/* Personal Info */}
        <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:16,padding:"18px"}}>
          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:16}}>
            <div style={{width:56,height:56,borderRadius:14,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>{isPro?"🏆":"✈️"}</div>
            <div>
              <div style={{fontSize:16,fontWeight:700,color:C.navy}}>{[profile.firstName,profile.lastName].filter(Boolean).join(" ")||"Pilot"}</div>
              <div style={{fontSize:12,color:C.textMuted}}>{profile.email||"No email set"}</div>
              {isPro&&<div style={{marginTop:4}}><ProBadge/></div>}
            </div>
          </div>
          <EditRow label="First Name"       fieldKey="firstName" placeholder="Enter first name"    {...sharedEditProps}/>
          <EditRow label="Last Name"        fieldKey="lastName"  placeholder="Enter last name"     {...sharedEditProps}/>
          <EditRow label="Email"            fieldKey="email"     placeholder="Enter email address" {...sharedEditProps}/>
          <EditRow label="Flight Hours"     fieldKey="hours"     placeholder="e.g. 85"             {...sharedEditProps}/>
          <EditRow label="Primary Aircraft" fieldKey="aircraft"  placeholder="e.g. Cessna 172"     {...sharedEditProps}/>
        </div>

        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
          {[{l:"Flight Hours",v:profile.hours||"—"},{l:"Quizzes",v:"24"},{l:"Streak",v:"6d"}].map((s,i)=>(
            <div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 10px",textAlign:"center"}}>
              <div style={{fontSize:20,fontWeight:800,color:C.navy,marginBottom:3}}>{s.v}</div>
              <div style={{fontSize:10,color:C.textMuted,fontWeight:500}}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* CERTS HELD — multi-select checkboxes */}
        <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px"}}>
          <div style={{marginBottom:14}}>
            <div style={{fontSize:14,fontWeight:700,color:C.navy,marginBottom:2}}>Certificates & Ratings Held</div>
            <p style={{fontSize:12,color:C.textMuted}}>Check all that apply — sets your AI baseline</p>
          </div>
          <div style={{display:"grid",gap:7}}>
            {CERTS_HELD.map(c=>{
              const checked=(profile.certsHeld||[]).includes(c.id);
              return(
                <div key={c.id} className="check-row" onClick={()=>toggleHeld(c.id)}
                  style={{display:"flex",alignItems:"center",gap:12,padding:"10px 13px",borderRadius:10,cursor:"pointer",
                    background:checked?C.blueLight:C.bg,border:`1.5px solid ${checked?C.blue:C.border}`,transition:"all .15s"}}>
                  <Checkbox checked={checked} onChange={()=>toggleHeld(c.id)} color={C.blue}/>
                  <span style={{fontSize:15}}>{c.icon}</span>
                  <span style={{fontSize:13,fontWeight:checked?600:400,color:checked?C.blue:C.textMid}}>{c.label}</span>
                  {checked&&<span style={{marginLeft:"auto",fontSize:11,color:C.blue,fontWeight:600}}>✓ Saved</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* STUDYING FOR — multi-select checkboxes */}
        <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px"}}>
          <div style={{marginBottom:14}}>
            <div style={{fontSize:14,fontWeight:700,color:C.navy,marginBottom:2}}>Currently Studying For</div>
            <p style={{fontSize:12,color:C.textMuted}}>Select active goals — AI tunes every answer instantly</p>
          </div>
          <div style={{display:"grid",gap:7}}>
            {CERTS_STUDYING.map(c=>{
              const checked=(profile.certsStudying||[]).includes(c.id);
              return(
                <div key={c.id} className="check-row" onClick={()=>toggleStudying(c.id)}
                  style={{display:"flex",alignItems:"center",gap:12,padding:"10px 13px",borderRadius:10,cursor:"pointer",
                    background:checked?c.color+"12":C.bg,border:`1.5px solid ${checked?c.color:C.border}`,transition:"all .15s"}}>
                  <Checkbox checked={checked} onChange={()=>toggleStudying(c.id)} color={c.color}/>
                  <span style={{fontSize:15}}>{c.icon}</span>
                  <span style={{fontSize:13,fontWeight:checked?600:400,color:checked?c.color:C.textMid}}>{c.label}</span>
                  {checked&&<span style={{marginLeft:"auto",fontSize:11,color:c.color,fontWeight:600}}>✓ Active</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Study Streak */}
        <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px"}}>
          <div style={{fontSize:14,fontWeight:700,color:C.navy,marginBottom:14}}>Study Streak</div>
          <div style={{display:"flex",gap:7,justifyContent:"center"}}>
            {DAYS.map((d,i)=>(
              <button key={i} onClick={()=>setStreak(s=>s.map((v,j)=>j===i?!v:v))}
                style={{width:38,height:38,borderRadius:10,flexShrink:0,fontWeight:700,fontSize:12,transition:"all .18s",
                  background:streak[i]?C.blue:C.bg,border:`1.5px solid ${streak[i]?C.blue:C.border}`,color:streak[i]?C.white:C.textMuted}}>
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Badges */}
        <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
            <div style={{fontSize:14,fontWeight:700,color:C.navy}}>Badges</div>
            {!isPro&&<span style={{fontSize:11,color:C.textMuted}}>Pro unlocks all →</span>}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:9}}>
            {badges.map((b,i)=>{
              const locked=b.pro&&!isPro;
              return <div key={i} onClick={locked?onShowPaywall:undefined}
                style={{textAlign:"center",padding:"14px 8px",borderRadius:12,cursor:locked?"pointer":"default",
                  background:b.earned?C.amberLight:locked?C.surfaceAlt:C.bg,
                  border:`1px solid ${b.earned?"#FCD34D":locked?C.border:C.border}`,
                  opacity:b.earned?1:locked?.5:.4,transition:"all .2s"}}>
                <div style={{fontSize:24,marginBottom:5,filter:b.earned?"none":"grayscale(1)"}}>{locked?"🔒":b.icon}</div>
                <div style={{fontSize:9,fontWeight:600,color:b.earned?C.amber:C.textMuted,marginBottom:2}}>{b.label}</div>
                <div style={{fontSize:9,color:C.textLight,lineHeight:1.4}}>{locked?"Pro only":b.desc}</div>
              </div>;
            })}
          </div>
        </div>
        <div style={{height:10}}/>
      </div>
    </div>
  );
}

// ─── LOGBOOK TAB ─────────────────────────────────────────────────────────────
const BLANK_ENTRY = { date:"", aircraft:"", tailNum:"", from:"", to:"", depTime:"", arrTime:"", totalTime:"", pic:"", sic:"", night:"", actualIMC:"", simIMC:"", xc:"", landings:"1", remarks:"" };

function LogbookTab({ isPro, onShowPaywall }) {
  const [entries, setEntries] = useState([
    { id:1, date:"2024-03-15", aircraft:"C172", tailNum:"N58423", from:"KPWK", to:"KGYY", depTime:"09:00", arrTime:"09:52", totalTime:"0.9", pic:"0.9", sic:"", night:"", actualIMC:"", simIMC:"", xc:"0.9", landings:"1", remarks:"Solo XC, smooth conditions, practiced soft field at KGYY" },
    { id:2, date:"2024-03-20", aircraft:"C172", tailNum:"N58423", from:"KGYY", to:"KPWK", depTime:"14:00", arrTime:"14:48", totalTime:"0.8", pic:"0.8", sic:"", night:"", actualIMC:"", simIMC:"", xc:"0.8", landings:"1", remarks:"Return leg, light crosswind practice" },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState({...BLANK_ENTRY});
  const [view, setView]         = useState("list"); // list | stats

  const FREE_ENTRIES = 5;
  const atLimit = !isPro && entries.length >= FREE_ENTRIES;

  function totalHours() { return entries.reduce((s,e)=>s+parseFloat(e.totalTime||0),0).toFixed(1); }
  function totalXC()    { return entries.reduce((s,e)=>s+parseFloat(e.xc||0),0).toFixed(1); }
  function totalNight() { return entries.reduce((s,e)=>s+parseFloat(e.night||0),0).toFixed(1); }
  function totalIMC()   { return entries.reduce((s,e)=>s+parseFloat(e.actualIMC||0),0).toFixed(1); }
  function totalLandings(){ return entries.reduce((s,e)=>s+parseInt(e.landings||0),0); }
  function last90Days() {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate()-90);
    return entries.filter(e=>new Date(e.date)>=cutoff).reduce((s,e)=>s+parseFloat(e.totalTime||0),0).toFixed(1);
  }

  function openNew() {
    if(atLimit){ onShowPaywall("Upgrade to Pro for unlimited logbook entries."); return; }
    setForm({...BLANK_ENTRY, date: new Date().toISOString().split("T")[0]});
    setEditId(null); setShowForm(true);
  }
  function openEdit(entry) { setForm({...entry}); setEditId(entry.id); setShowForm(true); }
  function saveEntry() {
    if(!form.date||!form.aircraft||!form.from||!form.to) return;
    if(editId) { setEntries(es=>es.map(e=>e.id===editId?{...form,id:editId}:e)); }
    else { setEntries(es=>[{...form,id:Date.now()},...es]); }
    setShowForm(false); setEditId(null);
  }
  function deleteEntry(id) { setEntries(es=>es.filter(e=>e.id!==id)); }

  function LField({ label, fkey, half, type="text", placeholder="" }) {
    return (
      <div style={{gridColumn:half?"span 1":"span 2",marginBottom:0}}>
        <label style={{fontSize:10,fontWeight:600,color:C.textMuted,display:"block",marginBottom:3}}>{label}</label>
        <input type={type} className="input-field" value={form[fkey]||""} placeholder={placeholder}
          onChange={e=>setForm(f=>({...f,[fkey]:e.target.value}))}
          style={{padding:"8px 10px",fontSize:13}}/>
      </div>
    );
  }

  if(showForm) return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px"}}>
      <div style={{maxWidth:560,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
          <button className="btn-secondary" onClick={()=>setShowForm(false)} style={{padding:"8px 14px",fontSize:12}}>← Back</button>
          <h2 style={{fontSize:17,fontWeight:700,color:C.navy}}>{editId?"Edit Flight":"Log New Flight"}</h2>
        </div>
        <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:"18px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
            <LField label="Date *"        fkey="date"       type="date" half/>
            <LField label="Aircraft Type" fkey="aircraft"   placeholder="C172" half/>
            <LField label="Tail Number"   fkey="tailNum"    placeholder="N12345" half/>
            <LField label="From *"        fkey="from"       placeholder="KPWK" half/>
            <LField label="To *"          fkey="to"         placeholder="KGYY" half/>
            <LField label="Depart"        fkey="depTime"    type="time" half/>
            <LField label="Arrive"        fkey="arrTime"    type="time" half/>
            <LField label="Total Time *"  fkey="totalTime"  placeholder="1.2" half/>
            <LField label="PIC"           fkey="pic"        placeholder="1.2" half/>
            <LField label="SIC"           fkey="sic"        placeholder="0.0" half/>
            <LField label="Night"         fkey="night"      placeholder="0.0" half/>
            <LField label="Actual IMC"    fkey="actualIMC"  placeholder="0.0" half/>
            <LField label="Sim IMC"       fkey="simIMC"     placeholder="0.0" half/>
            <LField label="Cross Country" fkey="xc"         placeholder="1.2" half/>
            <LField label="Landings"      fkey="landings"   placeholder="1"   half/>
          </div>
          <div style={{marginBottom:14}}>
            <label style={{fontSize:10,fontWeight:600,color:C.textMuted,display:"block",marginBottom:3}}>REMARKS / NOTES</label>
            <textarea className="input-field" value={form.remarks||""} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))}
              rows={3} placeholder="Maneuvers practiced, notable conditions, CFI endorsements…"
              style={{resize:"vertical",lineHeight:1.6,fontSize:13}}/>
          </div>
          <div style={{display:"flex",gap:10}}>
            <button className="btn-primary" onClick={saveEntry} style={{flex:1,padding:"12px",borderRadius:10,fontSize:13}}>
              {editId?"Save Changes":"Log Flight"}
            </button>
            {editId&&<button onClick={()=>{deleteEntry(editId);setShowForm(false);}}
              style={{padding:"12px 16px",borderRadius:10,background:C.redLight,border:`1px solid ${C.red}33`,color:C.red,fontSize:12,fontWeight:600}}>Delete</button>}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        {/* Header */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
          <div>
            <h2 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:2}}>Flight Logbook</h2>
            <p style={{fontSize:12,color:C.textMuted}}>{entries.length} entries · {totalHours()} total hours</p>
          </div>
          <div style={{display:"flex",gap:8}}>
            <div style={{display:"flex",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden"}}>
              {["list","stats"].map(v=>(
                <button key={v} onClick={()=>setView(v)} style={{padding:"6px 12px",fontSize:11,fontWeight:view===v?700:400,background:view===v?C.blue:"transparent",color:view===v?C.white:C.textMuted,transition:"all .15s",textTransform:"capitalize"}}>{v==="list"?"Flights":"Stats"}</button>
              ))}
            </div>
            <button className="btn-primary" onClick={openNew} style={{padding:"8px 14px",fontSize:12,borderRadius:8}}>+ Log Flight</button>
          </div>
        </div>

        {!isPro&&(
          <div style={{background:C.amberLight,border:`1px solid ${C.amber}33`,borderRadius:10,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span style={{fontSize:12,color:C.amber,fontWeight:500}}>{entries.length}/{FREE_ENTRIES} free entries used</span>
            <button onClick={onShowPaywall} style={{fontSize:11,color:C.amber,fontWeight:700,background:"transparent",textDecoration:"underline"}}>Upgrade for unlimited →</button>
          </div>
        )}

        {view==="stats" ? (
          <div style={{display:"grid",gap:10}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              {[["Total Hours",totalHours()],["XC Hours",totalXC()],["Night",totalNight()],["Actual IMC",totalIMC()],["Landings",totalLandings()],["Last 90 Days",last90Days()]].map(([l,v])=>(
                <div key={l} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 10px",textAlign:"center"}}>
                  <div style={{fontSize:22,fontWeight:800,color:C.navy,marginBottom:3}}>{v}</div>
                  <div style={{fontSize:10,color:C.textMuted,fontWeight:500,lineHeight:1.3}}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{background:C.blueLight,border:`1px solid ${C.blue}22`,borderRadius:12,padding:"14px 16px"}}>
              <div style={{fontSize:12,fontWeight:700,color:C.blue,marginBottom:10}}>Currency Tracker</div>
              <div style={{display:"grid",gap:8}}>
                {[
                  { label:"3 Takeoffs & Landings (90 days)", req:"Passenger currency FAR 61.57(a)", met: totalLandings()>=3 },
                  { label:"Flight Review (24 months)", req:"FAR 61.56", met: true },
                  { label:"IPC Current", req:"FAR 61.57(c) — 6 approaches, holds, intercepting", met: false },
                ].map((item,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 12px",background:C.white,borderRadius:8,border:`1px solid ${C.border}`}}>
                    <span style={{fontSize:16}}>{item.met?"✅":"⚠️"}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:600,color:C.navy,marginBottom:1}}>{item.label}</div>
                      <div style={{fontSize:10,color:C.textMuted}}>{item.req}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{display:"grid",gap:8}}>
            {entries.length===0&&(
              <div style={{textAlign:"center",padding:"40px 20px",color:C.textMuted}}>
                <div style={{fontSize:40,marginBottom:12}}>📋</div>
                <p style={{fontSize:14,fontWeight:600,color:C.navy,marginBottom:4}}>No flights logged yet</p>
                <p style={{fontSize:13}}>Tap "+ Log Flight" to record your first entry</p>
              </div>
            )}
            {entries.map(entry=>(
              <div key={entry.id} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",transition:"all .18s"}}
                onClick={()=>openEdit(entry)}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.blue;e.currentTarget.style.boxShadow=`0 2px 8px rgba(37,99,235,.08)`;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.boxShadow="none";}}>
                <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:38,height:38,borderRadius:9,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>✈️</div>
                    <div>
                      <div style={{fontSize:14,fontWeight:700,color:C.navy}}>{entry.from} → {entry.to}</div>
                      <div style={{fontSize:12,color:C.textMuted}}>{entry.date} · {entry.aircraft} {entry.tailNum&&`· ${entry.tailNum}`}</div>
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:16,fontWeight:800,color:C.blue}}>{entry.totalTime}h</div>
                    <div style={{fontSize:10,color:C.textMuted}}>{entry.landings} ldg</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {entry.pic&&parseFloat(entry.pic)>0&&<Badge label={`PIC ${entry.pic}h`} color={C.green}/>}
                  {entry.night&&parseFloat(entry.night)>0&&<Badge label={`Night ${entry.night}h`} color={C.navy}/>}
                  {entry.actualIMC&&parseFloat(entry.actualIMC)>0&&<Badge label={`IMC ${entry.actualIMC}h`} color={C.purple}/>}
                  {entry.xc&&parseFloat(entry.xc)>0&&<Badge label={`XC ${entry.xc}h`} color={C.amber}/>}
                </div>
                {entry.remarks&&<p style={{fontSize:11,color:C.textMuted,marginTop:8,lineHeight:1.5,borderTop:`1px solid ${C.border}`,paddingTop:7}}>{entry.remarks}</p>}
              </div>
            ))}
          </div>
        )}
        <div style={{height:16}}/>
      </div>
    </div>
  );
}

// ─── ORAL EXAM SIMULATOR ──────────────────────────────────────────────────────
const ORAL_CATEGORIES = {
  ppl_s:    ["Airspace & Airspace Requirements","Weather & Meteorology","Aircraft Systems","Navigation Fundamentals","FARs for Private Pilots","Emergency Procedures","Pre-flight & Weight/Balance","Cross-Country Planning","Takeoff & Landing Performance","Airport Operations"],
  ir_s:     ["IFR Regulations (FAR 61/91)","Approach Procedures (ILS/RNAV/VOR)","Holding Patterns","Departure Procedures (SIDs)","IFR Flight Planning & Alternates","Weather for IFR (AIRMETs/SIGMETs)","Instrument Failures","ATC IFR Communications","Lost Communications (FAR 91.185)","IFR Currency Requirements"],
  cpl_s:    ["Commercial Maneuvers (Chandelles/Lazy 8s)","FAR Part 119 & 135 Basics","Commercial PIC Requirements","Complex Aircraft Systems","High-Performance Operations","Night Operations","Cross-Country Planning (Commercial)","Passenger Briefing Requirements","Fitness for Duty","Commercial Practical Test Standards"],
  checkride:["All Private Pilot oral topics","Weather minimums by airspace","Airworthiness requirements (ARROW)","Fuel requirements (FAR 91.151/167)","Lost procedures","Special use airspace","Hypoxia and human factors","Emergency equipment on board","Night currency requirements","TFR awareness and compliance"],
  atp_s:    ["FAR Part 121 Operations","CRM and Crew Coordination","Turbine Engine Systems","High Altitude Aerodynamics","RVSM Operations","ETOPS Procedures","TCAS/ACAS Operations","FMS Operation Principles","Dispatch and Flight Release","Rejected Takeoff Criteria"],
};

function OralExamTab({ isPro, onShowPaywall, profile }) {
  const [session, setSession] = useState(null); // null=menu, {msgs, category, count}
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  const studyGoals = profile?.certsStudying || [];
  const hasGoals   = studyGoals.length > 0;

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [session?.msgs, loading]);

  const ORAL_PROMPT = (category, cert) => `You are an FAA Designated Pilot Examiner (DPE) conducting a practical test oral exam for a ${cert||"Private Pilot"} certificate/rating.

You are testing the applicant on the topic: "${category}"

RULES:
- Ask ONE question at a time. Never ask multiple questions at once.
- Start with a foundational question, then follow up based on their answers.
- If their answer is correct, acknowledge it briefly and ask a logical follow-up to go deeper.
- If their answer is wrong or incomplete, guide them with a hint — don't just give the answer.
- Reference specific FARs, AIM sections, or ACS standards when relevant.
- Vary question types: definitions, scenarios ("You're flying and..."), calculations, decision-making.
- After 8-10 exchanges, offer to wrap up with a brief performance summary (Strong/Satisfactory/Unsatisfactory).
- Be professional but encouraging, like a fair DPE would be.

Begin the oral exam now with your first question on "${category}".`;

  async function startSession(category) {
    if(!isPro){ onShowPaywall("Oral Exam Simulator requires Pro."); return; }
    const certLabel = studyGoals.map(id=>{ const c=Object.keys(ORAL_CATEGORIES).find(k=>k===id); return c?id:null; }).filter(Boolean)[0]||"ppl_s";
    setSession({ msgs:[], category, count:0, certLabel });
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:400,
          messages:[{role:"user",content:`Start the oral exam. Topic: ${category}`}],
          system:ORAL_PROMPT(category, certLabel)})});
      const data = await res.json();
      const reply = data.content?.map(b=>b.text||"").join("\n")||"Ready to begin.";
      setSession(s=>({...s,msgs:[{role:"assistant",content:reply}]}));
    } catch { setSession(s=>({...s,msgs:[{role:"assistant",content:"⚠️ Connection error."}]})); }
    finally { setLoading(false); }
  }

  async function sendAnswer() {
    const txt = input.trim(); if(!txt||loading) return;
    const userMsg = {role:"user",content:txt};
    setSession(s=>({...s,msgs:[...s.msgs,userMsg],count:s.count+1}));
    setInput(""); setLoading(true);
    try {
      const allMsgs = [...session.msgs, userMsg];
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:400,
          messages:allMsgs, system:ORAL_PROMPT(session.category, session.certLabel)})});
      const data = await res.json();
      const reply = data.content?.map(b=>b.text||"").join("\n")||"Continue.";
      setSession(s=>({...s,msgs:[...s.msgs,userMsg,{role:"assistant",content:reply}]}));
    } catch { setSession(s=>({...s,msgs:[...s.msgs,userMsg,{role:"assistant",content:"⚠️ Connection error."}]})); }
    finally { setLoading(false); }
  }

  if(session) {
    return (
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{padding:"10px 16px",background:C.white,borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:C.navy}}>Oral Exam — {session.category}</div>
            <div style={{fontSize:11,color:C.textMuted}}>DPE Simulator · {session.count} responses</div>
          </div>
          <button className="btn-secondary" onClick={()=>setSession(null)} style={{padding:"6px 12px",fontSize:11}}>End Session</button>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 16px",maxWidth:720,width:"100%",margin:"0 auto"}}>
          <div style={{background:"#FEF9C3",border:"1px solid #FDE047",borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:12,color:"#713F12"}}>
            ⚠️ This is an AI simulator, not an actual FAA examiner. Always prepare with a real CFI for your actual checkride.
          </div>
          {session.msgs.map((m,i) => {
            const isDPE = m.role==="assistant";
            return (
              <div key={i} style={{display:"flex",justifyContent:isDPE?"flex-start":"flex-end",marginBottom:14,animation:"fadeUp .25s ease-out"}}>
                {isDPE&&<div style={{width:34,height:34,borderRadius:9,background:"#1A2B4A",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0,marginRight:10,marginTop:2,color:"white",fontWeight:700,fontSize:11}}>DPE</div>}
                <div style={{maxWidth:"78%",background:isDPE?C.white:C.blue,border:isDPE?`1px solid ${C.border}`:"none",borderRadius:isDPE?"18px 18px 18px 4px":"18px 18px 4px 18px",padding:"12px 14px",color:isDPE?C.text:C.white,fontSize:13,lineHeight:1.7,whiteSpace:"pre-wrap"}}>
                  {m.content}
                </div>
              </div>
            );
          })}
          {loading&&(
            <div style={{display:"flex",justifyContent:"flex-start",marginBottom:14}}>
              <div style={{width:34,height:34,borderRadius:9,background:C.navy,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:700,fontSize:11,flexShrink:0,marginRight:10}}>DPE</div>
              <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:"18px 18px 18px 4px"}}><TypingDots/></div>
            </div>
          )}
          <div ref={endRef}/>
        </div>
        <div style={{padding:"12px 16px",borderTop:`1px solid ${C.border}`,background:C.white,flexShrink:0}}>
          <div style={{maxWidth:720,margin:"0 auto",display:"flex",gap:10,alignItems:"flex-end"}}>
            <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendAnswer();}}}
              placeholder="Answer the DPE's question…" rows={1}
              style={{flex:1,background:C.bg,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"10px 14px",fontSize:13,color:C.text,resize:"none",fontFamily:"'Inter',sans-serif",maxHeight:100,overflowY:"auto",lineHeight:1.5,transition:"border-color .18s"}}
              onFocus={e=>e.target.style.borderColor=C.blue} onBlur={e=>e.target.style.borderColor=C.border}
              onInput={e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,100)+"px";}}/>
            <button onClick={sendAnswer} disabled={!input.trim()||loading}
              style={{width:40,height:40,borderRadius:10,background:input.trim()&&!loading?C.blue:"#D1D5DB",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .18s",flexShrink:0,cursor:input.trim()&&!loading?"pointer":"default"}}>
              {loading?<Spinner/>:<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const availableCats = studyGoals.flatMap(id=>ORAL_CATEGORIES[id]||[]).filter((v,i,a)=>a.indexOf(v)===i);
  const displayCats   = availableCats.length>0 ? availableCats : ORAL_CATEGORIES["ppl_s"];

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        <div style={{marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:2}}>Oral Exam Simulator</h2>
          <p style={{fontSize:12,color:C.textMuted}}>AI plays a DPE — answer questions just like your real checkride</p>
        </div>
        {!isPro&&(
          <div style={{background:`linear-gradient(135deg,${C.navy},${C.navyLight})`,borderRadius:14,padding:"16px 18px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div><div style={{fontSize:13,fontWeight:700,color:C.white,marginBottom:2}}>🎓 Pro Feature</div><div style={{fontSize:11,color:"rgba(255,255,255,.6)"}}>Unlimited DPE simulation sessions</div></div>
            <button className="btn-primary" onClick={onShowPaywall} style={{padding:"8px 16px",fontSize:12,borderRadius:8}}>Unlock</button>
          </div>
        )}
        <div style={{background:C.blueLight,border:`1px solid ${C.blue}22`,borderRadius:12,padding:"12px 16px",marginBottom:16,display:"flex",gap:12}}>
          <span style={{fontSize:22,flexShrink:0}}>🎓</span>
          <div>
            <div style={{fontSize:12,fontWeight:600,color:C.blue,marginBottom:3}}>How it works</div>
            <p style={{fontSize:11,color:C.textMid,lineHeight:1.6}}>Select a topic. The AI DPE asks you one question at a time — just like a real oral exam. Answer in your own words. The DPE follows up, probes deeper, and gives you a final performance summary.</p>
          </div>
        </div>
        {!hasGoals&&<div style={{background:C.amberLight,border:`1px solid ${C.amber}33`,borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:12,color:C.amber}}>💡 Set your study goals in Profile to get exam questions tuned to your specific cert/rating.</div>}
        <div style={{fontSize:13,fontWeight:600,color:C.textMid,marginBottom:10}}>Choose an Exam Topic</div>
        <div style={{display:"grid",gap:7}}>
          {displayCats.map((cat,i)=>(
            <button key={i} onClick={()=>startSession(cat)}
              style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:11,padding:"13px 16px",textAlign:"left",transition:"all .18s",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",animation:`fadeUp ${.2+i*.04}s ease-out`}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.blue;e.currentTarget.style.background=C.blueLight;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.white;}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:36,height:36,borderRadius:9,background:C.blueLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🎓</div>
                <span style={{fontSize:13,fontWeight:500,color:C.navy}}>{cat}</span>
              </div>
              <span style={{fontSize:12,color:C.blue,fontWeight:600}}>{isPro?"Start →":"🔒"}</span>
            </button>
          ))}
        </div>
        <div style={{height:16}}/>
      </div>
    </div>
  );
}

// ─── FLASHCARDS TAB — AI GENERATED, PERSONALIZED ─────────────────────────────
const FLASHCARD_TOPICS = {
  ppl_s: [
    { id:"ppl_regs",     title:"FAA Regulations (PPL)",    icon:"📜", color:"#D97706" },
    { id:"ppl_weather",  title:"Weather & METARs",          icon:"🌦️", color:"#2563EB" },
    { id:"ppl_airspace", title:"Airspace",                  icon:"🗺️", color:"#7C3AED" },
    { id:"ppl_nav",      title:"Navigation Basics",         icon:"🧭", color:"#059669" },
    { id:"ppl_systems",  title:"Aircraft Systems",          icon:"⚙️", color:"#1A2B4A" },
    { id:"ppl_perf",     title:"Performance & W&B",         icon:"📊", color:"#DC2626" },
    { id:"ppl_human",    title:"Human Factors",             icon:"🧠", color:"#0891B2" },
    { id:"ppl_emergency",title:"Emergency Procedures",      icon:"🚨", color:"#DC2626" },
  ],
  ir_s: [
    { id:"ir_regs",      title:"IFR Regulations",           icon:"📜", color:"#D97706" },
    { id:"ir_approaches",title:"Instrument Approaches",     icon:"🛬", color:"#2563EB" },
    { id:"ir_holds",     title:"Holding Procedures",        icon:"🔄", color:"#7C3AED" },
    { id:"ir_weather",   title:"IFR Weather",               icon:"🌫️", color:"#0891B2" },
    { id:"ir_charts",    title:"IFR Charts & Plates",       icon:"🗺️", color:"#059669" },
    { id:"ir_comm",      title:"IFR Communications",        icon:"📻", color:"#1A2B4A" },
    { id:"ir_systems",   title:"Instrument Systems",        icon:"⚙️", color:"#DC2626" },
    { id:"ir_planning",  title:"IFR Flight Planning",       icon:"✈️", color:"#D97706" },
  ],
  cpl_s: [
    { id:"cpl_regs",     title:"Commercial Regulations",    icon:"📜", color:"#D97706" },
    { id:"cpl_maneuvers",title:"Commercial Maneuvers",      icon:"✈️", color:"#2563EB" },
    { id:"cpl_systems",  title:"Complex Aircraft Systems",  icon:"⚙️", color:"#059669" },
    { id:"cpl_perf",     title:"High-Performance Ops",      icon:"📊", color:"#7C3AED" },
  ],
  me_s: [
    { id:"me_vmc",       title:"VMC & Asymmetric Thrust",   icon:"✈️", color:"#DC2626" },
    { id:"me_systems",   title:"Multi-Engine Systems",      icon:"⚙️", color:"#2563EB" },
    { id:"me_emergency", title:"Engine-Out Procedures",     icon:"🚨", color:"#D97706" },
    { id:"me_perf",      title:"Multi-Engine Performance",  icon:"📊", color:"#059669" },
  ],
  cfi_s: [
    { id:"cfi_foi",      title:"Fundamentals of Instruction",icon:"📚",color:"#2563EB" },
    { id:"cfi_teach",    title:"Teaching Techniques",       icon:"👨‍🏫",color:"#059669" },
    { id:"cfi_errors",   title:"Common Student Errors",     icon:"⚠️", color:"#D97706" },
    { id:"cfi_regs",     title:"CFI Regulatory Knowledge",  icon:"📜", color:"#1A2B4A" },
  ],
  atp_s: [
    { id:"atp_part121",  title:"FAR Part 121",              icon:"📜", color:"#D97706" },
    { id:"atp_crm",      title:"CRM & Crew Coordination",   icon:"👥", color:"#2563EB" },
    { id:"atp_systems",  title:"Turbine Systems",           icon:"⚙️", color:"#059669" },
    { id:"atp_perf",     title:"High-Altitude Performance", icon:"📊", color:"#7C3AED" },
  ],
  checkride: [
    { id:"cr_oral",      title:"Oral Exam Hot Topics",      icon:"🎓", color:"#DC2626" },
    { id:"cr_regs",      title:"Regulatory Gotchas",        icon:"📜", color:"#D97706" },
    { id:"cr_wx",        title:"Weather Decision Making",   icon:"🌦️", color:"#2563EB" },
    { id:"cr_acs",       title:"ACS Standards",             icon:"📋", color:"#059669" },
  ],
  currency: [
    { id:"cur_regs",     title:"Currency Requirements",     icon:"📅", color:"#2563EB" },
    { id:"cur_ipc",      title:"IPC Procedures",            icon:"🌫️", color:"#7C3AED" },
    { id:"cur_bfr",      title:"Flight Review Topics",      icon:"📋", color:"#059669" },
  ],
};

const BASE_TOPICS = [
  { id:"base_acronyms", title:"Aviation Acronyms",         icon:"🔤", color:"#2563EB" },
  { id:"base_phonetic", title:"Phonetic Alphabet & Comms", icon:"📻", color:"#059669" },
  { id:"base_airspace", title:"Airspace Quick Reference",  icon:"🗺️", color:"#7C3AED" },
];

function buildFlashcardPrompt(topic, certLabel, studyLabel) {
  return `You are an expert aviation instructor creating flashcards for a pilot who HOLDS: ${certLabel} and IS STUDYING FOR: ${studyLabel}.

Create exactly 30 flashcards for the topic: "${topic.title}"

Rules:
- Each card must be directly relevant to ${studyLabel} at the ${certLabel} level
- Questions should range from basic definitions to application-level knowledge
- Answers must be concise but complete — include FAR/AIM reference where applicable
- Include a mix of: definitions, regulations (with specific FAR numbers), procedures, decision-making, calculations, mnemonics
- NO duplicate questions
- Make them genuinely challenging and exam-relevant

Respond ONLY with valid JSON — no markdown fences, no preamble, just the raw JSON array:
[{"q":"Question text","a":"Answer text — concise, accurate, with FAR/AIM ref if applicable"}]
Exactly 30 items.`;
}

function FlashcardsTab({ isPro, onShowPaywall, profile }) {
  const [deck, setDeck]           = useState(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError]   = useState("");
  const [cardIdx, setCardIdx]     = useState(0);
  const [flipped, setFlipped]     = useState(false);
  const [known, setKnown]         = useState([]);
  const [unknown, setUnknown]     = useState([]);
  const [done, setDone]           = useState(false);

  const studyGoals  = profile?.certsStudying || [];
  const heldGoals   = profile?.certsHeld     || [];
  const certLabel   = heldGoals.map(id => CERTS_HELD.find(c=>c.id===id)?.label).filter(Boolean).join(", ") || "Student Pilot";
  const studyLabel  = studyGoals.map(id => CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(", ") || "Private Pilot";
  const personalTopics = studyGoals.flatMap(id => FLASHCARD_TOPICS[id] || []).filter((t,i,a)=>a.findIndex(x=>x.id===t.id)===i);
  const allTopics   = [...BASE_TOPICS, ...personalTopics];

  async function startDeck(topic) {
    if(!isPro){ onShowPaywall("Unlock AI-personalized flashcard decks with Pro."); return; }
    setGenerating(true); setGenError(""); setDone(false); setCardIdx(0);
    setKnown([]); setUnknown([]); setFlipped(false); setDeck(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:4000,
          messages:[{role:"user",content:buildFlashcardPrompt(topic,certLabel,studyLabel)}]})
      });
      const data  = await res.json();
      const raw   = data.content?.map(b=>b.text||"").join("") || "[]";
      const clean = raw.replace(/```json|```/g,"").trim();
      const cards = JSON.parse(clean);
      if(!Array.isArray(cards)||cards.length===0) throw new Error("bad");
      setDeck({ topic, cards });
    } catch(e) {
      setGenError("Could not generate cards. Please check your connection and try again.");
    } finally {
      setGenerating(false);
    }
  }

  function markKnown()   { setKnown(k=>[...k,deck.cards[cardIdx]]); nextCard(); }
  function markUnknown() { setUnknown(u=>[...u,deck.cards[cardIdx]]); nextCard(); }
  function nextCard() {
    setFlipped(false);
    setTimeout(()=>{
      if(cardIdx+1 >= deck.cards.length) setDone(true);
      else setCardIdx(i=>i+1);
    }, 180);
  }

  if(generating) return (
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 24px",gap:20}}>
      <div style={{width:64,height:64,borderRadius:16,background:"#EEF3FD",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32}}>🃏</div>
      <div style={{textAlign:"center"}}>
        <h3 style={{fontSize:18,fontWeight:700,color:"#1A2B4A",marginBottom:8}}>Generating Your Cards…</h3>
        <p style={{fontSize:13,color:"#6B7280",lineHeight:1.6}}>AI is building 30 flashcards personalized<br/>to your {studyLabel} study goals.</p>
      </div>
      <div style={{display:"flex",gap:6}}>{[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"#2563EB",animation:`pulse 1.2s ease-in-out ${i*.2}s infinite`}}/>)}</div>
    </div>
  );

  if(deck && done) return (
    <div style={{flex:1,overflowY:"auto",display:"flex",alignItems:"center",justifyContent:"center",padding:"24px 16px"}}>
      <div style={{maxWidth:440,width:"100%",textAlign:"center",animation:"fadeUp .4s ease-out"}}>
        <div style={{fontSize:52,marginBottom:14}}>{known.length>=deck.cards.length*.8?"🏆":known.length>=deck.cards.length*.5?"✅":"📖"}</div>
        <h2 style={{fontSize:22,fontWeight:800,color:"#1A2B4A",marginBottom:4}}>Deck Complete!</h2>
        <p style={{fontSize:13,color:"#6B7280",marginBottom:20}}>{deck.topic.title} · {deck.cards.length} cards</p>
        <div style={{display:"flex",gap:12,justifyContent:"center",marginBottom:20}}>
          <div style={{background:"#D1FAE5",border:"1px solid rgba(5,150,105,.2)",borderRadius:12,padding:"14px 24px"}}>
            <div style={{fontSize:28,fontWeight:800,color:"#059669"}}>{known.length}</div>
            <div style={{fontSize:11,color:"#059669",fontWeight:600}}>KNEW IT</div>
          </div>
          <div style={{background:"#FEE2E2",border:"1px solid rgba(220,38,38,.2)",borderRadius:12,padding:"14px 24px"}}>
            <div style={{fontSize:28,fontWeight:800,color:"#DC2626"}}>{unknown.length}</div>
            <div style={{fontSize:11,color:"#DC2626",fontWeight:600}}>MISSED</div>
          </div>
        </div>
        {unknown.length>0&&(
          <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"16px",marginBottom:20,textAlign:"left",maxHeight:280,overflowY:"auto"}}>
            <div style={{fontSize:12,fontWeight:700,color:"#DC2626",marginBottom:12}}>Review These:</div>
            {unknown.map((c,i)=>(
              <div key={i} style={{padding:"10px 0",borderBottom:"1px solid #E2E6EC"}}>
                <div style={{fontSize:12,fontWeight:600,color:"#1A2B4A",marginBottom:4}}>{c.q}</div>
                <div style={{fontSize:12,color:"#374151",lineHeight:1.6}}>{c.a}</div>
              </div>
            ))}
          </div>
        )}
        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          <button className="btn-primary" onClick={()=>startDeck(deck.topic)} style={{padding:"12px 24px",borderRadius:12,fontSize:13}}>New 30 Cards</button>
          <button className="btn-secondary" onClick={()=>setDeck(null)} style={{padding:"12px 20px",borderRadius:12,fontSize:13}}>All Topics</button>
        </div>
      </div>
    </div>
  );

  if(deck) {
    const card = deck.cards[cardIdx];
    const progress = (cardIdx/deck.cards.length)*100;
    return (
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{padding:"12px 16px",background:"#FFFFFF",borderBottom:"1px solid #E2E6EC",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
            <button className="btn-secondary" onClick={()=>setDeck(null)} style={{padding:"6px 12px",fontSize:11}}>← Topics</button>
            <div style={{textAlign:"center"}}>
              <span style={{fontSize:12,fontWeight:600,color:"#1A2B4A"}}>{deck.topic.title}</span>
              <div style={{fontSize:10,color:"#6B7280"}}>{cardIdx+1} of {deck.cards.length}</div>
            </div>
            <div style={{display:"flex",gap:8}}>
              <span style={{fontSize:11,color:"#059669",fontWeight:700}}>✓ {known.length}</span>
              <span style={{fontSize:11,color:"#DC2626",fontWeight:700}}>✗ {unknown.length}</span>
            </div>
          </div>
          <div style={{height:4,background:"#E2E6EC",borderRadius:4}}>
            <div style={{height:"100%",background:deck.topic.color,borderRadius:4,width:`${progress}%`,transition:"width .3s"}}/>
          </div>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"20px"}}>
          <div onClick={()=>setFlipped(f=>!f)}
            style={{width:"100%",maxWidth:500,minHeight:220,background:"#FFFFFF",
              border:`2px solid ${flipped?deck.topic.color:"#E2E6EC"}`,
              borderRadius:20,padding:"28px 26px",textAlign:"center",cursor:"pointer",
              transition:"all .2s",
              boxShadow:flipped?`0 8px 28px ${deck.topic.color}28`:"0 2px 12px rgba(0,0,0,.06)",
              display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e=>e.currentTarget.style.transform="none"}>
            <div style={{fontSize:9,fontWeight:700,letterSpacing:2,marginBottom:14,color:flipped?deck.topic.color:"#9CA3AF"}}>
              {flipped?"ANSWER":"QUESTION — TAP TO FLIP"}
            </div>
            <div style={{fontSize:flipped?13:16,fontWeight:flipped?400:700,color:flipped?"#374151":"#1A2B4A",lineHeight:1.75}}>
              {flipped?card.a:card.q}
            </div>
          </div>
          {flipped?(
            <div style={{display:"flex",gap:16,marginTop:24,width:"100%",maxWidth:400,animation:"fadeUp .25s ease-out"}}>
              <button onClick={markUnknown}
                style={{flex:1,padding:"15px",borderRadius:14,background:"#FEE2E2",border:"2px solid rgba(220,38,38,.25)",color:"#DC2626",fontWeight:700,fontSize:15,transition:"all .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.background="#DC2626";e.currentTarget.style.color="#fff";}}
                onMouseLeave={e=>{e.currentTarget.style.background="#FEE2E2";e.currentTarget.style.color="#DC2626";}}>
                ✗ Missed
              </button>
              <button onClick={markKnown}
                style={{flex:1,padding:"15px",borderRadius:14,background:"#D1FAE5",border:"2px solid rgba(5,150,105,.25)",color:"#059669",fontWeight:700,fontSize:15,transition:"all .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.background="#059669";e.currentTarget.style.color="#fff";}}
                onMouseLeave={e=>{e.currentTarget.style.background="#D1FAE5";e.currentTarget.style.color="#059669";}}>
                ✓ Got It
              </button>
            </div>
          ):(
            <p style={{fontSize:11,color:"#9CA3AF",marginTop:18}}>Tap the card to reveal the answer</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        <div style={{marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:"#1A2B4A",marginBottom:2}}>Flashcards</h2>
          <p style={{fontSize:12,color:"#6B7280"}}>AI generates 30 fresh, personalized cards every session</p>
        </div>
        {studyGoals.length>0?(
          <div style={{background:"#EEF3FD",border:"1px solid rgba(37,99,235,.15)",borderRadius:12,padding:"12px 16px",marginBottom:16,display:"flex",gap:12,alignItems:"flex-start"}}>
            <span style={{fontSize:20,flexShrink:0}}>🤖</span>
            <div>
              <div style={{fontSize:12,fontWeight:700,color:"#2563EB",marginBottom:3}}>Personalized for You</div>
              <p style={{fontSize:11,color:"#374151",lineHeight:1.6}}>Cards are generated at the <strong>{certLabel}</strong> level, studying <strong>{studyLabel}</strong>. Every session gives you 30 different cards.</p>
            </div>
          </div>
        ):(
          <div style={{background:"#FEF3C7",border:"1px solid rgba(217,119,6,.2)",borderRadius:12,padding:"12px 16px",marginBottom:16,fontSize:12,color:"#D97706"}}>
            💡 Set your study goals in Profile to unlock personalized topic decks.
          </div>
        )}
        {!isPro&&(
          <div style={{background:"linear-gradient(135deg,#1A2B4A,#2C4270)",borderRadius:14,padding:"14px 18px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:"#fff",marginBottom:2}}>🃏 Pro Feature</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.6)"}}>AI-generated · 30 cards · Personalized every session</div>
            </div>
            <button className="btn-primary" onClick={onShowPaywall} style={{padding:"8px 16px",fontSize:12,borderRadius:8,background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.3)"}}>Unlock</button>
          </div>
        )}
        {genError&&<div style={{background:"#FEE2E2",border:"1px solid rgba(220,38,38,.2)",borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:12,color:"#DC2626"}}>{genError}</div>}
        {BASE_TOPICS.length>0&&<div style={{fontSize:11,fontWeight:700,color:"#6B7280",letterSpacing:.5,marginBottom:8}}>ALWAYS AVAILABLE</div>}
        <div style={{display:"grid",gap:8,marginBottom:18}}>
          {BASE_TOPICS.map((t,i)=><TopicCard key={t.id} topic={t} index={i} isPro={isPro} onStart={()=>startDeck(t)} onPaywall={onShowPaywall}/>)}
        </div>
        {personalTopics.length>0&&(
          <>
            <div style={{fontSize:11,fontWeight:700,color:"#6B7280",letterSpacing:.5,marginBottom:8}}>YOUR STUDY PATH — {studyLabel.toUpperCase()}</div>
            <div style={{display:"grid",gap:8}}>
              {personalTopics.map((t,i)=><TopicCard key={t.id} topic={t} index={i} isPro={isPro} onStart={()=>startDeck(t)} onPaywall={onShowPaywall}/>)}
            </div>
          </>
        )}
        <div style={{height:16}}/>
      </div>
    </div>
  );
}

function TopicCard({ topic:t, index:i, isPro, onStart, onPaywall }) {
  return (
    <button onClick={()=>isPro?onStart():onPaywall("Unlock AI flashcards with Pro.")}
      style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:13,padding:"14px 16px",textAlign:"left",
        transition:"all .2s",cursor:"pointer",display:"flex",alignItems:"center",gap:14,
        animation:`fadeUp ${.15+i*.05}s ease-out`}}
      onMouseEnter={e=>{e.currentTarget.style.borderColor=t.color;e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow=`0 4px 12px ${t.color}22`;}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor="#E2E6EC";e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
      <div style={{width:44,height:44,borderRadius:11,background:t.color+"14",border:`1px solid ${t.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{t.icon}</div>
      <div style={{flex:1}}>
        <div style={{fontSize:14,fontWeight:600,color:"#1A2B4A",marginBottom:2}}>{t.title}</div>
        <div style={{fontSize:11,color:"#6B7280"}}>30 AI-generated cards · Personalized to you</div>
      </div>
      <span style={{fontSize:13,fontWeight:600,color:isPro?t.color:"#B45309"}}>{isPro?"Study →":"🔒"}</span>
    </button>
  );
}

// ─── SCENARIO SIMULATOR TAB ───────────────────────────────────────────────────
function ScenarioTab({ isPro, onShowPaywall, profile }) {
  const [phase, setPhase]           = useState("menu");
  const [scenario, setScenario]     = useState(null);
  const [selected, setSelected]     = useState(null);
  const [generating, setGenerating] = useState(false);
  const [category, setCategory]     = useState(null);
  const [debriefMsgs, setDebriefMsgs]   = useState([]);
  const [debriefInput, setDebriefInput] = useState("");
  const [debriefLoading, setDebriefLoading] = useState(false);
  const endRef = useRef(null);

  const heldLabel  = (profile?.certsHeld||[]).map(id=>CERTS_HELD.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Private Pilot";
  const studyLabel = (profile?.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"General Aviation";

  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); },[debriefMsgs]);

  const CATS = [
    { id:"weather",   label:"Weather Decision Making",  icon:"🌦️", color:"#2563EB",  desc:"Go/no-go calls, deteriorating conditions, icing, thunderstorms" },
    { id:"emergency", label:"Emergency Scenarios",       icon:"🚨", color:"#DC2626",  desc:"Engine failures, electrical issues, medical emergencies" },
    { id:"airspace",  label:"Airspace & ATC",            icon:"🗺️", color:"#7C3AED",  desc:"Airspace violations, lost comms, ATC instructions" },
    { id:"fuel",      label:"Fuel & Performance",        icon:"⛽", color:"#D97706",  desc:"Fuel calculations, density altitude, runway performance" },
    { id:"ifr",       label:"IFR Decision Making",       icon:"🌫️", color:"#0891B2",  desc:"Approach minimums, alternates, holds, lost comms IFR" },
    { id:"human",     label:"Human Factors & ADM",       icon:"🧠", color:"#059669",  desc:"Fatigue, pressure, get-there-itis, hazardous attitudes" },
    { id:"night",     label:"Night Operations",          icon:"🌙", color:"#1A2B4A",  desc:"Night VFR, disorientation, lighting, night emergencies" },
    { id:"random",    label:"Surprise Me!",              icon:"🎲", color:"#059669",  desc:"Random realistic scenario from any category" },
  ];

  const SCENE_PROMPT = (cat,held,study) => `You are an expert aviation scenario instructor creating a realistic flight scenario for a pilot who HOLDS: ${held} and is STUDYING FOR: ${study}.

Generate ONE realistic aviation scenario in the category: "${cat}". Make it genuinely challenging, realistic, and educational. Include specific real-world details.

Respond ONLY with valid JSON — no markdown fences, no preamble:
{"title":"Short descriptive title (max 8 words)","situation":"2-4 sentences. Include aircraft type, location, time, weather with actual values, flight phase. Make it feel real.","question":"The specific decision question — what should the pilot do RIGHT NOW?","options":[{"letter":"A","text":"Specific realistic action"},{"letter":"B","text":"Specific realistic action"},{"letter":"C","text":"Specific realistic action"},{"letter":"D","text":"Specific realistic action"}],"correct":"A","explanations":{"A":"Why A is right or wrong — cite FARs/AIM","B":"Why B is right or wrong","C":"Why C is right or wrong","D":"Why D is right or wrong"},"lesson":"Key learning takeaway in 1-2 sentences","reference":"Relevant FAR/AIM section"}`;

  const DEBRIEF_SYS = (sc,sel,held,study) => `You are an expert aviation CFI conducting a post-scenario debrief for a pilot who HOLDS: ${held} and is STUDYING FOR: ${study}.

SCENARIO: ${sc?.title}
PILOT CHOSE: Option ${sel} — "${sc?.options?.find(o=>o.letter===sel)?.text}"
CORRECT ANSWER: Option ${sc?.correct}
RESULT: ${sel===sc?.correct?"CORRECT":"INCORRECT"}

Conduct a focused debrief. Ask ONE probing follow-up question at a time. Push the pilot to think deeper. Reference specific FARs/AIM. Explore what-ifs. Keep each response to 2-3 sentences max. Start with one targeted question based on their choice.`;

  async function generateScenario(cat) {
    if(!isPro){ onShowPaywall("Scenario Simulator requires Pro."); return; }
    setCategory(cat); setGenerating(true); setPhase("generating");
    setScenario(null); setSelected(null); setDebriefMsgs([]);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1200,
          messages:[{role:"user",content:SCENE_PROMPT(cat.label,heldLabel,studyLabel)}]})});
      const data  = await res.json();
      const raw   = data.content?.map(b=>b.text||"").join("")||"{}";
      const sc    = JSON.parse(raw.replace(/```json|```/g,"").trim());
      setScenario(sc); setPhase("scenario");
    } catch { setPhase("menu"); }
    finally { setGenerating(false); }
  }

  async function selectAnswer(letter) {
    setSelected(letter); setPhase("result"); setDebriefLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:250,
          messages:[{role:"user",content:`Start the debrief. The pilot chose ${letter}. Ask your first follow-up question.`}],
          system:DEBRIEF_SYS(scenario,letter,heldLabel,studyLabel)})});
      const data  = await res.json();
      const reply = data.content?.map(b=>b.text||"").join("")||"Let's debrief. What were you thinking?";
      setDebriefMsgs([{role:"assistant",content:reply}]);
    } catch { setDebriefMsgs([{role:"assistant",content:"Let's talk through your decision. What were you thinking when you made that choice?"}]); }
    finally { setDebriefLoading(false); }
  }

  async function sendDebrief() {
    const txt=debriefInput.trim(); if(!txt||debriefLoading) return;
    const userMsg={role:"user",content:txt};
    const newMsgs=[...debriefMsgs,userMsg];
    setDebriefMsgs(newMsgs); setDebriefInput(""); setDebriefLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:250,messages:newMsgs,system:DEBRIEF_SYS(scenario,selected,heldLabel,studyLabel)})});
      const data  = await res.json();
      setDebriefMsgs(prev=>[...prev,{role:"assistant",content:data.content?.map(b=>b.text||"").join("")||"Good thinking."}]);
    } catch { setDebriefMsgs(prev=>[...prev,{role:"assistant",content:"⚠️ Connection error."}]); }
    finally { setDebriefLoading(false); }
  }

  if(phase==="generating") return (
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 24px",gap:20}}>
      <div style={{width:72,height:72,borderRadius:20,background:"#EEF3FD",display:"flex",alignItems:"center",justifyContent:"center",fontSize:36}}>{category?.icon||"✈️"}</div>
      <div style={{textAlign:"center"}}>
        <h3 style={{fontSize:18,fontWeight:700,color:"#1A2B4A",marginBottom:8}}>Building Your Scenario…</h3>
        <p style={{fontSize:13,color:"#6B7280",lineHeight:1.6}}>AI is creating a realistic {category?.label} situation<br/>tailored to your {studyLabel} level.</p>
      </div>
      <div style={{display:"flex",gap:6}}>{[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"#2563EB",animation:`pulse 1.2s ease-in-out ${i*.2}s infinite`}}/>)}</div>
    </div>
  );

  if(phase==="scenario"&&scenario) return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .35s ease-out"}}>
      <div style={{maxWidth:640,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
          <button className="btn-secondary" onClick={()=>setPhase("menu")} style={{padding:"7px 12px",fontSize:11}}>← Categories</button>
          <div>
            <div style={{fontSize:14,fontWeight:700,color:"#1A2B4A"}}>{scenario.title}</div>
            <div style={{fontSize:11,color:"#6B7280"}}>{category?.label}</div>
          </div>
        </div>
        <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"18px",marginBottom:14}}>
          <div style={{fontSize:11,fontWeight:700,color:"#6B7280",letterSpacing:.5,marginBottom:10}}>THE SITUATION</div>
          <p style={{fontSize:14,color:"#111827",lineHeight:1.8}}>{scenario.situation}</p>
        </div>
        <div style={{background:"#EEF3FD",border:"1px solid rgba(37,99,235,.2)",borderRadius:12,padding:"14px 18px",marginBottom:16}}>
          <div style={{fontSize:11,fontWeight:700,color:"#2563EB",marginBottom:6}}>❓ WHAT DO YOU DO?</div>
          <p style={{fontSize:14,fontWeight:600,color:"#1A2B4A",lineHeight:1.6}}>{scenario.question}</p>
        </div>
        <div style={{display:"grid",gap:10,marginBottom:16}}>
          {scenario.options?.map(opt=>(
            <button key={opt.letter} onClick={()=>selectAnswer(opt.letter)}
              style={{background:"#FFFFFF",border:"1.5px solid #E2E6EC",borderRadius:12,padding:"14px 16px",textAlign:"left",transition:"all .2s",cursor:"pointer",display:"flex",gap:14,alignItems:"flex-start"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="#2563EB";e.currentTarget.style.background="#EEF3FD";e.currentTarget.style.transform="translateY(-1px)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="#E2E6EC";e.currentTarget.style.background="#FFFFFF";e.currentTarget.style.transform="none";}}>
              <div style={{width:30,height:30,borderRadius:"50%",flexShrink:0,background:"#EEF3FD",border:"1.5px solid #2563EB",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,color:"#2563EB"}}>{opt.letter}</div>
              <p style={{fontSize:13,color:"#111827",lineHeight:1.6,paddingTop:4}}>{opt.text}</p>
            </button>
          ))}
        </div>
        <p style={{fontSize:11,color:"#9CA3AF",textAlign:"center"}}>⚠️ AI scenarios are for educational purposes only. Always verify with official FAA sources.</p>
      </div>
    </div>
  );

  if(phase==="result"&&scenario&&selected) {
    const isCorrect = selected===scenario.correct;
    const selOpt    = scenario.options?.find(o=>o.letter===selected);
    const corOpt    = scenario.options?.find(o=>o.letter===scenario.correct);
    return (
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{overflowY:"auto",padding:"16px 16px 0",flexShrink:0,maxHeight:"55%"}}>
          <div style={{maxWidth:640,margin:"0 auto"}}>
            <div style={{background:isCorrect?"#D1FAE5":"#FEE2E2",border:`1px solid ${isCorrect?"rgba(5,150,105,.3)":"rgba(220,38,38,.3)"}`,borderRadius:14,padding:"14px 18px",marginBottom:12,display:"flex",gap:14,alignItems:"flex-start"}}>
              <span style={{fontSize:26,flexShrink:0}}>{isCorrect?"✅":"❌"}</span>
              <div>
                <div style={{fontSize:15,fontWeight:800,color:isCorrect?"#059669":"#DC2626",marginBottom:4}}>{isCorrect?"Correct Decision!":"Not the Best Choice"}</div>
                <p style={{fontSize:13,color:"#374151",lineHeight:1.6}}><strong>You chose {selected}:</strong> {selOpt?.text}</p>
                {!isCorrect&&<p style={{fontSize:13,color:"#374151",lineHeight:1.6,marginTop:3}}><strong>Best answer {scenario.correct}:</strong> {corOpt?.text}</p>}
              </div>
            </div>
            <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"16px",marginBottom:10}}>
              <div style={{fontSize:12,fontWeight:700,color:"#1A2B4A",marginBottom:12}}>ALL OPTIONS EXPLAINED</div>
              <div style={{display:"grid",gap:8}}>
                {scenario.options?.map(opt=>{
                  const isC=opt.letter===scenario.correct, isS=opt.letter===selected;
                  return (
                    <div key={opt.letter} style={{padding:"10px 13px",borderRadius:10,
                      background:isC?"#D1FAE5":isS&&!isC?"#FEE2E2":"#F7F8FA",
                      border:`1px solid ${isC?"rgba(5,150,105,.3)":isS&&!isC?"rgba(220,38,38,.3)":"#E2E6EC"}`,
                      borderLeft:`3px solid ${isC?"#059669":isS&&!isC?"#DC2626":"#E2E6EC"}`}}>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                        <div style={{width:22,height:22,borderRadius:"50%",flexShrink:0,background:isC?"#059669":isS&&!isC?"#DC2626":"#9CA3AF",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:"#fff"}}>{opt.letter}</div>
                        <span style={{fontSize:12,fontWeight:600,color:isC?"#059669":isS&&!isC?"#DC2626":"#1A2B4A"}}>{opt.text}</span>
                        {isC&&<span style={{marginLeft:"auto",fontSize:11,color:"#059669",fontWeight:700}}>✓ Best</span>}
                        {isS&&!isC&&<span style={{marginLeft:"auto",fontSize:11,color:"#DC2626",fontWeight:700}}>✗ You chose</span>}
                      </div>
                      <p style={{fontSize:11,color:"#374151",lineHeight:1.6,paddingLeft:30}}>{scenario.explanations?.[opt.letter]}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            {scenario.lesson&&(
              <div style={{background:"#FEF3C7",border:"1px solid rgba(217,119,6,.2)",borderRadius:12,padding:"11px 14px",marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:700,color:"#D97706",marginBottom:3}}>KEY LESSON</div>
                <p style={{fontSize:13,color:"#374151",lineHeight:1.6}}>{scenario.lesson}</p>
                {scenario.reference&&<p style={{fontSize:10,color:"#D97706",marginTop:3,fontWeight:600}}>Ref: {scenario.reference}</p>}
              </div>
            )}
            <div style={{fontSize:12,fontWeight:700,color:"#1A2B4A",marginBottom:8,paddingTop:4}}>CFI DEBRIEF</div>
          </div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"0 16px",maxWidth:640,width:"100%",margin:"0 auto",alignSelf:"stretch"}}>
          {debriefMsgs.map((m,i)=>{
            const isCFI=m.role==="assistant";
            return (
              <div key={i} style={{display:"flex",justifyContent:isCFI?"flex-start":"flex-end",marginBottom:10,animation:"fadeUp .25s ease-out"}}>
                {isCFI&&<div style={{width:28,height:28,borderRadius:7,background:"#1A2B4A",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:"#fff",flexShrink:0,marginRight:8,marginTop:2}}>CFI</div>}
                <div style={{maxWidth:"80%",background:isCFI?"#FFFFFF":"#2563EB",border:isCFI?"1px solid #E2E6EC":"none",
                  borderRadius:isCFI?"14px 14px 14px 4px":"14px 14px 4px 14px",
                  padding:"11px 14px",color:isCFI?"#111827":"#fff",fontSize:13,lineHeight:1.7,whiteSpace:"pre-wrap"}}>
                  {m.content}
                </div>
              </div>
            );
          })}
          {debriefLoading&&(
            <div style={{display:"flex",justifyContent:"flex-start",marginBottom:10}}>
              <div style={{width:28,height:28,borderRadius:7,background:"#1A2B4A",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:"#fff",flexShrink:0,marginRight:8}}>CFI</div>
              <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:"14px 14px 14px 4px"}}><TypingDots/></div>
            </div>
          )}
          <div ref={endRef}/><div style={{height:8}}/>
        </div>
        <div style={{padding:"10px 16px 12px",borderTop:"1px solid #E2E6EC",background:"#FFFFFF",flexShrink:0}}>
          <div style={{maxWidth:640,margin:"0 auto"}}>
            <div style={{display:"flex",gap:10,alignItems:"flex-end",marginBottom:8}}>
              <textarea value={debriefInput} onChange={e=>setDebriefInput(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendDebrief();}}}
                placeholder="Respond to your CFI…" rows={1}
                style={{flex:1,background:"#F7F8FA",border:"1.5px solid #E2E6EC",borderRadius:12,padding:"9px 13px",fontSize:13,color:"#111827",resize:"none",fontFamily:"'Inter',sans-serif",maxHeight:80,overflowY:"auto",lineHeight:1.5,transition:"border-color .18s"}}
                onFocus={e=>e.target.style.borderColor="#2563EB"} onBlur={e=>e.target.style.borderColor="#E2E6EC"}
                onInput={e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,80)+"px";}}/>
              <button onClick={sendDebrief} disabled={!debriefInput.trim()||debriefLoading}
                style={{width:38,height:38,borderRadius:10,background:debriefInput.trim()&&!debriefLoading?"#2563EB":"#D1D5DB",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .18s",flexShrink:0,cursor:debriefInput.trim()&&!debriefLoading?"pointer":"default"}}>
                {debriefLoading?<Spinner/>:<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </button>
            </div>
            <button className="btn-secondary" onClick={()=>generateScenario(category)} style={{width:"100%",padding:"9px",borderRadius:10,fontSize:12,fontWeight:600}}>🎲 New Scenario</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        <div style={{marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:"#1A2B4A",marginBottom:2}}>Scenario Simulator</h2>
          <p style={{fontSize:12,color:"#6B7280"}}>Realistic flight situations · 4 choices · AI grading · CFI debrief</p>
        </div>
        <div style={{background:"#EEF3FD",border:"1px solid rgba(37,99,235,.15)",borderRadius:12,padding:"13px 16px",marginBottom:16,display:"flex",gap:12,alignItems:"flex-start"}}>
          <span style={{fontSize:22,flexShrink:0}}>🎯</span>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:"#2563EB",marginBottom:3}}>How it works</div>
            <p style={{fontSize:11,color:"#374151",lineHeight:1.7}}>Pick a category. AI generates a unique, realistic flight scenario with 4 options. Choose your answer. Get instant grading on all 4 choices with full explanations. Then debrief live with your AI CFI — answer follow-up questions, explore what-ifs, and lock in the lesson. Every scenario is different.</p>
          </div>
        </div>
        {!isPro&&(
          <div style={{background:"linear-gradient(135deg,#1A2B4A,#2C4270)",borderRadius:14,padding:"14px 18px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:"#fff",marginBottom:2}}>🎯 Pro Feature</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.6)"}}>Unlimited scenarios · AI grading · Live CFI debrief</div>
            </div>
            <button className="btn-primary" onClick={onShowPaywall} style={{padding:"8px 16px",fontSize:12,borderRadius:8,background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.3)"}}>Unlock</button>
          </div>
        )}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {CATS.map((cat,i)=>(
            <button key={cat.id} onClick={()=>generateScenario(cat)}
              style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"16px",textAlign:"left",transition:"all .2s",cursor:"pointer",animation:`fadeUp ${.15+i*.05}s ease-out`}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=cat.color;e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 6px 16px ${cat.color}22`;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="#E2E6EC";e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
              <div style={{width:40,height:40,borderRadius:10,background:cat.color+"14",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:10}}>{cat.icon}</div>
              <div style={{fontSize:13,fontWeight:700,color:"#1A2B4A",marginBottom:4}}>{cat.label}</div>
              <div style={{fontSize:11,color:"#6B7280",lineHeight:1.5}}>{cat.desc}</div>
            </button>
          ))}
        </div>
        <div style={{height:16}}/>
      </div>
    </div>
  );
}

// ─── AIRSPACE GUIDE DATA ─────────────────────────────────────────────────────

const AIRSPACE_CLASSES = [
  { id:"A", name:"Class A", color:"#2563EB", bg:"#EEF3FD",
    altMin:"18,000 ft MSL", altMax:"FL600 (60,000 ft MSL)",
    shape:"Uniform nationwide — no physical boundary on charts",
    requirements:{ pilot:"IFR rated", aircraft:"Full IFR equipment + Mode C transponder",
      clearance:"ATC IFR clearance required", communication:"Continuous two-way ATC contact",
      visibility:"N/A — IFR only", clouds:"N/A — IFR only" },
    speedLimit:"None (above 10,000 MSL)",
    keyFacts:[
      "Exists from 18,000 MSL to FL600 — IFR ONLY, no VFR permitted",
      "All pilots must be on an active IFR flight plan",
      "At FL180 (18,000 MSL), set altimeter to 29.92 inHg ('standard')",
      "All traffic separated by ATC — positive control environment",
      "Extends over the entire contiguous US, Alaska, and surrounding waters",
    ],
    color_on_chart:"Not depicted on VFR sectional charts. Shown on IFR en route charts as J/Q/T routes.",
    mnemonic:"A = All IFR, All the time — Absolute ATC control" },

  { id:"B", name:"Class B", color:"#7C3AED", bg:"#EDE9FE",
    altMin:"Surface", altMax:"~10,000 ft MSL (ceiling varies per shelf)",
    shape:"Inverted wedding cake — layered concentric rings of different altitudes",
    requirements:{ pilot:"Student pilot needs specific endorsement; PPL+ no endorsement needed",
      aircraft:"Two-way radio + altitude-encoding transponder (Mode C)",
      clearance:"Explicit ATC clearance: 'cleared into the Bravo'",
      communication:"Continuous two-way ATC contact while inside",
      visibility:"3 SM", clouds:"Clear of clouds (unique to Class B)" },
    speedLimit:"250 KIAS below 10,000 MSL; 200 KIAS within 4 nm & below 2,500 AGL of primary airport",
    keyFacts:[
      "Located at 37 busiest commercial airports (LAX, JFK, ATL, ORD, DFW, etc.)",
      "Mode C transponder required within the 30 nm 'Mode C veil' around Class B",
      "ADS-B Out required at/above 10,000 MSL AND within 30 nm of Class B primary",
      "Student pilots need SPECIFIC endorsement naming each individual Class B airport",
      "'Clear of clouds' is the ONLY class where you just need to see and avoid clouds",
      "Floors/ceilings shown on chart as: ceiling/floor (e.g., 80/SFC means 8,000 MSL down to surface)",
    ],
    color_on_chart:"Solid blue lines. Floor and ceiling altitudes in hundreds of feet. Inner ring goes to surface.",
    mnemonic:"B = Big, Busy, Blue — need Bravo clearance, Clear of clouds" },

  { id:"C", name:"Class C", color:"#059669", bg:"#D1FAE5",
    altMin:"Surface", altMax:"4,000 ft AGL",
    shape:"Two concentric circles — 5 nm inner ring, 10 nm outer ring",
    requirements:{ pilot:"No minimum rating required",
      aircraft:"Two-way radio + Mode C transponder",
      clearance:"No clearance — just establish two-way communication",
      communication:"Two-way comms established (controller says your N-number back to you)",
      visibility:"3 SM", clouds:"500 ft below · 1,000 ft above · 2,000 ft horizontal" },
    speedLimit:"200 KIAS below 2,500 AGL within 4 nm of primary Class C airport",
    keyFacts:[
      "Located at busy regional airports with approach control (e.g., BNA, TUL, SAV)",
      "Inner ring: 5 nm radius, surface to 4,000 AGL",
      "Outer ring: 10 nm radius, 1,200 AGL to 4,000 AGL ('shelf')",
      "Comms 'established' = controller reads back your call sign; 'standby' is NOT established",
      "Radar service auto-terminates 1 nm outside outer ring",
      "Mode C required within 10 nm of Class C primary — even outside the rings",
    ],
    color_on_chart:"Solid magenta circles. Altitude shown as ceiling MSL/floor MSL or SFC.",
    mnemonic:"C = Charlie needs Comms (two-way) — Magenta rings" },

  { id:"D", name:"Class D", color:"#B45309", bg:"#FEF3C7",
    altMin:"Surface", altMax:"2,500 ft AGL (approx.)",
    shape:"Roughly circular ~4 nm radius around towered airport",
    requirements:{ pilot:"No minimum rating required",
      aircraft:"Two-way radio only — no transponder required",
      clearance:"No clearance needed",
      communication:"Two-way comms established before entry (tower must acknowledge your N-number)",
      visibility:"3 SM", clouds:"500 ft below · 1,000 ft above · 2,000 ft horizontal" },
    speedLimit:"200 KIAS below 2,500 AGL within 4 nm",
    keyFacts:[
      "Exists ONLY while tower is operating — check ATIS or NOTAMs for part-time towers",
      "When tower closes, airspace reverts to Class E or G (check A/FD for what it becomes)",
      "ATIS should be obtained BEFORE calling the tower",
      "No Mode C or transponder requirement — radio is the only mandatory equipment",
      "Ceiling shown in MSL in brackets: [27] = 2,700 MSL ceiling",
      "Controlled airport = BLUE on chart; Uncontrolled = MAGENTA",
    ],
    color_on_chart:"Dashed blue circle. MSL ceiling altitude shown in brackets at top.",
    mnemonic:"D = Delta needs Dialogue — dashed blue, radio only" },

  { id:"E", name:"Class E", color:"#BE185D", bg:"#FCE7F3",
    altMin:"700 AGL / 1,200 AGL / surface (depends on location)",
    altMax:"17,999 MSL (base of Class A)",
    shape:"Everything that isn't A, B, C, D, or G — fills in the gaps",
    requirements:{ pilot:"No minimum rating",
      aircraft:"IFR equipment required only if flying IFR; nothing extra for VFR",
      clearance:"None",
      communication:"None required",
      visibility:"3 SM (below 10,000 MSL) · 5 SM (at/above 10,000 MSL)",
      clouds:"Below 10k: 500/1,000/2,000 · At/above 10k: 1,000/1,000/1 SM" },
    speedLimit:"250 KIAS below 10,000 MSL",
    keyFacts:[
      "The most common airspace in the US — 'controlled' but no clearance or comms required",
      "Class E surface area: dashed magenta circle — Class E starts at the surface",
      "700 AGL floor: magenta vignette (fading shading) — transition area near airports for IFR approaches",
      "1,200 AGL floor: no marking — the default in most rural US airspace",
      "Above 10,000 MSL, VFR visibility jumps to 5 SM and cloud clearance increases",
      "Victor airways (V-routes) are Class E from 1,200 AGL to 17,999 MSL",
    ],
    color_on_chart:"Dashed magenta = surface E. Magenta vignette = 700 AGL. No marking = 1,200 AGL. Blue vignette = 1,200 AGL in some areas.",
    mnemonic:"E = Everywhere else — Easy entry, no clearance or comms needed" },

  { id:"G", name:"Class G", color:"#374151", bg:"#F3F4F6",
    altMin:"Surface", altMax:"Base of Class E (700 or 1,200 AGL typically)",
    shape:"Uncontrolled airspace beneath Class E floor",
    requirements:{ pilot:"No minimum rating",
      aircraft:"Nothing required — no radio, no transponder",
      clearance:"None",
      communication:"None (but CTAF/UNICOM recommended at airports)",
      visibility:"Day below 1,200 AGL: 1 SM clear of clouds · Night: 3 SM + 500/1,000/2,000",
      clouds:"Day <1,200 AGL: clear of clouds · Day >1,200 AGL: 1,000/1,000/2,000" },
    speedLimit:"250 KIAS below 10,000 MSL",
    keyFacts:[
      "Completely uncontrolled — no ATC services available",
      "Usually only a thin layer: surface to 700 or 1,200 AGL",
      "In remote areas (Alaska, parts of west) can extend up to 14,500 MSL",
      "Daytime below 1,200 AGL: 1 SM and clear of clouds — legal minimum VFR",
      "Night requirements are significantly more restrictive",
      "Most testing: day vs. night requirements and the 'clear of clouds' rule",
    ],
    color_on_chart:"Not marked — white/unshaded areas on sectionals between other airspace classes.",
    mnemonic:"G = Go (mostly) — uncontrolled Golf, lightest requirements" },
];

const SPECIAL_USE_AIRSPACE = [
  { id:"prohibited", name:"Prohibited Areas", code:"P-XXX", color:"#DC2626", bg:"#FEE2E2", icon:"🚫",
    description:"Flight of aircraft is prohibited. Established for national security or other reasons associated with national welfare. There are NO exceptions for civil aircraft.",
    examples:"P-56A/B (Washington DC), P-49 (Camp David), P-40 (The White House)",
    chartColor:"Blue hatch marks with solid blue border, labeled P-XXX",
    entry:"Absolutely NO entry permitted — military intercept possible",
    timing:"Continuous unless NOTAM states otherwise",
    keyFacts:[
      "Permanent prohibition — zero exceptions for civil aircraft",
      "Violating P-56 (DC) could result in military jets scrambling",
      "P-56 is a very common FAA written exam topic",
      "Even ATC cannot clear you into Prohibited airspace",
    ] },

  { id:"restricted", name:"Restricted Areas", code:"R-XXXX", color:"#B45309", bg:"#FEF3C7", icon:"⚠️",
    description:"Contains unusual, often invisible hazards (artillery, missiles, aerial gunnery). Flight is not prohibited but requires authorization. May be 'hot' (active) or 'cold' (inactive).",
    examples:"R-2508 (Edwards AFB CA), R-6001 (Camp Lejeune NC), R-4009 (Fort Bragg NC)",
    chartColor:"Blue hatch with solid blue border, labeled R-XXXX with altitudes",
    entry:"Requires ATC clearance OR airspace must be inactive ('cold')",
    timing:"Listed in Chart Supplement (A/FD) — may be part or full time",
    keyFacts:[
      "When inactive (cold), may fly through without special clearance",
      "Check Chart Supplement for published hours, or ask ATC/FSS for real-time status",
      "ATC can clear you through inactive restricted areas",
      "Active = potentially live fire, guided missiles, or other hazards",
      "Key exam point: you CAN fly through when it's not active",
    ] },

  { id:"warning", name:"Warning Areas", code:"W-XXXX", color:"#D97706", bg:"#FEF3C7", icon:"⚡",
    description:"Airspace from 3 nm outward from US coastline over international waters. Contains the same hazards as Restricted Areas but cannot be legally restricted over international waters.",
    examples:"W-497 (off Florida Atlantic coast), W-50 (Atlantic coast training)",
    chartColor:"Hatched boundary similar to Restricted but labeled W-XXXX",
    entry:"Not prohibited — advisory only, but extreme hazard when active",
    timing:"Variable — check NOTAMs and contact FSS",
    keyFacts:[
      "Located over international waters (3+ nm offshore) — US cannot legally restrict foreign aircraft here",
      "Advisory only: civil aircraft are NOT prohibited from entry",
      "Treat like restricted when active — live military training likely",
      "File flight plan and notify FSS before transiting Warning Areas",
      "Key distinction from Restricted: no legal prohibition, but same physical hazards",
    ] },

  { id:"moa", name:"Military Operations Areas", code:"[Name] MOA", color:"#7C3AED", bg:"#EDE9FE", icon:"🪖",
    description:"Separates military training activities (aerobatics, air combat tactics, formation flight) from IFR traffic. VFR flight is not prohibited but is not recommended when active.",
    examples:"Sunshine MOA (FL), Bravo MOA (various), Pine Knot MOA (KY)",
    chartColor:"Magenta boundary lines with MOA name labeled inside",
    entry:"VFR can enter but extreme caution — high-speed military aircraft possible",
    timing:"Hours listed in Chart Supplement — contact ATC or FSS for 'hot'/'cold' status",
    keyFacts:[
      "VFR not prohibited but extremely hazardous when active (jets at 500+ kts, aerobatics)",
      "Military may perform simulated combat, formation, or aerobatics without notice",
      "Call Center (ATC) or 1800wxbrief.com for real-time 'hot' or 'cold' status",
      "IFR flights are separated from active MOAs by ATC",
      "When inactive, treat as normal Class E airspace — no special requirements",
    ] },

  { id:"alert", name:"Alert Areas", code:"A-XXXX", color:"#0891B2", bg:"#CFFAFE", icon:"🔔",
    description:"Indicates high volume of pilot training or unusual aerial activity. Notifies pilots to be especially alert. Both participating and transiting pilots share equal responsibility for collision avoidance.",
    examples:"A-630C (Pensacola NAS FL), common near civilian flight training airports",
    chartColor:"Magenta boundary lines, labeled A-XXXX",
    entry:"No restrictions — VFR and IFR may transit freely",
    timing:"Continuous or as published in Chart Supplement",
    keyFacts:[
      "NOT restricted — just a heads-up about high traffic density",
      "Common near military bases with heavy student pilot activity",
      "Maintain extra vigilance and scan aggressively for traffic",
      "No special equipment or clearance needed to enter",
      "Key difference from MOA: no military combat training — just high traffic volume",
    ] },

  { id:"cfa", name:"Controlled Firing Areas", code:"CFA", color:"#374151", bg:"#F3F4F6", icon:"🎯",
    description:"Military firing activities that would be hazardous, but are immediately suspended when spotter aircraft, radar, or ground observers detect non-participating aircraft approaching the area.",
    examples:"Not published with specific codes — found on military ranges",
    chartColor:"NOT charted on VFR sectionals — the only SUA not depicted",
    entry:"No restriction — CFA activities automatically stop for you",
    timing:"Variable — military controlled",
    keyFacts:[
      "The ONLY special use airspace NOT charted on sectionals",
      "Activities are suspended whenever non-participating aircraft are detected",
      "No pilot action required — the military adjusts for you",
      "Key exam fact: CFAs are the only SUA not depicted on charts",
    ] },

  { id:"tfr", name:"Temporary Flight Restrictions", code:"TFR (NOTAM)", color:"#DC2626", bg:"#FEE2E2", icon:"🚨",
    description:"Temporary restrictions issued via NOTAM for special events, disaster areas, VIP/presidential movement, airshows, or national security. MUST check NOTAMs before every single flight.",
    examples:"Presidential movement, wildfire disaster areas, major sporting events, airshows",
    chartColor:"Shown on EFBs (ForeFlight, Garmin Pilot) but MUST be verified via NOTAM",
    entry:"Prohibited unless specific ATC clearance is obtained",
    timing:"Temporary — check NOTAM for exact effective times and altitudes",
    keyFacts:[
      "TFR violations are the #1 cause of certificate enforcement actions",
      "Always check NOTAMs: 1800wxbrief.com, FAA NOTAM Search, or your EFB before EVERY flight",
      "Presidential TFR: 10 nm inner ring (prohibited) + 30 nm outer ring (Mode C + 2-way radio required)",
      "Stadium TFR: active 3 hrs before/1 hr after events with 30,000+ attendees at major league sports",
      "Disaster area TFRs typically 3-5 nm radius at low altitudes — change frequently",
      "Violating an active TFR can mean military intercept, immediate certificate suspension, and civil penalties",
    ] },

  { id:"nsa", name:"National Security Areas", code:"NSA", color:"#1A2B4A", bg:"#E8ECF3", icon:"🛡️",
    description:"Established where there is a requirement for increased security of ground facilities. Pilots are REQUESTED (not required) to voluntarily avoid these areas. NOTAM may make them temporary prohibited areas.",
    examples:"Areas around sensitive government facilities, power plants, dams",
    chartColor:"Magenta boundary with NSA label",
    entry:"Pilots requested to avoid voluntarily; temporary prohibition via NOTAM possible",
    timing:"Continuous unless NOTAM changes status",
    keyFacts:[
      "Unlike Prohibited areas, entry is not legally prohibited (unless NOTAM activates prohibition)",
      "Voluntary avoidance requested — non-compliance may result in interception or ATC alert",
      "NOTAM can upgrade NSA to Prohibited/TFR temporarily",
      "Least restrictive SUA — but still wise to stay out",
    ] },
];

const CHART_READING = {
  airspaceColors:[
    { symbol:"Solid blue lines",             meaning:"Class B airspace boundary",        detail:"Stepped rings showing the floor and ceiling of each shelf. Altitudes shown as ceiling/floor in hundreds of feet." },
    { symbol:"Solid magenta lines",           meaning:"Class C airspace boundary",        detail:"Two rings: 5 nm inner (surface to 4,000 AGL) and 10 nm outer shelf (1,200 to 4,000 AGL)." },
    { symbol:"Dashed blue circle",            meaning:"Class D airspace",                 detail:"Circular boundary with MSL ceiling in brackets, e.g. [27] = 2,700 ft MSL ceiling." },
    { symbol:"Dashed magenta circle",         meaning:"Class E surface area",             detail:"Class E starts at the surface — like a Class D but no operating tower (or part-time)." },
    { symbol:"Magenta vignette / shading",    meaning:"Class E starts at 700 ft AGL",     detail:"Fuzzy gradient magenta edge — transition area surrounding airports for IFR approaches." },
    { symbol:"No marking (white area)",       meaning:"Class G or Class E at 1,200 AGL",  detail:"Default unshaded areas: Class G surface up to Class E, which begins at 1,200 AGL in most rural areas." },
    { symbol:"Blue/magenta hatch + label",    meaning:"Prohibited / Restricted / Warning", detail:"Hatched fill with solid or partial border. Letter-number code (P-56, R-2508, W-497) identifies the area." },
    { symbol:"Magenta outline, named label",  meaning:"MOA or Alert Area boundary",       detail:"No fill — just the boundary line with the area name (e.g., 'Sunshine MOA', 'A-630C')." },
  ],
  airportSymbols:[
    { symbol:"Magenta filled circle",    meaning:"Uncontrolled airport, paved runway",  detail:"Class E or G airspace. No operating control tower." },
    { symbol:"Blue filled circle",       meaning:"Controlled airport with tower",        detail:"Class B, C, or D. Blue = ATC tower in operation." },
    { symbol:"Open tick at 12 o'clock",  meaning:"Runway lighting available",            detail:"Airport has lighting (REILS, PAPI, or runway lights). Darkness operations possible." },
    { symbol:"Asterisk (*) near name",   meaning:"Part-time services",                   detail:"Tower, ATIS, or fuel may be part-time only. See Chart Supplement for hours." },
    { symbol:"'R' in circle",            meaning:"Instrument approaches available",      detail:"Depicted instrument approach procedures published for this airport." },
    { symbol:"Altitude in MST/brackets", meaning:"Traffic Pattern Altitude (TPA)",       detail:"Published TPA shown near airport. Default is 1,000 AGL if not charted." },
  ],
  vfrMins:[
    { cls:"Class B",                    vis:"3 SM",  clouds:"Clear of clouds",               note:"Only class requiring clearance; 'clear of clouds' = unique rule" },
    { cls:"Class C & D",                vis:"3 SM",  clouds:"500↓ · 1,000↑ · 2,000 horiz",  note:"Same as Class E below 10k — just needs established comms" },
    { cls:"Class E < 10,000 MSL",       vis:"3 SM",  clouds:"500↓ · 1,000↑ · 2,000 horiz",  note:"Most common day-VFR airspace in the US" },
    { cls:"Class E ≥ 10,000 MSL",       vis:"5 SM",  clouds:"1,000↓ · 1,000↑ · 1 SM horiz", note:"Higher altitude = more visibility and cloud separation required" },
    { cls:"Class G · Day < 1,200 AGL",  vis:"1 SM",  clouds:"Clear of clouds",               note:"Legal minimum VFR — daylight only" },
    { cls:"Class G · Night < 1,200 AGL",vis:"3 SM",  clouds:"500↓ · 1,000↑ · 2,000 horiz",  note:"Night G matches daytime Class E/C/D requirements" },
    { cls:"Class G · 1,200–10,000 AGL", vis:"1 SM day / 3 SM night", clouds:"1,000↓ · 1,000↑ · 2,000 horiz", note:"Above 1,200 AGL, cloud clearance applies even in day G" },
  ],
  airportIdentifiers:[
    { example:"LAX / KLAX",  region:"USA (large)",  detail:"3-letter FAA ID. ICAO adds 'K' prefix (K + 3-letter = KLAX). Flight plans use ICAO." },
    { example:"1J4 / 3B1",   region:"USA (small)",  detail:"Alphanumeric IDs for private/small fields — no 'K' ICAO equivalent in most cases." },
    { example:"CYYC",        region:"Canada",        detail:"Starts with 'C'. CYYC = Calgary. Canadian airports use 4-letter ICAO only." },
    { example:"EGLL",        region:"UK / Europe",   detail:"E = Europe. EG = United Kingdom. EGLL = London Heathrow." },
    { example:"YSSY",        region:"Australia",     detail:"Y = Australia/Pacific. YSSY = Sydney Kingsford Smith." },
    { example:"ZBAA",        region:"China / Asia",  detail:"Z = China. B = Beijing region. ZBAA = Beijing Capital." },
  ],
};

// ── Airspace Guide Tab ────────────────────────────────────────────────────────
function AirspaceGuideTab({ onAsk }) {
  const [section, setSection] = useState("classes");
  const [expanded, setExpanded] = useState(null);
  const toggle = id => setExpanded(expanded === id ? null : id);

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {/* Sub-nav header */}
      <div style={{padding:"12px 16px 0",background:C.white,borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
          <div>
            <h2 style={{fontSize:18,fontWeight:700,color:C.navy,marginBottom:1}}>Airspace Guide</h2>
            <p style={{fontSize:11,color:C.textMuted}}>Classes · Special Use · Chart Reading</p>
          </div>
        </div>
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:12}}>
          {[{id:"classes",label:"Classes",icon:"🏔️"},{id:"sua",label:"Special Use",icon:"⚠️"},{id:"chart",label:"Chart Reading",icon:"🗺️"}].map(s=>(
            <button key={s.id} onClick={()=>{setSection(s.id);setExpanded(null);}}
              style={{flexShrink:0,padding:"7px 14px",borderRadius:20,background:section===s.id?C.navy:C.bg,border:`1px solid ${section===s.id?C.navy:C.border}`,color:section===s.id?C.white:C.textMuted,fontSize:12,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:5,transition:"all .18s"}}>
              {s.icon} {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable content */}
      <div style={{flex:1,overflowY:"auto",padding:"16px"}}>

        {/* ── CLASSES ── */}
        {section==="classes" && (
          <div style={{maxWidth:640,margin:"0 auto"}}>
            <div style={{background:C.blueLight,border:`1px solid rgba(37,99,235,.15)`,borderRadius:12,padding:"12px 14px",marginBottom:16,display:"flex",gap:10}}>
              <span style={{fontSize:18,flexShrink:0}}>💡</span>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:C.blue,marginBottom:2}}>Sectional Color Code</div>
                <p style={{fontSize:11,color:C.textMid,lineHeight:1.7}}>
                  <strong>Solid blue</strong> = Class B · <strong>Solid magenta</strong> = Class C · <strong>Dashed blue</strong> = Class D · <strong>Dashed magenta</strong> = Class E surface · <strong>Magenta vignette</strong> = Class E at 700 AGL · <strong>No marking</strong> = Class G / Class E at 1,200 AGL
                </p>
              </div>
            </div>
            {AIRSPACE_CLASSES.map((cls,i)=>(
              <div key={cls.id} style={{background:C.white,border:`1.5px solid ${expanded===cls.id?cls.color:C.border}`,borderRadius:14,marginBottom:10,overflow:"hidden",transition:"border-color .2s",animation:`fadeUp ${.1+i*.06}s ease-out`}}>
                <button onClick={()=>toggle(cls.id)}
                  style={{width:"100%",padding:"14px 16px",background:"transparent",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:12,textAlign:"left"}}>
                  <div style={{width:46,height:46,borderRadius:12,background:cls.bg,border:`2px solid ${cls.color}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <span style={{fontSize:20,fontWeight:900,color:cls.color,fontFamily:"'JetBrains Mono',monospace"}}>{cls.id}</span>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:700,color:C.navy}}>{cls.name}</div>
                    <div style={{fontSize:11,color:C.textMuted}}>{cls.altMin} → {cls.altMax}</div>
                  </div>
                  <div style={{fontSize:11,color:cls.color,fontWeight:600,background:cls.bg,padding:"4px 10px",borderRadius:20,border:`1px solid ${cls.color}40`,flexShrink:0}}>
                    {expanded===cls.id?"▲ Close":"▼ Details"}
                  </div>
                </button>
                {expanded===cls.id&&(
                  <div style={{borderTop:`1px solid ${cls.color}30`,padding:"16px",background:`${cls.bg}50`,animation:"fadeUp .2s ease-out"}}>
                    {/* Mnemonic pill */}
                    <div style={{background:cls.color,color:"#fff",borderRadius:10,padding:"9px 14px",marginBottom:14,fontSize:12,fontWeight:700,letterSpacing:.1}}>
                      🧠 {cls.mnemonic}
                    </div>
                    {/* Requirements grid */}
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
                      {[
                        {label:"Pilot Req.",       value:cls.requirements.pilot},
                        {label:"Clearance",         value:cls.requirements.clearance},
                        {label:"Communication",     value:cls.requirements.communication},
                        {label:"Aircraft Equipment",value:cls.requirements.aircraft},
                        {label:"Visibility (VFR)",  value:cls.requirements.visibility},
                        {label:"Cloud Clearance",   value:cls.requirements.clouds},
                      ].map(row=>(
                        <div key={row.label} style={{background:C.white,borderRadius:10,padding:"10px 12px",border:`1px solid ${C.border}`}}>
                          <div style={{fontSize:9,fontWeight:700,color:C.textLight,textTransform:"uppercase",letterSpacing:.5,marginBottom:3}}>{row.label}</div>
                          <div style={{fontSize:11,fontWeight:600,color:C.text,lineHeight:1.5}}>{row.value}</div>
                        </div>
                      ))}
                    </div>
                    {/* Speed limit */}
                    {cls.speedLimit&&(
                      <div style={{background:C.amberLight,border:`1px solid ${C.amber}40`,borderRadius:10,padding:"9px 12px",marginBottom:12,fontSize:11,color:C.gold,fontWeight:600}}>
                        ⚡ Speed Limit: {cls.speedLimit}
                      </div>
                    )}
                    {/* Key facts */}
                    <div style={{marginBottom:12}}>
                      <div style={{fontSize:11,fontWeight:700,color:C.navy,marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>Key Facts</div>
                      {cls.keyFacts.map((fact,j)=>(
                        <div key={j} style={{display:"flex",gap:8,marginBottom:6,alignItems:"flex-start"}}>
                          <span style={{color:cls.color,fontSize:14,flexShrink:0,marginTop:1}}>▸</span>
                          <span style={{fontSize:11,color:C.textMid,lineHeight:1.65}}>{fact}</span>
                        </div>
                      ))}
                    </div>
                    {/* On the chart */}
                    <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px",marginBottom:12}}>
                      <div style={{fontSize:9,fontWeight:700,color:C.textLight,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>On the Sectional Chart</div>
                      <div style={{fontSize:11,color:C.textMid,lineHeight:1.6}}>🗺️ {cls.color_on_chart}</div>
                    </div>
                    {/* Ask AI */}
                    <button onClick={()=>onAsk&&onAsk(`Explain Class ${cls.id} airspace in depth — entry requirements, equipment, VFR minimums, common mistakes, and the most-tested exam questions. Give me a memory trick.`)}
                      style={{width:"100%",padding:"10px",background:cls.color,color:"#fff",borderRadius:10,fontSize:12,fontWeight:600,border:"none",cursor:"pointer",transition:"opacity .18s"}}
                      onMouseEnter={e=>e.currentTarget.style.opacity=".88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                      💬 Ask AI — Drill Class {cls.id} →
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── SPECIAL USE AIRSPACE ── */}
        {section==="sua"&&(
          <div style={{maxWidth:640,margin:"0 auto"}}>
            <div style={{background:C.redLight,border:`1px solid rgba(220,38,38,.2)`,borderRadius:12,padding:"12px 14px",marginBottom:16,display:"flex",gap:10}}>
              <span style={{fontSize:18,flexShrink:0}}>🚨</span>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:C.red,marginBottom:2}}>TFR Violations = #1 Enforcement Action</div>
                <p style={{fontSize:11,color:C.textMid,lineHeight:1.7}}>
                  Always check <strong>1800wxbrief.com</strong>, FAA NOTAM Search, or your EFB (ForeFlight, Garmin Pilot) for active TFRs before <em>every</em> flight — no exceptions.
                </p>
              </div>
            </div>
            {SPECIAL_USE_AIRSPACE.map((sua,i)=>(
              <div key={sua.id} style={{background:C.white,border:`1.5px solid ${expanded===sua.id?sua.color:C.border}`,borderRadius:14,marginBottom:10,overflow:"hidden",transition:"border-color .2s",animation:`fadeUp ${.1+i*.06}s ease-out`}}>
                <button onClick={()=>toggle(sua.id)}
                  style={{width:"100%",padding:"14px 16px",background:"transparent",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:12,textAlign:"left"}}>
                  <div style={{width:46,height:46,borderRadius:12,background:sua.bg,border:`2px solid ${sua.color}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>
                    {sua.icon}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:700,color:C.navy}}>{sua.name}</div>
                    <div style={{fontSize:11,color:C.textMuted,fontFamily:"'JetBrains Mono',monospace"}}>{sua.code}</div>
                  </div>
                  <span style={{fontSize:16,color:sua.color}}>{expanded===sua.id?"▲":"▼"}</span>
                </button>
                {expanded===sua.id&&(
                  <div style={{borderTop:`1px solid ${sua.color}30`,padding:"16px",background:`${sua.bg}40`,animation:"fadeUp .2s ease-out"}}>
                    <p style={{fontSize:12,color:C.textMid,lineHeight:1.7,marginBottom:14}}>{sua.description}</p>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
                      {[{label:"Entry Rule",value:sua.entry},{label:"Active Timing",value:sua.timing},{label:"Chart Symbol",value:sua.chartColor},{label:"Examples",value:sua.examples}].map(row=>(
                        <div key={row.label} style={{background:C.white,borderRadius:10,padding:"10px 12px",border:`1px solid ${C.border}`}}>
                          <div style={{fontSize:9,fontWeight:700,color:C.textLight,textTransform:"uppercase",letterSpacing:.5,marginBottom:3}}>{row.label}</div>
                          <div style={{fontSize:11,fontWeight:600,color:C.text,lineHeight:1.5}}>{row.value}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{marginBottom:14}}>
                      <div style={{fontSize:11,fontWeight:700,color:C.navy,marginBottom:8,textTransform:"uppercase",letterSpacing:.5}}>Key Facts</div>
                      {sua.keyFacts.map((fact,j)=>(
                        <div key={j} style={{display:"flex",gap:8,marginBottom:6,alignItems:"flex-start"}}>
                          <span style={{color:sua.color,fontSize:14,flexShrink:0}}>▸</span>
                          <span style={{fontSize:11,color:C.textMid,lineHeight:1.65}}>{fact}</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={()=>onAsk&&onAsk(`Explain ${sua.name} (${sua.code}) in detail — rules for entry, chart depiction, how to check if active, and the most common exam questions about this type of airspace.`)}
                      style={{width:"100%",padding:"10px",background:sua.color,color:"#fff",borderRadius:10,fontSize:12,fontWeight:600,border:"none",cursor:"pointer",transition:"opacity .18s"}}
                      onMouseEnter={e=>e.currentTarget.style.opacity=".88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                      💬 Ask AI about {sua.name} →
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── CHART READING ── */}
        {section==="chart"&&(
          <div style={{maxWidth:640,margin:"0 auto"}}>

            {/* Airspace Colors */}
            <div style={{marginBottom:20,animation:"fadeUp .15s ease-out"}}>
              <div style={{fontSize:13,fontWeight:700,color:C.navy,marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:3,height:16,background:C.blue,borderRadius:2}}/>Airspace Colors on Sectionals
              </div>
              <div style={{display:"grid",gap:8}}>
                {CHART_READING.airspaceColors.map((item,i)=>(
                  <div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",display:"flex",gap:12,alignItems:"flex-start"}}>
                    <div style={{background:C.blueLight,borderRadius:8,padding:"6px 10px",flexShrink:0,fontSize:10,fontWeight:700,color:C.blue,minWidth:110,textAlign:"center",lineHeight:1.5}}>
                      {item.symbol}
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:2}}>{item.meaning}</div>
                      <div style={{fontSize:11,color:C.textMuted,lineHeight:1.6}}>{item.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Airport Symbols */}
            <div style={{marginBottom:20,animation:"fadeUp .2s ease-out"}}>
              <div style={{fontSize:13,fontWeight:700,color:C.navy,marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:3,height:16,background:C.green,borderRadius:2}}/>Airport Symbols
              </div>
              <div style={{display:"grid",gap:8}}>
                {CHART_READING.airportSymbols.map((item,i)=>(
                  <div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",display:"flex",gap:12,alignItems:"flex-start"}}>
                    <div style={{background:C.greenLight,borderRadius:8,padding:"6px 10px",flexShrink:0,fontSize:10,fontWeight:700,color:C.green,minWidth:110,textAlign:"center",lineHeight:1.5}}>
                      {item.symbol}
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:2}}>{item.meaning}</div>
                      <div style={{fontSize:11,color:C.textMuted,lineHeight:1.6}}>{item.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* VFR Minimums */}
            <div style={{marginBottom:20,animation:"fadeUp .25s ease-out"}}>
              <div style={{fontSize:13,fontWeight:700,color:C.navy,marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:3,height:16,background:C.purple,borderRadius:2}}/>VFR Minimums Quick Reference
              </div>
              <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
                <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 2fr",background:C.navy,padding:"10px 12px",gap:4}}>
                  {["Airspace","Visibility","Cloud Clearance"].map(h=>(
                    <div key={h} style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,.7)",textTransform:"uppercase",letterSpacing:.5}}>{h}</div>
                  ))}
                </div>
                {CHART_READING.vfrMins.map((row,i)=>(
                  <div key={i} style={{display:"grid",gridTemplateColumns:"2fr 1fr 2fr",padding:"10px 12px",gap:4,borderTop:`1px solid ${C.border}`,background:i%2===0?C.white:C.bg}}>
                    <div style={{fontSize:11,fontWeight:600,color:C.navy,lineHeight:1.5}}>{row.cls}</div>
                    <div style={{fontSize:11,fontWeight:700,color:C.green}}>{row.vis}</div>
                    <div>
                      <div style={{fontSize:11,color:C.text}}>{row.clouds}</div>
                      <div style={{fontSize:10,color:C.textMuted,marginTop:2}}>{row.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Airport Identifiers */}
            <div style={{marginBottom:20,animation:"fadeUp .3s ease-out"}}>
              <div style={{fontSize:13,fontWeight:700,color:C.navy,marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:3,height:16,background:C.amber,borderRadius:2}}/>Airport Identifiers (FAA vs ICAO)
              </div>
              <div style={{display:"grid",gap:8}}>
                {CHART_READING.airportIdentifiers.map((item,i)=>(
                  <div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",display:"flex",gap:12,alignItems:"flex-start"}}>
                    <div style={{background:C.navy,color:C.white,borderRadius:8,padding:"6px 10px",flexShrink:0,fontSize:11,fontWeight:700,fontFamily:"'JetBrains Mono',monospace",minWidth:80,textAlign:"center",lineHeight:1.5}}>
                      {item.example}
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:700,color:C.navy,marginBottom:2}}>{item.region}</div>
                      <div style={{fontSize:11,color:C.textMuted,lineHeight:1.6}}>{item.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Ask AI */}
              <button onClick={()=>onAsk&&onAsk("Give me a complete walkthrough of how to read an FAA VFR sectional chart — airspace colors, airport symbols, special use areas, and the most common things student pilots miss when reading sectionals.")}
                style={{width:"100%",marginTop:14,padding:"12px",background:C.navy,color:C.white,borderRadius:12,fontSize:12,fontWeight:700,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"opacity .18s"}}
                onMouseEnter={e=>e.currentTarget.style.opacity=".88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                💬 Ask AI: Full Sectional Chart Walkthrough →
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

// ─── VISUAL LEARNING TAB ─────────────────────────────────────────────────────
// All diagrams rendered as interactive SVG — no external APIs needed.
// Covers visual learners AND systems-failure exam topics.

const VISUAL_SECTIONS = [
  { id:"airspace",  title:"Airspace Classes",         icon:"🗺️", color:"#7C3AED", desc:"Interactive cross-section — tap each class" },
  { id:"pattern",   title:"Traffic Pattern",          icon:"✈️", color:"#2563EB", desc:"Animated legs with positions & radio calls" },
  { id:"ils",       title:"ILS Approach Explained",   icon:"🛬", color:"#059669", desc:"Visual breakdown of every element" },
  { id:"holds",     title:"Holding Pattern & Entries",icon:"🔄", color:"#0891B2", desc:"Standard & non-standard holds, 3 entry types" },
  { id:"pitotstatic",title:"Pitot-Static System",     icon:"⚙️", color:"#D97706", desc:"Full system diagram — tap to block components" },
  { id:"failures",  title:"What Happens If…",         icon:"🚨", color:"#DC2626", desc:"Systems failures — instruments affected & why" },
  { id:"six_pack",  title:"The Basic Six Instruments",icon:"🎛️", color:"#1A2B4A", desc:"Tap each instrument to learn how it works" },
];

// ── Airspace Diagram ──────────────────────────────────────────────────────────
function AirspaceDiagram() {
  const [active, setActive] = useState(null);
  const classes = [
    { id:"A", label:"A", y:20,  h:30,  fill:"#DBEAFE", stroke:"#2563EB", alt:"18,000 MSL to FL600", req:"IFR only · ATC clearance · Mode C", color:"#1D4ED8" },
    { id:"B", label:"B", y:55,  h:35,  fill:"#EDE9FE", stroke:"#7C3AED", alt:"Surface to ~10,000 MSL (inverted wedding cake)", req:"ATC clearance · Mode C · Two-way radio · PPL+", color:"#6D28D9" },
    { id:"C", label:"C", y:95,  h:30,  fill:"#D1FAE5", stroke:"#059669", alt:"Surface to 4,000 AGL (5nm/10nm rings)", req:"Two-way comm established · Mode C", color:"#047857" },
    { id:"D", label:"D", y:130, h:25,  fill:"#FEF3C7", stroke:"#D97706", alt:"Surface to 2,500 AGL (~4nm radius)", req:"Two-way comm established before entry", color:"#B45309" },
    { id:"E", label:"E", y:160, h:20,  fill:"#FCE7F3", stroke:"#DB2777", alt:"700 or 1,200 AGL to 18,000 MSL", req:"No clearance needed · VFR mins apply", color:"#BE185D" },
    { id:"G", label:"G", y:185, h:20,  fill:"#F3F4F6", stroke:"#6B7280", alt:"Surface to base of Class E", req:"No requirements · Most restrictive VFR mins", color:"#374151" },
  ];
  const info = active ? classes.find(c=>c.id===active) : null;

  return (
    <div style={{animation:"fadeUp .4s ease-out"}}>
      <p style={{fontSize:12,color:"#6B7280",marginBottom:16,lineHeight:1.6}}>Tap any airspace class to see altitude limits and entry requirements. The diagram shows a vertical cross-section from the surface up.</p>
      <svg viewBox="0 0 320 220" style={{width:"100%",maxWidth:440,display:"block",margin:"0 auto 16px",cursor:"pointer"}}>
        {/* Ground */}
        <rect x="0" y="205" width="320" height="15" fill="#92400E" rx="2"/>
        <text x="160" y="215" textAnchor="middle" fontSize="9" fill="#FEF3C7" fontWeight="600">SURFACE</text>
        {/* Altitude label axis */}
        <line x1="16" y1="20" x2="16" y2="200" stroke="#E2E6EC" strokeWidth="1"/>
        {[["FL600",20],["18,000",50],["10,000",80],["4,000",120],["2,500",140],["1,200",165],["SFC",200]].map(([l,y])=>(
          <text key={l} x="14" y={y} textAnchor="end" fontSize="7" fill="#9CA3AF">{l}</text>
        ))}
        {/* Airspace bands */}
        {classes.map(c => (
          <g key={c.id} onClick={()=>setActive(active===c.id?null:c.id)}>
            <rect x="20" y={c.y} width="280" height={c.h}
              fill={active===c.id ? c.stroke : c.fill}
              stroke={c.stroke} strokeWidth={active===c.id?2.5:1.5} rx="3"
              style={{transition:"all .2s",opacity:active&&active!==c.id?.5:1}}/>
            <text x="160" y={c.y+c.h/2+5} textAnchor="middle"
              fontSize="13" fontWeight="800"
              fill={active===c.id?"#fff":c.color}>
              Class {c.label}
            </text>
          </g>
        ))}
      </svg>
      {info ? (
        <div style={{background:"#fff",border:`2px solid ${info.stroke}`,borderRadius:14,padding:"14px 16px",animation:"popIn .2s ease-out"}}>
          <div style={{fontSize:15,fontWeight:800,color:info.color,marginBottom:6}}>Class {info.id} Airspace</div>
          <div style={{fontSize:12,fontWeight:600,color:"#374151",marginBottom:4}}>📏 {info.alt}</div>
          <div style={{fontSize:12,color:"#6B7280",lineHeight:1.7}}>✅ Entry: {info.req}</div>
        </div>
      ) : (
        <div style={{background:"#F7F8FA",borderRadius:12,padding:"12px 16px",textAlign:"center"}}>
          <p style={{fontSize:12,color:"#9CA3AF"}}>↑ Tap a class to see requirements</p>
        </div>
      )}
    </div>
  );
}

// ── Traffic Pattern Diagram ───────────────────────────────────────────────────
function TrafficPatternDiagram() {
  const [activeLeg, setActiveLeg] = useState(null);
  const [animFrame, setAnimFrame] = useState(0);
  const animRef = useRef(null);

  useEffect(()=>{
    animRef.current = setInterval(()=>setAnimFrame(f=>(f+1)%120), 80);
    return ()=>clearInterval(animRef.current);
  },[]);

  const LEGS = [
    { id:"upwind",    label:"Upwind",    color:"#059669", desc:"After takeoff — climb runway heading, 300-500 ft AGL. Announce: '[Airport] traffic, [Aircraft], upwind runway [XX], [airport].'", x1:160,y1:180, x2:160,y2:80  },
    { id:"crosswind", label:"Crosswind", color:"#2563EB", desc:"90° turn — continue climbing to pattern altitude (usually 1,000 AGL). Fly perpendicular to runway.", x1:160,y1:80,  x2:280,y2:80  },
    { id:"downwind",  label:"Downwind",  color:"#7C3AED", desc:"Parallel to runway, opposite direction. Maintain pattern altitude. GUMPS check abeam the numbers. Announce position.", x1:280,y1:80,  x2:280,y2:180 },
    { id:"base",      label:"Base",      color:"#D97706", desc:"90° turn toward runway. Begin descent. Configure for landing. Report base. Watch for traffic on final.", x1:280,y1:180, x2:160,y2:180 },
    { id:"final",     label:"Final",     color:"#DC2626", desc:"Aligned with runway. Stabilized approach. Full landing configuration. Report final. Clear to land or go-around.", x1:160,y1:180, x2:160,y2:230 },
  ];

  // Animate aircraft around the pattern
  const totalLen = 500;
  const t = (animFrame / 120) * totalLen;
  const pts = [[160,180],[160,80],[280,80],[280,180],[160,180],[160,230]];
  let cum=0, ax=160, ay=180;
  for(let i=0;i<pts.length-1;i++){
    const dx=pts[i+1][0]-pts[i][0], dy=pts[i+1][1]-pts[i][1];
    const seg=Math.sqrt(dx*dx+dy*dy);
    if(cum+seg>=t){ const r=(t-cum)/seg; ax=pts[i][0]+dx*r; ay=pts[i][1]+dy*r; break; }
    cum+=seg;
  }

  return (
    <div style={{animation:"fadeUp .4s ease-out"}}>
      <p style={{fontSize:12,color:"#6B7280",marginBottom:16,lineHeight:1.6}}>Standard left-hand traffic pattern. Tap any leg for procedure details and radio calls. Watch the aircraft fly the pattern.</p>
      <svg viewBox="0 0 360 260" style={{width:"100%",maxWidth:440,display:"block",margin:"0 auto 14px"}}>
        {/* Runway */}
        <rect x="145" y="220" width="30" height="60" fill="#374151" rx="2"/>
        <rect x="158" y="225" width="4" height="8" fill="#fff" rx="1"/>
        <rect x="158" y="240" width="4" height="8" fill="#fff" rx="1"/>
        <rect x="158" y="255" width="4" height="8" fill="#fff" rx="1"/>
        <text x="160" y="215" textAnchor="middle" fontSize="9" fill="#374151" fontWeight="700">Runway</text>
        {/* Pattern legs */}
        {LEGS.map(leg=>(
          <line key={leg.id} x1={leg.x1} y1={leg.y1} x2={leg.x2} y2={leg.y2}
            stroke={activeLeg===leg.id?leg.color:"#C4C9D4"}
            strokeWidth={activeLeg===leg.id?3:2}
            strokeDasharray={leg.id==="final"?"6,3":"none"}
            style={{cursor:"pointer",transition:"stroke .2s"}}
            onClick={()=>setActiveLeg(activeLeg===leg.id?null:leg.id)}/>
        ))}
        {/* Leg labels */}
        {[{id:"upwind",x:120,y:130},{id:"crosswind",x:220,y:72},{id:"downwind",x:310,y:130},{id:"base",x:220,y:195},{id:"final",x:130,y:210}].map(l=>(
          <text key={l.id} x={l.x} y={l.y} textAnchor="middle" fontSize="9" fontWeight="700"
            fill={activeLeg===l.id?(LEGS.find(lg=>lg.id===l.id)?.color||"#374151"):"#6B7280"}
            style={{cursor:"pointer"}} onClick={()=>setActiveLeg(activeLeg===l.id?null:l.id)}>
            {l.id.charAt(0).toUpperCase()+l.id.slice(1)}
          </text>
        ))}
        {/* Animated aircraft */}
        <circle cx={ax} cy={ay} r="5" fill="#2563EB" stroke="#fff" strokeWidth="1.5"/>
        {/* Wind arrow */}
        <text x="30" y="50" fontSize="10" fill="#6B7280">WIND</text>
        <line x1="30" y1="55" x2="30" y2="75" stroke="#6B7280" strokeWidth="2" markerEnd="url(#arr)"/>
        <defs><marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#6B7280"/></marker></defs>
        {/* Arrows on legs */}
        <text x="165" y="76" fontSize="10" fill="#9CA3AF">→</text>
        <text x="284" y="135" fontSize="10" fill="#9CA3AF">↓</text>
        <text x="215" y="192" fontSize="10" fill="#9CA3AF">←</text>
        <text x="155" y="140" fontSize="10" fill="#9CA3AF">↑</text>
      </svg>
      {activeLeg ? (
        <div style={{background:"#fff",border:`2px solid ${LEGS.find(l=>l.id===activeLeg)?.color}`,borderRadius:14,padding:"13px 16px",animation:"popIn .2s ease-out"}}>
          <div style={{fontSize:14,fontWeight:800,color:LEGS.find(l=>l.id===activeLeg)?.color,marginBottom:5,textTransform:"capitalize"}}>{activeLeg} Leg</div>
          <p style={{fontSize:12,color:"#374151",lineHeight:1.7}}>{LEGS.find(l=>l.id===activeLeg)?.desc}</p>
        </div>
      ) : (
        <div style={{background:"#F7F8FA",borderRadius:12,padding:"11px 14px",textAlign:"center"}}>
          <p style={{fontSize:12,color:"#9CA3AF"}}>Tap any leg for procedure details</p>
        </div>
      )}
    </div>
  );
}

// ── ILS Diagram ───────────────────────────────────────────────────────────────
function ILSDiagram() {
  const [active, setActive] = useState(null);
  const components = [
    { id:"loc",     label:"Localizer",       x:280, y:160, r:8,  color:"#2563EB",  desc:"Localizer — provides lateral (left/right) guidance to runway centerline. 108.1–111.95 MHz. CDI needle deflection = off centerline. Full-scale = 2.5° each side. Reference: AIM 1-1-9" },
    { id:"gs",      label:"Glideslope",      x:75,  y:185, r:8,  color:"#059669",  desc:"Glideslope — provides vertical guidance at ~3° descent angle. 329.15–335.00 MHz. Normally 3° ±0.5°. 'Fly up' when below, 'fly down' when above. Reference: AIM 1-1-9" },
    { id:"om",      label:"Outer Marker",    x:100, y:155, r:6,  color:"#7C3AED",  desc:"Outer Marker — 4–7nm from runway. Blue light, low-tone dashes. Intercept altitude checkpoint. Often replaced by DME fix or NDB. Reference: AIM 1-1-9" },
    { id:"mm",      label:"Middle Marker",   x:210, y:155, r:6,  color:"#D97706",  desc:"Middle Marker — ~3,500 ft from runway, ~200 ft AGL. Amber light, alternating dots/dashes. Indicates DH for Cat I ILS (200 ft HAT). Reference: AIM 1-1-9" },
    { id:"dh",      label:"Decision Height", x:265, y:115, r:6,  color:"#DC2626",  desc:"Decision Height (DH) — height at which pilot must decide: land or go-around. Cat I = 200 ft HAT. Must have required visual references. Reference: FAR 91.175" },
    { id:"faf",     label:"FAF",             x:135, y:155, r:6,  color:"#0891B2",  desc:"Final Approach Fix — where final descent begins. On ILS, usually the glideslope intercept point. Depicted as Maltese cross on approach plate. Reference: AIM 5-4-5" },
    { id:"threshold",label:"Threshold",      x:295, y:175, r:6,  color:"#374151",  desc:"Runway Threshold — beginning of the usable runway. PAPI/VASI lights here confirm visual glidepath. Displaced threshold = landing zone starts further down runway." },
  ];
  const info = active ? components.find(c=>c.id===active) : null;

  return (
    <div style={{animation:"fadeUp .4s ease-out"}}>
      <p style={{fontSize:12,color:"#6B7280",marginBottom:16,lineHeight:1.6}}>ILS approach side-view. Tap any component to understand what it does, how it works, and the relevant regulations.</p>
      <svg viewBox="0 0 340 220" style={{width:"100%",maxWidth:440,display:"block",margin:"0 auto 14px",cursor:"pointer"}}>
        {/* Ground */}
        <rect x="0" y="195" width="340" height="25" fill="#D1D5DB" rx="2"/>
        {/* Runway */}
        <rect x="260" y="183" width="70" height="12" fill="#374151" rx="2"/>
        {[270,285,300].map(x=><rect key={x} x={x} y="185" width="4" height="6" fill="#fff" rx="1"/>)}
        <text x="295" y="205" textAnchor="middle" fontSize="8" fill="#374151" fontWeight="700">RWY</text>
        {/* Glideslope beam */}
        <polygon points="70,195 260,183 260,175" fill="rgba(5,150,105,.12)" stroke="#059669" strokeWidth="1.5" strokeDasharray="4,3"/>
        {/* Localizer beam */}
        <polygon points="260,183 60,165 60,202" fill="rgba(37,99,235,.08)" stroke="#2563EB" strokeWidth="1" strokeDasharray="4,3"/>
        {/* Approach path */}
        <line x1="70" y1="195" x2="260" y2="183" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="6,3"/>
        {/* Component markers */}
        {components.map(c=>(
          <g key={c.id} onClick={()=>setActive(active===c.id?null:c.id)} style={{cursor:"pointer"}}>
            <circle cx={c.x} cy={c.y} r={c.r} fill={active===c.id?c.color:c.color+"22"} stroke={c.color} strokeWidth="2" style={{transition:"all .2s"}}/>
            <text x={c.x} y={c.y+3} textAnchor="middle" fontSize="7" fill={active===c.id?"#fff":c.color} fontWeight="700">
              {c.label.slice(0,2).toUpperCase()}
            </text>
          </g>
        ))}
        {/* Altitude markers */}
        <text x="100" y="148" textAnchor="middle" fontSize="8" fill="#6B7280">~1,500 AGL</text>
        <text x="265" y="108" textAnchor="middle" fontSize="8" fill="#DC2626">200 ft DH</text>
        <line x1="265" y1="112" x2="265" y2="130" stroke="#DC2626" strokeWidth="1" strokeDasharray="3,2"/>
        {/* Labels */}
        {[{id:"loc",lx:282,ly:175},{id:"gs",lx:55,ly:200},{id:"om",lx:100,ly:170},{id:"mm",lx:210,ly:170},{id:"faf",lx:135,ly:170}].map(l=>(
          <text key={l.id} x={l.lx} y={l.ly} textAnchor="middle" fontSize="7" fill={active===l.id?components.find(c=>c.id===l.id)?.color:"#9CA3AF"}>
            {components.find(c=>c.id===l.id)?.label}
          </text>
        ))}
      </svg>
      {info ? (
        <div style={{background:"#fff",border:`2px solid ${info.color}`,borderRadius:14,padding:"13px 16px",animation:"popIn .2s ease-out"}}>
          <div style={{fontSize:14,fontWeight:800,color:info.color,marginBottom:5}}>{info.label}</div>
          <p style={{fontSize:12,color:"#374151",lineHeight:1.7}}>{info.desc}</p>
        </div>
      ) : (
        <div style={{background:"#F7F8FA",borderRadius:12,padding:"11px 14px",textAlign:"center"}}>
          <p style={{fontSize:12,color:"#9CA3AF"}}>Tap any component for details</p>
        </div>
      )}
    </div>
  );
}

// ── Hold Pattern Diagram ──────────────────────────────────────────────────────
function HoldsDiagram() {
  const [activeEntry, setActiveEntry] = useState("direct");
  const ENTRIES = [
    { id:"direct",   label:"Direct Entry",    color:"#2563EB",
      desc:"Fly directly to the fix, turn right (standard hold), and proceed outbound. Used when approaching from the entry side within about 70° of the inbound course. Simplest entry." },
    { id:"parallel", label:"Parallel Entry",  color:"#7C3AED",
      desc:"Fly to the fix, turn left parallel to the inbound leg outbound, then turn right toward the hold side and intercept inbound course. Used when approaching from the non-holding side." },
    { id:"teardrop", label:"Teardrop Entry",  color:"#059669",
      desc:"Fly to the fix, then turn to a heading 30° toward the holding side and fly outbound for 1 minute, then turn right to intercept the inbound course. Used when approaching from ahead." },
  ];
  const entry = ENTRIES.find(e=>e.id===activeEntry);

  return (
    <div style={{animation:"fadeUp .4s ease-out"}}>
      <p style={{fontSize:12,color:"#6B7280",marginBottom:12,lineHeight:1.6}}>Standard right-hand holding pattern. Select an entry type to see the correct procedure.</p>
      <div style={{display:"flex",gap:7,marginBottom:14}}>
        {ENTRIES.map(e=>(
          <button key={e.id} onClick={()=>setActiveEntry(e.id)}
            style={{flex:1,padding:"7px 6px",borderRadius:9,fontSize:10,fontWeight:activeEntry===e.id?700:400,transition:"all .18s",
              background:activeEntry===e.id?e.color:"#F7F8FA",
              border:`1.5px solid ${activeEntry===e.id?e.color:"#E2E6EC"}`,
              color:activeEntry===e.id?"#fff":"#6B7280"}}>
            {e.label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 300 200" style={{width:"100%",maxWidth:400,display:"block",margin:"0 auto 14px"}}>
        {/* Standard right-hand hold oval */}
        <ellipse cx="150" cy="100" rx="90" ry="50" fill="rgba(37,99,235,.06)" stroke="#2563EB" strokeWidth="2" strokeDasharray="6,3"/>
        {/* Inbound course */}
        <line x1="60" y1="100" x2="0" y2="100" stroke="#059669" strokeWidth="2.5" markerEnd="url(#gr)"/>
        <text x="20" y="93" fontSize="8" fill="#059669" fontWeight="700">INBOUND</text>
        {/* Outbound course */}
        <line x1="240" y1="100" x2="300" y2="100" stroke="#D97706" strokeWidth="2" strokeDasharray="5,3"/>
        <text x="248" y="93" fontSize="8" fill="#D97706" fontWeight="700">OUTBOUND</text>
        {/* Fix */}
        <polygon points="60,95 60,105 70,100" fill="#059669"/>
        <circle cx="60" cy="100" r="6" fill="#059669" stroke="#fff" strokeWidth="1.5"/>
        <text x="60" y="80" textAnchor="middle" fontSize="9" fill="#059669" fontWeight="800">FIX</text>
        {/* Timing */}
        <text x="150" y="98" textAnchor="middle" fontSize="9" fill="#2563EB" fontWeight="600">1 min legs</text>
        <text x="150" y="110" textAnchor="middle" fontSize="8" fill="#6B7280">(or DME dist)</text>
        {/* Entry arrows */}
        {activeEntry==="direct"&&(
          <g>
            <line x1="0" y1="130" x2="58" y2="103" stroke="#2563EB" strokeWidth="2.5" strokeDasharray="5,2"/>
            <text x="10" y="148" fontSize="9" fill="#2563EB" fontWeight="700">Direct →</text>
            <circle cx="0" cy="130" r="5" fill="#2563EB"/>
          </g>
        )}
        {activeEntry==="parallel"&&(
          <g>
            <line x1="0" y1="70" x2="58" y2="97" stroke="#7C3AED" strokeWidth="2.5" strokeDasharray="5,2"/>
            <text x="5" y="63" fontSize="9" fill="#7C3AED" fontWeight="700">Parallel approach</text>
            <circle cx="0" cy="70" r="5" fill="#7C3AED"/>
          </g>
        )}
        {activeEntry==="teardrop"&&(
          <g>
            <line x1="0" y1="50" x2="58" y2="97" stroke="#059669" strokeWidth="2.5" strokeDasharray="5,2"/>
            <text x="5" y="43" fontSize="9" fill="#059669" fontWeight="700">Teardrop (30°)</text>
            <circle cx="0" cy="50" r="5" fill="#059669"/>
          </g>
        )}
        {/* Defs */}
        <defs>
          <marker id="gr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#059669"/></marker>
        </defs>
      </svg>
      <div style={{background:"#fff",border:`2px solid ${entry.color}`,borderRadius:14,padding:"13px 16px",animation:"popIn .2s ease-out"}}>
        <div style={{fontSize:14,fontWeight:800,color:entry.color,marginBottom:5}}>{entry.label}</div>
        <p style={{fontSize:12,color:"#374151",lineHeight:1.7}}>{entry.desc}</p>
      </div>
    </div>
  );
}

// ── Pitot-Static System Diagram ───────────────────────────────────────────────
function PitotStaticDiagram() {
  const [blocked, setBlocked] = useState({pitot:false,static:false,drain:false});

  const toggle = key => setBlocked(b=>({...b,[key]:!b[key]}));

  const INSTRUMENTS = [
    { id:"asi",  label:"Airspeed Indicator", uses:"pitot+static" },
    { id:"alt",  label:"Altimeter",          uses:"static" },
    { id:"vsi",  label:"VSI",                uses:"static" },
  ];

  function getStatus(inst) {
    const pb=blocked.pitot, sb=blocked.static;
    if(inst.uses==="pitot+static"){
      if(pb&&sb) return { color:"#DC2626", text:"Reads ZERO or unusable — both inputs lost" };
      if(pb&&!sb) return { color:"#D97706", text:"Reads lower speed or drops to zero — ram air lost, static drains" };
      if(!pb&&sb) return { color:"#D97706", text:"May READ HIGH and keep climbing — trapped static pressure" };
      return { color:"#059669", text:"Normal operation" };
    }
    if(inst.uses==="static"){
      if(sb) return { color:"#DC2626", text:"FREEZES at blocked altitude/reading — no static reference" };
      return { color:"#059669", text:"Normal operation" };
    }
    return { color:"#059669", text:"Normal" };
  }

  return (
    <div style={{animation:"fadeUp .4s ease-out"}}>
      <p style={{fontSize:12,color:"#6B7280",marginBottom:14,lineHeight:1.6}}>
        Tap the <strong>pitot tube</strong> or <strong>static port</strong> to block them and see exactly which instruments are affected and how. This is a core exam topic.
      </p>
      <svg viewBox="0 0 320 200" style={{width:"100%",maxWidth:420,display:"block",margin:"0 auto 14px"}}>
        {/* Aircraft nose outline */}
        <path d="M20,100 Q80,60 140,55 L160,55 L160,145 L140,145 Q80,140 20,100 Z" fill="#F3F4F6" stroke="#D1D5DB" strokeWidth="1.5"/>
        {/* Pitot tube */}
        <line x1="155" y1="75" x2="190" y2="55" stroke={blocked.pitot?"#DC2626":"#2563EB"} strokeWidth="3"/>
        <circle cx="192" cy="54" r="5" fill={blocked.pitot?"#DC2626":"#2563EB"} style={{cursor:"pointer"}} onClick={()=>toggle("pitot")}/>
        <text x="200" y="50" fontSize="9" fill={blocked.pitot?"#DC2626":"#2563EB"} fontWeight="700">PITOT</text>
        {blocked.pitot&&<text x="205" y="62" fontSize="9" fill="#DC2626" fontWeight="600">BLOCKED ❌</text>}
        {/* Static port */}
        <circle cx="145" cy="95" r="5" fill={blocked.static?"#DC2626":"#7C3AED"} stroke="#fff" strokeWidth="1.5" style={{cursor:"pointer"}} onClick={()=>toggle("static")}/>
        <line x1="150" y1="95" x2="185" y2="95" stroke={blocked.static?"#DC2626":"#7C3AED"} strokeWidth="2"/>
        <text x="188" y="99" fontSize="9" fill={blocked.static?"#DC2626":"#7C3AED"} fontWeight="700">STATIC</text>
        {blocked.static&&<text x="188" y="110" fontSize="9" fill="#DC2626" fontWeight="600">BLOCKED ❌</text>}
        {/* Lines to instruments */}
        {/* Pitot line */}
        <line x1="192" y1="58" x2="230" y2="80" stroke={blocked.pitot?"#DC262666":"#2563EB66"} strokeWidth="2" strokeDasharray="4,2"/>
        {/* Static lines */}
        <line x1="190" y1="95" x2="230" y2="90" stroke={blocked.static?"#DC262666":"#7C3AED66"} strokeWidth="2" strokeDasharray="4,2"/>
        <line x1="190" y1="95" x2="230" y2="120" stroke={blocked.static?"#DC262666":"#7C3AED66"} strokeWidth="2" strokeDasharray="4,2"/>
        <line x1="190" y1="95" x2="230" y2="150" stroke={blocked.static?"#DC262666":"#7C3AED66"} strokeWidth="2" strokeDasharray="4,2"/>
        {/* Instrument boxes */}
        {[{label:"ASI",y:72,color:blocked.pitot||blocked.static?"#DC2626":"#059669"},
          {label:"ALT",y:112,color:blocked.static?"#DC2626":"#059669"},
          {label:"VSI",y:142,color:blocked.static?"#DC2626":"#059669"}].map(inst=>(
          <g key={inst.label}>
            <rect x="228" y={inst.y} width="52" height="26" rx="5" fill={inst.color+"14"} stroke={inst.color} strokeWidth="1.5"/>
            <text x="254" y={inst.y+17} textAnchor="middle" fontSize="10" fill={inst.color} fontWeight="700">{inst.label}</text>
          </g>
        ))}
        {/* Legend */}
        <circle cx="290" cy="75" r="4" fill="#2563EB"/>
        <text x="298" y="79" fontSize="8" fill="#2563EB">Pitot</text>
        <circle cx="290" cy="88" r="4" fill="#7C3AED"/>
        <text x="298" y="92" fontSize="8" fill="#7C3AED">Static</text>
      </svg>
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        {[{key:"pitot",label:"Block Pitot Tube",color:"#2563EB"},{key:"static",label:"Block Static Port",color:"#7C3AED"}].map(btn=>(
          <button key={btn.key} onClick={()=>toggle(btn.key)}
            style={{flex:1,padding:"10px",borderRadius:10,fontSize:12,fontWeight:600,transition:"all .2s",
              background:blocked[btn.key]?"#DC2626":btn.color,color:"#fff",border:"none"}}>
            {blocked[btn.key]?"✕ Unblock":"Block"} {btn.label.split(" ").slice(1).join(" ")}
          </button>
        ))}
      </div>
      <div style={{display:"grid",gap:7}}>
        {INSTRUMENTS.map(inst=>{
          const st = getStatus(inst);
          return (
            <div key={inst.id} style={{background:"#fff",border:`1.5px solid ${st.color}`,borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:12,transition:"all .25s"}}>
              <div style={{width:36,height:36,borderRadius:8,background:st.color+"14",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:11,color:st.color,flexShrink:0}}>{inst.id.toUpperCase()}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:700,color:"#1A2B4A",marginBottom:2}}>{inst.label}</div>
                <div style={{fontSize:11,color:st.color,lineHeight:1.5}}>{st.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Systems Failures "What Happens If…" ──────────────────────────────────────
const FAILURE_SCENARIOS = [
  { id:"pitot_blocked",   title:"Pitot Tube Blocked",
    system:"Airspeed Indicator (ASI) only",
    affected:["ASI reads ZERO and drops — ram air lost","Altimeter: normal (uses static only)","VSI: normal (uses static only)"],
    exam:"Why does ASI drop to zero? Because the pitot tube provides ram air pressure. Without it, the pressure differential collapses and airspeed reads zero or very low.",
    memory:"Pitot = Pressure input to ASI only. Block pitot → lose ASI.",
    ref:"AIM 7-1-11, FAR 91.205",
    color:"#2563EB" },
  { id:"static_blocked",  title:"Static Port Blocked",
    system:"ASI, Altimeter, VSI — all 3",
    affected:["ASI may READ HIGH (climbing) or LOW (descending) — trapped static","Altimeter FREEZES at altitude when blocked","VSI FREEZES at zero — no pressure change reference"],
    exam:"Why does ASI read HIGH in a climb with blocked static? Trapped static pressure stays constant while actual static drops with altitude, increasing the differential → artificially high airspeed reading.",
    memory:"Static feeds ASI + ALT + VSI. Block static → all 3 affected. Altimeter freezes. VSI freezes. ASI lies.",
    ref:"AIM 7-1-11",
    color:"#7C3AED" },
  { id:"alt_static_alternate", title:"Use Alternate Static Source",
    system:"ASI, Altimeter, VSI (cabin air)",
    affected:["Altimeter reads SLIGHTLY HIGH — cockpit static slightly lower pressure","ASI reads SLIGHTLY HIGH — same reason","VSI momentarily swings then stabilizes"],
    exam:"Why does the altimeter read slightly high on alternate static? Cabin pressure is slightly lower than outside ambient at that altitude (the pressurization differential), so the altimeter interprets it as being higher.",
    memory:"Alternate static = cabin air = lower pressure = instruments read slightly high. KNOW the correction value from your POH.",
    ref:"FAR 91.205, POH Section 7",
    color:"#059669" },
  { id:"vacuum_failure",  title:"Vacuum System Failure",
    system:"Attitude Indicator (AI), Heading Indicator (HI)",
    affected:["AI tumbles or shows false attitude — gyro spins down","HI precesses and becomes unreliable","Turn Coordinator: UNAFFECTED if electrically driven","Magnetic Compass: UNAFFECTED — no gyro"],
    exam:"Which instruments survive vacuum failure? Pitot-static instruments (ASI, ALT, VSI) and electrically-driven turn coordinator are unaffected. Partial panel flying uses: TC, compass, ASI, ALT, VSI.",
    memory:"Vacuum = AI + HI. Electric = Turn Coordinator. Neither = ASI, ALT, VSI, compass.",
    ref:"FAR 91.205",
    color:"#D97706" },
  { id:"electrical_failure", title:"Total Electrical Failure",
    system:"All electrically-powered avionics",
    affected:["Radio comm and nav: LOST","Electrically-driven AI (if equipped): LOST","Transponder: LOST — squawk 7600 if possible before failure","GPS: LOST","Lights: LOST — illegal for night flight"],
    exam:"What can you still use after total electrical failure? Pitot-static instruments (if vacuum or electrically independent), vacuum-driven AI/HI, magnetic compass. Declare emergency, use light signals at towered airport.",
    memory:"Rule: 'If it plugs in or runs on battery — it's gone.' Pitot-static and vacuum gyros survive.",
    ref:"FAR 91.185 (lost comm), AIM 6-4-1",
    color:"#DC2626" },
  { id:"gyro_failure",    title:"Attitude Indicator Failure",
    system:"AI (gyro topples)",
    affected:["AI shows incorrect attitude — dangerous in IMC","Bank and pitch unreliable","Other instruments unaffected"],
    exam:"How do you identify AI failure? The miniature airplane may be caged at an unusual position, or the sky pointer shows conflicting data vs. your TC and altimeter. Cross-check: if TC shows wings level but AI shows bank — trust the TC.",
    memory:"CROSS-CHECK always. AI can fail misleadingly. Trust TC + compass + alt + VSI over a tumbled AI.",
    ref:"FAA-H-8083-15 Instrument Flying Handbook Ch. 6",
    color:"#0891B2" },
];

function FailuresDiagram() {
  const [active, setActive] = useState(null);
  const info = FAILURE_SCENARIOS.find(f=>f.id===active);

  return (
    <div style={{animation:"fadeUp .4s ease-out"}}>
      <p style={{fontSize:12,color:"#6B7280",marginBottom:16,lineHeight:1.6}}>
        Tap any failure scenario to see exactly which instruments are affected, why, and what the FAA expects you to know on the written and oral exams.
      </p>
      <div style={{display:"grid",gap:8,marginBottom:14}}>
        {FAILURE_SCENARIOS.map((f,i)=>(
          <button key={f.id} onClick={()=>setActive(active===f.id?null:f.id)}
            style={{background:active===f.id?f.color:"#fff",
              border:`1.5px solid ${active===f.id?f.color:f.color+"44"}`,
              borderRadius:12,padding:"12px 14px",textAlign:"left",transition:"all .2s",cursor:"pointer",
              display:"flex",alignItems:"center",gap:12,animation:`fadeUp ${.15+i*.05}s ease-out`}}
            onMouseEnter={e=>{if(active!==f.id){e.currentTarget.style.borderColor=f.color;e.currentTarget.style.background=f.color+"0D";}}}
            onMouseLeave={e=>{if(active!==f.id){e.currentTarget.style.borderColor=f.color+"44";e.currentTarget.style.background="#fff";}}}>
            <div style={{width:38,height:38,borderRadius:9,background:active===f.id?"rgba(255,255,255,.2)":f.color+"14",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>🚨</div>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:700,color:active===f.id?"#fff":"#1A2B4A"}}>{f.title}</div>
              <div style={{fontSize:11,color:active===f.id?"rgba(255,255,255,.8)":f.color+"BB"}}>{f.system}</div>
            </div>
            <span style={{fontSize:14,color:active===f.id?"#fff":f.color,fontWeight:700}}>{active===f.id?"▲":"▼"}</span>
          </button>
        ))}
      </div>
      {info&&(
        <div style={{background:"#fff",border:`2px solid ${info.color}`,borderRadius:14,padding:"16px",animation:"popIn .25s ease-out"}}>
          <div style={{fontSize:15,fontWeight:800,color:info.color,marginBottom:12}}>🚨 {info.title}</div>
          <div style={{fontSize:11,fontWeight:700,color:"#6B7280",letterSpacing:.5,marginBottom:7}}>INSTRUMENTS AFFECTED</div>
          <div style={{display:"grid",gap:5,marginBottom:13}}>
            {info.affected.map((a,i)=>(
              <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",padding:"7px 10px",background:info.color+"0D",borderRadius:8,borderLeft:`3px solid ${info.color}`}}>
                <span style={{color:info.color,fontWeight:700,fontSize:13,flexShrink:0}}>→</span>
                <span style={{fontSize:12,color:"#374151",lineHeight:1.6}}>{a}</span>
              </div>
            ))}
          </div>
          <div style={{fontSize:11,fontWeight:700,color:"#6B7280",letterSpacing:.5,marginBottom:6}}>EXAM EXPLANATION</div>
          <p style={{fontSize:12,color:"#374151",lineHeight:1.7,marginBottom:10,padding:"9px 12px",background:"#F7F8FA",borderRadius:8}}>{info.exam}</p>
          <div style={{fontSize:11,fontWeight:700,color:"#6B7280",letterSpacing:.5,marginBottom:5}}>MEMORY AID</div>
          <p style={{fontSize:12,color:info.color,lineHeight:1.6,fontWeight:600,marginBottom:8}}>{info.memory}</p>
          <div style={{fontSize:10,color:"#9CA3AF"}}>📖 {info.ref}</div>
        </div>
      )}
    </div>
  );
}

// ── Basic Six Instruments ─────────────────────────────────────────────────────
const SIX_PACK = [
  { id:"asi",  label:"Airspeed Indicator",  abbr:"ASI", color:"#2563EB",  system:"Pitot-Static",
    how:"Measures differential between ram air (pitot) and static pressure. Higher speed = more ram air = needle moves right.",
    reads:"Knots — IAS (Indicated), TAS (True), CAS (Calibrated), GS (Ground Speed via GPS only)",
    failure:"Pitot blocked → reads zero. Static blocked → reads high in climb, low in descent.",
    ref:"FAR 91.205(b)" },
  { id:"att",  label:"Attitude Indicator",  abbr:"AI",  color:"#7C3AED",  system:"Vacuum Gyro",
    how:"Gyroscope maintains spatial orientation. Miniature airplane shows aircraft pitch and bank relative to artificial horizon.",
    reads:"Pitch (°) and bank angle. Blue = sky, brown = earth.",
    failure:"Vacuum failure → gyro spins down, AI tumbles. Takes 5-10 min to fail after vacuum loss.",
    ref:"FAR 91.205(d) IFR required" },
  { id:"alt",  label:"Altimeter",           abbr:"ALT", color:"#059669",  system:"Static Only",
    how:"Aneroid wafers expand/contract with static pressure changes. Calibrated to standard atmosphere (29.92 inHg).",
    reads:"Altitude MSL when set to local altimeter (QNH). Set 29.92 above 18,000 ft (FL).",
    failure:"Static blocked → FREEZES at altitude when blocked. Does not change.",
    ref:"FAR 91.121 — must set within 75 ft of field elevation" },
  { id:"tc",   label:"Turn Coordinator",    abbr:"TC",  color:"#0891B2",  system:"Electric Gyro",
    how:"Gyroscope sensitive to roll rate and yaw. Inclinometer (ball) shows coordination via gravity and centrifugal force.",
    reads:"Rate of turn (standard rate = 3°/sec = 360° in 2 min). Ball shows slip/skid.",
    failure:"Electrically powered — survives vacuum failure. Fails on electrical failure.",
    ref:"FAR 91.205(d)" },
  { id:"hi",   label:"Heading Indicator",   abbr:"HI",  color:"#D97706",  system:"Vacuum Gyro",
    how:"Free gyroscope maintains direction reference. Must be aligned with magnetic compass every 15 minutes.",
    reads:"Magnetic heading (after being set to compass). Rigid in space — drifts due to Earth rotation.",
    failure:"Vacuum failure → precesses and becomes unreliable. Realign with compass when vacuum restored.",
    ref:"Also called Directional Gyro (DG)" },
  { id:"vsi",  label:"Vertical Speed Ind.", abbr:"VSI", color:"#DC2626",  system:"Static Only",
    how:"Calibrated leak allows pressure change to move a diaphragm. Shows rate of pressure change = rate of altitude change.",
    reads:"Feet per minute climb/descent. Lags 6-9 seconds — trend indicator, not precise.",
    failure:"Static blocked → FREEZES at zero. Cannot detect climbs or descents.",
    ref:"AIM 7-1-11" },
];

function SixPackDiagram() {
  const [active, setActive] = useState(null);
  const info = SIX_PACK.find(i=>i.id===active);

  return (
    <div style={{animation:"fadeUp .4s ease-out"}}>
      <p style={{fontSize:12,color:"#6B7280",marginBottom:14,lineHeight:1.6}}>
        The six basic flight instruments. Tap any to understand how it works, what it reads, what powers it, and what happens when it fails.
      </p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
        {SIX_PACK.map((inst,i)=>(
          <button key={inst.id} onClick={()=>setActive(active===inst.id?null:inst.id)}
            style={{background:active===inst.id?inst.color:"#fff",
              border:`1.5px solid ${active===inst.id?inst.color:inst.color+"44"}`,
              borderRadius:12,padding:"14px 10px",textAlign:"center",
              transition:"all .2s",cursor:"pointer",animation:`fadeUp ${.15+i*.05}s ease-out`}}>
            <div style={{fontSize:18,fontWeight:800,color:active===inst.id?"#fff":inst.color,marginBottom:4}}>{inst.abbr}</div>
            <div style={{fontSize:9,color:active===inst.id?"rgba(255,255,255,.8)":inst.color+"99",fontWeight:600,lineHeight:1.3}}>{inst.system}</div>
          </button>
        ))}
      </div>
      {/* Cockpit layout SVG */}
      <svg viewBox="0 0 220 140" style={{width:"100%",maxWidth:300,display:"block",margin:"0 auto 14px"}}>
        <rect x="5" y="5" width="210" height="130" rx="12" fill="#1A2B4A" stroke="#374151" strokeWidth="2"/>
        <text x="110" y="18" textAnchor="middle" fontSize="8" fill="#9CA3AF">BASIC SIX — INSTRUMENT PANEL</text>
        {[
          {id:"asi", x:25, y:30},{id:"att", x:85, y:30},{id:"alt", x:145,y:30},
          {id:"tc",  x:25, y:90},{id:"hi",  x:85, y:90},{id:"vsi", x:145,y:90},
        ].map(p=>{
          const inst=SIX_PACK.find(i=>i.id===p.id);
          return (
            <g key={p.id} onClick={()=>setActive(active===p.id?null:p.id)} style={{cursor:"pointer"}}>
              <circle cx={p.x+25} cy={p.y+22} r="22"
                fill={active===p.id?inst.color:inst.color+"22"}
                stroke={inst.color} strokeWidth={active===p.id?2.5:1.5}
                style={{transition:"all .2s"}}/>
              <text x={p.x+25} y={p.y+19} textAnchor="middle" fontSize="9" fontWeight="800"
                fill={active===p.id?"#fff":inst.color}>{inst.abbr}</text>
              <text x={p.x+25} y={p.y+30} textAnchor="middle" fontSize="6"
                fill={active===p.id?"rgba(255,255,255,.7)":inst.color+"88"}>{inst.system.split(" ")[0]}</text>
            </g>
          );
        })}
      </svg>
      {info ? (
        <div style={{background:"#fff",border:`2px solid ${info.color}`,borderRadius:14,padding:"15px",animation:"popIn .2s ease-out"}}>
          <div style={{fontSize:15,fontWeight:800,color:info.color,marginBottom:10}}>{info.label}</div>
          {[["⚙️ How it works",info.how],["📏 What it reads",info.reads],["🚨 Failure mode",info.failure],["📖 Reference",info.ref]].map(([l,v])=>(
            <div key={l} style={{marginBottom:8}}>
              <div style={{fontSize:10,fontWeight:700,color:"#6B7280",letterSpacing:.5,marginBottom:3}}>{l}</div>
              <p style={{fontSize:12,color:"#374151",lineHeight:1.7}}>{v}</p>
            </div>
          ))}
        </div>
      ) : (
        <div style={{background:"#F7F8FA",borderRadius:12,padding:"11px 14px",textAlign:"center"}}>
          <p style={{fontSize:12,color:"#9CA3AF"}}>Tap any instrument to learn how it works</p>
        </div>
      )}
    </div>
  );
}

// ── Visual Learning Tab Shell ─────────────────────────────────────────────────
function VisualTab({ isPro, onShowPaywall }) {
  const [active, setActive] = useState(null);

  const DIAGRAM_MAP = {
    airspace:   <AirspaceDiagram/>,
    pattern:    <TrafficPatternDiagram/>,
    ils:        <ILSDiagram/>,
    holds:      <HoldsDiagram/>,
    pitotstatic:<PitotStaticDiagram/>,
    failures:   <FailuresDiagram/>,
    six_pack:   <SixPackDiagram/>,
  };

  if(active) {
    const sec = VISUAL_SECTIONS.find(s=>s.id===active);
    return (
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{padding:"12px 16px",background:"#FFFFFF",borderBottom:"1px solid #E2E6EC",flexShrink:0,display:"flex",alignItems:"center",gap:12}}>
          <button className="btn-secondary" onClick={()=>setActive(null)} style={{padding:"7px 12px",fontSize:11}}>← Diagrams</button>
          <div>
            <div style={{fontSize:14,fontWeight:700,color:"#1A2B4A"}}>{sec.icon} {sec.title}</div>
            <div style={{fontSize:11,color:"#6B7280"}}>{sec.desc}</div>
          </div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"18px 16px"}}>
          <div style={{maxWidth:520,margin:"0 auto"}}>
            {DIAGRAM_MAP[active]}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{flex:1,overflowY:"auto",padding:"18px 16px",animation:"fadeUp .4s ease-out"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        <div style={{marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,color:"#1A2B4A",marginBottom:2}}>Visual Learning</h2>
          <p style={{fontSize:12,color:"#6B7280"}}>Interactive diagrams — tap to explore, learn by seeing</p>
        </div>
        <div style={{background:"#EEF3FD",border:"1px solid rgba(37,99,235,.15)",borderRadius:12,padding:"12px 16px",marginBottom:16,display:"flex",gap:12,alignItems:"flex-start"}}>
          <span style={{fontSize:20,flexShrink:0}}>👁️</span>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:"#2563EB",marginBottom:2}}>Built for Visual Learners</div>
            <p style={{fontSize:11,color:"#374151",lineHeight:1.7}}>Every diagram is interactive — tap components to reveal what they do, how they work, and what breaks when they fail. The "What Happens If…" section covers the most tested systems-failure questions on FAA written and oral exams.</p>
          </div>
        </div>
        <div style={{display:"grid",gap:9}}>
          {VISUAL_SECTIONS.map((sec,i)=>(
            <button key={sec.id} onClick={()=>setActive(sec.id)}
              style={{background:"#FFFFFF",border:`1px solid #E2E6EC`,borderRadius:14,padding:"14px 16px",textAlign:"left",
                transition:"all .2s",cursor:"pointer",display:"flex",alignItems:"center",gap:14,
                animation:`fadeUp ${.15+i*.05}s ease-out`}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=sec.color;e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow=`0 4px 12px ${sec.color}22`;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="#E2E6EC";e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
              <div style={{width:46,height:46,borderRadius:12,background:sec.color+"14",border:`1px solid ${sec.color}33`,
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>
                {sec.icon}
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:700,color:"#1A2B4A",marginBottom:2}}>{sec.title}</div>
                <div style={{fontSize:11,color:"#6B7280"}}>{sec.desc}</div>
              </div>
              <span style={{fontSize:13,fontWeight:600,color:sec.color}}>Explore →</span>
            </button>
          ))}
        </div>
        <div style={{height:16}}/>
      </div>
    </div>
  );
}

// ─── STUDY HUB TAB ───────────────────────────────────────────────────────────
// Three features: Study Guide Generator, Adaptive Learning Engine, Study Plan Builder.
// Learning data is stored in learningProfile state and woven into every AI prompt.

// ── FAA Reference Books ───────────────────────────────────────────────────────
const FAA_BOOKS = [
  { id:"aim",   title:"Aeronautical Information Manual",  abbr:"AIM",   icon:"📡",
    color:"#2563EB", desc:"Air traffic procedures, navigation, safety",
    chapters:["Chapter 1 — Air Navigation","Chapter 2 — Aeronautical Lighting","Chapter 3 — Airspace","Chapter 4 — Air Traffic Control","Chapter 5 — Air Traffic Procedures","Chapter 6 — Emergency Procedures","Chapter 7 — Safety of Flight","Chapter 8 — Medical Facts for Pilots"] },
  { id:"far",   title:"Federal Aviation Regulations",     abbr:"FAR",   icon:"📜",
    color:"#D97706", desc:"Legal requirements for flight operations",
    chapters:["Part 1 — Definitions","Part 61 — Certification","Part 67 — Medical Standards","Part 71 — Airspace Designations","Part 91 — General Operating Rules","Part 119 — Air Carrier Certification","Part 135 — Air Taxi","Part 141 — Pilot Schools"] },
  { id:"phak",  title:"Pilot's Handbook of Aeronautical Knowledge", abbr:"PHAK", icon:"📖",
    color:"#7C3AED", desc:"Foundational aeronautical knowledge — FAA-H-8083-25",
    chapters:["Chapter 1 — Introduction to Flying","Chapter 2 — Aeronautical Decision-Making","Chapter 3 — Aircraft Construction","Chapter 4 — Principles of Flight","Chapter 5 — Aerodynamics of Flight","Chapter 7 — Aircraft Systems","Chapter 8 — Flight Instruments","Chapter 11 — Weather Theory","Chapter 12 — Aviation Weather Services","Chapter 16 — Navigation"] },
  { id:"afh",   title:"Airplane Flying Handbook",         abbr:"AFH",   icon:"✈️",
    color:"#059669", desc:"Practical flying procedures — FAA-H-8083-3",
    chapters:["Chapter 2 — Ground Operations","Chapter 3 — Basic Flight Maneuvers","Chapter 4 — Slow Flight, Stalls, Spins","Chapter 5 — Takeoff & Departure Climbs","Chapter 6 — Ground Reference Maneuvers","Chapter 7 — Airport Traffic Patterns","Chapter 8 — Approaches & Landings","Chapter 9 — Performance Maneuvers","Chapter 13 — Transition to Complex Airplanes","Chapter 15 — Transition to Multiengine"] },
  { id:"ifh",   title:"Instrument Flying Handbook",       abbr:"IFH",   icon:"🌫️",
    color:"#0891B2", desc:"IFR procedures & techniques — FAA-H-8083-15",
    chapters:["Chapter 1 — The IFR System","Chapter 2 — The Instrument Cockpit","Chapter 3 — Instrument Flight Fundamentals","Chapter 4 — Aeronautical Decision-Making","Chapter 5 — IFR Communications","Chapter 6 — Instrument Navigation","Chapter 7 — The National Airspace System","Chapter 8 — IFR Flight Planning","Chapter 9 — Emergency Operations","Chapter 10 — Approaches"] },
  { id:"acl",   title:"Aviation Weather Services",        abbr:"AWS",   icon:"🌦️",
    color:"#DC2626", desc:"Weather products and interpretation — AC 00-45",
    chapters:["Chapter 1 — Atmosphere Basics","Chapter 2 — Surface Analysis Charts","Chapter 3 — METARs & SPECIs","Chapter 4 — TAFs","Chapter 5 — PIREPs","Chapter 6 — Winds & Temps Aloft","Chapter 7 — SIGMETs & AIRMETs","Chapter 8 — Convective Outlook"] },
];

const STUDY_TOPICS = {
  ppl_s: ["Weather Minimums & VFR Requirements","Pre-flight Planning & Fuel Calculations","Cross-Country Navigation","Traffic Pattern Procedures","Airspace Classes & Entry Requirements","Emergency Procedures","Weight & Balance","Aircraft Systems Overview","Human Factors & ADM","Night Operations"],
  ir_s:  ["ILS Approach Procedures","RNAV (GPS) Approaches","Holding Patterns","Lost Communications (FAR 91.185)","IFR Alternate Airport Requirements","SIDs & STARs","Instrument Scanning Techniques","IFR Flight Planning","Partial Panel Flying","ATC Clearances & Readbacks"],
  cpl_s: ["Commercial Maneuvers Standards","FAR Part 119 & 135 Intro","Complex Aircraft Systems","Cross-Country Planning for Hire","High-Performance Operations","Night Commercial Operations","Passenger Briefing Requirements","Fitness for Duty Standards","Performance Charts Mastery","Weight & Balance Advanced"],
  me_s:  ["VMC Demonstrations","Engine Failure After Takeoff","Feathering & Securing Procedures","Multi-Engine Performance Charts","Accelerate-Stop Distance","Zero Sideslip Technique","Multi-Engine IFR Procedures","Vmc vs Vmca Distinction","Multi-Engine Approach & Landing","Emergency Checklist Flows"],
  cfi_s: ["Fundamentals of Instruction","Lesson Plan Development","Spin Awareness & Recovery","Endorsement Requirements","Common Student Errors","Teaching Takeoffs & Landings","Stage Check Preparation","Ground Training Requirements","Aircraft Pre-flight Teaching","Stall Recognition & Prevention"],
  atp_s: ["FAR Part 121 Operations","CRM & Crew Coordination","Turbine Engine Operations","RVSM Procedures","ETOPS Requirements","FMS Fundamentals","High Altitude Aerodynamics","Rejected Takeoff Criteria","CTP Course Topics","ATP Written Exam Prep"],
  checkride:["ACS Standards Overview","Oral Exam Common Questions","Weather Decision Making","Cross-Country Planning","Emergency Scenario Practice","Airspace Gotchas","Fuel & Performance","Pre-flight Inspection Standards","Radio Communication Standards","Checkride Day Procedures"],
  currency:["FAR 61.57 Currency Requirements","IPC Procedures & Standards","Flight Review Requirements","Instrument Currency 6 Approaches","Night Currency Standards","Recent Flight Experience","Logging Requirements","Currency vs. Proficiency","WINGS Program","Return to Flying After Gap"],
};

// ── Guide Generator ────────────────────────────────────────────────────────────
function GuideGenerator({ isPro, onShowPaywall, profile, onLearningUpdate }) {
  const [mode, setMode]       = useState("topic");  // topic | book
  const [selBook, setSelBook] = useState(null);
  const [selChapter, setSelChapter] = useState(null);
  const [selTopic, setSelTopic]   = useState(null);
  const [depth, setDepth]     = useState("standard"); // quick | standard | deep
  const [generating, setGenerating] = useState(false);
  const [guide, setGuide]     = useState(null);
  const [error, setError]     = useState("");

  const studyGoals  = profile?.certsStudying || [];
  const heldLabel   = (profile?.certsHeld||[]).map(id=>CERTS_HELD.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Student Pilot";
  const studyLabel  = studyGoals.map(id=>CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Private Pilot";
  const topicPool   = studyGoals.flatMap(id=>STUDY_TOPICS[id]||[]).filter((v,i,a)=>a.indexOf(v)===i);
  const displayTopics = topicPool.length > 0 ? topicPool : STUDY_TOPICS["ppl_s"];

  const DEPTHS = [
    { id:"quick",    label:"Quick Review",  desc:"~5 min · Key points only" },
    { id:"standard", label:"Full Guide",    desc:"~15 min · Comprehensive" },
    { id:"deep",     label:"Deep Dive",     desc:"~30 min · Expert level" },
  ];

  function buildGuidePrompt(subject, sourceRef) {
    const lengthGuide = depth==="quick"?"3-4 sections, bullet points, brevity":depth==="standard"?"5-7 sections, balanced depth":"8-10 sections, comprehensive coverage with nuance and edge cases";
    return `You are an expert aviation ground school instructor creating a personalized study guide for:

PILOT: ${profile?.firstName||"Pilot"} — HOLDS: ${heldLabel} — STUDYING FOR: ${studyLabel}
FLIGHT HOURS: ${profile?.hours||"Unknown"}
TOPIC: ${subject}
${sourceRef?`FAA SOURCE REFERENCE: ${sourceRef}`:""}
DEPTH: ${depth.toUpperCase()} — ${lengthGuide}

Create a complete, structured study guide. Format it EXACTLY as follows (use these exact headers):

## STUDY GUIDE: ${subject.toUpperCase()}
**For:** ${profile?.firstName||"Pilot"} | **Level:** ${studyLabel} | **Source:** ${sourceRef||"FAA Standards"}

---

### 🎯 LEARNING OBJECTIVES
List 3-5 specific things the pilot will be able to do after completing this guide.

### 📖 KEY CONCEPTS
Core knowledge broken into numbered sections. Each section should have a clear heading, explanation in plain language, and connect to real-world flying. Cite specific FAR/AIM section numbers throughout.

### ⚖️ REGULATIONS YOU MUST KNOW
Specific FARs relevant to this topic. Format: FAR [section] — [what it requires] — [why it matters in practice].

### 🧠 MEMORY AIDS & MNEMONICS
Any acronyms, mnemonics, or memory techniques. Explain what each letter stands for and when to apply it.

### ✈️ PRACTICAL APPLICATION
How this knowledge applies in actual flight. Real-world scenarios and decision-making examples at the ${studyLabel} level.

### ⚠️ COMMON MISTAKES & EXAM TRAPS
The most frequently missed questions on the FAA written exam and oral checkrides related to this topic. Be specific about what trips pilots up.

### 📝 SELF-CHECK QUESTIONS
5 questions to test understanding. Mix of factual recall and application. Include brief answers.

### 📚 FURTHER STUDY
Specific FAA publication sections to read for deeper knowledge.

---
*⚠️ AI-generated content — always verify with official FAA publications and your CFI.*

Write authoritatively. This guide should replace having to search multiple sources. Personalize the difficulty and examples to the ${heldLabel}→${studyLabel} transition.`;
  }

  async function generateGuide() {
    if(!isPro){ onShowPaywall("Study Guide Generator requires Pro."); return; }
    const subject = mode==="book" ? `${selChapter} (${FAA_BOOKS.find(b=>b.id===selBook)?.abbr})` : selTopic;
    const sourceRef = mode==="book" ? `${FAA_BOOKS.find(b=>b.id===selBook)?.title}, ${selChapter}` : null;
    if(!subject){ setError("Please select a topic or book chapter."); return; }
    setError(""); setGenerating(true); setGuide(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:2500,
          messages:[{role:"user",content:buildGuidePrompt(subject,sourceRef)}]})
      });
      const data = await res.json();
      const text = data.content?.map(b=>b.text||"").join("\n")||"";
      if(!text){ setError("No response. Please try again."); return; }
      setGuide({ text, subject, sourceRef, depth, timestamp: new Date().toLocaleDateString() });
      // Record what was studied for adaptive learning
      onLearningUpdate({ type:"guide_completed", topic:subject, depth });
    } catch { setError("Connection error. Please try again."); }
    finally { setGenerating(false); }
  }

  if(guide) return (
    <div style={{flex:1,overflowY:"auto",padding:"16px 16px"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:14,flexWrap:"wrap"}}>
          <button className="btn-secondary" onClick={()=>setGuide(null)} style={{padding:"7px 12px",fontSize:11}}>← New Guide</button>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,color:"#1A2B4A"}}>{guide.subject}</div>
            <div style={{fontSize:10,color:"#6B7280"}}>{guide.depth} · Generated {guide.timestamp}</div>
          </div>
        </div>
        <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"20px",lineHeight:1.8}}>
          {guide.text.split("\n").map((line,i)=>{
            if(line.startsWith("## ")) return <h2 key={i} style={{fontSize:16,fontWeight:800,color:"#1A2B4A",marginBottom:8,marginTop:4}}>{line.replace("## ","")}</h2>;
            if(line.startsWith("### ")) return <h3 key={i} style={{fontSize:14,fontWeight:700,color:"#2563EB",marginTop:18,marginBottom:6}}>{line.replace("### ","")}</h3>;
            if(line.startsWith("**") && line.endsWith("**")) return <p key={i} style={{fontSize:12,fontWeight:600,color:"#374151",marginBottom:6}}>{line.replace(/\*\*/g,"")}</p>;
            if(line.startsWith("- ") || line.startsWith("• ")) return <div key={i} style={{display:"flex",gap:8,marginBottom:5,paddingLeft:8}}><span style={{color:"#2563EB",fontSize:14,flexShrink:0}}>•</span><span style={{fontSize:13,color:"#374151",lineHeight:1.7}}>{line.replace(/^[-•] /,"")}</span></div>;
            if(/^\d+\./.test(line)) return <div key={i} style={{display:"flex",gap:8,marginBottom:6,paddingLeft:8}}><span style={{color:"#2563EB",fontSize:12,fontWeight:700,flexShrink:0,minWidth:20}}>{line.match(/^\d+/)[0]}.</span><span style={{fontSize:13,color:"#374151",lineHeight:1.7}}>{line.replace(/^\d+\.\s*/,"")}</span></div>;
            if(line.startsWith("---")) return <hr key={i} style={{border:"none",borderTop:"1px solid #E2E6EC",margin:"14px 0"}}/>;
            if(line.startsWith("*⚠️")) return <p key={i} style={{fontSize:11,color:"#9CA3AF",fontStyle:"italic",marginTop:12,paddingTop:10,borderTop:"1px solid #F3F4F6"}}>{line.replace(/\*/g,"")}</p>;
            if(line.trim()==="") return <div key={i} style={{height:6}}/>;
            return <p key={i} style={{fontSize:13,color:"#374151",lineHeight:1.8,marginBottom:4}}>{line}</p>;
          })}
        </div>
        <div style={{height:16}}/>
      </div>
    </div>
  );

  if(generating) return (
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 24px",gap:20}}>
      <div style={{width:64,height:64,borderRadius:16,background:"#EEF3FD",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32}}>📖</div>
      <div style={{textAlign:"center"}}>
        <h3 style={{fontSize:17,fontWeight:700,color:"#1A2B4A",marginBottom:8}}>Building Your Study Guide…</h3>
        <p style={{fontSize:13,color:"#6B7280",lineHeight:1.6}}>AI is creating a personalized guide<br/>for <strong>{profile?.firstName||"you"}</strong> studying {studyLabel}.</p>
      </div>
      <div style={{display:"flex",gap:6}}>{[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"#2563EB",animation:`pulse 1.2s ease-in-out ${i*.2}s infinite`}}/>)}</div>
    </div>
  );

  return (
    <div style={{flex:1,overflowY:"auto",padding:"16px 16px"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        {/* Mode toggle */}
        <div style={{display:"flex",background:"#F7F8FA",border:"1px solid #E2E6EC",borderRadius:10,overflow:"hidden",marginBottom:16}}>
          {[{id:"topic",label:"📚 By Study Topic"},{id:"book",label:"📖 By FAA Book"}].map(m=>(
            <button key={m.id} onClick={()=>{setMode(m.id);setSelTopic(null);setSelBook(null);setSelChapter(null);}}
              style={{flex:1,padding:"10px",fontSize:12,fontWeight:mode===m.id?700:400,
                background:mode===m.id?"#fff":"transparent",
                borderBottom:mode===m.id?`2px solid #2563EB`:"2px solid transparent",
                color:mode===m.id?"#2563EB":"#6B7280",transition:"all .18s"}}>
              {m.label}
            </button>
          ))}
        </div>

        {/* Topic mode */}
        {mode==="topic"&&(
          <div style={{marginBottom:16}}>
            <div style={{fontSize:12,fontWeight:700,color:"#374151",marginBottom:10}}>SELECT A TOPIC</div>
            <div style={{display:"grid",gap:7}}>
              {displayTopics.map((t,i)=>(
                <button key={i} onClick={()=>setSelTopic(selTopic===t?null:t)}
                  style={{background:selTopic===t?"#EEF3FD":"#FFFFFF",border:`1.5px solid ${selTopic===t?"#2563EB":"#E2E6EC"}`,
                    borderRadius:10,padding:"11px 14px",textAlign:"left",transition:"all .18s",cursor:"pointer",
                    display:"flex",alignItems:"center",justifyContent:"space-between"}}
                  onMouseEnter={e=>{if(selTopic!==t){e.currentTarget.style.borderColor="#2563EB";e.currentTarget.style.background="#F8FAFE";}}}
                  onMouseLeave={e=>{if(selTopic!==t){e.currentTarget.style.borderColor="#E2E6EC";e.currentTarget.style.background="#FFFFFF";}}}>
                  <span style={{fontSize:13,fontWeight:selTopic===t?600:400,color:selTopic===t?"#2563EB":"#374151"}}>{t}</span>
                  {selTopic===t&&<span style={{fontSize:14,color:"#2563EB",fontWeight:700}}>✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Book mode */}
        {mode==="book"&&(
          <div style={{marginBottom:16}}>
            {!selBook ? (
              <div>
                <div style={{fontSize:12,fontWeight:700,color:"#374151",marginBottom:10}}>SELECT A BOOK</div>
                <div style={{display:"grid",gap:8}}>
                  {FAA_BOOKS.map(b=>(
                    <button key={b.id} onClick={()=>setSelBook(b.id)}
                      style={{background:"#FFFFFF",border:`1px solid #E2E6EC`,borderRadius:12,padding:"13px 15px",textAlign:"left",
                        transition:"all .18s",cursor:"pointer",display:"flex",alignItems:"center",gap:13}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=b.color;e.currentTarget.style.transform="translateY(-1px)";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="#E2E6EC";e.currentTarget.style.transform="none";}}>
                      <div style={{width:42,height:42,borderRadius:10,background:b.color+"14",border:`1px solid ${b.color}33`,
                        display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{b.icon}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:13,fontWeight:700,color:"#1A2B4A",marginBottom:2}}>{b.abbr} — {b.title}</div>
                        <div style={{fontSize:11,color:"#6B7280"}}>{b.desc}</div>
                      </div>
                      <span style={{fontSize:12,color:b.color,fontWeight:600}}>Select →</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                  <button className="btn-secondary" onClick={()=>{setSelBook(null);setSelChapter(null);}} style={{padding:"6px 11px",fontSize:11}}>← Books</button>
                  <div>
                    <span style={{fontSize:13,fontWeight:700,color:"#1A2B4A"}}>{FAA_BOOKS.find(b=>b.id===selBook)?.abbr}</span>
                    <span style={{fontSize:12,color:"#6B7280"}}> — Select a chapter</span>
                  </div>
                </div>
                <div style={{display:"grid",gap:7}}>
                  {FAA_BOOKS.find(b=>b.id===selBook)?.chapters.map((ch,i)=>(
                    <button key={i} onClick={()=>setSelChapter(selChapter===ch?null:ch)}
                      style={{background:selChapter===ch?"#EEF3FD":"#FFFFFF",
                        border:`1.5px solid ${selChapter===ch?"#2563EB":"#E2E6EC"}`,
                        borderRadius:10,padding:"10px 14px",textAlign:"left",transition:"all .18s",cursor:"pointer",
                        display:"flex",alignItems:"center",justifyContent:"space-between"}}
                      onMouseEnter={e=>{if(selChapter!==ch){e.currentTarget.style.borderColor="#2563EB";}}}
                      onMouseLeave={e=>{if(selChapter!==ch){e.currentTarget.style.borderColor="#E2E6EC";}}}>
                      <span style={{fontSize:13,color:selChapter===ch?"#2563EB":"#374151",fontWeight:selChapter===ch?600:400}}>{ch}</span>
                      {selChapter===ch&&<span style={{color:"#2563EB",fontWeight:700}}>✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Depth selector */}
        <div style={{marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:700,color:"#374151",marginBottom:10}}>GUIDE DEPTH</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
            {DEPTHS.map(d=>(
              <button key={d.id} onClick={()=>setDepth(d.id)}
                style={{padding:"11px 8px",borderRadius:10,fontSize:12,textAlign:"center",transition:"all .18s",cursor:"pointer",
                  background:depth===d.id?"#2563EB":"#FFFFFF",
                  border:`1.5px solid ${depth===d.id?"#2563EB":"#E2E6EC"}`,
                  color:depth===d.id?"#fff":"#374151"}}>
                <div style={{fontWeight:700,marginBottom:2}}>{d.label}</div>
                <div style={{fontSize:9,opacity:.8}}>{d.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {error&&<div style={{background:"#FEE2E2",border:"1px solid rgba(220,38,38,.2)",borderRadius:10,padding:"10px 14px",marginBottom:12,fontSize:12,color:"#DC2626"}}>{error}</div>}

        {!isPro&&(
          <div style={{background:"linear-gradient(135deg,#1A2B4A,#2C4270)",borderRadius:14,padding:"14px 18px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:"#fff",marginBottom:2}}>📖 Pro Feature</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.6)"}}>Unlimited personalized study guides</div>
            </div>
            <button className="btn-primary" onClick={onShowPaywall} style={{padding:"8px 14px",fontSize:12,borderRadius:8,background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.3)"}}>Unlock</button>
          </div>
        )}

        <button className="btn-primary" onClick={generateGuide}
          disabled={!(mode==="topic"?selTopic:selChapter)||generating}
          style={{width:"100%",padding:"14px",borderRadius:12,fontSize:14,fontWeight:700,transition:"all .2s",
            opacity:!(mode==="topic"?selTopic:selChapter)||generating?.5:1,
            cursor:!(mode==="topic"?selTopic:selChapter)||generating?"not-allowed":"pointer"}}>
          {generating?"Generating…":"Generate Study Guide →"}
        </button>
      </div>
    </div>
  );
}

// ── Study Plan Builder ─────────────────────────────────────────────────────────
function StudyPlanBuilder({ isPro, onShowPaywall, profile, onLearningUpdate }) {
  const [generating, setGenerating] = useState(false);
  const [plan, setPlan]             = useState(null);
  const [weeks, setWeeks]           = useState("4");
  const [hoursPerWeek, setHoursPerWeek] = useState("5");
  const [examDate, setExamDate]     = useState("");

  const heldLabel  = (profile?.certsHeld||[]).map(id=>CERTS_HELD.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Student Pilot";
  const studyLabel = (profile?.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Private Pilot";

  async function generatePlan() {
    if(!isPro){ onShowPaywall("Study Plan Builder requires Pro."); return; }
    setGenerating(true); setPlan(null);
    const prompt = `You are a senior aviation ground school instructor and curriculum designer. Create a personalized study plan for:

PILOT: ${profile?.firstName||"Pilot"}
CURRENTLY HOLDS: ${heldLabel}
STUDYING FOR: ${studyLabel}
FLIGHT HOURS: ${profile?.hours||"unknown"}
STUDY DURATION: ${weeks} weeks
HOURS AVAILABLE PER WEEK: ${hoursPerWeek} hours
${examDate?`TARGET EXAM/CHECKRIDE DATE: ${examDate}`:"No specific exam date set"}

Create a week-by-week study plan. For each week provide:
- Theme/focus area
- Daily breakdown (what to study each day, Mon-Fri or Mon-Sun based on hours)
- Specific FAA book sections to read (cite PHAK chapters, AIM sections, relevant FARs by number)
- Practice activities (flashcard topics, quiz subjects, ATC scenarios to practice)
- Week-end self-assessment checkpoint

The plan should build progressively — fundamentals first, then complex topics, then integration/review. Align with the Airman Certification Standards (ACS) for ${studyLabel}.

Format with clear week headers (## Week 1: [Theme]) and day breakdowns. Be specific — name actual PHAK chapters, AIM sections, FAR parts. End with a pre-checkride final week regardless of total duration.

⚠️ AI-generated plan — verify scheduling with your CFI.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:2500,messages:[{role:"user",content:prompt}]})
      });
      const data = await res.json();
      const text = data.content?.map(b=>b.text||"").join("\n")||"";
      setPlan({ text, weeks, hoursPerWeek, studyLabel, timestamp:new Date().toLocaleDateString() });
      onLearningUpdate({ type:"plan_created", studyLabel, weeks, hoursPerWeek });
    } catch { }
    finally { setGenerating(false); }
  }

  if(generating) return (
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 24px",gap:20}}>
      <div style={{width:64,height:64,borderRadius:16,background:"#EEF3FD",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32}}>📅</div>
      <div style={{textAlign:"center"}}>
        <h3 style={{fontSize:17,fontWeight:700,color:"#1A2B4A",marginBottom:8}}>Building Your Study Plan…</h3>
        <p style={{fontSize:13,color:"#6B7280",lineHeight:1.6}}>Designing a {weeks}-week curriculum<br/>for {profile?.firstName||"you"} studying {studyLabel}.</p>
      </div>
      <div style={{display:"flex",gap:6}}>{[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"#2563EB",animation:`pulse 1.2s ease-in-out ${i*.2}s infinite`}}/>)}</div>
    </div>
  );

  if(plan) return (
    <div style={{flex:1,overflowY:"auto",padding:"16px 16px"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:14}}>
          <button className="btn-secondary" onClick={()=>setPlan(null)} style={{padding:"7px 12px",fontSize:11}}>← Rebuild</button>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:"#1A2B4A"}}>{plan.weeks}-Week {plan.studyLabel} Study Plan</div>
            <div style={{fontSize:10,color:"#6B7280"}}>{plan.hoursPerWeek} hrs/week · Generated {plan.timestamp}</div>
          </div>
        </div>
        <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"20px",lineHeight:1.8}}>
          {plan.text.split("\n").map((line,i)=>{
            if(line.startsWith("## ")) return <h2 key={i} style={{fontSize:15,fontWeight:800,color:"#1A2B4A",marginTop:20,marginBottom:8,paddingTop:12,borderTop:"1px solid #E2E6EC"}}>{line.replace("## ","")}</h2>;
            if(line.startsWith("### ")) return <h3 key={i} style={{fontSize:13,fontWeight:700,color:"#2563EB",marginTop:12,marginBottom:5}}>{line.replace("### ","")}</h3>;
            if(line.startsWith("**") && line.endsWith("**")) return <p key={i} style={{fontSize:12,fontWeight:600,color:"#374151",marginBottom:4}}>{line.replace(/\*\*/g,"")}</p>;
            if(line.startsWith("- ") || line.startsWith("• ")) return <div key={i} style={{display:"flex",gap:8,marginBottom:4,paddingLeft:8}}><span style={{color:"#2563EB",flexShrink:0}}>•</span><span style={{fontSize:13,color:"#374151",lineHeight:1.7}}>{line.replace(/^[-•] /,"")}</span></div>;
            if(/^\d+\./.test(line)) return <div key={i} style={{display:"flex",gap:8,marginBottom:5,paddingLeft:8}}><span style={{color:"#2563EB",fontSize:12,fontWeight:700,flexShrink:0,minWidth:18}}>{line.match(/^\d+/)[0]}.</span><span style={{fontSize:13,color:"#374151",lineHeight:1.7}}>{line.replace(/^\d+\.\s*/,"")}</span></div>;
            if(line.startsWith("---")) return <hr key={i} style={{border:"none",borderTop:"1px solid #E2E6EC",margin:"12px 0"}}/>;
            if(line.startsWith("*⚠️")) return <p key={i} style={{fontSize:11,color:"#9CA3AF",fontStyle:"italic",marginTop:10}}>{line.replace(/\*/g,"")}</p>;
            if(line.trim()==="") return <div key={i} style={{height:5}}/>;
            return <p key={i} style={{fontSize:13,color:"#374151",lineHeight:1.8,marginBottom:3}}>{line}</p>;
          })}
        </div>
        <div style={{height:16}}/>
      </div>
    </div>
  );

  return (
    <div style={{flex:1,overflowY:"auto",padding:"16px 16px"}}>
      <div style={{maxWidth:580,margin:"0 auto"}}>
        <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"18px",marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:700,color:"#1A2B4A",marginBottom:14}}>📅 Your Study Plan Settings</div>
          <div style={{display:"grid",gap:12}}>
            <div>
              <label style={{fontSize:11,fontWeight:600,color:"#6B7280",display:"block",marginBottom:5}}>STUDY DURATION</label>
              <div style={{display:"flex",gap:7}}>
                {["2","4","6","8","12"].map(w=>(
                  <button key={w} onClick={()=>setWeeks(w)}
                    style={{flex:1,padding:"9px",borderRadius:8,fontSize:12,fontWeight:weeks===w?700:400,
                      background:weeks===w?"#2563EB":"#F7F8FA",border:`1px solid ${weeks===w?"#2563EB":"#E2E6EC"}`,
                      color:weeks===w?"#fff":"#374151",transition:"all .15s"}}>
                    {w}w
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{fontSize:11,fontWeight:600,color:"#6B7280",display:"block",marginBottom:5}}>HOURS AVAILABLE PER WEEK</label>
              <div style={{display:"flex",gap:7}}>
                {["2","5","8","12","20+"].map(h=>(
                  <button key={h} onClick={()=>setHoursPerWeek(h)}
                    style={{flex:1,padding:"9px",borderRadius:8,fontSize:12,fontWeight:hoursPerWeek===h?700:400,
                      background:hoursPerWeek===h?"#2563EB":"#F7F8FA",border:`1px solid ${hoursPerWeek===h?"#2563EB":"#E2E6EC"}`,
                      color:hoursPerWeek===h?"#fff":"#374151",transition:"all .15s"}}>
                    {h}h
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{fontSize:11,fontWeight:600,color:"#6B7280",display:"block",marginBottom:5}}>TARGET CHECKRIDE DATE (OPTIONAL)</label>
              <input type="date" className="input-field" value={examDate} onChange={e=>setExamDate(e.target.value)} style={{fontSize:13}}/>
            </div>
          </div>
        </div>

        <div style={{background:"#EEF3FD",border:"1px solid rgba(37,99,235,.15)",borderRadius:12,padding:"12px 16px",marginBottom:14}}>
          <div style={{fontSize:12,fontWeight:700,color:"#2563EB",marginBottom:4}}>📋 Your Plan Will Cover</div>
          <p style={{fontSize:12,color:"#374151",lineHeight:1.7}}>
            {weeks} weeks · {hoursPerWeek} hrs/week = ~{parseInt(weeks)*(parseFloat(hoursPerWeek)||5)} total study hours<br/>
            Studying: <strong>{studyLabel}</strong> from <strong>{heldLabel}</strong> baseline<br/>
            Includes: PHAK chapters, AIM sections, FARs, practice activities, weekly checkpoints
          </p>
        </div>

        {!isPro&&(
          <div style={{background:"linear-gradient(135deg,#1A2B4A,#2C4270)",borderRadius:14,padding:"14px 18px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:"#fff",marginBottom:2}}>📅 Pro Feature</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.6)"}}>AI-built personalized curriculum</div>
            </div>
            <button className="btn-primary" onClick={onShowPaywall} style={{padding:"8px 14px",fontSize:12,borderRadius:8,background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.3)"}}>Unlock</button>
          </div>
        )}

        <button className="btn-primary" onClick={generatePlan} disabled={generating}
          style={{width:"100%",padding:"14px",borderRadius:12,fontSize:14,fontWeight:700}}>
          Build My {weeks}-Week Study Plan →
        </button>
      </div>
    </div>
  );
}

// ── Adaptive Learning Dashboard ────────────────────────────────────────────────
function AdaptiveDashboard({ learningProfile, profile }) {
  const studyLabel = (profile?.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Aviation";

  const totalActivity = (learningProfile.guidesCompleted||0) + (learningProfile.scenariosAttempted||0) +
    (learningProfile.flashcardsStudied||0) + (learningProfile.quizzesCompleted||0);

  const weakAreas     = learningProfile.weakAreas     || [];
  const strongAreas   = learningProfile.strongAreas   || [];
  const recentTopics  = learningProfile.recentTopics  || [];

  return (
    <div style={{flex:1,overflowY:"auto",padding:"16px 16px"}}>
      <div style={{maxWidth:580,margin:"0 auto",display:"grid",gap:12}}>
        {/* Header */}
        <div>
          <h3 style={{fontSize:15,fontWeight:700,color:"#1A2B4A",marginBottom:2}}>Your Learning Profile</h3>
          <p style={{fontSize:12,color:"#6B7280"}}>PilotAI adapts every response based on your activity below</p>
        </div>

        {/* Activity stats */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[
            {label:"Guides Generated", value:learningProfile.guidesCompleted||0,  icon:"📖", color:"#2563EB"},
            {label:"Study Plans Built", value:learningProfile.plansCreated||0,     icon:"📅", color:"#7C3AED"},
            {label:"Scenarios Tried",  value:learningProfile.scenariosAttempted||0,icon:"🎯", color:"#059669"},
            {label:"Flashcard Sessions",value:learningProfile.flashcardsStudied||0,icon:"🃏", color:"#D97706"},
          ].map((s,i)=>(
            <div key={i} style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:12,padding:"13px",textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:4}}>{s.icon}</div>
              <div style={{fontSize:20,fontWeight:800,color:s.color,marginBottom:2}}>{s.value}</div>
              <div style={{fontSize:10,color:"#6B7280",fontWeight:500,lineHeight:1.3}}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* AI Adaptation status */}
        <div style={{background:"#EEF3FD",border:"1px solid rgba(37,99,235,.2)",borderRadius:14,padding:"14px 16px"}}>
          <div style={{fontSize:12,fontWeight:700,color:"#2563EB",marginBottom:8}}>🤖 How AI Adapts to You</div>
          <div style={{display:"grid",gap:7}}>
            {[
              { icon:"✓", text:`Study level: ${studyLabel}`, note:"Sets depth of every explanation" },
              { icon:"✓", text:`Certificate baseline: ${(profile?.certsHeld||[]).map(id=>CERTS_HELD.find(c=>c.id===id)?.label).filter(Boolean).join(", ")||"Not set"}`, note:"Prevents over-explaining what you already know" },
              { icon:totalActivity>0?"✓":"○", text:`Activity tracking: ${totalActivity} total interactions`, note:"More activity = more personalized responses" },
              { icon:weakAreas.length>0?"✓":"○", text:`Weak areas identified: ${weakAreas.length>0?weakAreas.slice(0,2).join(", "):"None yet"}`, note:"AI emphasizes these in answers" },
              { icon:profile?.hours?"✓":"○", text:`Flight hours: ${profile?.hours||"Not set"}`, note:"Calibrates practical vs. theoretical balance" },
            ].map((item,i)=>(
              <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"7px 10px",background:"#fff",borderRadius:8,border:"1px solid #E2E6EC"}}>
                <span style={{fontSize:12,color:item.icon==="✓"?"#059669":"#9CA3AF",fontWeight:700,flexShrink:0,marginTop:1}}>{item.icon}</span>
                <div>
                  <div style={{fontSize:12,fontWeight:600,color:"#1A2B4A"}}>{item.text}</div>
                  <div style={{fontSize:10,color:"#6B7280"}}>{item.note}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent study topics */}
        {recentTopics.length > 0 && (
          <div style={{background:"#FFFFFF",border:"1px solid #E2E6EC",borderRadius:14,padding:"14px"}}>
            <div style={{fontSize:12,fontWeight:700,color:"#1A2B4A",marginBottom:10}}>Recent Study Topics</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
              {recentTopics.map((t,i)=>(
                <span key={i} style={{padding:"4px 10px",borderRadius:20,fontSize:11,fontWeight:500,background:"#EEF3FD",color:"#2563EB",border:"1px solid rgba(37,99,235,.2)"}}>{t}</span>
              ))}
            </div>
          </div>
        )}

        {totalActivity===0&&(
          <div style={{background:"#F7F8FA",border:"1px solid #E2E6EC",borderRadius:12,padding:"16px",textAlign:"center"}}>
            <div style={{fontSize:24,marginBottom:8}}>🚀</div>
            <p style={{fontSize:13,fontWeight:600,color:"#1A2B4A",marginBottom:4}}>Start studying to build your profile</p>
            <p style={{fontSize:12,color:"#6B7280",lineHeight:1.6}}>The more you use PilotAI — flashcards, scenarios, guides — the more the AI learns your strengths and gaps and personalizes every answer.</p>
          </div>
        )}

        <div style={{background:"#FEF3C7",border:"1px solid rgba(217,119,6,.2)",borderRadius:10,padding:"11px 14px"}}>
          <p style={{fontSize:11,color:"#92400E",lineHeight:1.6}}>⚠️ PilotAI adapts based on your in-app activity. For verified progress tracking, always confirm your knowledge with a certificated flight instructor and official FAA publications.</p>
        </div>
        <div style={{height:8}}/>
      </div>
    </div>
  );
}

// ── Study Hub Shell ────────────────────────────────────────────────────────────
function StudyHubTab({ isPro, onShowPaywall, profile, learningProfile, onLearningUpdate }) {
  const [view, setView] = useState("guides"); // guides | plan | adaptive

  const VIEWS = [
    { id:"guides",   icon:"📖", label:"Study Guides"  },
    { id:"plan",     icon:"📅", label:"Study Plan"    },
    { id:"adaptive", icon:"🧬", label:"My Learning"   },
  ];

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {/* Sub-nav */}
      <div style={{padding:"0 16px",background:"#FFFFFF",borderBottom:"1px solid #E2E6EC",flexShrink:0}}>
        <div style={{display:"flex",gap:0,maxWidth:680,margin:"0 auto"}}>
          {VIEWS.map(v=>(
            <button key={v.id} onClick={()=>setView(v.id)}
              style={{flex:1,padding:"11px 8px",fontSize:12,fontWeight:view===v.id?700:400,
                background:"transparent",border:"none",
                borderBottom:view===v.id?`2px solid #2563EB`:"2px solid transparent",
                color:view===v.id?"#2563EB":"#6B7280",transition:"all .15s",cursor:"pointer"}}>
              {v.icon} {v.label}
            </button>
          ))}
        </div>
      </div>
      {/* Content */}
      {view==="guides"   &&<GuideGenerator     isPro={isPro} onShowPaywall={onShowPaywall} profile={profile} onLearningUpdate={onLearningUpdate}/>}
      {view==="plan"     &&<StudyPlanBuilder    isPro={isPro} onShowPaywall={onShowPaywall} profile={profile} onLearningUpdate={onLearningUpdate}/>}
      {view==="adaptive" &&<AdaptiveDashboard   learningProfile={learningProfile} profile={profile}/>}
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
const NAV_PRIMARY = [
  {id:"home",    icon:"🏠", label:"Home"},
  {id:"chat",    icon:"💬", label:"Chat"},
  {id:"atc",     icon:"📻", label:"ATC"},
  {id:"tools",   icon:"🔧", label:"Tools"},
  {id:"more",    icon:"⋯",  label:"More"},
];

const NAV_MORE = [
  {id:"library",       icon:"📚", label:"Library",       desc:"Reference & regulations"},
  {id:"studyhub",      icon:"📖", label:"Study Hub",      desc:"Guides, plans & learning path"},
  {id:"quiz",          icon:"🎯", label:"Quiz",            desc:"FAA written test prep"},
  {id:"flashcards",    icon:"🃏", label:"Flashcards",     desc:"AI-personalized study cards"},
  {id:"oral",          icon:"🎓", label:"Oral Exam",      desc:"AI DPE simulator"},
  {id:"scenario",      icon:"🎲", label:"Scenarios",      desc:"Real situations, AI grading"},
  {id:"visual",        icon:"👁️", label:"Visual",         desc:"Interactive diagrams & systems"},
  {id:"airspace_guide",icon:"🗺️", label:"Airspace Guide", desc:"Classes, special use & chart reading"},
  {id:"logbook",       icon:"📋", label:"Logbook",        desc:"Track your flight hours"},
  {id:"profile",       icon:"👤", label:"Profile",        desc:"Your settings & progress"},
];

export default function PilotAI() {
  // ── Persistent session — read from localStorage on first load ──
  function loadSaved(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  const savedProfile = loadSaved("pilotai_profile", {
    firstName:"", lastName:"", email:"",
    hours:"", aircraft:"",
    certsHeld:[], certsStudying:[],
  });
  const savedWelcomed   = loadSaved("pilotai_welcomed", false);
  const savedOnboarded  = loadSaved("pilotai_onboarded", false);
  const savedIsPro      = loadSaved("pilotai_is_pro", false);

  function getInitialStage() {
    if (!savedWelcomed)   return "welcome";
    if (!savedOnboarded)  return "onboarding";
    return "app";
  }

  const [stage,setStage]   = useState(getInitialStage);
  const [tab,setTab]       = useState("home");
  const [showMore,setShowMore] = useState(false);
  const [isPro,setIsPro]   = useState(savedIsPro);
  const [showPaywall,setShowPaywall] = useState(false);
  const [paywallReason,setPaywallReason] = useState("");
  const [messages,setMessages] = useState([]);
  const [input,setInput]   = useState("");
  const [loading,setLoading] = useState(false);
  const [chatCount,setChatCount] = useState(0);
  const [quizCount,setQuizCount] = useState(0);
  const endRef  = useRef(null);
  const inputRef = useRef(null);

  const [profile, setProfile] = useState(savedProfile);

  // Auto-save profile to localStorage whenever it changes
  useEffect(() => { save("pilotai_profile", profile); }, [profile]);
  // Auto-save Pro status
  useEffect(() => { save("pilotai_is_pro", isPro); }, [isPro]);

  // Adaptive learning tracker — persists in memory, enriches AI prompts
  const [learningProfile, setLearningProfile] = useState({
    guidesCompleted:   0,
    plansCreated:      0,
    scenariosAttempted:0,
    flashcardsStudied: 0,
    quizzesCompleted:  0,
    weakAreas:         [],
    strongAreas:       [],
    recentTopics:      [],
  });

  function updateLearning(event) {
    setLearningProfile(lp => {
      const updated = { ...lp };
      if(event.type==="guide_completed")   { updated.guidesCompleted   = (lp.guidesCompleted||0)+1; }
      if(event.type==="plan_created")      { updated.plansCreated      = (lp.plansCreated||0)+1; }
      if(event.type==="scenario_attempted"){ updated.scenariosAttempted = (lp.scenariosAttempted||0)+1; }
      if(event.type==="flashcard_session") { updated.flashcardsStudied  = (lp.flashcardsStudied||0)+1; }
      if(event.type==="quiz_completed")    { updated.quizzesCompleted   = (lp.quizzesCompleted||0)+1; }
      if(event.type==="weak_area" && event.topic) {
        const wa = [...(lp.weakAreas||[])];
        if(!wa.includes(event.topic)) updated.weakAreas = [event.topic, ...wa].slice(0,6);
      }
      if(event.type==="strong_area" && event.topic) {
        const sa = [...(lp.strongAreas||[])];
        if(!sa.includes(event.topic)) updated.strongAreas = [event.topic, ...sa].slice(0,6);
      }
      if(event.topic) {
        const rt = [...(lp.recentTopics||[])].filter(t=>t!==event.topic);
        updated.recentTopics = [event.topic, ...rt].slice(0,8);
      }
      return updated;
    });
  }

  useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth"});},[messages,loading]);

  function openPaywall(reason=""){setPaywallReason(reason);setShowPaywall(true);}
  function handleUpgrade(){setIsPro(true);setShowPaywall(false);}

  function switchTab(id) { setTab(id); setShowMore(false); }

  // Parse AI response — extract any <svg>...</svg> blocks as separate visual messages
  function parseAIResponse(raw) {
    const parts = [];
    const svgRegex = /<svg[\s\S]*?<\/svg>/gi;
    let last = 0, match;
    while ((match = svgRegex.exec(raw)) !== null) {
      if (match.index > last) {
        const text = raw.slice(last, match.index).trim();
        if (text) parts.push({ type:"text", content:text });
      }
      parts.push({ type:"svg", content:match[0] });
      last = match.index + match[0].length;
    }
    if (last < raw.length) {
      const text = raw.slice(last).trim();
      if (text) parts.push({ type:"text", content:text });
    }
    return parts.length ? parts : [{ type:"text", content:raw }];
  }

  async function sendMessage(text){
    const txt=(text||input).trim();
    if(!txt||loading)return;
    if(!isPro&&chatCount>=FREE_CHAT_LIMIT){openPaywall("You've used your 5 free messages today.");return;}
    setInput("");setTab("chat");setShowMore(false);
    const userMsg={role:"user",content:txt};
    const newMsgs=[...messages,userMsg];
    setMessages(newMsgs);setLoading(true);
    if(!isPro)setChatCount(c=>c+1);
    const sysPrompt=buildSystemPrompt(profile, learningProfile);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1200,system:sysPrompt,messages:newMsgs})});
      const data=await res.json();
      const raw = data.content?.map(b=>b.text||"").join("\n")||"No response.";
      const parts = parseAIResponse(raw);
      // Store as array of parts so ChatTab can render mixed text+SVG
      setMessages(prev=>[...prev,{role:"assistant",content:raw,parts}]);
    }catch{
      setMessages(prev=>[...prev,{role:"assistant",content:"⚠️ Connection error. Please try again."}]);
    }finally{
      setLoading(false);setTimeout(()=>inputRef.current?.focus(),100);
    }
  }
  function handleKey(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}}

  // ── Stage routing ──
  if(stage==="welcome") return(
    <WelcomeScreen onContinue={()=>{
      save("pilotai_welcomed", true);
      setStage("onboarding");
    }}/>
  );

  if(stage==="onboarding") return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"'Inter',sans-serif"}}>
      <style>{CSS}</style>
      <Onboarding onComplete={data=>{
        setProfile(data);
        save("pilotai_profile", data);
        save("pilotai_onboarded", true);
        setStage("app");
      }}/>
    </div>
  );

  const isMoreTab = NAV_MORE.some(n=>n.id===tab);

  return(
    <div style={{height:"100vh",background:C.bg,fontFamily:"'Inter',sans-serif",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <style>{CSS}</style>
      {showPaywall&&<PaywallModal reason={paywallReason} onClose={()=>setShowPaywall(false)} onUpgrade={handleUpgrade}/>}

      {/* More drawer overlay */}
      {showMore&&(
        <div style={{position:"fixed",inset:0,zIndex:500}} onClick={()=>setShowMore(false)}>
          <div style={{position:"absolute",bottom:66,left:0,right:0,background:C.white,borderTop:`1px solid ${C.border}`,borderRadius:"20px 20px 0 0",padding:"16px 16px 8px",boxShadow:"0 -8px 30px rgba(0,0,0,.12)",animation:"slideUp .25s ease-out"}}
            onClick={e=>e.stopPropagation()}>
            <div style={{width:36,height:4,background:C.border,borderRadius:4,margin:"0 auto 16px"}}/>
            <div style={{fontSize:12,fontWeight:600,color:C.textMuted,marginBottom:10,paddingLeft:4}}>MORE FEATURES</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {NAV_MORE.map(item=>(
                <button key={item.id} onClick={()=>switchTab(item.id)}
                  style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:tab===item.id?C.blueLight:C.bg,border:`1px solid ${tab===item.id?C.blue:C.border}`,borderRadius:12,textAlign:"left",transition:"all .15s",cursor:"pointer"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=C.blue;e.currentTarget.style.background=C.blueLight;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=tab===item.id?C.blue:C.border;e.currentTarget.style.background=tab===item.id?C.blueLight:C.bg;}}>
                  <span style={{fontSize:22}}>{item.icon}</span>
                  <div>
                    <div style={{fontSize:13,fontWeight:600,color:tab===item.id?C.blue:C.navy}}>{item.label}</div>
                    <div style={{fontSize:10,color:C.textMuted}}>{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>
            <div style={{height:8}}/>
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{padding:"12px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",background:C.white,borderBottom:`1px solid ${C.border}`,flexShrink:0,zIndex:40}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:9,background:C.navy,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>✈</div>
          <div>
            <div style={{fontSize:16,fontWeight:800,color:C.navy,letterSpacing:-.3}}>PilotAI</div>
            <div style={{fontSize:9,color:C.textLight,fontWeight:500,letterSpacing:.5,marginTop:-1}}>AVIATION LEARNING</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {loading&&<div style={{display:"flex",gap:4,alignItems:"center"}}>{[0,1,2].map(i=><div key={i} style={{width:5,height:5,borderRadius:"50%",background:C.blue,animation:`pulse 1.2s ease-in-out ${i*.2}s infinite`}}/>)}</div>}
          {isPro
            ?<ProBadge/>
            :<button onClick={()=>openPaywall()} style={{background:C.navy,color:C.white,borderRadius:8,fontSize:11,fontWeight:700,padding:"6px 12px",transition:"all .18s"}}
              onMouseEnter={e=>e.currentTarget.style.background=C.navyLight}
              onMouseLeave={e=>e.currentTarget.style.background=C.navy}>
              ★ Pro $10.99/mo
            </button>}
        </div>
      </header>

      {/* Content */}
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {tab==="home"       &&<HomeTab onAsk={sendMessage} isPro={isPro} onShowPaywall={()=>openPaywall()} profile={profile} setTab={switchTab}/>}
        {tab==="chat"       &&<ChatTab messages={messages} loading={loading} input={input} setInput={setInput} onSend={sendMessage} onKey={handleKey} inputRef={inputRef} endRef={endRef} isPro={isPro} chatCount={chatCount} onShowPaywall={()=>openPaywall("Upgrade for unlimited AI assistance.")} profile={profile}/>}
        {tab==="library"    &&<LibraryTab onAsk={sendMessage} isPro={isPro} onShowPaywall={()=>openPaywall("Unlock all 6 reference categories with Pro.")}/>}
        {tab==="tools"      &&<ToolsTab isPro={isPro} onShowPaywall={openPaywall} onAsk={sendMessage}/>}
        {tab==="quiz"       &&<QuizTab isPro={isPro} onShowPaywall={openPaywall} quizCount={quizCount} onQuizStart={()=>{if(!isPro)setQuizCount(c=>c+1);}} key="quiz"/>}
        {tab==="atc"        &&<ATCTab isPro={isPro} onShowPaywall={openPaywall} onAsk={sendMessage}/>}
        {tab==="flashcards" &&<FlashcardsTab isPro={isPro} onShowPaywall={openPaywall} profile={profile}/>}
        {tab==="oral"       &&<OralExamTab isPro={isPro} onShowPaywall={openPaywall} profile={profile}/>}
        {tab==="studyhub"   &&<StudyHubTab isPro={isPro} onShowPaywall={openPaywall} profile={profile} learningProfile={learningProfile} onLearningUpdate={updateLearning}/>}
        {tab==="visual"         &&<VisualTab isPro={isPro} onShowPaywall={openPaywall}/>}
        {tab==="airspace_guide" &&<AirspaceGuideTab onAsk={sendMessage}/>}
        {tab==="scenario"       &&<ScenarioTab isPro={isPro} onShowPaywall={openPaywall} profile={profile}/>}
        {tab==="logbook"    &&<LogbookTab isPro={isPro} onShowPaywall={openPaywall}/>}
        {tab==="profile"    &&<ProfileTab isPro={isPro} onShowPaywall={()=>openPaywall()} profile={profile} setProfile={setProfile}/>}
      </div>

      {/* Bottom Nav */}
      <nav style={{display:"flex",justifyContent:"space-around",padding:"8px 0 14px",borderTop:`1px solid ${C.border}`,background:C.white,flexShrink:0,zIndex:40}}>
        {NAV_PRIMARY.map(t=>{
          const isActive = t.id==="more" ? (showMore||isMoreTab) : tab===t.id;
          return (
            <button key={t.id} onClick={()=>t.id==="more"?setShowMore(m=>!m):switchTab(t.id)}
              style={{background:"transparent",display:"flex",flexDirection:"column",alignItems:"center",gap:2,padding:"3px 10px",position:"relative",cursor:"pointer",border:"none"}}>
              <span style={{fontSize:t.id==="more"?20:17,fontWeight:t.id==="more"?700:400,color:isActive?C.blue:C.textLight,transition:"color .15s"}}>{t.icon}</span>
              <span style={{fontSize:9,fontWeight:isActive?700:400,color:isActive?C.blue:C.textLight,transition:"color .15s"}}>{t.label}</span>
              {isActive&&<div style={{position:"absolute",bottom:-2,width:20,height:2.5,borderRadius:2,background:C.blue}}/>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
