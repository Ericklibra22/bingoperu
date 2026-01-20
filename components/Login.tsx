
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { db } from '../services/database';

interface LoginProps {
  onLogin: (user: User) => void;
  initialMode?: 'login' | 'register';
  onBack?: () => void;
}

const COUNTRIES = [
  { name: 'Perú', flag: '🇵🇪', code: '+51' },
  { name: 'Chile', flag: '🇨🇱', code: '+56' },
  { name: 'Argentina', flag: '🇦🇷', code: '+54' },
  { name: 'Colombia', flag: '🇨🇴', code: '+57' },
  { name: 'México', flag: '🇲🇽', code: '+52' },
  { name: 'Ecuador', flag: '🇪🇨', code: '+593' },
  { name: 'España', flag: '🇪🇸', code: '+34' },
  { name: 'Bolivia', flag: '🇧🇴', code: '+591' },
];

const Login: React.FC<LoginProps> = ({ onLogin, initialMode = 'login', onBack }) => {
  const [isRegister, setIsRegister] = useState(initialMode === 'register');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    fullName: '',
    dni: '',
    email: '',
    phone: '',
    country: 'Perú',
    birthDate: ''
  });
  const [error, setError] = useState('');
  const [settings, setSettings] = useState(db.getSettings());

  useEffect(() => {
    setSettings(db.getSettings());
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateRegistration = () => {
    if (!formData.username || !formData.password || !formData.fullName || !formData.dni || !formData.email || !formData.phone || !formData.birthDate || !formData.country) {
      return "Todos los campos son obligatorios.";
    }
    if (formData.dni.length < 8) return "Documento de identidad inválido.";
    if (!formData.email.includes('@')) return "Correo electrónico inválido.";
    
    const birthDate = new Date(formData.birthDate);
    const age = new Date().getFullYear() - birthDate.getFullYear();
    if (age < 18) return "Debes ser mayor de 18 años para jugar.";

    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (!settings.allowNewRegistrations) {
        setError('Los registros están cerrados actualmente.');
        return;
      }

      const validationError = validateRegistration();
      if (validationError) {
        setError(validationError);
        return;
      }

      if (db.getUserByUsername(formData.username)) {
        setError('El nombre de usuario ya existe.');
        return;
      }

      const newUser: User = {
        ...formData,
        balance: 50.00,
        avatar: '👤',
        isMaster: false,
        totalWins: 0,
        registrationDate: Date.now(),
        verified: false
      };
      
      db.saveUser(newUser);
      db.addTransaction({
        username: newUser.username,
        amount: 50.00,
        type: 'DEPOSIT',
        description: 'Bono de bienvenida (Auditoría)',
        timestamp: Date.now()
      });
      onLogin(newUser);
    } else {
      const user = db.getUserByUsername(formData.username);
      if (user && user.password === formData.password) {
        onLogin(user);
      } else {
        setError('Credenciales incorrectas');
      }
    }
  };

  const accentColor = settings.casinoTheme === 'purple' ? 'from-violet-600 to-fuchsia-500' : settings.casinoTheme === 'gold' ? 'from-amber-400 to-amber-600' : 'from-red-600 to-amber-500';

  const selectedCountry = COUNTRIES.find(c => c.name === formData.country) || COUNTRIES[0];

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] ${settings.casinoTheme === 'purple' ? 'bg-violet-600' : 'bg-red-600'} blur-[120px] rounded-full`} />
        <div className={`absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] ${settings.casinoTheme === 'gold' ? 'bg-amber-600' : 'bg-amber-500'} blur-[120px] rounded-full`} />
      </div>

      <div className={`w-full ${isRegister ? 'max-w-2xl' : 'max-w-md'} z-10 animate-in fade-in slide-in-from-bottom-8 duration-700`}>
        <div className="bg-zinc-900/40 border border-zinc-800 p-8 md:p-12 rounded-[50px] backdrop-blur-3xl shadow-2xl relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${accentColor}`} />
          
          <button 
            onClick={onBack}
            className="absolute top-8 left-8 text-zinc-500 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7 7-7" /></svg>
          </button>

          <div className="text-center mb-10">
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">
              {isRegister ? 'Registro Legal' : 'Acceso VIP'}
            </h2>
            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">
              {settings.casinoName} • Auditoría Global
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isRegister ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                   <InputField label="Usuario" name="username" value={formData.username} onChange={handleInputChange} placeholder="Nickname" />
                   <InputField label="Contraseña" name="password" type="password" value={formData.password} onChange={handleInputChange} placeholder="••••••••" />
                   <InputField label="Nombre Completo" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="Como figura en DNI" />
                   
                   <div className="space-y-1.5 text-left">
                     <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">País de Residencia</label>
                     <select 
                       name="country" 
                       value={formData.country} 
                       onChange={handleInputChange}
                       className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500/50 transition-all text-white text-sm"
                     >
                       {COUNTRIES.map(c => (
                         <option key={c.name} value={c.name}>{c.flag} {c.name}</option>
                       ))}
                     </select>
                   </div>
                </div>
                <div className="space-y-4">
                   <InputField label="Documento ID / DNI" name="dni" value={formData.dni} onChange={handleInputChange} placeholder="Número oficial" />
                   <InputField label="Correo" name="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="ejemplo@mail.com" />
                   
                   <div className="space-y-1.5 text-left">
                     <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">Teléfono {selectedCountry.flag}</label>
                     <div className="flex gap-2">
                       <span className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 flex items-center text-zinc-500 text-xs font-bold">{selectedCountry.code}</span>
                       <input 
                         type="text" 
                         name="phone" 
                         value={formData.phone} 
                         onChange={handleInputChange}
                         className="flex-1 bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500/50 transition-all text-white text-sm"
                         placeholder="999 999 999"
                       />
                     </div>
                   </div>
                   
                   <InputField label="F. Nacimiento" name="birthDate" type="date" value={formData.birthDate} onChange={handleInputChange} />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <InputField label="Usuario" name="username" value={formData.username} onChange={handleInputChange} placeholder="Usuario" />
                <InputField label="Clave" name="password" type="password" value={formData.password} onChange={handleInputChange} placeholder="••••••••" />
              </div>
            )}

            {error && (
               <div className="bg-red-600/10 border border-red-600/20 py-3 rounded-xl text-center">
                 <p className="text-red-500 text-[10px] font-black uppercase tracking-widest">{error}</p>
               </div>
            )}

            <div className="pt-4">
               <button 
                type="submit"
                className={`w-full py-5 bg-gradient-to-r ${accentColor} hover:scale-[1.02] active:scale-95 rounded-2xl text-white font-black uppercase tracking-[0.2em] shadow-2xl transition-all`}
              >
                {isRegister ? 'Finalizar Registro VIP' : 'Entrar a Jugar'}
              </button>
            </div>
          </form>

          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="w-full mt-8 text-[10px] font-black text-zinc-600 hover:text-zinc-300 transition-colors uppercase tracking-[0.2em] text-center"
          >
            {isRegister ? '¿Ya tienes cuenta legal? Log In' : '¿Nuevo aquí? Crea tu cuenta auditada'}
          </button>
        </div>
      </div>
    </div>
  );
};

const InputField: React.FC<{ label: string; name: string; value: string; onChange: any; placeholder?: string; type?: string }> = ({ label, name, value, onChange, placeholder, type = 'text' }) => (
  <div className="space-y-1.5 text-left">
    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-1">{label}</label>
    <input 
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500/50 transition-all text-white text-sm placeholder-zinc-800"
      placeholder={placeholder}
    />
  </div>
);

export default Login;
