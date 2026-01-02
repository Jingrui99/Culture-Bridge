
import React, { useState, useCallback, useRef } from 'react';
import { Play, Square, Music, Globe, Loader2, Languages, Download, Send, ChevronRight, Users, Activity, AlertTriangle, Layers, BookOpen, Target, HelpCircle, XCircle } from 'lucide-react';
import { GeminiMusicService } from './geminiService';
import { MidiBuilder } from './midiUtils';
import { AppState, CultureType, StructuralProposition, GesturalTrace } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    lang: 'en',
    sourceCulture: CultureType.CHINESE,
    targetCulture: CultureType.WESTERN,
    userInput: '',
    isLoading: false,
    result: null,
    selectedProposalIndex: 0,
    isPlaying: false
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const geminiRef = useRef(new GeminiMusicService());
  const midiBuilderRef = useRef(new MidiBuilder());

  const t = {
    en: {
      title: 'CultureBridge Pro',
      subtitle: 'Epistemic Probe for Musical Misalignment',
      authors: 'Jingrui Han, Patrick Springford, Clinton Watkins',
      inputLabel: 'Musical Episteme Input',
      source: 'Source Knowledge System',
      target: 'Target Knowledge System',
      btnCompose: 'Initiate Epistemic Probe',
      btnPlaying: 'Stop Speculative Trace',
      btnPlay: 'Sonic Trace (Speculative)',
      btnMidi: 'Export Structural Sketch',
      transparency: 'Epistemic Transparency Dashboard',
      understood: 'Understood Elements',
      misunderstood: 'Ambiguity & Misunderstanding',
      refused: 'Cultural Refusal',
      humanQuestions: 'Positioning Questions for the Human Composer',
      placeholder: 'e.g., The heterophonic interplay of a Qin melody, where individual ornamentation is an act of ethical alignment...',
      waitMsg: 'Establish an epistemic probe by describing a musical context.',
      loadingMsg: 'Analyzing limits of understanding...',
      disclaimer: 'Warning: This system is designed to expose its own failures. The generated sound is not music, but a diagnostic sonification.',
      proposalsLabel: 'Structural Propositions (Negotiated Sketches)',
    },
    zh: {
      title: '文化之桥 Pro',
      subtitle: '音乐认知错位探针',
      authors: '韩静睿 (Jingrui Han), Patrick Springford, Clinton Watkins',
      inputLabel: '音乐认识论输入',
      source: '来源知识系统',
      target: '目标知识系统',
      btnCompose: '启动认识论探针',
      btnPlaying: '停止推测探针',
      btnPlay: '声学探针 (推测性)',
      btnMidi: '导出结构草案',
      transparency: '认识论透明度仪表盘',
      understood: '已知元素',
      misunderstood: '歧义与误解',
      refused: '文化拒绝',
      humanQuestions: '供作曲家思考的立场问题',
      placeholder: '例如：古琴旋律的异声复调互动，其中个人的装饰音是一种伦理对齐行为...',
      waitMsg: '通过描述音乐语境建立认识论探针。',
      loadingMsg: '正在分析认知边界...',
      disclaimer: '警告：本系统旨在暴露其自身的失败。生成的声学探针并非音乐，而是诊断性的声化处理。',
      proposalsLabel: '结构命题 (协商草案)',
    }
  }[state.lang];

  const cultures = [
    { id: CultureType.CHINESE, label: state.lang === 'en' ? 'Sizhu / Chinese Traditional' : '丝竹乐系统' },
    { id: CultureType.WESTERN, label: state.lang === 'en' ? 'Western Scholarly Tradition' : '西方学术传统' },
    { id: CultureType.INDIAN, label: state.lang === 'en' ? 'Indian Raga Episteme' : '拉格知识体系' },
    { id: CultureType.JAZZ, label: state.lang === 'en' ? 'Jazz Improvisational Logic' : '爵士即兴逻辑' },
    { id: CultureType.MIDDLE_EASTERN, label: state.lang === 'en' ? 'Maqam Knowledge System' : '木卡姆知识体系' }
  ];

  const noteToFreq = (note: string) => {
    const noteMap: any = { 'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11 };
    const match = note.match(/([A-G][#b]?)(\d)/);
    if (!match) return 440;
    const name = match[1];
    const octave = parseInt(match[2]);
    const semitones = noteMap[name] + (octave - 4) * 12;
    return 440 * Math.pow(2, semitones / 12);
  };

  const playProposition = useCallback(async () => {
    if (state.isPlaying) {
      if (audioCtxRef.current) audioCtxRef.current.close();
      setState(s => ({ ...s, isPlaying: false }));
      return;
    }

    if (!state.result) return;
    const proposal = state.result.proposals[state.selectedProposalIndex];
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    setState(s => ({ ...s, isPlaying: true }));

    const secPerBeat = 60 / proposal.tempo;

    // Epistemic Sonification Logic:
    // Stable -> Sine (Clear)
    // Ambiguous -> Triangle + FM (Unstable)
    // Conflicted -> Sawtooth + High Pass (Aggressive)
    // Refused -> Silence or Noise Burst
    const playTrace = (freq: number, start: number, duration: number, vol: number, stateType: GesturalTrace['epistemic_state']) => {
      if (stateType === 'refused') return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      if (stateType === 'stable') {
        osc.type = 'sine';
      } else if (stateType === 'ambiguous') {
        osc.type = 'triangle';
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        mod.frequency.value = 5;
        modGain.gain.value = 10;
        mod.connect(modGain);
        modGain.connect(osc.detune);
        mod.start(start);
        mod.stop(start + duration);
      } else if (stateType === 'conflicted') {
        osc.type = 'sawtooth';
      }

      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(vol * 0.1, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    proposal.structuralTraces.forEach(t => {
      playTrace(noteToFreq(t.pitch), ctx.currentTime + t.time * secPerBeat, t.duration * secPerBeat, t.intensity, t.epistemic_state);
    });

    proposal.temporalAnchors.forEach(a => {
      a.pitches.forEach(p => {
        playTrace(noteToFreq(p), ctx.currentTime + a.time * secPerBeat, a.duration * secPerBeat, 0.2, proposal.epistemic_state);
      });
    });

    const maxTime = Math.max(
      ...proposal.structuralTraces.map(t => t.time + t.duration),
      ...proposal.temporalAnchors.map(a => a.time + a.duration)
    );
    
    setTimeout(() => {
      setState(s => ({ ...s, isPlaying: false }));
      if (ctx.state !== 'closed') ctx.close();
    }, maxTime * secPerBeat * 1000 + 500);
  }, [state.result, state.selectedProposalIndex, state.isPlaying]);

  const handleProbe = async () => {
    if (!state.userInput.trim()) return;
    setState(s => ({ ...s, isLoading: true, result: null }));
    try {
      const result = await geminiRef.current.negotiateDialogue(
        state.userInput,
        state.sourceCulture,
        state.targetCulture,
        state.lang
      );
      setState(s => ({ ...s, isLoading: false, result, selectedProposalIndex: 0 }));
    } catch (err) {
      console.error(err);
      setState(s => ({ ...s, isLoading: false }));
    }
  };

  const handleMidiExport = () => {
    if (!state.result) return;
    const prop = state.result.proposals[state.selectedProposalIndex];
    const melody = prop.structuralTraces.map(t => ({ note: t.pitch, duration: t.duration, time: t.time, velocity: t.intensity }));
    const chords = prop.temporalAnchors.map(a => ({ notes: a.pitches, duration: a.duration, time: a.time }));
    const blob = midiBuilderRef.current.createMidiBlob(melody, chords, prop.tempo);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Probe_Proposition_${prop.id}.mid`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 max-w-[1400px] mx-auto space-y-16 selection:bg-rose-500/20">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b border-slate-900 pb-12">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <h1 className="text-4xl md:text-5xl font-serif font-black tracking-tighter text-slate-100 italic">
              {t.title}
            </h1>
            <span className="text-[10px] px-3 py-1 rounded bg-slate-900 border border-slate-800 text-rose-500 font-black uppercase tracking-widest">EPISTEMIC PROBE</span>
          </div>
          <p className="text-slate-400 font-medium tracking-tight border-l-2 border-rose-600 pl-4 py-1">{t.subtitle}</p>
          <div className="flex flex-wrap gap-x-8 text-[11px] font-bold text-slate-600 uppercase tracking-widest">
            <span className="flex items-center gap-2 text-slate-400"><Users className="w-3.5 h-3.5" /> {t.authors}</span>
            <span>AUT UNIVERSITY</span>
          </div>
        </div>
        <button 
          onClick={() => setState(s => ({ ...s, lang: s.lang === 'en' ? 'zh' : 'en' }))}
          className="px-6 py-2 bg-slate-950 border border-slate-800 rounded-lg text-[10px] font-black uppercase tracking-widest hover:border-rose-900 transition-all flex items-center gap-3 text-slate-400"
        >
          <Languages className="w-4 h-4" />
          {state.lang === 'en' ? 'ZH-CN' : 'EN-US'}
        </button>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Input Interface */}
        <section className="lg:col-span-5 space-y-10">
          <div className="bg-slate-900/10 p-10 rounded-[3rem] border border-slate-900/50 space-y-10">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 flex items-center gap-4">
              <Activity className="w-4 h-4" />
              {t.inputLabel}
            </h2>
            
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-3">
                  <label className="text-[9px] uppercase tracking-[0.2em] text-slate-600 font-black">{t.source}</label>
                  <select 
                    value={state.sourceCulture}
                    onChange={(e) => setState(s => ({ ...s, sourceCulture: e.target.value as CultureType }))}
                    className="w-full bg-slate-950 rounded-xl p-4 border border-slate-900 focus:border-rose-900 transition-all outline-none text-xs font-bold appearance-none text-slate-300"
                  >
                    {cultures.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] uppercase tracking-[0.2em] text-slate-600 font-black">{t.target}</label>
                  <select 
                    value={state.targetCulture}
                    onChange={(e) => setState(s => ({ ...s, targetCulture: e.target.value as CultureType }))}
                    className="w-full bg-slate-950 rounded-xl p-4 border border-slate-900 focus:border-indigo-900 transition-all outline-none text-xs font-bold appearance-none text-slate-300"
                  >
                    {cultures.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
              </div>

              <textarea 
                value={state.userInput}
                onChange={(e) => setState(s => ({ ...s, userInput: e.target.value }))}
                placeholder={t.placeholder}
                className="w-full h-48 bg-slate-950 rounded-[2.5rem] p-8 border border-slate-900 focus:border-rose-800 transition-all outline-none resize-none text-sm leading-relaxed shadow-inner font-medium text-slate-200"
              />

              <button 
                onClick={handleProbe}
                disabled={state.isLoading || !state.userInput}
                className="w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] transition-all bg-rose-700 hover:bg-rose-600 active:scale-95 disabled:opacity-10 flex items-center justify-center gap-4 text-xs shadow-2xl shadow-rose-900/10 text-white"
              >
                {state.isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
                {state.isLoading ? t.loadingMsg : t.btnCompose}
              </button>
            </div>
          </div>

          <div className="p-8 border border-rose-900/20 rounded-[2rem] space-y-4 bg-rose-950/5">
             <div className="flex items-center gap-3 text-rose-800">
               <AlertTriangle className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase tracking-widest italic">Safety & Responsibility</span>
             </div>
             <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
               {t.disclaimer}
             </p>
          </div>
        </section>

        {/* Epistemic Transparency Dashboard */}
        <section className="lg:col-span-7 space-y-12">
          {state.result ? (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-10 duration-1000">
              
              <div className="bg-slate-950 p-10 rounded-[3rem] border border-slate-900 space-y-10">
                <h3 className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-3">
                  <Layers className="w-4 h-4" /> {t.transparency}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Understood */}
                  <div className="space-y-4">
                    <h4 className="text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                      <ChevronRight className="w-3 h-3" /> {t.understood}
                    </h4>
                    {state.result.transparency.understood.map((u, i) => (
                      <div key={i} className="bg-slate-900/20 p-4 rounded-xl border border-emerald-900/10">
                        <p className="text-xs font-bold text-slate-200">{u.element}</p>
                        <p className="text-[10px] text-slate-500 mt-1">{u.reason}</p>
                      </div>
                    ))}
                  </div>

                  {/* Misunderstood */}
                  <div className="space-y-4">
                    <h4 className="text-[9px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-2">
                      <HelpCircle className="w-4 h-4" /> {t.misunderstood}
                    </h4>
                    {state.result.transparency.misunderstood.map((m, i) => (
                      <div key={i} className="bg-slate-900/20 p-4 rounded-xl border border-amber-900/10">
                        <p className="text-xs font-bold text-slate-200">{m.element}</p>
                        <p className="text-[10px] text-amber-500/80 mt-1 italic">{m.source_of_confusion}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-900">
                  {/* Refused */}
                  <div className="space-y-4">
                    <h4 className="text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                      <XCircle className="w-4 h-4" /> {t.refused}
                    </h4>
                    {state.result.transparency.refused.map((r, i) => (
                      <div key={i} className="bg-rose-950/5 p-4 rounded-xl border border-rose-900/20">
                        <p className="text-xs font-bold text-rose-200">{r.element}</p>
                        <p className="text-[10px] text-slate-500 mt-1">{r.reason_for_refusal}</p>
                      </div>
                    ))}
                  </div>

                  {/* Human Questions */}
                  <div className="space-y-4">
                    <h4 className="text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <Users className="w-4 h-4" /> {t.humanQuestions}
                    </h4>
                    <div className="space-y-3">
                      {state.result.transparency.questions_for_humans.map((q, i) => (
                        <p key={i} className="text-xs font-medium text-slate-400 leading-relaxed pl-4 border-l border-indigo-900/40">
                          {q}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Proposals Tabs */}
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.proposalsLabel}</h3>
                  <div className="flex gap-2">
                    {state.result.proposals.map((p, i) => (
                      <button 
                        key={p.id}
                        onClick={() => setState(s => ({ ...s, selectedProposalIndex: i, isPlaying: false }))}
                        className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${state.selectedProposalIndex === i ? 'bg-rose-600 text-white' : 'bg-slate-900 text-slate-600 hover:text-slate-400'}`}
                      >
                        Proposition {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Proposal Detail */}
                <div className="bg-slate-900/10 rounded-[3rem] border border-slate-800/40 p-10 space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-6">
                    <div className="space-y-1">
                      <h4 className="text-3xl font-serif font-black italic text-slate-200">{state.result.proposals[state.selectedProposalIndex].label}</h4>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                        {state.result.proposals[state.selectedProposalIndex].key} • 
                        {state.result.proposals[state.selectedProposalIndex].tempo} BPM • 
                        <span className="ml-2 text-rose-500">{state.result.proposals[state.selectedProposalIndex].epistemic_state} state</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={playProposition}
                        className={`flex items-center gap-3 px-8 py-5 rounded-3xl font-black uppercase tracking-widest text-[10px] transition-all shadow-2xl ${state.isPlaying ? 'bg-amber-600 shadow-amber-900/20' : 'bg-slate-800 shadow-slate-900/20'} hover:scale-105`}
                      >
                        {state.isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Activity className="w-3.5 h-3.5 fill-current" />}
                        {state.isPlaying ? t.btnPlaying : t.btnPlay}
                      </button>
                      <button 
                        onClick={handleMidiExport}
                        className="p-5 rounded-3xl bg-slate-950 border border-slate-900 hover:border-slate-700 transition-all text-slate-400"
                        title={t.btnMidi}
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-400 leading-relaxed font-medium italic border-l-2 border-slate-800 pl-6">
                    {state.result.proposals[state.selectedProposalIndex].description}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-slate-950/20 rounded-[4rem] border-2 border-dashed border-slate-900/50 p-20 text-center group">
              <div className="relative mb-12 opacity-20 group-hover:opacity-100 transition-all duration-1000 grayscale group-hover:grayscale-0">
                <Target className="w-32 h-32 text-slate-800 group-hover:text-rose-900 group-hover:scale-110 transition-all duration-700" />
              </div>
              <h3 className="text-2xl font-serif font-black italic text-slate-800 mb-2">{t.waitMsg}</h3>
              <p className="text-[9px] text-slate-900 font-black uppercase tracking-[0.5em] mt-6">ALGORITHMIC EPISTEMOLOGY RESEARCH</p>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="pt-24 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-10 text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">
        <div className="flex gap-16">
          <span>{t.authors}</span>
          <span>AUT UNIVERSITY</span>
        </div>
        <div className="flex items-center gap-10">
          <span className="flex items-center gap-2 text-slate-800">CULTURE BRIDGE v4 PRO</span>
          <span className="text-rose-900/40 font-black">EPISTEMIC MISALIGNMENT STUDIES</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
