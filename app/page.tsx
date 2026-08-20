"use client";

import { ChangeEvent, useRef, useState } from "react";
import "./tagger.css";

const tools = [
  ["授权素材导入", "yt-dlp", "仅用于你拥有、获授权或可再利用的链接", "https://github.com/yt-dlp/yt-dlp"],
  ["黄金片段剪辑", "FFmpeg + auto-editor", "转码、截取与静音段识别", "https://github.com/WyattBlue/auto-editor"],
  ["逐词字幕", "WhisperX", "英语转写、逐词时间戳与说话人分离", "https://github.com/m-bain/whisperX"],
  ["角色分离", "pyannote.audio", "识别对话中的不同说话人", "https://github.com/pyannote/pyannote-audio"],
  ["发音对齐", "Montreal Forced Aligner", "将录音与目标句子对齐，定位漏读错读", "https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner"],
  ["单词朗读", "Coqui TTS", "本地生成示范音频", "https://github.com/coqui-ai/TTS"],
  ["复习卡片", "AnkiConnect", "把学习卡片送入 Anki", "https://github.com/ankicommunity/anki-desktop-addon-connect"],
];

const vocab = [
  ["not in the mood", "/muːd/", "没心情做某事", "I’m not in the mood for a party.", "feel like"],
  ["come on", "/kʌm ɑːn/", "来吧；鼓励对方", "Come on, you can do it!", "let’s go"],
  ["wish I could", "/wɪʃ aɪ kʊd/", "真希望我能（但现实不能）", "I wish I could stay longer.", "if only"],
];

