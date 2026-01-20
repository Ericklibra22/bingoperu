
import React, { useState, useEffect } from 'react';
import { db } from '../services/database';
import { gemini } from '../services/gemini';
import { User, GlobalSettings } from '../types';

interface InstallerProps {
  onComplete: () => void;
}

const Installer: React.FC<InstallerProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [audioTested, setAudioTested] = useState(false);
  const [apiKeyValid, setApiKeyValid] = useState<boolean | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);
  
  const [adminData, setAdminData] = useState({
    username: 'Ericklibra22',
    password: '',
    fullName: '',
    dni: '',
    email: '',
    phone: '',
    country: 'Perú',
    birthDate: ''
  });

  const [casinoData, setCasinoData] = useState({
    name: 'Bingo Perú AI',
    theme: 'red' as 'red' | 'gold' | 'purple'
  });

  useEffect(() => {
    const checkServer = async () => {
      try {
        const test = await gemini.chat("hola");
        if (test.text) {
          setApiKeyValid(true);
          setCloudError(null);
        } else {
          setApiKeyValid(false);
          setCloudError("La API respondió vacío. Revisa cuotas en Google Cloud.");
        }
      } catch (e: any) {
        setApiKeyValid(false);
        setCloudError(e.message || "Error de conexión con el motor de IA.");
      }
    };
    checkServer();
  }, []);

  const isHttps = window.location.protocol === 'https:';

  const testAudio = async () => {
    try {
      await gemini.playBingoAudio(Math.floor(Math.random() * 75) + 1);
      setAudioTested(true);
    } catch (e) {
      alert("Error de Audio: En AWS, el SSL (HTTPS) es obligatorio para que el navegador permita reproducir el sonido de la IA.");
    }
  };

  const handleAdminChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setAdminData({ ...adminData, [e.target.name]: e.target.value });
  };

  const finalizeInstallation = () => {
    if (!adminData.password || adminData.password.length < 6) {
      alert("La contraseña maestra debe ser robusta (mín. 6 caracteres).");
      return;
    }

    const masterUser: User = {
      ...adminData,
      balance: 10000.00,
      avatar: '👑',
      isMaster: true,
      registrationDate: Date.now(),
      verified: true,
      totalWins: 0
    };
    db.saveUser(masterUser);

    const settings = db.getSettings();
    const finalSettings: GlobalSettings = {
      ...settings,
      casinoName: casinoData.name,
      casinoTheme: casinoData.theme,
      maintenanceMode: false,
      allowNewRegistrations: true
    };
    db.saveSettings(finalSettings);

    localStorage.setItem('nexus_installed', 'true');
    onComplete();
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden font-sans text-white">
      {/* Decoración AWS Style */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-orange-600/10 blur-[150px] rounded-full" />
      </div>

      <div className="w-full max-w-2xl z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="bg-zinc-900/40 border border-zinc-800 p-8 md:p-12 rounded-[50px] backdrop-blur-3xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-orange-500 to-red-600" />
          
          <header className="text-center mb-10">
            <h1 className="text-3xl font-black tracking-tighter uppercase mb-2 italic">Nexus AWS Deploy</h1>
            <p className="text-zinc-500 text-[9px] font-black uppercase tracking-[0.4em]">Asistente de Inicialización de Nube</p>
          </header>

          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
              <div className="grid grid-cols-2 gap-4">
                <StatusCard 
                  label="AWS SSL Certificate" 
                  status={isHttps ? 'Valid' : 'Not Found'} 
                  isOk={isHttps} 
                  desc={isHttps ? 'Cifrado Activo' : 'CUIDADO: Audio Bloqueado'}
                />
                <StatusCard 
                  label="Nexus AI Core" 
                  status={apiKeyValid === null ? 'Conectando...' : apiKeyValid ? 'Ready' : 'Failed'} 
                  isOk={apiKeyValid === true} 
                  desc={apiKeyValid ? 'Google API Link OK' : 'Check Environment Vars'}
                />
              </div>
              
              {cloudError && (
                <div className="p-4 bg-red-600/10 border border-red-600/20 rounded-2xl text-red-500 text-[10px] text-center font-bold font-mono">
                  [CLOUD_SYNC_ERROR]: {cloudError}
                </div>
              )}

              <button 
                onClick={() => setStep(2)} 
                disabled={apiKeyValid === false}
                className="w-full py-5 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-30 shadow-xl"
              >
                Comenzar Instalación
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-500 text-center">
              <h2 className="text-xl font-black uppercase italic">Verificación de Audio Output</h2>
              <p className="text-zinc-500 text-xs px-10">
                Para el correcto funcionamiento en AWS CloudFront, el navegador requiere una interacción humana para desbloquear el AudioContext.
              </p>
              <button 
                onClick={testAudio} 
                className={`w-full py-12 border-2 border-dashed rounded-[32px] transition-all ${audioTested ? 'border-green-500 bg-green-500/5 text-green-500' : 'border-zinc-800 text-zinc-600 hover:border-amber-500 hover:text-amber-500'}`}
              >
                {audioTested ? (
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-3xl">🔊</span>
                    <span className="font-black uppercase tracking-widest">Canal de Audio Abierto</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-3xl animate-pulse">📢</span>
                    <span className="font-black uppercase tracking-widest">Activar Canto de Bolillas</span>
                  </div>
                )}
              </button>
              <div className="flex gap-4">
                <button onClick={() => setStep(1)} className="flex-1 py-4 border border-zinc-800 text-zinc-500 rounded-2xl font-black uppercase text-[10px] tracking-widest">Atrás</button>
                <button onClick={() => setStep(3)} disabled={!audioTested} className="flex-[2] py-4 bg-amber-500 text-black rounded-2xl font-black uppercase text-[10px] tracking-widest disabled:opacity-30">Configurar Admin</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
               <h2 className="text-xl font-black uppercase italic text-center">Datos Maestros (Erick)</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Usuario Admin (Inmutable)" name="username" value={adminData.username} readOnly />
                  <Input label="Contraseña Maestra" name="password" type="password" value={adminData.password} onChange={handleAdminChange} placeholder="Min. 6 caracteres" />
                  <Input label="Nombre de Propietario" name="fullName" value={adminData.fullName} onChange={handleAdminChange} placeholder="Nombre real" />
                  <Input label="Identificación (DNI)" name="dni" value={adminData.dni} onChange={handleAdminChange} placeholder="ID Oficial" />
               </div>
               <div className="flex gap-4">
                <button onClick={() => setStep(2)} className="flex-1 py-4 border border-zinc-800 text-zinc-500 rounded-2xl font-black uppercase text-[10px] tracking-widest">Atrás</button>
                <button onClick={() => setStep(4)} className="flex-[2] py-4 bg-white text-black rounded-2xl font-black uppercase text-[10px] tracking-widest">Siguiente</button>
               </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-500 text-center">
               <h2 className="text-xl font-black uppercase italic">Personalización de Casino</h2>
               <Input label="Nombre de la Plataforma" name="name" value={casinoData.name} onChange={(e) => setCasinoData({...casinoData, name: e.target.value})} />
               <div className="grid grid-cols-3 gap-3">
                  {(['red', 'gold', 'purple'] as const).map(t => (
                    <button key={t} onClick={() => setCasinoData({...casinoData, theme: t})} className={`h-12 rounded-xl border-2 ${casinoData.theme === t ? 'border-white scale-105' : 'border-transparent opacity-40'}`} style={{ background: t === 'red' ? '#dc2626' : t === 'gold' ? '#f59e0b' : '#7c3aed' }} />
                  ))}
               </div>
               <button onClick={finalizeInstallation} className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-600/20">Finalizar e Instalar</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatusCard = ({ label, status, isOk, desc }: { label: string, status: string, isOk: boolean, desc: string }) => (
  <div className={`p-4 rounded-2xl border transition-all ${isOk ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-sm font-black italic uppercase ${isOk ? 'text-green-500' : 'text-red-500'}`}>{status}</p>
    <p className="text-[8px] text-zinc-500 font-bold mt-1">{desc}</p>
  </div>
);

const Input = ({ label, name, value, onChange, type = 'text', readOnly = false, placeholder = '' }: any) => (
  <div className="space-y-1.5 text-left">
    <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest ml-1">{label}</label>
    <input type={type} name={name} value={value} onChange={onChange} readOnly={readOnly} placeholder={placeholder} className={`w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all ${readOnly ? 'opacity-40 cursor-not-allowed' : ''}`} />
  </div>
);

export default Installer;
