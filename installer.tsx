
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { db } from './services/database';
import { gemini } from './services/gemini';
import { User, GlobalSettings } from './types';

const Installer = () => {
  const [step, setStep] = useState<'welcome' | 'diagnostic' | 'config' | 'deploy' | 'ready'>('welcome');
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState({ api: 'scanning', storage: 'scanning', protocol: 'scanning' });

  const addLog = (m: string) => setLogs(prev => [...prev.slice(-10), `> ${m}`]);

  const runDiagnostics = async () => {
    setStep('diagnostic');
    addLog("Iniciando escaneo de infraestructura...");
    
    // Protocol Check
    const isHttps = window.location.protocol === 'https:';
    setStatus(s => ({ ...s, protocol: isHttps ? 'pass' : 'fail' }));
    addLog(isHttps ? "Conexión segura SSL validada." : "ALERTA: Sin HTTPS, el audio fallará.");
    await new Promise(r => setTimeout(r, 600));

    // Storage Check
    try {
      localStorage.setItem('test', '1');
      localStorage.removeItem('test');
      setStatus(s => ({ ...s, storage: 'pass' }));
      addLog("Persistencia LocalStorage: OK.");
    } catch {
      setStatus(s => ({ ...s, storage: 'fail' }));
      addLog("ERROR: Disco lleno o navegación privada.");
    }

    // AI Check
    addLog("Probando conexión con Google Cloud...");
    try {
      await gemini.chat("hola");
      setStatus(s => ({ ...s, api: 'pass' }));
      addLog("Nexus AI: Conectado satisfactoriamente.");
    } catch {
      setStatus(s => ({ ...s, api: 'fail' }));
      addLog("AVISO: API Key no detectada. Usando motor de respaldo.");
    }
    
    setTimeout(() => setStep('config'), 1500);
  };

  const startDeployment = async (password: string, name: string) => {
    setStep('deploy');
    addLog("Inyectando configuración maestra...");
    setProgress(20);

    await new Promise(r => setTimeout(r, 600));
    const master: User = {
      username: 'Ericklibra22',
      password: password,
      fullName: 'Erick Administrador',
      dni: '00000000',
      email: 'admin@nexus.pe',
      phone: '999999999',
      country: 'Perú',
      birthDate: '1990-01-01',
      balance: 50000.00,
      avatar: '👑',
      isMaster: true,
      registrationDate: Date.now(),
      verified: true
    };
    db.saveUser(master);
    setProgress(50);
    addLog("Cuenta 'Ericklibra22' creada con S/ 50,000.");

    const settings: GlobalSettings = {
      ...db.getSettings(),
      casinoName: name,
      maintenanceMode: false
    };
    db.saveSettings(settings);
    setProgress(80);
    addLog("Branding actualizado correctamente.");

    localStorage.setItem('nexus_installed', 'true');
    setProgress(100);
    addLog("DESPLIEGUE FINALIZADO.");
    setTimeout(() => setStep('ready'), 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-[50px] p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-zinc-800">
           <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {step === 'welcome' && (
          <div className="text-center space-y-8 py-6">
             <h1 className="text-4xl font-black italic uppercase italic">Nexus <span className="text-blue-500">Installer</span></h1>
             <p className="text-zinc-500">Este asistente configurará automáticamente el Bingo AI de Erick.</p>
             <button onClick={runDiagnostics} className="px-10 py-5 bg-white text-black font-black uppercase tracking-widest rounded-3xl hover:scale-105 transition-all">Empezar Instalación</button>
          </div>
        )}

        {step === 'diagnostic' && (
          <div className="space-y-6">
             <h2 className="text-xl font-black uppercase italic border-b border-zinc-800 pb-4">Diagnóstico Maestro</h2>
             <div className="grid grid-cols-3 gap-4">
                <DiagCard label="IA" status={status.api} />
                <DiagCard label="Disco" status={status.storage} />
                <DiagCard label="AWS SSL" status={status.protocol} />
             </div>
             <div className="bg-black p-4 rounded-2xl font-mono text-[9px] text-zinc-500 h-32 overflow-hidden">
                {logs.map((l, i) => <p key={i}>{l}</p>)}
             </div>
          </div>
        )}

        {step === 'config' && <ConfigForm onDeploy={startDeployment} />}

        {step === 'deploy' && (
          <div className="py-20 text-center space-y-6">
             <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-6" />
             <h2 className="text-2xl font-black italic uppercase">Configurando Infraestructura...</h2>
             <div className="max-w-xs mx-auto text-zinc-600 text-[10px] font-mono">{logs[logs.length-1]}</div>
          </div>
        )}

        {step === 'ready' && (
          <div className="text-center space-y-8 py-6">
             <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto text-green-500">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
             </div>
             <h2 className="text-4xl font-black italic uppercase">¡Todo Listo!</h2>
             <p className="text-zinc-500">La configuración se ha guardado físicamente en el servidor.</p>
             <button onClick={() => window.location.href = 'index.html'} className="px-10 py-5 bg-white text-black font-black uppercase tracking-widest rounded-3xl">Entrar al Bingo Ahora</button>
          </div>
        )}
      </div>
    </div>
  );
};

const DiagCard = ({ label, status }: any) => (
  <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 text-center">
    <p className="text-[10px] font-black text-zinc-600 uppercase mb-1">{label}</p>
    <div className={`text-xs font-bold uppercase ${status === 'pass' ? 'text-green-500' : status === 'fail' ? 'text-red-500' : 'text-blue-500 animate-pulse'}`}>
       {status === 'pass' ? 'Correcto' : status === 'fail' ? 'Error' : 'Escaneando'}
    </div>
  </div>
);

const ConfigForm = ({ onDeploy }: any) => {
  const [pass, setPass] = React.useState('');
  const [name, setName] = React.useState('Bingo Perú AI');
  return (
    <div className="space-y-6 animate-in fade-in">
       <h2 className="text-xl font-black uppercase italic">Paso Final: Credenciales</h2>
       <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black text-zinc-600 uppercase">Clave Maestro (Ericklibra22)</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Defina su clave secreta" className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all" />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black text-zinc-600 uppercase">Nombre del Casino</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all" />
          </div>
       </div>
       <button onClick={() => onDeploy(pass, name)} className="w-full py-5 bg-blue-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-600/20">Finalizar Instalación</button>
    </div>
  );
};

const rootEl = document.getElementById('installer-root');
if (rootEl) createRoot(rootEl).render(<Installer />);