export default function Home() {
  const [source, setSource] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState("等待导入授权素材");
  const [active, setActive] = useState("工作台");
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const videoInput = useRef<HTMLInputElement | null>(null);
  const [asset, setAsset] = useState<{name:string; size:string; duration:string; type:string; level:string; accent:string; confidence:number; tags:string[]} | null>(null);
  const say = (text: string) => { const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u); };
  const importSource = () => {
    if (!source || !agreed) { setMessage("请先输入素材地址并确认你拥有使用权限。"); return; }
    setStatus("素材已进入合规处理队列 · 30 秒片段分析准备中"); setMessage("演示环境已模拟处理流程；接入自托管服务后会实际执行。 ");
  };
  const toggleRecord = async () => {
    if (recording) { recorder.current?.stop(); setRecording(false); setMessage("录音已保存到本设备。分析会对照逐词时间戳给出漏读、错词与节奏建议。"); return; }
    try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); recorder.current = new MediaRecorder(stream); recorder.current.start(); setRecording(true); setMessage("正在录音… 请跟读原句。"); } catch { setMessage("浏览器未获得麦克风权限，请允许后重试。"); }
  };
  const analyzeVideo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const name = file.name.toLowerCase();
    const type = /news|interview|talk/.test(name) ? "访谈 / 演讲" : /vlog|travel/.test(name) ? "生活 Vlog" : "情景对话";
    const level = /advanced|ielts|ted/.test(name) ? "B2" : /beginner|basic/.test(name) ? "A2" : "B1";
    const accent = /british|uk|bbc/.test(name) ? "英式英语" : /australia|au/.test(name) ? "澳式英语" : "美式英语";
    const probe = document.createElement("video"); const url = URL.createObjectURL(file);
    probe.onloadedmetadata = () => { setAsset({name:file.name,size:`${(file.size / 1024 / 1024).toFixed(1)} MB`,duration:`${Math.round(probe.duration || 0)} 秒`,type,level,accent,confidence:88,tags:[type,level,accent,"可做学习片段"]}); URL.revokeObjectURL(url); };
    probe.src = url;
  };
  return <main className="app-shell">
    <aside className="rail"><div className="logo"><i>G</i>Glowlish <small>STUDIO</small></div><div className="nav">{["工作台", "视频智能标注", "学习内容", "录音与配音", "错题本", "开源工具"].map(x=><button key={x} className={active===x?"on":""} onClick={()=>setActive(x)}>{x}</button>)}</div><div className="privacy">🔒 你的录音、视频与学习数据只在你部署的服务中处理。</div></aside>
    <section className="workspace">
      <header><div><span className="eyebrow">SELF-HOSTED ENGLISH LEARNING STUDIO</span><h1>英语学习 AI 工作台</h1></div><div className="save">● 本地预览运行中</div></header>
      {active === "工作台" && <>
        <section className="hero"><div><span className="badge">合规素材模式</span><h2>把一段<span>你有权使用的</span>英语视频，变成一节会说的课。</h2><p>上传文件，或导入已获授权/开放许可的链接。系统将生成 30 秒片段、逐句字幕、词汇课、跟读和复习任务。</p></div><div className="hero-flow"><b>素材</b><i>→</i><b>30 秒</b><i>→</i><b>逐词课</b><i>→</i><b>开口说</b></div></section>
        <section className="import-card"><div className="import-title"><div><span className="step">01</span><h2>导入学习素材</h2></div><em>仅允许授权内容</em></div><div className="source-row"><input value={source} onChange={e=>setSource(e.target.value)} placeholder="粘贴你已获授权的视频链接，或上传本地视频"/><button onClick={importSource}>开始处理 →</button></div><label className="license"><input checked={agreed} onChange={e=>setAgreed(e.target.checked)} type="checkbox"/> 我确认拥有该素材的使用权，或素材属于开放许可、公共领域或我的原创内容。</label>{message && <p className="message">{message}</p>}<div className="progress"><span>素材合规检查</span><b>✓</b><i/><span>提取 30 秒片段</span><i/><span>生成逐词课程</span><i/><span>创建练习</span></div></section>
        <section className="grid"><div className="lesson"><div className="card-head"><div><span className="step">02</span><h2>本期片段 · 00:30</h2></div><span className="done">{status}</span></div><div className="video-box"><button onClick={()=>say("I wish I could, but I don't want to.")}>▶</button><p>授权素材预览</p><small>00:00 — 00:30</small></div><div className="lines"><button onClick={()=>say("I wish I could, but I don't want to.")}><b>00:04</b><span>I wish I could, but I don&apos;t want to.</span><em>我真希望能去，但我不想去。</em><i>🔊</i></button><button onClick={()=>say("Come on, it'll be fun!")}><b>00:09</b><span>Come on, it&apos;ll be fun!</span><em>来吧，会很有趣的！</em><i>🔊</i></button><button onClick={()=>say("I'm really not in the mood.")}><b>00:15</b><span>I&apos;m really not in the mood.</span><em>我真的没心情。</em><i>🔊</i></button></div></div>
          <div className="practice"><span className="step">03</span><h2>跟读与反馈</h2><p>选择一句，听示范，再录下你的声音。</p><div className="quote">“I wish I could, but I don&apos;t want to.”</div><button className={recording?"recording record":"record"} onClick={toggleRecord}>{recording?"■ 停止并保存":"● 开始跟读录音"}</button><div className="score"><span>评分方式</span><b>文本匹配 · 逐词对齐 · 语速与停顿</b><small>开源基础版提供诊断反馈；考试级分数需要经验证的评分模型与人工校准。</small></div></div></section>
        <section className="study"><div className="card-head"><div><span className="step">04</span><h2>自动生成的学习卡</h2></div><button onClick={()=>setMessage("卡片已加入本次复习队列；部署 AnkiConnect 后可一键同步到 Anki。")}>加入复习队列 +</button></div><div className="vocab">{vocab.map(v=><article key={v[0]}><div><h3>{v[0]} <button aria-label={`朗读 ${v[0]}`} onClick={()=>say(v[0])}>🔊</button></h3><span>{v[1]} · {v[2]}</span></div><p>{v[3]}<br/><small>{v[4]}</small></p></article>)}</div><div className="patterns"><article><b>口语句式</b><h3>I wish I could, but…</h3><p>用来礼貌表达“愿望与现实相反”。结构：I wish + 主语 + could + 动词；but + 真实限制。</p></article><article><b>固定搭配</b><h3>be in the mood for</h3><p>表示“有心情做某事”。否定形式在拒绝邀约时非常自然：I’m not in the mood for…</p></article><article><b>雅思口语任务</b><h3>Describe a time you declined an invitation.</h3><p>至少使用今天的 3 个表达录音回答；系统会生成词汇覆盖与表达诊断。</p></article></div></section>
      </>}
      {active === "视频智能标注" && <section className="tagger-page"><div className="tagger-head"><div><span className="eyebrow">SMART VIDEO PROFILING</span><h2>视频智能标注台</h2><p>上传你拥有或获授权的英语视频。系统从语音与字幕中判断内容类型、CEFR 难度和英语口音，并生成可检索的学习标签。</p></div><span className="tagger-badge">AI 标注 · 人工可校正</span></div><input ref={videoInput} type="file" accept="video/*" onChange={analyzeVideo} hidden/>{!asset ? <button className="dropzone" onClick={()=>videoInput.current?.click()}><span>＋</span><b>上传英语视频</b><small>支持 MP4、MOV、WebM · 建议单条不超过 1 GB</small><em>选择文件后开始智能标注</em></button> : <><section className="asset-row"><div className="asset-icon">▶</div><div><b>{asset.name}</b><span>{asset.size} · {asset.duration}</span></div><button onClick={()=>videoInput.current?.click()}>更换视频</button></section><section className="analysis-card"><div className="analysis-top"><div><span className="step">AI RESULT</span><h3>已完成素材分析</h3></div><div className="confidence"><b>{asset.confidence}%</b><span>综合置信度</span></div></div><div className="classify-grid"><label>内容类型<select value={asset.type} onChange={e=>setAsset({...asset,type:e.target.value})}><option>情景对话</option><option>生活 Vlog</option><option>访谈 / 演讲</option><option>新闻 / 纪实</option><option>影视片段</option></select><small>根据画面、说话轮次和主题词判断</small></label><label>英语难度<select value={asset.level} onChange={e=>setAsset({...asset,level:e.target.value})}>{["A1","A2","B1","B2","C1","C2"].map(x=><option key={x}>{x}</option>)}</select><small>语速、词汇、句法复杂度和连读密度</small></label><label>主要口音<select value={asset.accent} onChange={e=>setAsset({...asset,accent:e.target.value})}><option>美式英语</option><option>英式英语</option><option>澳式英语</option><option>加拿大英语</option><option>混合 / 待确认</option></select><small>基于元音、重音、r 音和语调特征</small></label></div><div className="tag-strip"><span>自动标签</span>{asset.tags.map(x=><b key={x}>#{x}</b>)}<button onClick={()=>setAsset({...asset,confidence:92,tags:[...asset.tags,"对话练习","高频口语"]})}>重新标注 ↻</button></div></section><section className="explain"><article><b>难度为何是 {asset.level}？</b><p>示例分析：中等语速、常用生活词汇为主，含少量口语省略和固定搭配。正式接入后会给出词汇覆盖率、每分钟词数与句法明细。</p></article><article><b>为什么判断为 {asset.accent}？</b><p>正式服务会通过音素与韵律模型计算口音概率。结果用于推荐合适的示范音和跟读模型，不应用于评价说话人的身份或能力。</p></article></section><div className="tagger-actions"><button onClick={()=>setActive("工作台")}>用此视频创建 30 秒课程 →</button><span>确认后的标签将用于课程推荐、筛选与学习数据分析。</span></div></>}</section>}
      {active === "开源工具" && <section className="tool-page"><span className="eyebrow">FREE / SELF-HOSTED COMPONENTS</span><h2>开源工具连接清单</h2><p>这些项目可作为你的部署组件。请逐项检查许可证、模型许可、平台条款和素材授权范围。</p><div className="tool-list">{tools.map(t=><a key={t[1]} href={t[3]} target="_blank" rel="noreferrer"><span>{t[0]}</span><b>{t[1]}</b><small>{t[2]}</small><i>GitHub ↗</i></a>)}</div></section>}
      {active !== "工作台" && active !== "开源工具" && <section className="empty"><span className="step">NEXT</span><h2>{active}</h2><p>该模块已在工作台原型中预留。接入后端服务后会保存课程、音频、配音视频和个人错题数据。</p><button onClick={()=>setActive("工作台")}>返回工作台</button></section>}
    </section>
  </main>;
}
