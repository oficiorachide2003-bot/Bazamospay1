
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ProductCard as ProductCardComponent } from './components/ProductCard';
import { ProductDetail } from './components/ProductDetail';
import { PublishForm } from './components/PublishForm';
import { SellerProfile } from './components/SellerProfile';
import { PayAssistant } from './components/PayAssistant';
import { ChatSystem } from './components/ChatSystem';
import { NotificationPanel } from './components/NotificationPanel';
import { VipGrid } from './components/VipGrid';
import { UserProfile } from './components/UserProfile';
import { PayBlockingModal } from './components/PayBlockingModal';
import { MOCK_PRODUCTS, MOZAMBIQUE_DATA, Logo } from './constants';
import { ViewState, Product, Seller, User, Order, ChatMessage } from './types';

type Theme = 'default' | 'noturno' | 'sol';

const App: React.FC = () => {
  // --- Estados de Sessão e Persistência ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>('HOME');
  const [theme, setTheme] = useState<Theme>((localStorage.getItem('bazamos_theme') as Theme) || 'default');
  const [isGuestLooking, setIsGuestLooking] = useState(false);
  const [showPersuasionModal, setShowPersuasionModal] = useState(false);
  const [welcomeMode, setWelcomeMode] = useState<'LOGIN' | 'REGISTER' | null>(null);
  const [timeOffline, setTimeOffline] = useState<string>('');
  
  // Estados de Logout e Transição
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [lastUserName, setLastUserName] = useState('');
  const [lastUserFullName, setLastUserFullName] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [transitionMsg, setTransitionMsg] = useState('');
  
  // Simulação de Banco de Dados (LocalStorage como Backend)
  const [usersDB, setUsersDB] = useState<User[]>(() => {
    const saved = localStorage.getItem('bazamos_users_db');
    return saved ? JSON.parse(saved) : [];
  });

  const [savedPhone, setSavedPhone] = useState<string | null>(localStorage.getItem('bazamos_last_phone'));

  // --- Estados de UI ---
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  // Formulários
  const [loginPhone, setLoginPhone] = useState(localStorage.getItem('bazamos_last_phone') || '');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regProvince, setRegProvince] = useState('');
  
  // Feedback do Pay
  const [payFeedback, setPayFeedback] = useState<{msg: string, type: 'error' | 'info' | null}>({msg: '', type: null});

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);

  // --- Efeitos ---
  useEffect(() => {
    localStorage.setItem('bazamos_users_db', JSON.stringify(usersDB));
  }, [usersDB]);

  useEffect(() => {
    const body = document.getElementById('pay-body');
    if (body) {
      body.classList.remove('theme-noturno', 'theme-sol');
      if (theme !== 'default') body.classList.add(`theme-${theme}`);
    }
    localStorage.setItem('bazamos_theme', theme);
  }, [theme]);

  // Bloqueio de navegação sem login
  useEffect(() => {
    if (!isLoggedIn && !isGuestLooking && !showLogoutModal && !showDeleteModal && view !== 'LOGIN' && view !== 'REGISTER' && view !== 'HOME') {
      setView('HOME');
    }
  }, [isLoggedIn, isGuestLooking, showLogoutModal, showDeleteModal, view]);

  // --- Lógicas de Autenticação ---
  
  const encodePassword = (pw: string) => btoa(pw);

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} dia(s) e ${hours % 24} hora(s)`;
    if (hours > 0) return `${hours} hora(s) e ${minutes % 60} minuto(s)`;
    return `${minutes} minuto(s)`;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setPayFeedback({msg: 'A verificar protocolo de segurança...', type: 'info'});

    const user = usersDB.find(u => u.phone === loginPhone);

    if (!user) {
      setPayFeedback({msg: 'Este número de telemóvel não está registado no sistema. Por favor, crie uma nova conta.', type: 'error'});
      return;
    }

    if (user.password !== encodePassword(loginPassword)) {
      setPayFeedback({msg: 'Este número já tem uma conta associada, mas a senha está incorreta. Tente novamente ou recupere a sua senha.', type: 'error'});
      return;
    }

    // Calcular tempo offline
    const lastLogout = localStorage.getItem('bazamos_last_logout');
    if (lastLogout) {
      const diff = Date.now() - parseInt(lastLogout);
      setTimeOffline(diff > 0 ? formatDuration(diff) : 'instantes');
    } else {
      setTimeOffline('algum tempo');
    }

    // Sucesso
    localStorage.setItem('bazamos_last_phone', loginPhone);
    setSavedPhone(loginPhone);
    setCurrentUser(user);
    setIsLoggedIn(true);
    setIsGuestLooking(false);
    setShowPersuasionModal(false);
    setWelcomeMode('LOGIN');
    setView('HOME');
    setPayFeedback({msg: '', type: null});
    setLoginPassword('');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação Rigorosa de Nome
    const nameParts = regName.trim().split(/\s+/);
    const fakePatterns = ['asdf', 'test', 'qwerty', 'abcde', '12345', 'aaaa', 'bbbb'];
    const isFake = fakePatterns.some(p => regName.toLowerCase().includes(p));

    if (nameParts.length < 2 || nameParts.length > 3 || nameParts.some(p => p.length < 3) || isFake) {
      setPayFeedback({
        msg: 'Por favor, insira o seu nome completo real (mínimo dois nomes e cada parte com pelo menos 3 letras).',
        type: 'error'
      });
      return;
    }

    const exists = usersDB.some(u => u.phone === regPhone);
    if (exists) {
      setPayFeedback({msg: 'Este número de telefone já possui uma conta. Impossível criar uma nova conta com o mesmo número. Faça login ou recupere a sua conta existente.', type: 'error'});
      return;
    }

    const newUser: User = {
      id: 'u-' + Date.now(),
      name: regName,
      phone: regPhone,
      password: encodePassword(regPassword),
      avatar: `https://i.pravatar.cc/150?u=${regPhone}`,
      province: regProvince,
      district: 'Bairro Central',
      email: '',
      trustedSellerIds: [],
      cartItemIds: [],
      notifications: [],
      rating: 5.0,
      isVip: false
    };

    setUsersDB([...usersDB, newUser]);
    localStorage.setItem('bazamos_last_phone', regPhone);
    setSavedPhone(regPhone);
    setCurrentUser(newUser);
    setIsLoggedIn(true);
    setIsGuestLooking(false);
    setShowPersuasionModal(false);
    setWelcomeMode('REGISTER');
    setView('HOME');
  };

  const executeLogout = () => {
    const nameToStore = currentUser?.name || 'Utilizador';
    setLastUserName(nameToStore);
    setLastUserFullName(currentUser?.name || '');
    
    // Limpar sessão imediatamente
    localStorage.setItem('bazamos_last_logout', Date.now().toString());
    setIsLoggedIn(false);
    setCurrentUser(null);
    setIsGuestLooking(false);
    setShowPersuasionModal(false);
    setWelcomeMode(null);
    setIsMenuOpen(false);
    setShowLogoutConfirm(false);
    setLoginPassword('');
    
    // Abrir modal de logout Consciência Ativa
    setShowLogoutModal(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const interceptAction = (action: () => void) => {
    if (!isLoggedIn) {
      setShowPersuasionModal(true);
      return;
    }
    action();
  };

  const handleProductClick = (p: Product) => {
    interceptAction(() => {
      setSelectedProduct(p);
      setView('PRODUCT_DETAIL');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleSellerClick = (sellerId: string) => {
    interceptAction(() => {
      const seller = products.find(p => p.seller.id === sellerId)?.seller;
      if (seller) {
        setSelectedSeller(seller);
        setView('SELLER_DETAIL');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const handleOrderSubmit = (orderData: Partial<Order>) => {
    if (!selectedProduct) return;
    const newOrder: Order = {
      id: 'ord-' + Math.random().toString(36).substr(2, 9),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      productImage: selectedProduct.imageUrl,
      buyerName: orderData.buyerName || '',
      buyerPhone: orderData.buyerPhone || '',
      buyerProvince: orderData.buyerProvince || '',
      buyerNeighborhood: orderData.buyerNeighborhood || '',
      status: 'PENDING',
      timestamp: new Date()
    };
    
    setOrders([newOrder, ...orders]);
    setMessages([{
      id: 'msg-' + Date.now(),
      senderId: 'buyer',
      text: `Protocolo de interesse enviado com segurança.`,
      order: newOrder,
      timestamp: new Date()
    }, ...messages]);
    
    setView('CHAT');
  };

  const handleModalOption = (opt: any) => {
    const shortName = lastUserName.split(' ')[0];

    if (opt === 'LOGIN') {
      setView('LOGIN');
      setIsGuestLooking(false);
      setShowPersuasionModal(false);
    } else if (opt === 'REGISTER') {
      setView('REGISTER');
      setIsGuestLooking(false);
      setShowPersuasionModal(false);
    } else if (opt === 'LOOK') {
      setIsGuestLooking(true);
      setShowPersuasionModal(false);
      setView('HOME');
    } else if (opt === 'CLOSE') {
      setWelcomeMode(null);
      setShowLogoutModal(false);
    } else if (opt === 'CREATE_OTHER') {
      setTransitionMsg(`Entendi, ${shortName}! Vou te levar para criar uma nova conta.`);
      setTimeout(() => {
        setTransitionMsg('');
        setShowLogoutModal(false);
        setView('REGISTER');
      }, 1500);
    } else if (opt === 'LOGIN_OTHER') {
      setTransitionMsg(`Perfeito, ${shortName}! Preparando o login noutra conta.`);
      setTimeout(() => {
        setTransitionMsg('');
        setShowLogoutModal(false);
        setView('LOGIN');
      }, 1500);
    } else if (opt === 'DELETE_START') {
      setShowLogoutModal(false);
      setShowDeleteModal(true);
    } else if (opt === 'DELETE_CANCEL') {
      setShowDeleteModal(false);
      setShowLogoutModal(true);
    }
  };

  const handleDeleteAccount = (phone: string, pass: string) => {
    const userToDelete = usersDB.find(u => u.phone === phone && u.password === encodePassword(pass));
    const shortName = lastUserName.split(' ')[0];

    if (userToDelete) {
      const newDB = usersDB.filter(u => u.id !== userToDelete.id);
      setUsersDB(newDB);
      setTransitionMsg(`${shortName}, a tua conta foi eliminada permanentemente. Obrigado por teres usado o Pay.`);
      setTimeout(() => {
        setTransitionMsg('');
        setShowDeleteModal(false);
        setView('HOME');
      }, 3000);
    } else {
      setDeleteError('Dados incorretos. A eliminação falhou por segurança.');
      setTimeout(() => setDeleteError(''), 3000);
    }
  };

  return (
    <div className="min-h-screen">
      {/* FEEDBACK DE TRANSIÇÃO DO PAY (BACKEND SIMULATED) */}
      {transitionMsg && (
        <div className="fixed inset-0 z-[11000] flex items-center justify-center bg-black/85 backdrop-blur-lg animate-fadeIn p-8">
           <div className="bg-[#F9E4B7] p-12 rounded-[3rem] border-4 border-white shadow-[0_50px_100px_rgba(0,0,0,0.5)] text-center max-w-lg transform scale-110">
              <i className="fa-solid fa-wand-magic-sparkles text-green-700 text-5xl mb-8 animate-bounce"></i>
              <p className="font-pay-serif text-3xl text-slate-900 leading-tight italic font-black">"{transitionMsg}"</p>
           </div>
        </div>
      )}

      {/* MODAL BLOQUEADOR INICIAL */}
      {!isLoggedIn && !isGuestLooking && !showLogoutModal && !showDeleteModal && view === 'HOME' && (
        <PayBlockingModal onOptionSelect={handleModalOption} />
      )}

      {/* MODAL DE PERSUASÃO */}
      {showPersuasionModal && (
        <PayBlockingModal onOptionSelect={handleModalOption} persuasionMode={true} />
      )}

      {/* MODAL DE BOAS-VINDAS PÓS AUTH */}
      {welcomeMode && currentUser && (
        <PayBlockingModal 
          onOptionSelect={handleModalOption} 
          isWelcome={true} 
          welcomeType={welcomeMode}
          userName={currentUser.name}
          timeOffline={timeOffline}
          notificationsCount={currentUser.notifications.length}
          messagesCount={messages.filter(m => m.senderId !== 'me').length}
        />
      )}

      {/* MODAL DE LOGOUT (PAY CONSCIÊNCIA ATIVA) */}
      {showLogoutModal && (
        <PayBlockingModal 
          onOptionSelect={handleModalOption}
          isLogout={true}
          userName={lastUserName}
        />
      )}

      {/* SUB-MODAL DE ELIMINAÇÃO */}
      {showDeleteModal && (
        <PayBlockingModal 
          onOptionSelect={handleModalOption}
          isDeleteConfirm={true}
          userName={lastUserFullName}
          onDeleteValidate={handleDeleteAccount}
          deleteError={deleteError}
        />
      )}

      <Header 
        onMenuClick={() => setIsMenuOpen(true)} 
        onProfileClick={() => setView('PROFILE')} 
        onNotificationClick={() => setView('PROFILE')}
        isLoggedIn={isLoggedIn} 
        user={currentUser} 
      />

      {/* DIÁLOGO DE CONFIRMAÇÃO DE LOGOUT */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-xl animate-fadeIn">
          <div className="bg-white p-12 rounded-[3rem] shadow-2xl max-w-md text-center border-4 border-slate-100">
             <i className="fa-solid fa-door-open text-slate-300 text-5xl mb-8"></i>
             <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">Confirmar Saída</h3>
             <p className="text-xs font-bold text-slate-500 leading-relaxed mb-10">
               Tem certeza de que deseja encerrar a sessão (logout)? Após confirmar, terá de fazer login novamente.
             </p>
             <div className="flex flex-col gap-3">
               <button 
                onClick={executeLogout} 
                className="w-full bg-red-600 text-white font-black py-6 rounded-2xl uppercase text-[10px] tracking-[0.4em] shadow-lg hover:bg-black transition"
               >
                 Confirmar Encerramento
               </button>
               <button 
                onClick={() => setShowLogoutConfirm(false)} 
                className="w-full bg-slate-100 text-slate-400 font-black py-6 rounded-2xl uppercase text-[10px] tracking-[0.4em] hover:bg-slate-200 transition"
               >
                 Cancelar
               </button>
             </div>
          </div>
        </div>
      )}

      {showNotifications && currentUser && (
        <NotificationPanel 
          notifications={currentUser.notifications} 
          onClose={() => setShowNotifications(false)} 
          onMarkAsRead={() => {}}
        />
      )}

      <main className={`pt-32 md:pt-44 pb-24 ${!isLoggedIn ? 'bg-slate-50' : ''}`}>
        
        {/* VIEW: LOGIN */}
        {view === 'LOGIN' && !isLoggedIn && (
          <div className="max-w-xl mx-auto p-10 md:p-16 animate-fadeIn mt-10">
            <div className="bg-white rounded-[3rem] md:rounded-[4rem] shadow-2xl border-4 border-slate-100 p-10 md:p-14">
              <div className="text-center mb-10">
                <i className="fa-solid fa-shield-halved text-green-700 text-5xl mb-6"></i>
                <h2 className="text-2xl font-black uppercase tracking-tighter">Protocolo de Acesso</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">A sua conta está protegida com segurança máxima.</p>
              </div>

              {payFeedback.msg && (
                <div className={`mb-8 p-6 rounded-2xl border-2 font-bold text-xs ${payFeedback.type === 'error' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-blue-50 border-blue-100 text-blue-600'}`}>
                  <i className={`fa-solid ${payFeedback.type === 'error' ? 'fa-triangle-exclamation' : 'fa-info-circle'} mr-3`}></i>
                  {payFeedback.msg}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Número Registado</label>
                  <input 
                    type="tel" 
                    value={loginPhone} 
                    onChange={e => setLoginPhone(e.target.value)} 
                    placeholder="8X 000 0000" 
                    className={`w-full p-6 rounded-2xl bg-slate-50 border-2 font-black text-black outline-none focus:border-green-600 transition ${savedPhone === loginPhone ? 'border-green-200' : 'border-slate-100'}`} 
                    required 
                  />
                  {savedPhone === loginPhone && <p className="text-[8px] font-black text-green-700 uppercase ml-4">Conta reconhecida neste dispositivo</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Senha Segura</label>
                  <input 
                    type="password" 
                    value={loginPassword} 
                    onChange={e => setLoginPassword(e.target.value)} 
                    placeholder="••••••••" 
                    className="w-full p-6 rounded-2xl bg-slate-50 border-2 border-slate-100 font-black text-black outline-none focus:border-green-600 transition" 
                    required 
                  />
                </div>
                <button type="submit" className="w-full bg-green-700 text-white font-black py-6 rounded-2xl uppercase tracking-[0.3em] text-[10px] shadow-xl hover:bg-black transition-all">Validar Credenciais</button>
              </form>

              <div className="mt-10 pt-8 border-t text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Ainda não tem conta oficial?</p>
                <button onClick={() => { setView('REGISTER'); setPayFeedback({msg: '', type: null}); }} className="text-green-700 font-black uppercase text-[10px] tracking-widest hover:underline">Registar Novo Perfil</button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: REGISTER */}
        {view === 'REGISTER' && !isLoggedIn && (
          <div className="max-w-2xl mx-auto p-10 md:p-16 animate-fadeIn mt-6">
            <div className="bg-white rounded-[3rem] md:rounded-[4rem] shadow-2xl border-4 border-slate-100 p-10 md:p-14">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-center mb-10">Criação de Canal Seguro</h2>
              
              {payFeedback.msg && (
                <div className="mb-8 p-6 rounded-2xl bg-red-50 border-2 border-red-100 text-red-600 font-bold text-xs">
                  <i className="fa-solid fa-triangle-exclamation mr-3"></i>
                  {payFeedback.msg}
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2"><label className="text-[10px] font-black uppercase ml-4 text-slate-400">Nome Completo</label><input type="text" value={regName} onChange={e => setRegName(e.target.value)} placeholder="Ex: João Silva" className="w-full p-6 rounded-2xl bg-slate-50 border-2 border-slate-100 font-black" required /></div>
                   <div className="space-y-2"><label className="text-[10px] font-black uppercase ml-4 text-slate-400">Telemóvel</label><input type="tel" value={regPhone} onChange={e => setRegPhone(e.target.value)} placeholder="84..." className="w-full p-6 rounded-2xl bg-slate-50 border-2 border-slate-100 font-black" required /></div>
                   <div className="space-y-2"><label className="text-[10px] font-black uppercase ml-4 text-slate-400">Definir Senha</label><input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} className="w-full p-6 rounded-2xl bg-slate-50 border-2 border-slate-100 font-black" required /></div>
                   <div className="space-y-2"><label className="text-[10px] font-black uppercase ml-4 text-slate-400">Província</label><select value={regProvince} onChange={e => setRegProvince(e.target.value)} className="w-full p-6 rounded-2xl bg-slate-50 border-2 border-slate-100 font-black" required><option value="">Selecionar</option>{Object.keys(MOZAMBIQUE_DATA).map(p => <option key={p} value={p}>{p}</option>)}</select></div>
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white font-black py-7 rounded-2xl uppercase tracking-[0.4em] text-[10px] shadow-2xl hover:bg-green-700 transition-all mt-6">Ativar Nova Conta</button>
              </form>
              <button onClick={() => { setView('LOGIN'); setPayFeedback({msg: '', type: null}); }} className="w-full mt-6 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-black transition">Voltar ao Acesso</button>
            </div>
          </div>
        )}

        {/* --- MERCADO --- */}
        {view === 'HOME' && (
          <div className="animate-fadeIn">
            <VipGrid products={products} onProductClick={handleProductClick} onSellerClick={handleSellerClick} />
            <div className="max-w-7xl mx-auto px-4 md:px-6">
              <div className="grid grid-cols-2 gap-4 md:gap-8 lg:gap-12">
                {products.map(p => (
                  <ProductCardComponent key={p.id} product={p} onClick={handleProductClick} onSellerClick={handleSellerClick} />
                ))}
              </div>
            </div>
          </div>
        )}

        {isLoggedIn && view === 'PROFILE' && currentUser && (
          <UserProfile user={currentUser} onLogout={() => setShowLogoutConfirm(true)} onOpenChat={() => setView('CHAT')} />
        )}

        {isLoggedIn && view === 'CHAT' && (
          <ChatSystem messages={messages} onSendMessage={(txt) => setMessages([{id: Date.now().toString(), senderId: 'me', text: txt, timestamp: new Date()}, ...messages])} onBack={() => setView('HOME')} />
        )}

        {isLoggedIn && view === 'PUBLISH' && (
          <PublishForm onComplete={p => { setProducts([p, ...products]); setView('HOME'); }} />
        )}

        {view === 'PRODUCT_DETAIL' && selectedProduct && (
          <ProductDetail 
            product={selectedProduct} 
            isLoggedIn={isLoggedIn}
            onBack={() => setView('HOME')} 
            onOrder={handleOrderSubmit} 
            onChat={() => interceptAction(() => setView('CHAT'))} 
            onSellerView={handleSellerClick} 
          />
        )}

        {view === 'SELLER_DETAIL' && selectedSeller && (
          <SellerProfile 
            seller={selectedSeller} 
            products={products} 
            onProductClick={handleProductClick} 
            onBack={() => setView('HOME')}
            isTrusted={false}
            onToggleTrust={() => interceptAction(() => {})}
            onRate={() => interceptAction(() => {})}
          />
        )}

        {isLoggedIn && view === 'ASK_PAY' && (
          <PayAssistant userName={currentUser?.name || ''} province={currentUser?.province || ''} totalUsers={usersDB.length} provinceUsers={usersDB.filter(u => u.province === currentUser?.province).length} onClose={() => setView('HOME')} />
        )}
      </main>

      {/* MENU LATERAL */}
      <div className={`fixed inset-0 bg-slate-950/80 z-[8000] transition-opacity duration-500 backdrop-blur-sm ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsMenuOpen(false)}>
        <aside className={`absolute top-0 left-0 w-80 md:w-96 h-full bg-white shadow-2xl transition-transform duration-500 ease-out flex flex-col ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`} onClick={e => e.stopPropagation()}>
          <div className="p-10 border-b bg-slate-50 flex justify-between items-center">
            <Logo />
            <button onClick={() => setIsMenuOpen(false)} className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition"><i className="fa-solid fa-xmark text-2xl"></i></button>
          </div>
          
          <nav className="flex-1 p-8 space-y-2 overflow-y-auto">
             <button onClick={() => {setView('HOME'); setIsMenuOpen(false);}} className="w-full text-left p-5 rounded-2xl flex items-center space-x-4 font-black uppercase text-[10px] tracking-widest hover:bg-slate-50 transition"><i className="fa-solid fa-house-chimney opacity-30"></i><span>Painel Principal</span></button>
             <button onClick={() => {interceptAction(() => {setView('PROFILE'); setIsMenuOpen(false);})}} className="w-full text-left p-5 rounded-2xl flex items-center space-x-4 font-black uppercase text-[10px] tracking-widest hover:bg-slate-50 transition"><i className="fa-solid fa-id-card opacity-30"></i><span>Perfil Oficial</span></button>
             <button onClick={() => {interceptAction(() => {setView('PUBLISH'); setIsMenuOpen(false);})}} className="w-full text-left p-5 rounded-2xl flex items-center space-x-4 font-black uppercase text-[10px] tracking-widest hover:bg-slate-50 transition"><i className="fa-solid fa-plus-circle opacity-30 text-green-700"></i><span className="text-green-700">Publicar Artigo</span></button>
             <button onClick={() => {interceptAction(() => {setView('ASK_PAY'); setIsMenuOpen(false);})}} className="w-full text-left p-5 rounded-2xl flex items-center space-x-4 font-black uppercase text-[10px] tracking-widest hover:bg-slate-50 transition"><i className="fa-solid fa-robot opacity-30 text-blue-600"></i><span className="text-blue-600">Assistente Pay</span></button>
             
             <div className="pt-8 mt-4 border-t border-slate-100">
               <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6 ml-4">Preferências Visuais</p>
               <div className="grid grid-cols-3 gap-3 px-2">
                 {['default', 'noturno', 'sol'].map((t) => (
                   <button key={t} onClick={() => setTheme(t as Theme)} className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${theme === t ? 'border-green-700 bg-green-50' : 'border-slate-50 bg-slate-50'}`}>
                     <i className={`fa-solid ${t === 'default' ? 'fa-sun-bright' : t === 'noturno' ? 'fa-moon' : 'fa-brightness'} mb-2`}></i>
                     <span className="text-[7px] font-black uppercase">{t === 'default' ? 'Padrão' : t === 'noturno' ? 'Noite' : 'Sol'}</span>
                   </button>
                 ))}
               </div>
             </div>
          </nav>

          <div className="p-10 border-t bg-slate-50">
            {isLoggedIn ? (
              <button 
                onClick={() => setShowLogoutConfirm(true)} 
                className="w-full text-left p-6 rounded-[1.5rem] flex items-center space-x-5 font-black uppercase text-[10px] tracking-widest text-red-600 bg-red-50 hover:bg-red-100 transition"
              >
                <i className="fa-solid fa-sign-out-alt"></i><span>Encerrar Canal</span>
              </button>
            ) : (
              <button 
                onClick={() => {setView('LOGIN'); setIsMenuOpen(false);}} 
                className="w-full text-left p-6 rounded-[1.5rem] flex items-center space-x-5 font-black uppercase text-[10px] tracking-widest text-green-700 bg-green-50 hover:bg-green-100 transition"
              >
                <i className="fa-solid fa-user-lock"></i><span>Aceder</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default App;
