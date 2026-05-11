import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, SafeAreaView, Dimensions,
  Modal, ActivityIndicator, Platform, Alert, FlatList,
  KeyboardAvoidingView, Keyboard, Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import Constants from 'expo-constants';

SplashScreen.preventAutoHideAsync();

const { width: SW, height: SH } = Dimensions.get('window');

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const FREE_CHAT_LIMIT = 5;
const FREE_QUIZ_LIMIT = 1;

// ─── THEME ────────────────────────────────────────────────────────────────────
const C = {
  bg:          '#F7F8FA',
  surface:     '#FFFFFF',
  surfaceAlt:  '#F0F2F5',
  border:      '#E2E6EC',
  borderDark:  '#C8CDD6',
  navy:        '#1A2B4A',
  navyLight:   '#2C4270',
  blue:        '#2563EB',
  blueLight:   '#EEF3FD',
  amber:       '#D97706',
  amberLight:  '#FEF3C7',
  green:       '#059669',
  greenLight:  '#D1FAE5',
  red:         '#DC2626',
  redLight:    '#FEE2E2',
  purple:      '#7C3AED',
  purpleLight: '#EDE9FE',
  text:        '#111827',
  textMid:     '#374151',
  textMuted:   '#6B7280',
  textLight:   '#9CA3AF',
  gold:        '#B45309',
  goldLight:   '#FEF3C7',
  white:       '#FFFFFF',
};

// ─── CERT DATA ────────────────────────────────────────────────────────────────
const CERTS_HELD = [
  { id:'none',    label:'No Certificate Yet',       icon:'📚' },
  { id:'student', label:'Student Pilot',            icon:'🎓' },
  { id:'ppl',     label:'Private Pilot (PPL)',       icon:'✈️' },
  { id:'ir',      label:'Instrument Rating (IR)',    icon:'🌫️' },
  { id:'cpl',     label:'Commercial Pilot (CPL)',    icon:'💼' },
  { id:'me',      label:'Multi-Engine Rating',       icon:'🛩️' },
  { id:'cfi',     label:'CFI / CFII',                icon:'👨‍🏫' },
  { id:'atp',     label:'ATP',                       icon:'🏆' },
];

const CERTS_STUDYING = [
  { id:'ppl_s',    label:'Private Pilot (PPL)',    icon:'✈️',  color:C.green,
    focus:'Focus on VFR fundamentals: basic maneuvers, traffic pattern, cross-country, pre-solo knowledge, FAR Part 61, basic weather, sectional charts. Build solid stick-and-rudder habits.' },
  { id:'ir_s',     label:'Instrument Rating (IR)', icon:'🌫️', color:C.blue,
    focus:'Focus on IFR procedures: ILS/RNAV/VOR/LOC approaches, holds, SIDs/STARs, IFR flight planning, FAR 91.167-91.185, IFR ATC comms, IMC weather, partial panel.' },
  { id:'cpl_s',    label:'Commercial Pilot (CPL)', icon:'💼',  color:C.amber,
    focus:'Focus on commercial topics: complex/high-performance aircraft, commercial maneuvers, FAR Part 119/135 intro, commercial PIC requirements (FAR 61.129).' },
  { id:'me_s',     label:'Multi-Engine Rating',    icon:'🛩️',  color:C.purple,
    focus:'Focus on multi-engine ops: asymmetric thrust/VMC, engine-out procedures (VMCA, feathering), accelerate-stop/go, multi-engine performance.' },
  { id:'cfi_s',    label:'CFI / CFII',             icon:'👨‍🏫', color:'#0891B2',
    focus:'Focus on flight instructor topics: fundamentals of instruction (FOI), lesson planning, common student errors, spin training, endorsements, CFII instrument instruction.' },
  { id:'atp_s',    label:'ATP Certificate',        icon:'🏆',  color:C.gold,
    focus:'Focus on ATP-level topics: FAR Part 121, CRM, ICAO, turbine systems, high-altitude aerodynamics, pressurization, glass cockpit, ATP written (ATM), CTP course.' },
  { id:'checkride',label:'Checkride Prep',         icon:'📋',  color:C.red,
    focus:'Student is preparing for a checkride. Focus heavily on oral exam questions, ACS/PTS standards, common DPE questions, areas of emphasis, and practical maneuver standards.' },
  { id:'currency', label:'Maintaining Currency',   icon:'📅',  color:'#0D9488',
    focus:'Experienced pilot staying current. Focus on recency (FAR 61.57), BFR/IPCs, unusual attitude recovery, regulatory updates.' },
];

