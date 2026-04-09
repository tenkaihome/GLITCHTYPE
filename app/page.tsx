"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UploadCloud, Copy, Download, Terminal, Coffee, X, Image as ImageIcon } from 'lucide-react';
import QRCode from 'react-qr-code';

export default function GlitchType() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [density, setDensity] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(1);
  const [charSet, setCharSet] = useState<string>('$&@!#*+=-_. ');
  const [asciiArt, setAsciiArt] = useState<string>('');
  const colors = ['#22c55e', '#86efac', '#facc15', '#f87171', '#ffffff'];
  const [activeColor, setActiveColor] = useState<string>(colors[0]);
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const DONATE_URL = "https://buymeacoffee.com/0xejebduoo";

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => { if (ev.target?.result) setImageSrc(ev.target.result as string); };
      reader.readAsDataURL(file);
    }
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => { if (ev.target?.result) setImageSrc(ev.target.result as string); };
      reader.readAsDataURL(file);
    }
  };
  const generateASCII = useCallback((src: string, d: number, c: number, chars: string) => {
    const img = new Image(); img.src = src;
    img.onload = () => {
      const canvas = canvasRef.current; if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true }); if (!ctx) return;
      const width = Math.max(10, d);
      const height = Math.floor((img.height / img.width) * width * 0.61);
      canvas.width = width; canvas.height = Math.max(1, height);
      ctx.drawImage(img, 0, 0, width, height);
      const { data } = ctx.getImageData(0, 0, width, height);
      let ascii = '';
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const o = (y * width + x) * 4;
          let v = data[o]*0.299 + data[o+1]*0.587 + data[o+2]*0.114;
          v = Math.max(0, Math.min(255, (v-128)*c+128));
          const norm = (255-v)/255;
          let ci = Math.floor(norm * chars.length);
          if (ci >= chars.length) ci = chars.length-1;
          ascii += chars.length === 0 ? ' ' : chars[ci];
        }
        ascii += '\n';
      }
      setAsciiArt(ascii);
    };
  }, []);
  useEffect(() => { if (imageSrc) generateASCII(imageSrc, density, contrast, charSet); }, [imageSrc, density, contrast, charSet, generateASCII]);
  const copyToClipboard = () => { if (asciiArt) { navigator.clipboard.writeText(asciiArt); alert('Copied!'); } };
  const downloadFile = () => {
    if (!asciiArt) return;
    const blob = new Blob([asciiArt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'glitchtype.txt'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="app-root">
      <nav className="navbar">
        <div className="nav-logo">
          <Terminal size={22} className="nav-icon" />
          <span className="nav-name">GLITCH<span>TYPE</span></span>
        </div>
        <div className="nav-center">
          <span className="nav-status blink">● LIVE</span>
          <span className="nav-ver">v3.0.0</span>
        </div>
        <button className="coffee-btn" onClick={() => setIsDonateOpen(true)}><Coffee size={15} /> Buy me a coffee</button>
      </nav>

      <div className="layout">
        <div className="left-rail">
          <div className="rail-group">
            <label className="rail-label">INPUT</label>
            <div className={`upload-box ${imageSrc ? 'active' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" hidden />
              {imageSrc ? <><ImageIcon size={26} /><span>FILE LOADED</span></> : <><UploadCloud size={26} /><span>DROP / CLICK</span></>}
            </div>
          </div>
          <div className="rail-group">
            <label className="rail-label">DENSITY — <em>{density}px</em></label>
            <input type="range" min="20" max="300" value={density} onChange={e => setDensity(Number(e.target.value))} />
          </div>
          <div className="rail-group">
            <label className="rail-label">CONTRAST — <em>{contrast.toFixed(1)}x</em></label>
            <input type="range" min="0.1" max="3.0" step="0.1" value={contrast} onChange={e => setContrast(Number(e.target.value))} />
          </div>
          <div className="rail-group">
            <label className="rail-label">CHARSET</label>
            <input type="text" className="char-input" value={charSet} onChange={e => setCharSet(e.target.value)} />
          </div>
          <div className="rail-actions">
            <button className="rb" onClick={copyToClipboard} disabled={!imageSrc}><Copy size={14} /> COPY</button>
            <button className="rb" onClick={downloadFile} disabled={!imageSrc}><Download size={14} /> SAVE</button>
          </div>
          <div className="terminal-tip">
            <span>root@glitch:~$</span>
            <p>Use <code>$&@!#</code> for a gritty terminal look. Push contrast up for drama.</p>
          </div>
        </div>

        <div className="render-zone">
          <div className="rz-header">
            <span className="rz-path">~/output/render.txt</span>
            <div className="color-row">
              {colors.map(c => <div key={c} className={`csw ${c===activeColor?'on':''}`} style={{background:c}} onClick={()=>setActiveColor(c)} />)}
            </div>
          </div>
          <div className="rz-body">
            <pre className="glitch-output" style={{color: activeColor}}>{asciiArt || '> awaiting input...\n> upload image to begin render'}</pre>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} hidden />

      <div className={`overlay ${isDonateOpen ? 'show' : ''}`} onClick={() => setIsDonateOpen(false)}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <button className="close-btn" onClick={() => setIsDonateOpen(false)}><X size={18} /></button>
          <Coffee size={36} color="var(--accent)" />
          <h2>Buy me a coffee</h2>
          <p>Support GLITCHTYPE</p>
          <div className="qr-wrap"><QRCode value={DONATE_URL} size={140} level="M" /></div>
          <a href={DONATE_URL} target="_blank" rel="noopener noreferrer">{DONATE_URL}</a>
        </div>
      </div>
    </div>
  );
}
