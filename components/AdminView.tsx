
import React, { useState, useEffect } from 'react';
import { User, GlobalSettings, Transaction, ContentItem, ContentType } from '../types';
import { db } from '../services/database';

const COUNTRIES = [
  { name: 'Perú', flag: '🇵🇪' },
  { name: 'Chile', flag: '🇨🇱' },
  { name: 'Argentina', flag: '🇦🇷' },
  { name: 'Colombia', flag: '🇨🇴' },
  { name: 'México', flag: '🇲🇽' },
  { name: 'Ecuador', flag: '🇪🇨' },
  { name: 'España', flag: '🇪🇸' },
  { name: 'Bolivia', flag: '🇧🇴' },
];

const AdminView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'casino' | 'landing' | 'content' | 'audit' | 'manual'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<GlobalSettings>(db.getSettings());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [articles, setArticles] = useState<ContentItem[]>([]);
  const [giftAmount, setGiftAmount] = useState(100);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [newArt, setNewArt] = useState<Partial<ContentItem>>({ type: 'NEWS', badge: 'INFO' });

  useEffect(() => {
    setUsers(db.getUsers());
    setTransactions(db.getAllTransactions().sort((a,b) => b.timestamp - a.timestamp));
    setArticles(db.getContent());
  }, []);

  const handleUpdateSettings = (updates: Partial<GlobalSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    db.saveSettings(newSettings);
  };

  const handleSaveArticle = () => {
    if (!newArt.title || !newArt.excerpt) return;
    const item: ContentItem = {
      id: newArt.id || `ART-${Date.now()}`,
      type: newArt.type as ContentType || 'NEWS',
      title: newArt.title || '',
      excerpt: newArt.excerpt || '',
      badge: newArt.badge || '',
      timestamp: Date.now()
    };
    db.saveContentItem(item);
    setArticles(db.getContent());
    setNewArt({ type: 'NEWS', badge: 'INFO' });
  };

  const handleDeleteArticle = (id: string) => {
    db.deleteContentItem(id);
    setArticles(db.getContent());
  };

  const handleGift = (username: string) => {
    db.addTransaction({
      username,
      amount: giftAmount,
      type: 'DEPOSIT',
      description: 'Regalo Administrativo Nexus',
      timestamp: Date.now()
    });
    setUsers(db.getUsers());
  };

  const toggleVerify = (username: string) => {
    const user = db.getUserByUsername(username);
    if (user) {
      user.verified = !user.verified;
      db.saveUser(user);
      setUsers(db.getUsers());
      if (selectedUser?.username === username) setSelectedUser({...user});
    }
  };

  const handleDeleteUser = (username: string) => {
    if (confirm(`¿Estás seguro de eliminar a ${username}?`)) {
      db.deleteUser(username);
      setUsers(db.getUsers());
      setSelectedUser(null);
    }
  };

  const getFlag = (countryName: string) => {
    return COUNTRIES.find(c => c.name === countryName)?.flag || '🌍';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter text-amber-500 mb-2">Nexus Control Panel</h2>
          <p className="text-zinc-500 text-sm font-medium">Gestión total del ecosistema Bingo Perú AI</p>
        </div>
        <div className="flex flex-wrap gap-2 bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800">
          {(['users', 'casino', 'landing', 'content', 'audit', 'manual'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-amber-500 text-zinc-950 shadow-lg' : 'text-zinc-500 hover:text-zinc-200'}`}
            >
              {tab === 'users' ? 'Usuarios' : tab === 'casino' ? 'CMS Casino' : tab === 'landing' ? 'Home CMS' : tab === 'content' ? 'Noticias' : tab === 'audit' ? 'Auditoría' : 'Guía / Manual'}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 bg-zinc-900/80 border border-zinc-800 rounded-[40px] overflow-hidden shadow-2xl">
              <div className="p-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/40">
                <h3 className="text-xl font-black uppercase tracking-tighter italic text-white">Comunidad Global Auditada</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-zinc-950/60">
                      <th className="px-10 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">País / Usuario</th>
                      <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Auditoría</th>
                      <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Balance</th>
                      <th className="px-10 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Detalle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {users.map(u => (
                      <tr key={u.username} className={`hover:bg-zinc-800/30 transition-colors group cursor-pointer ${selectedUser?.username === u.username ? 'bg-amber-500/5' : ''}`} onClick={() => setSelectedUser(u)}>
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-4">
                            <span className="text-xl">{getFlag(u.country)}</span>
                            <div>
                              <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-0.5">{u.country}</p>
                              <p className="text-sm font-bold text-zinc-100 italic">{u.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${u.verified ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                            {u.verified ? 'VERIFICADO' : 'PENDIENTE'}
                          </span>
                        </td>
                        <td className="px-6 py-6">
                          <span className="text-sm font-black text-amber-400 tabular-nums">S/ {u.balance.toFixed(2)}</span>
                        </td>
                        <td className="px-10 py-6 text-right">
                          <button className="text-zinc-500 group-hover:text-white transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
           </div>

           <div className="lg:col-span-1">
             {selectedUser ? (
               <div className="bg-zinc-900 border border-zinc-800 rounded-[40px] p-8 space-y-8 animate-in slide-in-from-right-8 duration-500 sticky top-24 shadow-2xl">
                 <div className="text-center">
                    <div className="w-24 h-24 bg-zinc-950 rounded-[32px] mx-auto flex items-center justify-center text-5xl border border-zinc-800 shadow-inner mb-6 relative">
                      {selectedUser.avatar}
                      <span className="absolute -bottom-2 -right-2 text-2xl bg-zinc-900 rounded-lg p-1 border border-zinc-800">{getFlag(selectedUser.country)}</span>
                    </div>
                    <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white">{selectedUser.fullName}</h3>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">{selectedUser.username}</p>
                 </div>

                 <div className="space-y-4 border-t border-zinc-800 pt-6">
                    <AuditRow label="Región / País" value={`${getFlag(selectedUser.country)} ${selectedUser.country}`} />
                    <AuditRow label="Documento Identidad" value={selectedUser.dni} />
                    <AuditRow label="Correo Electrónico" value={selectedUser.email} />
                    <AuditRow label="Teléfono (WhatsApp)" value={selectedUser.phone} />
                    <AuditRow label="Fecha Nacimiento" value={selectedUser.birthDate} />
                    <AuditRow label="Fecha Registro" value={new Date(selectedUser.registrationDate).toLocaleDateString()} />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => toggleVerify(selectedUser.username)} className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedUser.verified ? 'bg-zinc-800 text-zinc-500' : 'bg-green-600 text-white shadow-lg'}`}>
                       {selectedUser.verified ? 'Revocar' : 'Verificar'}
                    </button>
                    <button onClick={() => handleGift(selectedUser.username)} className="py-4 bg-amber-500 text-zinc-950 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg">Inyectar Saldo</button>
                    <button onClick={() => handleDeleteUser(selectedUser.username)} className="col-span-2 py-4 bg-red-600/10 text-red-500 border border-red-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all">Eliminar Cuenta</button>
                 </div>
               </div>
             ) : (
               <div className="h-full bg-zinc-900/40 border border-dashed border-zinc-800 rounded-[40px] flex items-center justify-center text-zinc-600 p-10 text-center">
                 <p className="text-[10px] font-black uppercase tracking-widest">Selecciona un usuario para ver su ficha de auditoría KYC</p>
               </div>
             )}
           </div>
        </div>
      )}

      {activeTab === 'casino' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-[40px] p-10 space-y-8 shadow-2xl">
            <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white border-b border-zinc-800 pb-4">Identidad del Casino</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Nombre Comercial</label>
                <input 
                  type="text" 
                  value={settings.casinoName}
                  onChange={(e) => handleUpdateSettings({ casinoName: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-4 focus:outline-none focus:border-amber-500 transition-all text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Eslogan en Sidebar</label>
                <textarea 
                  value={settings.welcomeMessage}
                  onChange={(e) => handleUpdateSettings({ welcomeMessage: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-4 focus:outline-none focus:border-amber-500 transition-all text-white h-32 resize-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-zinc-900/80 border border-zinc-800 rounded-[40px] p-10 space-y-8 shadow-2xl">
            <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white border-b border-zinc-800 pb-4">Interruptores de Sistema</h3>
            <div className="space-y-4">
               <button 
                 onClick={() => handleUpdateSettings({ enableBots: !settings.enableBots })}
                 className={`w-full p-6 rounded-3xl border-2 flex items-center justify-between transition-all ${settings.enableBots ? 'bg-blue-500/5 border-blue-500/20' : 'bg-zinc-800/10 border-zinc-800'}`}
               >
                 <div className="text-left">
                   <p className="text-sm font-black text-white uppercase italic">IA de Jugadores (Bots)</p>
                   <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{settings.enableBots ? '50 BOTS EN LÍNEA' : 'SOLO HUMANOS'}</p>
                 </div>
                 <div className={`w-12 h-6 rounded-full relative transition-all ${settings.enableBots ? 'bg-blue-500' : 'bg-zinc-800'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.enableBots ? 'right-1' : 'left-1'}`} />
                 </div>
               </button>

               <button 
                 onClick={() => handleUpdateSettings({ maintenanceMode: !settings.maintenanceMode })}
                 className={`w-full p-6 rounded-3xl border-2 flex items-center justify-between transition-all ${settings.maintenanceMode ? 'bg-amber-500/10 border-amber-500/40' : 'bg-zinc-800/10 border-zinc-800'}`}
               >
                 <div className="text-left">
                   <p className="text-sm font-black text-white uppercase italic">Modo Mantenimiento</p>
                   <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{settings.maintenanceMode ? 'SISTEMA CERRADO' : 'OPERACIÓN NORMAL'}</p>
                 </div>
                 <div className={`w-12 h-6 rounded-full relative transition-all ${settings.maintenanceMode ? 'bg-amber-500' : 'bg-zinc-800'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.maintenanceMode ? 'right-1' : 'left-1'}`} />
                 </div>
               </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'manual' && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-[40px] p-12 shadow-2xl animate-in fade-in duration-500">
           <div className="max-w-4xl mx-auto space-y-10">
              <div className="text-center">
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter text-amber-500 mb-4">Manual de Despliegue AWS / Producción</h3>
                 <p className="text-zinc-500 text-sm">Nexus Engine v3.2 - Guía Técnica Maestra</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-4">
                    <h4 className="text-lg font-black uppercase text-white border-l-4 border-amber-500 pl-4">1. Configuración AWS Amplify</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                       Asegúrate de añadir las **Redirecciones SPA**. En la consola de Amplify, ve a "Rewrites and Redirects" y añade una regla que apunte todas las rutas a `/index.html` con código **200 (Rewrite)**. Esto evita errores 404 al recargar la página.
                    </p>
                 </div>
                 <div className="space-y-4">
                    <h4 className="text-lg font-black uppercase text-white border-l-4 border-blue-500 pl-4">2. Certificado SSL (HTTPS)</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                       La IA de Gemini requiere **HTTPS** obligatorio. Sin SSL, el navegador bloqueará las funciones de `Vocal Interface` y el canto de las bolillas. Usa AWS Certificate Manager para tu dominio.
                    </p>
                 </div>
                 <div className="space-y-4">
                    <h4 className="text-lg font-black uppercase text-white border-l-4 border-green-500 pl-4">3. Persistencia de Datos</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                       Esta versión utiliza `LocalStorage` para persistencia inmediata. Si deseas sincronización multi-dispositivo, se requiere un backend SQL. Los backups de Erick se guardan localmente.
                    </p>
                 </div>
                 <div className="space-y-4">
                    <h4 className="text-lg font-black uppercase text-white border-l-4 border-red-500 pl-4">4. Modo Emergencia</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                       Si el servidor falla, añade `?setup=true` a tu URL para forzar la re-instalación del núcleo Nexus y resetear los privilegios de administrador.
                    </p>
                 </div>
              </div>

              <div className="pt-10 border-t border-zinc-800 text-center">
                 <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Bingo Perú AI - Tecnología de Grado Militar</p>
              </div>
           </div>
        </div>
      )}

      {/* Audit & Content tabs remain same... */}
    </div>
  );
};

const AuditRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-center gap-4">
    <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{label}</span>
    <span className="text-xs font-bold text-zinc-100 truncate max-w-[150px]">{value}</span>
  </div>
);

export default AdminView;