function buildSystemPrompt(profile) {
  const heldLabels  = (profile.certsHeld||[]).map(id=>CERTS_HELD.find(c=>c.id===id)?.label).filter(Boolean).join(', ')||'Not specified';
  const studyLabels = (profile.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(', ')||'General aviation';
  const focusBlocks = (profile.certsStudying||[]).map(id=>CERTS_STUDYING.find(c=>c.id===id)?.focus).filter(Boolean).join('\n\n');
  return `You are PilotAI, an expert FAA aviation tutor. Student: ${profile.firstName||'Pilot'} ${profile.lastName||''}. Certificates held: ${heldLabels}. Studying for: ${studyLabels}. Flight hours: ${profile.hours||'Unknown'}. Aircraft: ${profile.aircraft||'Not specified'}.

${focusBlocks}

Teaching approach: Be precise with FARs (cite regulation numbers). Use mnemonics. When a concept is visual, describe it clearly. Keep responses focused and exam-ready. Use bullet points for lists. Be encouraging but direct.`;
}

// ─── QUIZ DATA ────────────────────────────────────────────────────────────────
const QUIZ_Q = [
  { q:'What is the required visibility for VFR flight in Class B airspace?', options:['1 statute mile','3 statute miles','5 statute miles','Clear of clouds'], answer:1, category:'Airspace', ref:'FAR 91.155' },
  { q:'How long must a pilot retain records of a flight review?', options:['6 months','1 year','Until next flight review','Permanently'], answer:2, category:'Regulations', ref:'FAR 61.51' },
  { q:'What is the minimum safe altitude over a congested area?', options:['500 AGL','1,000 AGL','1,500 AGL','2,000 AGL'], answer:1, category:'Regulations', ref:'FAR 91.119' },
  { q:'A METAR reports "TS" in the remarks. What does this indicate?', options:['Temperature/dewpoint spread','Thunderstorm','Twilight sky','Terminal shift'], answer:1, category:'Weather', ref:'AIM 7-1-28' },
  { q:'Class B airspace typically extends from the surface to:', options:['10,000 ft MSL','14,500 ft MSL','18,000 ft MSL','FL600'], answer:0, category:'Airspace', ref:'FAR 71.41' },
  { q:'What documents must be aboard the aircraft during flight? (ARROW)', options:['Airworthiness, Registration, Radio license, Owner manual, Weight & balance','Airworthiness, Registration, Roadmap, Owner manual, Weight & balance','Airworthiness, Records, Radio license, Operating handbook, Weight & balance','Airworthiness, Registration, Radio license, Operating limitations, Weight & balance'], answer:3, category:'Regulations', ref:'FAR 91.9, 91.203' },
  { q:'The most common cause of fatal GA accidents is:', options:['Mechanical failure','Loss of control in flight (LOC-I)','Fuel exhaustion','Midair collision'], answer:1, category:'Safety', ref:'FAA Safety Brief' },
  { q:'What is the standard temperature lapse rate in the standard atmosphere?', options:['2°C per 1,000 ft','3.5°F per 1,000 ft','Both A and B','Neither — lapse rate varies'], answer:2, category:'Weather', ref:'FAA-H-8083-25' },
  { q:"A runway marked '27R' is oriented approximately:", options:['090° magnetic','180° magnetic','270° magnetic','360° magnetic'], answer:2, category:'Navigation', ref:'AIM 2-3-3' },
  { q:'When is a transponder required in Class E airspace?', options:['Always','At or above 10,000 ft MSL (except within 2,500 AGL)','Never','Only at night'], answer:1, category:'Airspace', ref:'FAR 91.215' },
];

// ─── ATC SCENARIOS ────────────────────────────────────────────────────────────
const ATC_SCENARIOS = [
  { id:'initial', phase:'Departure', title:'Initial Callup — Ground Control',
    situation:'You are departing KBNA (Nashville) for a local VFR flight. Airplane is a Cessna 172, tail number N12345. You have ATIS Information Golf.',
    setup:'Call Ground Control for taxi clearance.',
    atc_says:'Nashville Ground, go ahead.',
    pilot_template:'Nashville Ground, [aircraft type] [N-number], at [location], [ATIS], request taxi for [departure direction] VFR',
    correct_response:'Nashville Ground, Cessna 172 November One Two Three Four Five, at the general aviation ramp, Information Golf, request taxi for northbound VFR departure.',
    breakdown:[{part:'Nashville Ground',why:"Controller's facility and position."},{part:'Cessna 172',why:'Aircraft type helps controller identify you.'},{part:'N12345',why:'Your unique tail number — required.'},{part:'at the GA ramp',why:'Your current position on the field.'},{part:'Information Golf',why:"Confirms you have current ATIS — controller won't have to give you info again."},{part:'request taxi VFR',why:'States your intent clearly.'}],
    common_mistakes:['Forgetting ATIS identifier','Not stating current position','Saying \'request takeoff\' instead of \'request taxi\''],
    readback_rule:'Always readback: taxi instructions with runway and hold-short instructions.',
    ref:'AIM 4-3-18' },
];

// ─── AIRSPACE DATA ────────────────────────────────────────────────────────────
const AIRSPACE_CLASSES = [
  { id:'A', name:'Class A', color:'#2563EB', bg:'#EEF3FD',
    altMin:'18,000 ft MSL', altMax:'FL600 (60,000 ft MSL)',
    requirements:{ pilot:'IFR rated', aircraft:'Full IFR equipment + Mode C', clearance:'ATC IFR clearance required', communication:'Continuous two-way ATC contact', visibility:'N/A — IFR only', clouds:'N/A — IFR only' },
    speedLimit:'None (above 10,000 MSL)',
    keyFacts:['IFR ONLY — no VFR permitted','All pilots must be on active IFR flight plan','Set altimeter to 29.92 at FL180','Positive ATC control — all traffic separated'],
    color_on_chart:'Not shown on VFR sectionals. Shown on IFR en route charts as J/Q/T routes.',
    mnemonic:'A = All IFR, All the time' },
  { id:'B', name:'Class B', color:'#7C3AED', bg:'#EDE9FE',
    altMin:'Surface', altMax:'~10,000 ft MSL',
    requirements:{ pilot:"Student needs specific endorsement; PPL+ no endorsement", aircraft:'Two-way radio + Mode C transponder', clearance:"Explicit clearance: 'cleared into the Bravo'", communication:'Continuous two-way ATC contact', visibility:'3 SM', clouds:'Clear of clouds' },
    speedLimit:'250 KIAS below 10,000; 200 KIAS within 4 nm Class B primary',
    keyFacts:['Busiest 37 commercial airports (LAX, JFK, ATL, etc.)','Mode C veil = 30 nm radius','ADS-B Out required at/above 10,000 within 30 nm','Student needs specific Class B endorsement per airport','Only class where you must be cleared (not just comms)'],
    color_on_chart:'Solid blue lines. Floor/ceiling altitudes in hundreds of feet.',
    mnemonic:'B = Big, Busy, Blue — need Bravo clearance' },
  { id:'C', name:'Class C', color:'#059669', bg:'#D1FAE5',
    altMin:'Surface', altMax:'4,000 ft AGL',
    requirements:{ pilot:'No minimum rating', aircraft:'Two-way radio + Mode C transponder', clearance:'No clearance — just establish two-way comms', communication:'Controller acknowledges your call sign', visibility:'3 SM', clouds:'500↓ · 1,000↑ · 2,000 horiz' },
    speedLimit:'200 KIAS below 2,500 AGL within 4 nm primary',
    keyFacts:['Busy regional airports with approach control','Inner ring 5 nm, outer ring 10 nm','Comms established = controller reads back N-number','Standby is NOT established comms'],
    color_on_chart:'Solid magenta circles.',
    mnemonic:'C = Charlie needs Comms (two-way) — Magenta' },
  { id:'D', name:'Class D', color:'#B45309', bg:'#FEF3C7',
    altMin:'Surface', altMax:'~2,500 ft AGL',
    requirements:{ pilot:'No minimum rating', aircraft:'Two-way radio only', clearance:'No clearance', communication:'Two-way comms before entry', visibility:'3 SM', clouds:'500↓ · 1,000↑ · 2,000 horiz' },
    speedLimit:'200 KIAS below 2,500 AGL within 4 nm',
    keyFacts:['Only when tower is operating — check NOTAMs','No Mode C required','Get ATIS before calling tower','Ceiling in MSL shown in brackets [27] = 2,700'],
    color_on_chart:'Dashed blue circle.',
    mnemonic:'D = Delta needs Dialogue — dashed blue, radio only' },
  { id:'E', name:'Class E', color:'#BE185D', bg:'#FCE7F3',
    altMin:'700 or 1,200 AGL or surface', altMax:'17,999 MSL',
    requirements:{ pilot:'No minimum', aircraft:'Nothing extra for VFR', clearance:'None', communication:'None', visibility:'3 SM below 10k · 5 SM at/above 10k', clouds:'500/1,000/2,000 below 10k · 1,000/1,000/1SM above 10k' },
    speedLimit:'250 KIAS below 10,000 MSL',
    keyFacts:['Most common US airspace — controlled but no clearance needed','Dashed magenta circle = E surface','Magenta vignette = E at 700 AGL','No marking = E at 1,200 AGL (default rural)'],
    color_on_chart:'Dashed magenta = surface E. Magenta vignette = 700 AGL. No marking = 1,200 AGL.',
    mnemonic:'E = Everywhere else — Easy entry' },
  { id:'G', name:'Class G', color:'#374151', bg:'#F3F4F6',
    altMin:'Surface', altMax:'Base of Class E (700 or 1,200 AGL)',
    requirements:{ pilot:'No minimum', aircraft:'Nothing required', clearance:'None', communication:'None (CTAF recommended)', visibility:'Day <1,200 AGL: 1 SM clear · Night: 3 SM 500/1,000/2,000', clouds:'Day <1,200 AGL: clear of clouds' },
    speedLimit:'250 KIAS below 10,000 MSL',
    keyFacts:['Completely uncontrolled — no ATC services','Usually thin layer surface to 700 or 1,200 AGL','Day minimum: 1 SM clear of clouds','Night requirements match Class E'],
    color_on_chart:'Not marked — white space on sectionals.',
    mnemonic:'G = Go (mostly) — uncontrolled Golf' },
];

const SPECIAL_USE = [
  { id:'prohibited', name:'Prohibited Areas', code:'P-XXX', color:'#DC2626', bg:'#FEE2E2', icon:'🚫',
    desc:'No civil flight permitted. National security. No exceptions.',
    entry:'NO entry', examples:'P-56A/B (DC), P-49 (Camp David)',
    facts:['Zero exceptions for civil aircraft','P-56 = popular exam topic','Even ATC cannot authorize entry'] },
  { id:'restricted', name:'Restricted Areas', code:'R-XXXX', color:'#B45309', bg:'#FEF3C7', icon:'⚠️',
    desc:'Hazardous activities (artillery, missiles). Not prohibited but requires authorization.',
    entry:'ATC clearance OR inactive (cold)', examples:'R-2508 (Edwards AFB), R-6001 (Camp Lejeune)',
    facts:['When cold, fly through freely','Check Chart Supplement for active times','Active = potential live fire'] },
  { id:'warning', name:'Warning Areas', code:'W-XXXX', color:'#D97706', bg:'#FEF3C7', icon:'⚡',
    desc:'Over international waters. Same hazards as Restricted but cannot be legally prohibited.',
    entry:'Not prohibited — advisory only', examples:'W-497 (FL coast), W-50 (Atlantic)',
    facts:['Civil aircraft not prohibited','Treat like restricted when active','File flight plan before transit'] },
  { id:'moa', name:'Military Operations Areas', code:'[Name] MOA', color:'#7C3AED', bg:'#EDE9FE', icon:'🪖',
    desc:'Military training (aerobatics, air combat). VFR not prohibited but hazardous when active.',
    entry:'VFR allowed — extreme caution', examples:'Sunshine MOA (FL), Pine Knot MOA (KY)',
    facts:['Call ATC for hot/cold status','IFR traffic separated from active MOAs','When inactive: normal Class E'] },
  { id:'alert', name:'Alert Areas', code:'A-XXXX', color:'#0891B2', bg:'#CFFAFE', icon:'🔔',
    desc:'High volume of training or unusual activity. Both participating and transiting pilots share collision avoidance responsibility.',
    entry:'No restrictions', examples:'A-630C (Pensacola NAS)',
    facts:['Not restricted — just a heads-up','No equipment required','Be extra vigilant for traffic'] },
  { id:'cfa', name:'Controlled Firing Areas', code:'CFA', color:'#374151', bg:'#F3F4F6', icon:'🎯',
    desc:'Hazardous activities that stop immediately when non-participating aircraft detected.',
    entry:'No restriction — activities stop for you', examples:'Not charted (only SUA not on charts)',
    facts:['ONLY SUA not charted on sectionals','Military adjusts for you','No pilot action required'] },
  { id:'tfr', name:'TFRs', code:'TFR (NOTAM)', color:'#DC2626', bg:'#FEE2E2', icon:'🚨',
    desc:'Temporary restrictions via NOTAM for presidential movement, disasters, events, security.',
    entry:'Prohibited without clearance', examples:'Presidential TFRs, stadium TFRs, disaster areas',
    facts:['#1 cause of certificate actions','Check 1800wxbrief.com before EVERY flight','Presidential: 10 nm prohibited + 30 nm Mode C','Stadium: 3 hrs before to 1 hr after major league games'] },
];

const CHART_READING = {
  airspaceColors:[
    { symbol:'Solid blue lines', meaning:'Class B', detail:'Stepped rings — floor/ceiling of each shelf' },
    { symbol:'Solid magenta lines', meaning:'Class C', detail:'5 nm inner + 10 nm outer shelf' },
    { symbol:'Dashed blue circle', meaning:'Class D', detail:'MSL ceiling in brackets, e.g. [27]' },
    { symbol:'Dashed magenta circle', meaning:'Class E surface', detail:'Class E starts at the surface' },
    { symbol:'Magenta vignette', meaning:'Class E at 700 AGL', detail:'Fuzzy gradient edge — transition area' },
    { symbol:'No marking (white)', meaning:'Class G or E at 1,200 AGL', detail:'Default unshaded rural areas' },
    { symbol:'Blue/magenta hatch', meaning:'Prohibited/Restricted/Warning', detail:'Letter-number code labels the area' },
    { symbol:'Magenta outline + name', meaning:'MOA or Alert Area', detail:'No fill — just boundary + name' },
  ],
  vfrMins:[
    { cls:'Class B', vis:'3 SM', clouds:'Clear of clouds', note:'Unique — no cloud separation required' },
    { cls:'Class C & D', vis:'3 SM', clouds:'500↓ 1,000↑ 2,000H', note:'Same as E below 10k' },
    { cls:'Class E < 10,000', vis:'3 SM', clouds:'500↓ 1,000↑ 2,000H', note:'Most common VFR airspace' },
    { cls:'Class E ≥ 10,000', vis:'5 SM', clouds:'1,000↓ 1,000↑ 1SM H', note:'Higher = stricter' },
    { cls:'Class G day <1,200', vis:'1 SM', clouds:'Clear of clouds', note:'Legal minimum VFR' },
    { cls:'Class G night <1,200', vis:'3 SM', clouds:'500↓ 1,000↑ 2,000H', note:'Night = stricter' },
    { cls:'Class G 1,200–10k', vis:'1 SM day / 3 SM night', clouds:'1,000↓ 1,000↑ 2,000H', note:'Cloud clearance always applies above 1,200' },
  ],
};

// ─── STORAGE HELPERS ──────────────────────────────────────────────────────────
async function saveData(key, value) {
  try { await AsyncStorage.setItem(key, JSON.stringify(value)); } catch {}
}
async function loadData(key, fallback) {
  try {
    const v = await AsyncStorage.getItem(key);
    return v !== null ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}

// ─── SHARED UI COMPONENTS ─────────────────────────────────────────────────────
function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

function ProBadge() {
  return (
    <View style={s.proBadge}>
      <Text style={s.proBadgeText}>PRO</Text>
    </View>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={s.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function InfoBanner({ icon, title, body, color = C.blue, bg = C.blueLight }) {
  return (
    <View style={[s.infoBanner, { backgroundColor: bg, borderColor: color + '30' }]}>
      <Text style={{ fontSize: 18, marginTop: 2 }}>{icon}</Text>
      <View style={{ flex: 1 }}>
        {title ? <Text style={[s.infoBannerTitle, { color }]}>{title}</Text> : null}
        <Text style={s.infoBannerBody}>{body}</Text>
      </View>
    </View>
  );
}

function PrimaryButton({ label, onPress, style }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.btnPrimary, style]} activeOpacity={0.82}>
      <Text style={s.btnPrimaryText}>{label}</Text>
    </TouchableOpacity>
  );
}

function SecondaryButton({ label, onPress, style }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.btnSecondary, style]} activeOpacity={0.75}>
      <Text style={s.btnSecondaryText}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── WELCOME SCREEN ────────────────────────────────────────────────────────────
function WelcomeScreen({ onContinue }) {
  const [slide, setSlide] = useState(0);
  const slides = [
    { icon:'✈️', title:'Your AI Aviation\nTutor', body:'PilotAI adapts to your certificate level, learning style, and goals. From student pilot to ATP, we cover it all.' },
    { icon:'🎓', title:'Oral Exam &\nCheckride Prep', body:'Drill with an AI DPE, tackle scenario-based questions, and build the confidence to pass first time.' },
    { icon:'🗺️', title:'Airspace Guide &\nChart Reading', body:'Understand every class of airspace, special use areas, VFR minimums, and how to read sectional charts with confidence.' },
    { icon:'📻', title:'ATC Radio Work &\nPilot Tools', body:'Practice real radio calls, decode METARs, calculate weight & balance, crosswind components, density altitude, and more.' },
  ];
  const current = slides[slide];
  return (
    <SafeAreaView style={[s.fill, { backgroundColor: C.navy }]}>
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />
      <View style={s.welcomeContainer}>
        <View style={s.welcomeLogoRow}>
          <View style={s.welcomeLogoBox}>
            <Text style={{ fontSize: 28 }}>✈</Text>
          </View>
          <View>
            <Text style={s.welcomeAppName}>PilotAI</Text>
            <Text style={s.welcomeTagline}>AVIATION LEARNING</Text>
          </View>
        </View>
        <View style={s.welcomeSlide}>
          <Text style={{ fontSize: 56, textAlign: 'center', marginBottom: 20 }}>{current.icon}</Text>
          <Text style={s.welcomeTitle}>{current.title}</Text>
          <Text style={s.welcomeBody}>{current.body}</Text>
        </View>
        <View style={s.welcomeDots}>
          {slides.map((_,i) => (
            <View key={i} style={[s.welcomeDot, { opacity: i === slide ? 1 : 0.3, width: i === slide ? 20 : 7 }]} />
          ))}
        </View>
        {slide < slides.length - 1 ? (
          <TouchableOpacity onPress={() => setSlide(s2 => s2 + 1)} style={s.welcomeBtn} activeOpacity={0.82}>
            <Text style={s.welcomeBtnText}>Next →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={onContinue} style={[s.welcomeBtn, { backgroundColor: C.green }]} activeOpacity={0.82}>
            <Text style={s.welcomeBtnText}>Get Started →</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

// ─── ONBOARDING SCREEN ────────────────────────────────────────────────────────
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ firstName:'', lastName:'', hours:'', aircraft:'', certsHeld:[], certsStudying:[] });

  const toggleArr = (key, id) => setForm(f => ({
    ...f,
    [key]: f[key].includes(id) ? f[key].filter(x => x !== id) : [...f[key], id],
  }));

  const steps = [
    { title:"What's your name?", subtitle:'This personalizes your AI tutor.' },
    { title:'Your aviation experience', subtitle:'Helps us tailor lessons and explanations.' },
    { title:'Certificates you hold', subtitle:'So we can focus on what's new for you.' },
    { title:'What are you studying for?', subtitle:'Your tutor will focus on these areas.' },
  ];
  const cur = steps[step];
  const canNext = step === 0 ? !!form.firstName.trim() : step === 1 ? true : true;

  return (
    <SafeAreaView style={[s.fill, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={s.fill} contentContainerStyle={s.onboardingScroll} keyboardShouldPersistTaps="handled">
          <View style={s.onboardingProgress}>
            {steps.map((_,i) => (
              <View key={i} style={[s.onboardingDot, { backgroundColor: i <= step ? C.blue : C.border, flex: i < steps.length - 1 ? 1 : undefined }]} />
            ))}
          </View>
          <Text style={s.onboardingTitle}>{cur.title}</Text>
          <Text style={s.onboardingSubtitle}>{cur.subtitle}</Text>

          {step === 0 && (
            <View style={{ gap: 12 }}>
              <TextInput style={s.input} placeholder="First name" value={form.firstName} onChangeText={v => setForm(f=>({...f, firstName:v}))} autoCapitalize="words" returnKeyType="next" />
              <TextInput style={s.input} placeholder="Last name (optional)" value={form.lastName} onChangeText={v => setForm(f=>({...f, lastName:v}))} autoCapitalize="words" />
            </View>
          )}
          {step === 1 && (
            <View style={{ gap: 12 }}>
              <TextInput style={s.input} placeholder="Total flight hours (e.g. 85)" value={form.hours} onChangeText={v => setForm(f=>({...f, hours:v}))} keyboardType="numeric" />
              <TextInput style={s.input} placeholder="Aircraft you fly (e.g. C172, Piper Arrow)" value={form.aircraft} onChangeText={v => setForm(f=>({...f, aircraft:v}))} autoCapitalize="words" />
            </View>
          )}
          {step === 2 && (
            <View style={{ gap: 8 }}>
              {CERTS_HELD.map(cert => {
                const sel = form.certsHeld.includes(cert.id);
                return (
                  <TouchableOpacity key={cert.id} onPress={() => toggleArr('certsHeld', cert.id)}
                    style={[s.checkRow, sel && { borderColor: C.blue, backgroundColor: C.blueLight }]} activeOpacity={0.75}>
                    <Text style={{ fontSize: 20 }}>{cert.icon}</Text>
                    <Text style={[s.checkLabel, sel && { color: C.blue }]}>{cert.label}</Text>
                    {sel && <Text style={{ color: C.blue, fontSize: 18 }}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
          {step === 3 && (
            <View style={{ gap: 8 }}>
              {CERTS_STUDYING.map(cert => {
                const sel = form.certsStudying.includes(cert.id);
                return (
                  <TouchableOpacity key={cert.id} onPress={() => toggleArr('certsStudying', cert.id)}
                    style={[s.checkRow, sel && { borderColor: cert.color, backgroundColor: cert.color + '14' }]} activeOpacity={0.75}>
                    <Text style={{ fontSize: 20 }}>{cert.icon}</Text>
                    <Text style={[s.checkLabel, sel && { color: cert.color }]}>{cert.label}</Text>
                    {sel && <Text style={{ color: cert.color, fontSize: 18 }}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View style={{ height: 20 }} />
          {canNext && (
            <PrimaryButton
              label={step < steps.length - 1 ? 'Continue →' : "Let's Fly! ✈"}
              onPress={() => {
                if (step < steps.length - 1) setStep(s2 => s2 + 1);
                else onComplete(form);
              }}
            />
          )}
          {step > 0 && <SecondaryButton label="← Back" onPress={() => setStep(s2 => s2 - 1)} style={{ marginTop: 8 }} />}
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── HOME TAB ─────────────────────────────────────────────────────────────────
function HomeTab({ profile, isPro, onAsk, setTab, onShowPaywall }) {
  const name = profile.firstName || 'Pilot';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const quickActions = [
    { icon:'💬', label:'Ask AI Tutor', tab:'chat', color:C.blue },
    { icon:'🎯', label:'Take a Quiz', tab:'quiz', color:C.green },
    { icon:'🗺️', label:'Airspace Guide', tab:'airspace_guide', color:'#7C3AED' },
    { icon:'📻', label:'ATC Practice', tab:'atc', color:C.amber },
    { icon:'🎓', label:'Oral Exam', tab:'oral', color:C.red },
    { icon:'🔧', label:'Pilot Tools', tab:'tools', color:'#0891B2' },
  ];
  return (
    <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={[s.card, { padding: 18, marginBottom: 16, backgroundColor: C.navy }]}>
        <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 4 }}>{greeting} ✈</Text>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.white, marginBottom: 4 }}>{name}</Text>
        <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>
          {profile.certsStudying?.length ? `Studying: ${(profile.certsStudying||[]).map(id => CERTS_STUDYING.find(c=>c.id===id)?.label).filter(Boolean).join(', ')}` : 'Set your study goal in Profile →'}
        </Text>
      </View>
      <Text style={[s.sectionTitle, { marginBottom: 12 }]}>Quick Actions</Text>
      <View style={s.quickGrid}>
        {quickActions.map(qa => (
          <TouchableOpacity key={qa.tab} onPress={() => setTab(qa.tab)} style={[s.quickTile, { borderColor: qa.color + '40' }]} activeOpacity={0.78}>
            <View style={[s.quickTileIcon, { backgroundColor: qa.color + '18' }]}>
              <Text style={{ fontSize: 24 }}>{qa.icon}</Text>
            </View>
            <Text style={[s.quickTileLabel, { color: qa.color }]}>{qa.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {!isPro && (
        <TouchableOpacity onPress={onShowPaywall} style={s.proUpsell} activeOpacity={0.85}>
          <Text style={{ fontSize: 20 }}>⭐</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.proUpsellTitle}>Upgrade to Pro — $10.99/mo</Text>
            <Text style={s.proUpsellBody}>Unlimited AI chat, all quizzes, full oral exam simulator, all scenarios, and more.</Text>
          </View>
          <Text style={{ color: C.white, fontSize: 18 }}>›</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

// ─── CHAT TAB ─────────────────────────────────────────────────────────────────
function ChatTab({ messages, loading, input, setInput, onSend, isPro, chatCount, onShowPaywall, profile }) {
  const flatRef = useRef(null);
  const SUGGESTED = [
    { icon:'📻', text:'Explain Class B airspace requirements', category:'Airspace' },
    { icon:'🛬', text:'Walk me through an ILS approach', category:'IFR' },
    { icon:'⚖️', text:'What is the IMSAFE checklist?', category:'Safety' },
    { icon:'📋', text:'ARROW — what documents do I need?', category:'Regs' },
  ];

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, loading]);

  const renderMsg = ({ item }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[s.msgRow, isUser && s.msgRowUser]}>
        {!isUser && (
          <View style={s.msgAvatar}>
            <Text style={{ fontSize: 14 }}>✈</Text>
          </View>
        )}
        <View style={[s.msgBubble, isUser ? s.msgBubbleUser : s.msgBubbleAI]}>
          <Text style={[s.msgText, { color: isUser ? C.white : C.text }]}>{item.content}</Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
      {messages.length === 0 ? (
        <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16, paddingBottom: 20 }}>
          <View style={s.chatEmptyHero}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>✈️</Text>
            <Text style={s.chatEmptyTitle}>Ask your AI aviation tutor</Text>
            <Text style={s.chatEmptyBody}>I'm tuned to your certificate level and study goals. Ask me anything — regulations, weather, procedures, maneuvers.</Text>
          </View>
          {!isPro && (
            <View style={s.chatLimit}>
              <Text style={s.chatLimitText}>{FREE_CHAT_LIMIT - chatCount} of {FREE_CHAT_LIMIT} free messages remaining</Text>
            </View>
          )}
          <Text style={[s.sectionTitle, { marginBottom: 10 }]}>Suggested Topics</Text>
          {SUGGESTED.map((s2, i) => (
            <TouchableOpacity key={i} onPress={() => onSend(s2.text)} style={s.suggestRow} activeOpacity={0.78}>
              <Text style={{ fontSize: 20 }}>{s2.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.suggestText}>{s2.text}</Text>
                <Text style={s.suggestCategory}>{s2.category}</Text>
              </View>
              <Text style={{ color: C.blue, fontSize: 16 }}>›</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <FlatList ref={flatRef} data={messages} renderItem={renderMsg} keyExtractor={(_,i)=>String(i)}
          contentContainerStyle={{ padding: 14, paddingBottom: 8 }}
          ListFooterComponent={loading ? (
            <View style={s.msgRow}>
              <View style={s.msgAvatar}><Text style={{ fontSize: 14 }}>✈</Text></View>
              <View style={[s.msgBubble, s.msgBubbleAI]}>
                <ActivityIndicator size="small" color={C.blue} />
              </View>
            </View>
          ) : null}
        />
      )}
      <View style={s.chatInputRow}>
        <TextInput style={s.chatInput} value={input} onChangeText={setInput} placeholder="Ask about airspace, procedures, regs…" placeholderTextColor={C.textLight} multiline returnKeyType="send" onSubmitEditing={() => onSend()} />
        <TouchableOpacity onPress={() => onSend()} style={[s.chatSend, { backgroundColor: input.trim() ? C.blue : C.border }]} activeOpacity={0.82} disabled={!input.trim() || loading}>
          <Text style={{ color: C.white, fontSize: 18 }}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── QUIZ TAB ─────────────────────────────────────────────────────────────────
function QuizTab({ isPro, onShowPaywall, quizCount, onQuizStart }) {
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);

  const q = QUIZ_Q[qIdx];

  const startQuiz = () => {
    if (!isPro && quizCount >= FREE_QUIZ_LIMIT) { onShowPaywall(); return; }
    onQuizStart();
    setStarted(true);
    setQIdx(0); setSelected(null); setScore(0); setDone(false);
  };

  const choose = (i) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.answer) setScore(sc => sc + 1);
  };

  const next = () => {
    if (qIdx < QUIZ_Q.length - 1) { setQIdx(qi => qi + 1); setSelected(null); }
    else setDone(true);
  };

  if (!started) return (
    <View style={[s.fill, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
      <Text style={{ fontSize: 48, marginBottom: 16 }}>🎯</Text>
      <Text style={[s.sectionTitle, { textAlign: 'center', marginBottom: 8 }]}>FAA Knowledge Quiz</Text>
      <Text style={[s.sectionSubtitle, { textAlign: 'center', marginBottom: 24 }]}>{QUIZ_Q.length} questions · Regulations, Airspace, Weather & more</Text>
      {!isPro && <Text style={{ color: C.textMuted, fontSize: 12, marginBottom: 16 }}>{FREE_QUIZ_LIMIT - quizCount} free quiz remaining today</Text>}
      <PrimaryButton label="Start Quiz →" onPress={startQuiz} style={{ minWidth: 200 }} />
    </View>
  );

  if (done) return (
    <View style={[s.fill, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
      <Text style={{ fontSize: 52, marginBottom: 12 }}>{score >= QUIZ_Q.length * 0.7 ? '🏆' : '📚'}</Text>
      <Text style={[s.sectionTitle, { textAlign: 'center' }]}>{score}/{QUIZ_Q.length} Correct</Text>
      <Text style={[s.sectionSubtitle, { textAlign: 'center', marginBottom: 24 }]}>{score >= QUIZ_Q.length * 0.7 ? 'Great work! Ready for the next level.' : 'Keep studying — you\'ll get there!'}</Text>
      <PrimaryButton label="Try Again" onPress={startQuiz} style={{ minWidth: 200 }} />
    </View>
  );

  return (
    <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16 }}>
      <View style={s.quizProgress}>
        <Text style={{ fontSize: 12, color: C.textMuted }}>Question {qIdx + 1} of {QUIZ_Q.length}</Text>
        <View style={{ flex: 1, height: 4, backgroundColor: C.border, borderRadius: 2, marginHorizontal: 10, overflow: 'hidden' }}>
          <View style={{ width: `${((qIdx) / QUIZ_Q.length) * 100}%`, height: '100%', backgroundColor: C.blue }} />
        </View>
        <Text style={{ fontSize: 12, color: C.blue, fontWeight: '700' }}>{score} pts</Text>
      </View>
      <View style={s.card}>
        <Text style={{ fontSize: 10, fontWeight: '700', color: C.textMuted, marginBottom: 8 }}>{q.category?.toUpperCase()} · {q.ref}</Text>
        <Text style={{ fontSize: 15, fontWeight: '700', color: C.navy, lineHeight: 22, marginBottom: 16 }}>{q.q}</Text>
        {q.options.map((opt, i) => {
          let bg = C.white, border = C.border, textCol = C.text;
          if (selected !== null) {
            if (i === q.answer) { bg = C.greenLight; border = C.green; textCol = C.green; }
            else if (i === selected && i !== q.answer) { bg = C.redLight; border = C.red; textCol = C.red; }
          }
          return (
            <TouchableOpacity key={i} onPress={() => choose(i)}
              style={[s.quizOption, { backgroundColor: bg, borderColor: border }]} activeOpacity={0.78}>
              <Text style={{ fontSize: 13, fontWeight: '500', color: textCol, lineHeight: 19 }}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
        {selected !== null && (
          <View style={{ marginTop: 8 }}>
            <Text style={{ fontSize: 12, color: selected === q.answer ? C.green : C.red, fontWeight: '700', marginBottom: 4 }}>
              {selected === q.answer ? '✓ Correct!' : `✗ Correct answer: ${q.options[q.answer]}`}
            </Text>
            <PrimaryButton label={qIdx < QUIZ_Q.length - 1 ? 'Next Question →' : 'See Results'} onPress={next} style={{ marginTop: 8 }} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

// ─── TOOLS TAB ────────────────────────────────────────────────────────────────
function ToolsTab({ isPro, onShowPaywall }) {
  const [tool, setTool] = useState(null);
  const [metarInput, setMetarInput] = useState('');
  const [metarResult, setMetarResult] = useState(null);
  const [xwind, setXwind] = useState({ runway: '', wind: '', speed: '' });

  const TOOLS = [
    { id:'metar', icon:'🌤️', label:'METAR Decoder', color:C.blue, desc:'Decode any METAR/TAF report' },
    { id:'crosswind', icon:'💨', label:'Crosswind Calculator', color:C.green, desc:'Headwind & crosswind components' },
    { id:'density', icon:'⛰️', label:'Density Altitude', color:C.amber, desc:'Performance planning tool' },
    { id:'wb', icon:'⚖️', label:'Weight & Balance', color:C.purple, desc:'Basic W&B calculator' },
  ];

  const decodeMetar = () => {
    const m = metarInput.trim().toUpperCase();
    if (!m) return;
    const windMatch = m.match(/(\d{3})(\d{2,3})(?:G(\d{2,3}))?KT/);
    const visMatch = m.match(/(\d+)\s?SM/);
    const cloudMatches = [...m.matchAll(/(FEW|SCT|BKN|OVC)(\d{3})/g)];
    const tempMatch = m.match(/(-?\d+)\/(-?\d+)/);
    const altimMatch = m.match(/A(\d{4})/);
    setMetarResult({
      wind: windMatch ? `${windMatch[1]}° at ${windMatch[2]} kt${windMatch[3] ? ` gusting ${windMatch[3]} kt` : ''}` : 'Not found',
      visibility: visMatch ? `${visMatch[1]} SM` : 'Not found',
      clouds: cloudMatches.length ? cloudMatches.map(c => `${c[1]} at ${parseInt(c[2]) * 100} ft`).join(', ') : 'Clear',
      temp: tempMatch ? `${tempMatch[1]}°C / Dewpoint ${tempMatch[2]}°C` : 'Not found',
      altimeter: altimMatch ? `${(parseInt(altimMatch[1]) / 100).toFixed(2)} inHg` : 'Not found',
    });
  };

  const calcXwind = () => {
    const rwy = parseFloat(xwind.runway) * 10;
    const wind = parseFloat(xwind.wind);
    const speed = parseFloat(xwind.speed);
    if (isNaN(rwy) || isNaN(wind) || isNaN(speed)) return null;
    const angle = Math.abs(wind - rwy) * (Math.PI / 180);
    return {
      headwind: Math.round(speed * Math.cos(angle)),
      crosswind: Math.round(speed * Math.sin(angle)),
    };
  };
  const xwResult = calcXwind();

  if (tool) {
    return (
      <View style={s.fill}>
        <View style={s.toolHeader}>
          <TouchableOpacity onPress={() => setTool(null)} style={s.backBtn}>
            <Text style={s.backBtnText}>← Tools</Text>
          </TouchableOpacity>
          <Text style={s.toolHeaderTitle}>{TOOLS.find(t=>t.id===tool)?.icon} {TOOLS.find(t=>t.id===tool)?.label}</Text>
        </View>
        <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16 }}>
          {tool === 'metar' && (
            <View>
              <Text style={s.inputLabel}>Paste a METAR string:</Text>
              <TextInput style={[s.input, { fontFamily: 'monospace', fontSize: 12 }]} value={metarInput} onChangeText={setMetarInput} placeholder="KBNA 011553Z 25012KT 10SM FEW035 BKN250 22/14 A2991" placeholderTextColor={C.textLight} autoCapitalize="characters" />
              <PrimaryButton label="Decode METAR" onPress={decodeMetar} style={{ marginTop: 12 }} />
              {metarResult && (
                <View style={[s.card, { marginTop: 16 }]}>
                  {Object.entries(metarResult).map(([k,v]) => (
                    <View key={k} style={{ flexDirection: 'row', marginBottom: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.border }}>
                      <Text style={{ fontSize: 10, fontWeight: '700', color: C.textLight, textTransform: 'uppercase', width: 90 }}>{k}</Text>
                      <Text style={{ flex: 1, fontSize: 13, fontWeight: '600', color: C.navy }}>{v}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
          {tool === 'crosswind' && (
            <View>
              <Text style={s.inputLabel}>Runway heading (e.g. 27 for Runway 27):</Text>
              <TextInput style={s.input} value={xwind.runway} onChangeText={v=>setXwind(x=>({...x,runway:v}))} keyboardType="numeric" placeholder="27" placeholderTextColor={C.textLight} />
              <Text style={[s.inputLabel, { marginTop: 12 }]}>Wind direction (degrees):</Text>
              <TextInput style={s.input} value={xwind.wind} onChangeText={v=>setXwind(x=>({...x,wind:v}))} keyboardType="numeric" placeholder="310" placeholderTextColor={C.textLight} />
              <Text style={[s.inputLabel, { marginTop: 12 }]}>Wind speed (knots):</Text>
              <TextInput style={s.input} value={xwind.speed} onChangeText={v=>setXwind(x=>({...x,speed:v}))} keyboardType="numeric" placeholder="15" placeholderTextColor={C.textLight} />
              {xwResult && (
                <View style={[s.card, { marginTop: 16, flexDirection: 'row', gap: 12 }]}>
                  <View style={{ flex: 1, alignItems: 'center', padding: 14, backgroundColor: C.greenLight, borderRadius: 12 }}>
                    <Text style={{ fontSize: 28, fontWeight: '800', color: C.green }}>{Math.abs(xwResult.headwind)}</Text>
                    <Text style={{ fontSize: 11, color: C.green, fontWeight: '600', marginTop: 2 }}>{xwResult.headwind >= 0 ? 'HEADWIND' : 'TAILWIND'} kts</Text>
                  </View>
                  <View style={{ flex: 1, alignItems: 'center', padding: 14, backgroundColor: C.amberLight, borderRadius: 12 }}>
                    <Text style={{ fontSize: 28, fontWeight: '800', color: C.amber }}>{Math.abs(xwResult.crosswind)}</Text>
                    <Text style={{ fontSize: 11, color: C.amber, fontWeight: '600', marginTop: 2 }}>CROSSWIND kts</Text>
                  </View>
                </View>
              )}
            </View>
          )}
          {(tool === 'density' || tool === 'wb') && (
            <InfoBanner icon="🚧" title="Coming Soon" body="This tool is under construction and will be available in the next update." />
          )}
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16 }}>
      <SectionHeader title="Pilot Tools" subtitle="Calculators & decoders for pre-flight planning" />
      {TOOLS.map(t => (
        <TouchableOpacity key={t.id} onPress={() => setTool(t.id)} style={[s.listRow, { marginBottom: 10 }]} activeOpacity={0.78}>
          <View style={[s.listRowIcon, { backgroundColor: t.color + '18', borderColor: t.color + '40' }]}>
            <Text style={{ fontSize: 24 }}>{t.icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.listRowTitle}>{t.label}</Text>
            <Text style={s.listRowDesc}>{t.desc}</Text>
          </View>
          <Text style={{ color: C.textMuted, fontSize: 18 }}>›</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// ─── AIRSPACE GUIDE TAB ───────────────────────────────────────────────────────
function AirspaceGuideTab({ onAsk }) {
  const [section, setSection] = useState('classes');
  const [expanded, setExpanded] = useState(null);
  const toggle = id => setExpanded(expanded === id ? null : id);

  const SECTIONS = [
    { id:'classes', label:'Classes', icon:'🏔️' },
    { id:'sua',     label:'Special Use', icon:'⚠️' },
    { id:'chart',   label:'Chart Reading', icon:'🗺️' },
  ];

  return (
    <View style={s.fill}>
      {/* Sub-nav */}
      <View style={s.subNavBar}>
        <View style={{ marginBottom: 10 }}>
          <Text style={s.tabTitle}>Airspace Guide</Text>
          <Text style={s.tabSubtitle}>Classes · Special Use · Chart Reading</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 2 }}>
          {SECTIONS.map(sec => (
            <TouchableOpacity key={sec.id} onPress={() => { setSection(sec.id); setExpanded(null); }}
              style={[s.subNavBtn, section === sec.id && s.subNavBtnActive]} activeOpacity={0.8}>
              <Text style={[s.subNavBtnText, section === sec.id && { color: C.white }]}>{sec.icon} {sec.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>

        {/* ── Classes ── */}
        {section === 'classes' && (
          <View>
            <InfoBanner icon="💡" title="Sectional Color Code"
              body="Solid blue = B · Solid magenta = C · Dashed blue = D · Dashed magenta = E surface · Magenta vignette = E at 700 AGL · No marking = G / E at 1,200 AGL" />
            <View style={{ height: 12 }} />
            {AIRSPACE_CLASSES.map((cls, i) => (
              <View key={cls.id} style={[s.expandCard, { borderColor: expanded === cls.id ? cls.color : C.border }]}>
                <TouchableOpacity onPress={() => toggle(cls.id)} style={s.expandCardHeader} activeOpacity={0.78}>
                  <View style={[s.airspaceClassBadge, { backgroundColor: cls.bg, borderColor: cls.color }]}>
                    <Text style={[s.airspaceClassLetter, { color: cls.color }]}>{cls.id}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.expandCardTitle}>{cls.name}</Text>
                    <Text style={s.expandCardSub}>{cls.altMin} → {cls.altMax}</Text>
                  </View>
                  <Text style={[s.expandChevron, { color: cls.color }]}>{expanded === cls.id ? '▲' : '▼'}</Text>
                </TouchableOpacity>
                {expanded === cls.id && (
                  <View style={[s.expandCardBody, { backgroundColor: cls.bg + '60' }]}>
                    <View style={[s.mnemonicBadge, { backgroundColor: cls.color }]}>
                      <Text style={s.mnemonicText}>🧠 {cls.mnemonic}</Text>
                    </View>
                    <View style={s.reqGrid}>
                      {[
                        { label:'Pilot Req.', value:cls.requirements.pilot },
                        { label:'Clearance', value:cls.requirements.clearance },
                        { label:'Communication', value:cls.requirements.communication },
                        { label:'Equipment', value:cls.requirements.aircraft },
                        { label:'Visibility', value:cls.requirements.visibility },
                        { label:'Cloud Sep.', value:cls.requirements.clouds },
                      ].map(row => (
                        <View key={row.label} style={s.reqCell}>
                          <Text style={s.reqCellLabel}>{row.label}</Text>
                          <Text style={s.reqCellValue}>{row.value}</Text>
                        </View>
                      ))}
                    </View>
                    {cls.speedLimit ? (
                      <View style={s.speedLimit}>
                        <Text style={{ color: C.gold, fontSize: 11, fontWeight: '700' }}>⚡ Speed Limit: {cls.speedLimit}</Text>
                      </View>
                    ) : null}
                    <Text style={s.factsHeader}>KEY FACTS</Text>
                    {cls.keyFacts.map((fact, j) => (
                      <View key={j} style={s.factRow}>
                        <Text style={[s.factBullet, { color: cls.color }]}>▸</Text>
                        <Text style={s.factText}>{fact}</Text>
                      </View>
                    ))}
                    <View style={s.chartNote}>
                      <Text style={s.chartNoteLabel}>ON THE SECTIONAL</Text>
                      <Text style={s.chartNoteText}>🗺️ {cls.color_on_chart}</Text>
                    </View>
                    <PrimaryButton label={`💬 Ask AI — Drill Class ${cls.id} →`}
                      onPress={() => onAsk && onAsk(`Explain Class ${cls.id} airspace in depth — requirements, equipment, VFR minimums, common mistakes, and key exam questions. Give me a memory trick.`)}
                      style={{ marginTop: 12, backgroundColor: cls.color }} />
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ── Special Use ── */}
        {section === 'sua' && (
          <View>
            <InfoBanner icon="🚨" title="TFR Violations = #1 Enforcement Action"
              body="Check 1800wxbrief.com, FAA NOTAM Search, or your EFB (ForeFlight, Garmin Pilot) for active TFRs before every flight — no exceptions."
              color={C.red} bg={C.redLight} />
            <View style={{ height: 12 }} />
            {SPECIAL_USE.map((sua, i) => (
              <View key={sua.id} style={[s.expandCard, { borderColor: expanded === sua.id ? sua.color : C.border }]}>
                <TouchableOpacity onPress={() => toggle(sua.id)} style={s.expandCardHeader} activeOpacity={0.78}>
                  <View style={[s.airspaceClassBadge, { backgroundColor: sua.bg, borderColor: sua.color }]}>
                    <Text style={{ fontSize: 22 }}>{sua.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.expandCardTitle}>{sua.name}</Text>
                    <Text style={[s.expandCardSub, { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }]}>{sua.code}</Text>
                  </View>
                  <Text style={[s.expandChevron, { color: sua.color }]}>{expanded === sua.id ? '▲' : '▼'}</Text>
                </TouchableOpacity>
                {expanded === sua.id && (
                  <View style={[s.expandCardBody, { backgroundColor: sua.bg + '60' }]}>
                    <Text style={s.suaDesc}>{sua.desc}</Text>
                    <View style={s.reqGrid}>
                      {[
                        { label:'Entry', value:sua.entry },
                        { label:'Examples', value:sua.examples },
                      ].map(row => (
                        <View key={row.label} style={[s.reqCell, { flex: 1 }]}>
                          <Text style={s.reqCellLabel}>{row.label}</Text>
                          <Text style={s.reqCellValue}>{row.value}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={s.factsHeader}>KEY FACTS</Text>
                    {sua.facts.map((fact, j) => (
                      <View key={j} style={s.factRow}>
                        <Text style={[s.factBullet, { color: sua.color }]}>▸</Text>
                        <Text style={s.factText}>{fact}</Text>
                      </View>
                    ))}
                    <PrimaryButton label={`💬 Ask AI about ${sua.name} →`}
                      onPress={() => onAsk && onAsk(`Explain ${sua.name} (${sua.code}) — entry rules, chart depiction, how to check if active, and key exam questions.`)}
                      style={{ marginTop: 12, backgroundColor: sua.color }} />
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ── Chart Reading ── */}
        {section === 'chart' && (
          <View>
            <View style={s.chartSectionHeader}>
              <View style={[s.chartSectionLine, { backgroundColor: C.blue }]} />
              <Text style={s.chartSectionTitle}>Airspace Colors on Sectionals</Text>
            </View>
            {CHART_READING.airspaceColors.map((item, i) => (
              <View key={i} style={[s.chartRow, { marginBottom: 8 }]}>
                <View style={s.chartSymbolBadge}>
                  <Text style={s.chartSymbolText}>{item.symbol}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.chartItemMeaning}>{item.meaning}</Text>
                  <Text style={s.chartItemDetail}>{item.detail}</Text>
                </View>
              </View>
            ))}

            <View style={[s.chartSectionHeader, { marginTop: 20 }]}>
              <View style={[s.chartSectionLine, { backgroundColor: C.purple }]} />
              <Text style={s.chartSectionTitle}>VFR Minimums Reference</Text>
            </View>
            <View style={[s.card, { overflow: 'hidden', marginBottom: 16 }]}>
              <View style={[s.vfrTableHeader, { backgroundColor: C.navy }]}>
                {['Airspace', 'Vis', 'Clouds'].map(h => (
                  <Text key={h} style={s.vfrTableHeaderText}>{h}</Text>
                ))}
              </View>
              {CHART_READING.vfrMins.map((row, i) => (
                <View key={i} style={[s.vfrTableRow, { backgroundColor: i % 2 === 0 ? C.white : C.bg }]}>
                  <Text style={s.vfrTableCls}>{row.cls}</Text>
                  <Text style={s.vfrTableVis}>{row.vis}</Text>
                  <Text style={s.vfrTableClouds}>{row.clouds}</Text>
                </View>
              ))}
            </View>
            <PrimaryButton label="💬 Ask AI: Full Sectional Walkthrough →"
              onPress={() => onAsk && onAsk('Give me a complete walkthrough of how to read an FAA VFR sectional chart — airspace colors, airport symbols, special use areas, and the most common things student pilots miss.')}
              style={{ backgroundColor: C.navy }} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── ATC TAB ──────────────────────────────────────────────────────────────────
function ATCTab({ isPro, onShowPaywall, onAsk }) {
  const [scIdx, setScIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const sc = ATC_SCENARIOS[scIdx];

  return (
    <View style={s.fill}>
      <View style={s.toolHeader}>
        <Text style={s.toolHeaderTitle}>📻 ATC Trainer</Text>
        <Text style={{ fontSize: 11, color: C.textMuted }}>{scIdx + 1} of {ATC_SCENARIOS.length}</Text>
      </View>
      <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16 }}>
        <View style={s.card}>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
            <View style={{ backgroundColor: C.amberLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: C.amber }}>{sc.phase}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 16, fontWeight: '700', color: C.navy, marginBottom: 8 }}>{sc.title}</Text>
          <Text style={{ fontSize: 12, color: C.textMid, lineHeight: 18, marginBottom: 14 }}>{sc.situation}</Text>
          <View style={{ backgroundColor: C.bg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: C.textMuted, marginBottom: 4 }}>ATC SAYS:</Text>
            <Text style={{ fontSize: 13, fontWeight: '600', color: C.navy, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }}>"{sc.atc_says}"</Text>
          </View>
          <Text style={{ fontSize: 11, color: C.textMuted, marginBottom: 8 }}>Template: {sc.pilot_template}</Text>
          {!submitted ? (
            <View>
              <TextInput style={[s.input, { minHeight: 80, textAlignVertical: 'top' }]} value={userInput} onChangeText={setUserInput} placeholder="Type your radio call here…" placeholderTextColor={C.textLight} multiline />
              <PrimaryButton label="Submit Radio Call" onPress={() => setSubmitted(true)} style={{ marginTop: 10 }} />
            </View>
          ) : (
            <View>
              <View style={{ backgroundColor: C.greenLight, borderRadius: 10, padding: 12, marginBottom: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: C.green, marginBottom: 6 }}>✓ Correct Response:</Text>
                <Text style={{ fontSize: 12, color: C.green, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }}>{sc.correct_response}</Text>
              </View>
              {sc.breakdown.map((b, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: C.blue, minWidth: 100 }}>{b.part}</Text>
                  <Text style={{ flex: 1, fontSize: 11, color: C.textMid }}>{b.why}</Text>
                </View>
              ))}
              <PrimaryButton label="Next Scenario →" onPress={() => { setScIdx(i => (i + 1) % ATC_SCENARIOS.length); setSubmitted(false); setUserInput(''); }} style={{ marginTop: 12 }} />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── PROFILE TAB ─────────────────────────────────────────────────────────────
function ProfileTab({ profile, setProfile, isPro, onShowPaywall }) {
  const [editing, setEditing] = useState(null);
  const [temp, setTemp] = useState('');

  const fields = [
    { key:'firstName', label:'First Name' },
    { key:'lastName', label:'Last Name' },
    { key:'hours', label:'Flight Hours' },
    { key:'aircraft', label:'Aircraft' },
  ];

  return (
    <ScrollView style={s.tabScroll} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={[s.card, { padding: 18, marginBottom: 16, backgroundColor: C.navy, alignItems: 'center' }]}>
        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
          <Text style={{ fontSize: 28 }}>✈️</Text>
        </View>
        <Text style={{ fontSize: 18, fontWeight: '800', color: C.white }}>{profile.firstName || 'Pilot'} {profile.lastName || ''}</Text>
        <Text style={{ fontSize: 12, color: 'rgba(255,255,255,.6)', marginTop: 2 }}>{profile.hours ? `${profile.hours} hours` : 'Update your hours in profile'}</Text>
        {isPro && <ProBadge />}
      </View>

      <SectionHeader title="Profile" subtitle="Your learning is personalized to these details" />
      {fields.map(field => (
        <View key={field.key} style={[s.card, { padding: 14, marginBottom: 10 }]}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: C.textLight, textTransform: 'uppercase', marginBottom: 4 }}>{field.label}</Text>
          {editing === field.key ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput style={[s.input, { flex: 1 }]} value={temp} onChangeText={setTemp} autoFocus />
              <TouchableOpacity onPress={() => { setProfile(p => ({ ...p, [field.key]: temp })); setEditing(null); }} style={[s.btnPrimary, { paddingHorizontal: 14 }]}>
                <Text style={s.btnPrimaryText}>Save</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => { setEditing(field.key); setTemp(profile[field.key] || ''); }} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 14, color: profile[field.key] ? C.text : C.textLight }}>{profile[field.key] || 'Tap to set'}</Text>
              <Text style={{ color: C.blue, fontSize: 13 }}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      {!isPro && (
        <TouchableOpacity onPress={onShowPaywall} style={s.proUpsell} activeOpacity={0.85}>
          <Text style={{ fontSize: 20 }}>⭐</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.proUpsellTitle}>Upgrade to Pro</Text>
            <Text style={s.proUpsellBody}>$10.99/mo · Unlimited everything</Text>
          </View>
          <Text style={{ color: C.white, fontSize: 18 }}>›</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

// ─── PAYWALL MODAL ────────────────────────────────────────────────────────────
function PaywallModal({ visible, reason, onClose, onUpgrade }) {
  const features = [
    '✈ Unlimited AI tutor messages',
    '🎯 All quizzes — unlimited daily',
    '🎓 Full AI DPE oral exam simulator',
    '📻 All ATC scenarios',
    '🗺️ Full airspace guide with AI drill',
    '🎲 Real-world scenario library',
    '🃏 AI-personalized flashcards',
    '📖 Complete reference library',
  ];
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.modalOverlay}>
        <View style={s.modalSheet}>
          <View style={s.modalHandle} />
          <Text style={s.modalTitle}>Upgrade to Pro ✈</Text>
          {reason ? <Text style={s.modalReason}>{reason}</Text> : null}
          <Text style={s.modalPrice}>$10.99 / month</Text>
          {features.map((f, i) => (
            <Text key={i} style={s.modalFeature}>{f}</Text>
          ))}
          <PrimaryButton label="Upgrade to Pro →" onPress={onUpgrade} style={{ marginTop: 18 }} />
          <SecondaryButton label="Maybe Later" onPress={onClose} style={{ marginTop: 10 }} />
        </View>
      </View>
    </Modal>
  );
}

// ─── NAV CONFIG ───────────────────────────────────────────────────────────────
const NAV_PRIMARY = [
  { id:'home',  icon:'🏠', label:'Home' },
  { id:'chat',  icon:'💬', label:'Chat' },
  { id:'atc',   icon:'📻', label:'ATC' },
  { id:'tools', icon:'🔧', label:'Tools' },
  { id:'more',  icon:'⋯',  label:'More' },
];

const NAV_MORE = [
  { id:'quiz',          icon:'🎯', label:'Quiz',          desc:'FAA written test prep' },
  { id:'airspace_guide',icon:'🗺️', label:'Airspace Guide',desc:'Classes, special use & chart reading' },
  { id:'profile',       icon:'👤', label:'Profile',       desc:'Your settings & progress' },
];

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });

  const [stage, setStage] = useState('loading');
  const [tab, setTabState] = useState('home');
  const [showMore, setShowMore] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallReason, setPaywallReason] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatCount, setChatCount] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [profile, setProfileState] = useState({
    firstName:'', lastName:'', email:'', hours:'', aircraft:'', certsHeld:[], certsStudying:[],
  });

  useEffect(() => {
    (async () => {
      const welcomed  = await loadData('pilotai_welcomed', false);
      const onboarded = await loadData('pilotai_onboarded', false);
      const savedPro  = await loadData('pilotai_is_pro', false);
      const savedProfile = await loadData('pilotai_profile', null);
      if (savedProfile) setProfileState(savedProfile);
      setIsPro(savedPro);
      if (!welcomed) setStage('welcome');
      else if (!onboarded) setStage('onboarding');
      else setStage('app');
    })();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded && stage !== 'loading') await SplashScreen.hideAsync();
  }, [fontsLoaded, stage]);

  if (!fontsLoaded || stage === 'loading') return null;

  const setProfile = (p) => {
    const val = typeof p === 'function' ? p(profile) : p;
    setProfileState(val);
    saveData('pilotai_profile', val);
  };

  const setTab = (id) => { setTabState(id); setShowMore(false); };
  const openPaywall = (reason = '') => { setPaywallReason(reason); setShowPaywall(true); };
  const handleUpgrade = () => { setIsPro(true); saveData('pilotai_is_pro', true); setShowPaywall(false); };

  async function sendMessage(text) {
    const txt = (text || input).trim();
    if (!txt || loading) return;
    if (!isPro && chatCount >= FREE_CHAT_LIMIT) { openPaywall("You've used your 5 free messages today."); return; }
    setInput(''); setTab('chat');
    const userMsg = { role: 'user', content: txt };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs); setLoading(true);
    if (!isPro) setChatCount(c => c + 1);
    const sysPrompt = buildSystemPrompt(profile);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 1200, system: sysPrompt, messages: newMsgs }),
      });
      const data = await res.json();
      const raw = data.content?.map(b => b.text || '').join('\n') || 'No response.';
      setMessages(prev => [...prev, { role: 'assistant', content: raw }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Connection error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  if (stage === 'welcome') {
    return (
      <View style={s.fill} onLayout={onLayoutRootView}>
        <WelcomeScreen onContinue={() => { saveData('pilotai_welcomed', true); setStage('onboarding'); }} />
      </View>
    );
  }

  if (stage === 'onboarding') {
    return (
      <View style={s.fill} onLayout={onLayoutRootView}>
        <Onboarding onComplete={data => { setProfile(data); saveData('pilotai_onboarded', true); setStage('app'); }} />
      </View>
    );
  }

  const isMoreTab = NAV_MORE.some(n => n.id === tab);

  return (
    <SafeAreaView style={[s.fill, { backgroundColor: C.bg }]} onLayout={onLayoutRootView}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <PaywallModal visible={showPaywall} reason={paywallReason} onClose={() => setShowPaywall(false)} onUpgrade={handleUpgrade} />

      {/* More drawer */}
      <Modal visible={showMore} transparent animationType="slide" onRequestClose={() => setShowMore(false)}>
        <TouchableOpacity style={s.moreOverlay} activeOpacity={1} onPress={() => setShowMore(false)}>
          <View style={s.moreSheet}>
            <View style={s.moreHandle} />
            <Text style={s.moreTitle}>MORE FEATURES</Text>
            <View style={s.moreGrid}>
              {NAV_MORE.map(item => (
                <TouchableOpacity key={item.id} onPress={() => setTab(item.id)}
                  style={[s.moreTile, tab === item.id && { borderColor: C.blue, backgroundColor: C.blueLight }]} activeOpacity={0.78}>
                  <Text style={{ fontSize: 24 }}>{item.icon}</Text>
                  <Text style={[s.moreTileLabel, tab === item.id && { color: C.blue }]}>{item.label}</Text>
                  <Text style={s.moreTileDesc}>{item.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Header */}
      <View style={s.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={s.headerLogo}><Text style={{ fontSize: 20 }}>✈</Text></View>
          <View>
            <Text style={s.headerAppName}>PilotAI</Text>
            <Text style={s.headerTagline}>AVIATION LEARNING</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {loading && <ActivityIndicator size="small" color={C.blue} />}
          {isPro
            ? <ProBadge />
            : <TouchableOpacity onPress={() => openPaywall()} style={s.proBtn} activeOpacity={0.82}>
                <Text style={s.proBtnText}>★ Pro $10.99/mo</Text>
              </TouchableOpacity>}
        </View>
      </View>

      {/* Content */}
      <View style={s.fill}>
        {tab === 'home'          && <HomeTab profile={profile} isPro={isPro} onAsk={sendMessage} setTab={setTab} onShowPaywall={() => openPaywall()} />}
        {tab === 'chat'          && <ChatTab messages={messages} loading={loading} input={input} setInput={setInput} onSend={sendMessage} isPro={isPro} chatCount={chatCount} onShowPaywall={() => openPaywall('Upgrade for unlimited AI assistance.')} profile={profile} />}
        {tab === 'quiz'          && <QuizTab isPro={isPro} onShowPaywall={openPaywall} quizCount={quizCount} onQuizStart={() => { if (!isPro) setQuizCount(c => c + 1); }} key="quiz" />}
        {tab === 'tools'         && <ToolsTab isPro={isPro} onShowPaywall={openPaywall} />}
        {tab === 'atc'           && <ATCTab isPro={isPro} onShowPaywall={openPaywall} onAsk={sendMessage} />}
        {tab === 'airspace_guide'&& <AirspaceGuideTab onAsk={sendMessage} />}
        {tab === 'profile'       && <ProfileTab isPro={isPro} onShowPaywall={() => openPaywall()} profile={profile} setProfile={setProfile} />}
      </View>

      {/* Bottom Nav */}
      <View style={s.bottomNav}>
        {NAV_PRIMARY.map(t => {
          const isActive = t.id === 'more' ? (showMore || isMoreTab) : tab === t.id;
          return (
            <TouchableOpacity key={t.id} onPress={() => t.id === 'more' ? setShowMore(m => !m) : setTab(t.id)}
              style={s.navItem} activeOpacity={0.7}>
              <Text style={[s.navIcon, { color: isActive ? C.blue : C.textLight }]}>{t.icon}</Text>
              <Text style={[s.navLabel, { color: isActive ? C.blue : C.textLight, fontWeight: isActive ? '700' : '400' }]}>{t.label}</Text>
              {isActive && <View style={s.navIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  fill:             { flex: 1 },
  card:             { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 14, padding: 14 },
  tabScroll:        { flex: 1 },
  sectionTitle:     { fontSize: 18, fontWeight: '700', color: C.navy },
  sectionSubtitle:  { fontSize: 12, color: C.textMuted, marginTop: 2 },
  tabTitle:         { fontSize: 18, fontWeight: '700', color: C.navy },
  tabSubtitle:      { fontSize: 11, color: C.textMuted },
  input:            { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: C.text },
  inputLabel:       { fontSize: 12, fontWeight: '600', color: C.textMid, marginBottom: 6 },
  btnPrimary:       { backgroundColor: C.blue, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center' },
  btnPrimaryText:   { color: C.white, fontSize: 14, fontWeight: '600' },
  btnSecondary:     { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingVertical: 11, paddingHorizontal: 20, alignItems: 'center' },
  btnSecondaryText: { color: C.navy, fontSize: 14, fontWeight: '500' },
  proBadge:         { backgroundColor: C.gold, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  proBadgeText:     { color: C.white, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  infoBanner:       { borderRadius: 12, padding: 12, flexDirection: 'row', gap: 10, borderWidth: 1, marginBottom: 4 },
  infoBannerTitle:  { fontSize: 12, fontWeight: '700', marginBottom: 3 },
  infoBannerBody:   { fontSize: 11, color: C.textMid, lineHeight: 17 },
  listRow:          { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  listRowIcon:      { width: 46, height: 46, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  listRowTitle:     { fontSize: 14, fontWeight: '700', color: C.navy },
  listRowDesc:      { fontSize: 11, color: C.textMuted, marginTop: 2 },
  checkRow:         { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkLabel:       { flex: 1, fontSize: 14, fontWeight: '500', color: C.text },
  // Welcome
  welcomeContainer: { flex: 1, padding: 28, paddingTop: 40, justifyContent: 'space-between' },
  welcomeLogoRow:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  welcomeLogoBox:   { width: 48, height: 48, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  welcomeAppName:   { fontSize: 24, fontWeight: '800', color: C.white },
  welcomeTagline:   { fontSize: 9, color: 'rgba(255,255,255,.5)', letterSpacing: 1 },
  welcomeSlide:     { flex: 1, justifyContent: 'center', paddingHorizontal: 8 },
  welcomeTitle:     { fontSize: 28, fontWeight: '800', color: C.white, textAlign: 'center', marginBottom: 12, lineHeight: 36 },
  welcomeBody:      { fontSize: 15, color: 'rgba(255,255,255,.75)', textAlign: 'center', lineHeight: 22 },
  welcomeDots:      { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginBottom: 24 },
  welcomeDot:       { height: 7, borderRadius: 4, backgroundColor: C.white },
  welcomeBtn:       { backgroundColor: C.blue, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
  welcomeBtnText:   { color: C.white, fontSize: 16, fontWeight: '700' },
  // Onboarding
  onboardingScroll: { padding: 20, paddingTop: 10 },
  onboardingProgress:{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 28 },
  onboardingDot:    { height: 4, borderRadius: 2 },
  onboardingTitle:  { fontSize: 22, fontWeight: '800', color: C.navy, marginBottom: 6 },
  onboardingSubtitle:{ fontSize: 13, color: C.textMuted, marginBottom: 24 },
  // Home
  quickGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  quickTile:        { width: (SW - 42) / 2, backgroundColor: C.white, borderWidth: 1, borderRadius: 14, padding: 14, alignItems: 'center', gap: 8 },
  quickTileIcon:    { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  quickTileLabel:   { fontSize: 12, fontWeight: '700', textAlign: 'center' },
  proUpsell:        { backgroundColor: C.navy, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  proUpsellTitle:   { fontSize: 14, fontWeight: '700', color: C.white, marginBottom: 2 },
  proUpsellBody:    { fontSize: 11, color: 'rgba(255,255,255,.65)' },
  // Chat
  chatEmptyHero:    { backgroundColor: C.blueLight, borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 20 },
  chatEmptyTitle:   { fontSize: 18, fontWeight: '700', color: C.navy, textAlign: 'center', marginBottom: 8 },
  chatEmptyBody:    { fontSize: 12, color: C.textMid, textAlign: 'center', lineHeight: 18 },
  chatLimit:        { backgroundColor: C.amberLight, borderRadius: 10, padding: 10, marginBottom: 16, alignItems: 'center' },
  chatLimitText:    { fontSize: 11, color: C.amber, fontWeight: '600' },
  suggestRow:       { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  suggestText:      { fontSize: 13, fontWeight: '500', color: C.navy },
  suggestCategory:  { fontSize: 10, color: C.textMuted, marginTop: 2 },
  msgRow:           { flexDirection: 'row', gap: 10, marginBottom: 14, alignItems: 'flex-end' },
  msgRowUser:       { flexDirection: 'row-reverse' },
  msgAvatar:        { width: 32, height: 32, borderRadius: 16, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  msgBubble:        { maxWidth: SW * 0.72, borderRadius: 16, padding: 12 },
  msgBubbleUser:    { backgroundColor: C.blue, borderBottomRightRadius: 4 },
  msgBubbleAI:      { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderBottomLeftRadius: 4 },
  msgText:          { fontSize: 14, lineHeight: 20 },
  chatInputRow:     { flexDirection: 'row', gap: 10, padding: 12, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border },
  chatInput:        { flex: 1, backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: C.text, maxHeight: 120 },
  chatSend:         { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  // Quiz
  quizProgress:     { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  quizOption:       { borderWidth: 1.5, borderRadius: 10, padding: 12, marginBottom: 8 },
  // Tools
  toolHeader:       { padding: 14, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toolHeaderTitle:  { fontSize: 15, fontWeight: '700', color: C.navy },
  backBtn:          { paddingRight: 12 },
  backBtnText:      { fontSize: 13, color: C.blue, fontWeight: '500' },
  // Airspace Guide
  subNavBar:        { padding: 14, paddingBottom: 0, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  subNavBtn:        { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: C.border, marginRight: 8, marginBottom: 12 },
  subNavBtnActive:  { backgroundColor: C.navy, borderColor: C.navy },
  subNavBtnText:    { fontSize: 12, fontWeight: '600', color: C.textMuted },
  expandCard:       { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 14, marginBottom: 10, overflow: 'hidden' },
  expandCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  expandCardTitle:  { fontSize: 14, fontWeight: '700', color: C.navy },
  expandCardSub:    { fontSize: 11, color: C.textMuted },
  expandChevron:    { fontSize: 14, fontWeight: '600' },
  expandCardBody:   { padding: 14, borderTopWidth: 1, borderTopColor: C.border + '60' },
  airspaceClassBadge:{ width: 46, height: 46, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  airspaceClassLetter:{ fontSize: 20, fontWeight: '900' },
  mnemonicBadge:    { borderRadius: 10, padding: 10, marginBottom: 12 },
  mnemonicText:     { color: C.white, fontSize: 12, fontWeight: '700' },
  reqGrid:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  reqCell:          { width: (SW - 60) / 2, backgroundColor: C.white, borderRadius: 10, padding: 10, borderWidth: 1, borderColor: C.border },
  reqCellLabel:     { fontSize: 9, fontWeight: '700', color: C.textLight, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  reqCellValue:     { fontSize: 11, fontWeight: '600', color: C.text, lineHeight: 15 },
  speedLimit:       { backgroundColor: C.amberLight, borderRadius: 10, padding: 10, marginBottom: 10 },
  factsHeader:      { fontSize: 10, fontWeight: '700', color: C.navy, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  factRow:          { flexDirection: 'row', gap: 8, marginBottom: 5, alignItems: 'flex-start' },
  factBullet:       { fontSize: 14, flexShrink: 0 },
  factText:         { flex: 1, fontSize: 11, color: C.textMid, lineHeight: 16 },
  chartNote:        { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 10, marginTop: 8 },
  chartNoteLabel:   { fontSize: 9, fontWeight: '700', color: C.textLight, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 },
  chartNoteText:    { fontSize: 11, color: C.textMid, lineHeight: 15 },
  suaDesc:          { fontSize: 12, color: C.textMid, lineHeight: 17, marginBottom: 12 },
  chartSectionHeader:{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  chartSectionLine: { width: 3, height: 16, borderRadius: 2 },
  chartSectionTitle:{ fontSize: 13, fontWeight: '700', color: C.navy },
  chartRow:         { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  chartSymbolBadge: { backgroundColor: C.blueLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, minWidth: 90, alignItems: 'center' },
  chartSymbolText:  { fontSize: 9, fontWeight: '700', color: C.blue, textAlign: 'center', lineHeight: 13 },
  chartItemMeaning: { fontSize: 12, fontWeight: '700', color: C.navy, marginBottom: 2 },
  chartItemDetail:  { fontSize: 11, color: C.textMuted, lineHeight: 15 },
  vfrTableHeader:   { flexDirection: 'row', padding: 10, gap: 4 },
  vfrTableHeaderText:{ flex: 1, fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,.7)', textTransform: 'uppercase' },
  vfrTableRow:      { flexDirection: 'row', padding: 10, borderTopWidth: 1, borderTopColor: C.border, gap: 4 },
  vfrTableCls:      { flex: 1.2, fontSize: 10, fontWeight: '600', color: C.navy, lineHeight: 14 },
  vfrTableVis:      { flex: 0.7, fontSize: 10, fontWeight: '700', color: C.green },
  vfrTableClouds:   { flex: 1.5, fontSize: 10, color: C.text, lineHeight: 14 },
  // Modal / More
  modalOverlay:     { flex: 1, backgroundColor: 'rgba(0,0,0,.45)', justifyContent: 'flex-end' },
  modalSheet:       { backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 24, paddingBottom: 40 },
  modalHandle:      { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 18 },
  modalTitle:       { fontSize: 20, fontWeight: '800', color: C.navy, textAlign: 'center', marginBottom: 6 },
  modalReason:      { fontSize: 12, color: C.textMuted, textAlign: 'center', marginBottom: 12 },
  modalPrice:       { fontSize: 26, fontWeight: '800', color: C.blue, textAlign: 'center', marginBottom: 16 },
  modalFeature:     { fontSize: 13, color: C.textMid, marginBottom: 6, lineHeight: 19 },
  moreOverlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,.4)', justifyContent: 'flex-end' },
  moreSheet:        { backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, paddingBottom: 34 },
  moreHandle:       { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  moreTitle:        { fontSize: 11, fontWeight: '700', color: C.textMuted, marginBottom: 10, letterSpacing: 0.5 },
  moreGrid:         { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  moreTile:         { width: (SW - 46) / 2, backgroundColor: C.bg, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 14, gap: 4 },
  moreTileLabel:    { fontSize: 13, fontWeight: '600', color: C.navy },
  moreTileDesc:     { fontSize: 10, color: C.textMuted },
  // Header / Nav
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  headerLogo:       { width: 36, height: 36, borderRadius: 9, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  headerAppName:    { fontSize: 16, fontWeight: '800', color: C.navy, letterSpacing: -0.3 },
  headerTagline:    { fontSize: 9, color: C.textLight, fontWeight: '500', letterSpacing: 0.5 },
  proBtn:           { backgroundColor: C.navy, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  proBtnText:       { color: C.white, fontSize: 11, fontWeight: '700' },
  bottomNav:        { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 0 : 8, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.white },
  navItem:          { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4, position: 'relative' },
  navIcon:          { fontSize: 20 },
  navLabel:         { fontSize: 9 },
  navIndicator:     { position: 'absolute', bottom: -2, width: 20, height: 2.5, borderRadius: 2, backgroundColor: C.blue },
});
