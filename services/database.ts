
import { User, Transaction, ActiveRound, BingoCard, GlobalSettings, ContentItem } from '../types';

class DatabaseService {
  private static instance: DatabaseService;
  
  private constructor() {
    this.initDefaults();
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  private initDefaults() {
    // Configuración de Settings con parámetros de AWS por defecto
    if (!localStorage.getItem('bingo_db_settings')) {
      const defaultSettings: GlobalSettings = {
        casinoName: 'Bingo Perú AI',
        casinoTheme: 'red',
        welcomeMessage: 'Vive la emoción del Bingo Real en tiempo real sobre infraestructura AWS',
        allowNewRegistrations: true,
        maintenanceMode: false,
        enableBots: true,
        landingHeroTitle: 'LA EMOCIÓN DEL BINGO REAL',
        landingHeroSubtitle: 'Vive la experiencia de casino más avanzada en la nube de AWS. Cantadas con IA y comunidad vibrante 24/7.',
        landingFeature1Title: 'Escalabilidad Cloud',
        landingFeature1Desc: 'Soporte para miles de usuarios simultáneos sin latencia gracias a la infraestructura de Amazon.',
        landingFeature2Title: 'Voz Sintética IA',
        landingFeature2Desc: 'Canto de bolillas dinámico con jerga peruana gracias a Gemini 3 Flash. Pura adrenalina.',
        landingFeature3Title: 'Seguridad Bancaria',
        landingFeature3Desc: 'Sistemas de pago auditados y recargas instantáneas. Seguridad VIP de nivel militar.'
      };
      localStorage.setItem('bingo_db_settings', JSON.stringify(defaultSettings));
    }

    if (!localStorage.getItem('bingo_db_users')) {
      const admin: User = {
        username: 'Ericklibra22',
        password: 'default_password_change_me',
        fullName: 'Erick Administrador Maestro',
        dni: '00000000',
        email: 'admin@aws-bingo.ai',
        phone: '999999999',
        country: 'Perú',
        birthDate: '1990-01-01',
        balance: 50000.00, // Balance maestro inicial
        avatar: '👑',
        isMaster: true,
        totalWins: 0,
        registrationDate: Date.now(),
        verified: true
      };
      localStorage.setItem('bingo_db_users', JSON.stringify([admin]));
    }
    
    // Inicializar otros slots si están vacíos
    ['transactions', 'active_rounds', 'user_cards', 'content'].forEach(key => {
      const storageKey = `bingo_db_${key}`;
      if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, key === 'active_rounds' ? '{}' : '[]');
      }
    });
  }

  public getContent(): ContentItem[] {
    return JSON.parse(localStorage.getItem('bingo_db_content') || '[]');
  }

  public saveContentItem(item: ContentItem) {
    const content = this.getContent();
    const index = content.findIndex(c => c.id === item.id);
    if (index >= 0) content[index] = item;
    else content.unshift(item);
    localStorage.setItem('bingo_db_content', JSON.stringify(content));
  }

  public deleteContentItem(id: string) {
    const content = this.getContent().filter(c => c.id !== id);
    localStorage.setItem('bingo_db_content', JSON.stringify(content));
  }

  public getSettings(): GlobalSettings {
    const saved = localStorage.getItem('bingo_db_settings');
    return saved ? JSON.parse(saved) : {} as GlobalSettings;
  }

  public saveSettings(settings: GlobalSettings) {
    localStorage.setItem('bingo_db_settings', JSON.stringify(settings));
  }

  public getUsers(): User[] {
    try {
      return JSON.parse(localStorage.getItem('bingo_db_users') || '[]');
    } catch { return []; }
  }

  public saveUser(user: User) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.username === user.username);
    if (index >= 0) users[index] = user;
    else users.push(user);
    localStorage.setItem('bingo_db_users', JSON.stringify(users));
  }

  public deleteUser(username: string) {
    if (username === 'Ericklibra22') return;
    const users = this.getUsers().filter(u => u.username !== username);
    localStorage.setItem('bingo_db_users', JSON.stringify(users));
  }

  public getUserByUsername(username: string): User | undefined {
    return this.getUsers().find(u => u.username === username);
  }

  public getAllTransactions(): Transaction[] {
    return JSON.parse(localStorage.getItem('bingo_db_transactions') || '[]');
  }

  public getActiveRound(mode: string): ActiveRound | null {
    const rounds = JSON.parse(localStorage.getItem('bingo_db_active_rounds') || '{}');
    return rounds[mode] || null;
  }

  public saveActiveRound(round: ActiveRound) {
    const rounds = JSON.parse(localStorage.getItem('bingo_db_active_rounds') || '{}');
    rounds[round.mode] = round;
    localStorage.setItem('bingo_db_active_rounds', JSON.stringify(rounds));
  }

  public saveUserCard(card: BingoCard) {
    const cards: BingoCard[] = JSON.parse(localStorage.getItem('bingo_db_user_cards') || '[]');
    cards.push(card);
    localStorage.setItem('bingo_db_user_cards', JSON.stringify(cards));
  }

  public getUserCards(username: string, roundId: string): BingoCard[] {
    const cards: BingoCard[] = JSON.parse(localStorage.getItem('bingo_db_user_cards') || '[]');
    return cards.filter(c => c.username === username && c.roundId === roundId);
  }

  public addTransaction(tx: Omit<Transaction, 'id'>): boolean {
    const user = this.getUserByUsername(tx.username);
    if (!user) return false;
    if (tx.amount < 0 && user.balance < Math.abs(tx.amount)) return false;
    
    const transactions: Transaction[] = this.getAllTransactions();
    const newTx: Transaction = { 
      ...tx, 
      id: `TX-AWS-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}` 
    };
    transactions.push(newTx);
    localStorage.setItem('bingo_db_transactions', JSON.stringify(transactions));
    
    user.balance += tx.amount;
    if (tx.type === 'WIN_PRIZE') user.totalWins = (user.totalWins || 0) + 1;
    this.saveUser(user);
    return true;
  }

  public getTransactionsByUsername(username: string): Transaction[] {
    return this.getAllTransactions().filter(t => t.username === username);
  }

  public reconcileOfflineWins(username: string) {
    const user = this.getUserByUsername(username);
    if (!user) return;
    const cards: BingoCard[] = JSON.parse(localStorage.getItem('bingo_db_user_cards') || '[]');
    const userCards = cards.filter(c => c.username === username);
    const rounds = JSON.parse(localStorage.getItem('bingo_db_active_rounds') || '{}');
    
    userCards.forEach(card => {
      const round: ActiveRound = rounds[card.roundId];
      if (round && round.status === 'RESULT') {
        const winner = (round.winners || []).find(w => w.username === username);
        if (winner) {
          const alreadyPaid = this.getTransactionsByUsername(username).some(t => t.roundId === round.id && t.type === 'WIN_PRIZE');
          if (!alreadyPaid) {
            this.addTransaction({
              username,
              amount: winner.prize,
              type: 'WIN_PRIZE',
              description: 'Premio Recuperado AWS Cloud',
              timestamp: Date.now(),
              roundId: round.id
            });
          }
        }
      }
    });
  }

  public getTopWinner(): { user: User; totalPrizes: number } | null {
    const users = this.getUsers();
    let top: { user: User; totalPrizes: number } | null = null;
    let max = -1;
    users.forEach(u => {
      const p = this.getTransactionsByUsername(u.username)
        .filter(t => t.type === 'WIN_PRIZE')
        .reduce((s, t) => s + t.amount, 0);
      if (p > max) { max = p; top = { user: u, totalPrizes: p }; }
    });
    return top;
  }
}

export const db = DatabaseService.getInstance();
