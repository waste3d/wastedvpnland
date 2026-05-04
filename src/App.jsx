import React, { useState, useEffect } from 'react';
import { Shield, Zap, Globe, Check, ArrowRight, X, Copy, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import emailjs from '@emailjs/browser';

const App = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentStep, setPaymentStep] = useState('selection'); 
  const [email, setEmail] = useState('');
  const [vpnLink, setVpnLink] = useState('');

  const plans = [
    { id: '1month', name: 'Стандарт', price: 99, duration: '30 дней', features: ['Безлимитный трафик', 'До 5 устройств', 'Все локации'] },
    { id: '3months', name: 'Премиум', price: 220, duration: '90 дней', features: ['Приоритетная скорость', 'Любое количество устройств', 'Поддержка 24/7'], popular: true },
  ];

  const sendEmail = (targetEmail, link) => {
    const templateParams = {
      to_email: targetEmail,
      vpn_link: link,
    };

    emailjs.send(
      'service_2dxzs5g',   
      'template_ryie8tk',  
      templateParams,
      'ruIxqrK18Obh1w9-T'    
    )
    .then(() => console.log('Email sent!'))
    .catch((err) => console.error('Email error:', err));
  };

  // ИСПРАВЛЕННАЯ ФУНКЦИЯ ПРОВЕРКИ С РЕКУРСИЕЙ ПРИ ОШИБКАХ
  const checkPaymentStatus = async (txId) => {
    if (!txId) return;

    try {
      const response = await fetch(`https://wastedvpn.ru/api/check-status?tx_id=${txId}`);
      const data = await response.json();

      if (data.status === 'CONFIRMED') {
        setVpnLink(data.vpn_link);
        setPaymentStep('success');
        sendEmail(email, data.vpn_link);
      } else {
        // Если статус не CONFIRMED, пробуем снова через 3 секунды
        setTimeout(() => checkPaymentStatus(txId), 3000);
      }
    } catch (e) {
      console.error("Status check error, retrying...", e);
      // КРИТИЧНО: Если произошла ошибка сети, НЕ останавливаемся, а пробуем снова через 5 секунд
      setTimeout(() => checkPaymentStatus(txId), 5000);
    }
  };

  const handlePay = async () => {
    if (!email) return alert('Введите Email');

    // 1. Сразу открываем пустое окно (чтобы браузер не заблокировал его после await)
    const paymentWindow = window.open('', '_blank');
    if (paymentWindow) {
        paymentWindow.document.write('<h1>Загрузка страницы оплаты...</h1>');
    }

    setPaymentStep('processing');
    
    try {
        const response = await fetch('https://wastedvpn.ru/api/create-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ plan: selectedPlan.id, email: email })
        });
        
        const data = await response.json();
        
        if (data.url && data.transactionId) {
            // 2. Устанавливаем окну реальный адрес оплаты
            if (paymentWindow) {
                paymentWindow.location.href = data.url;
            } else {
                // Если окно всё-таки заблокировано, пробуем открыть по старинке
                window.open(data.url, '_blank');
            }

            // Запускаем бесконечный цикл проверки до успеха
            checkPaymentStatus(data.transactionId);
        } else {
            if (paymentWindow) paymentWindow.close();
            alert('Ошибка при создании платежа');
            setPaymentStep('selection');
        }
    } catch (e) {
        if (paymentWindow) paymentWindow.close();
        alert('Ошибка связи с сервером');
        setPaymentStep('selection');
    }
};

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-indigo-500/30">
      {/* Background Glow - ИСПРАВЛЕНА ОПЕЧАТКА h-[600px] */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-600/10 blur-[120px] pointer-events-none" />

      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold text-2xl tracking-tighter">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">W</div>
          WASTED<span className="text-indigo-500">VPN</span>
        </div>
        <div className="hidden md:flex gap-8 text-sm font-medium text-zinc-400">
          <a href="#features" className="hover:text-white transition">Технологии</a>
          <a href="#pricing" className="hover:text-white transition">Тарифы</a>
          <a href="https://t.me/wasted_support_bot" className="hover:text-white transition">Поддержка</a>
        </div>
        <button onClick={() => { setSelectedPlan(plans[1]); setModalOpen(true); }} className="px-5 py-2 bg-white text-black rounded-full text-sm font-bold hover:bg-indigo-500 hover:text-white transition-all">
          Начать
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-32 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mt-8 text-6xl md:text-8xl font-black tracking-tighter leading-none">
            ИНТЕРНЕТ БЕЗ <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">КОМПРОМИССОВ</span>
          </h1>
          <p className="mt-8 text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
            Забудьте о замедлениях. Наш трафик невозможно отличить от обычного посещения Google. Максимальная скорость и анонимность в одно касание.
          </p>
          <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => { setSelectedPlan(plans[1]); setModalOpen(true); }}
              className="group px-8 py-4 bg-indigo-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-500 transition-all scale-110"
            >
              Подключиться сейчас <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <Shield className="text-indigo-400" />, title: "Полная невидимость", desc: "Используем Reality, чтобы скрыть факт использования VPN от провайдера." },
          { icon: <Zap className="text-cyan-400" />, title: "Скорость до 1 Гбит/с", desc: "Никаких задержек в 4K видео и играх. Сервера на топовом железе." },
          { icon: <Globe className="text-purple-400" />, title: "Глобальная сеть", desc: "Нидерланды, Турция, США и другие локации доступны сразу." }
        ].map((f, i) => (
          <div key={i} className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-indigo-500/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6">{f.icon}</div>
            <h3 className="text-xl font-bold mb-3">{f.title}</h3>
            <p className="text-zinc-400 leading-relaxed text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Честные тарифы</h2>
          <p className="text-zinc-500">Выберите подходящий план и получите доступ мгновенно</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {plans.map((plan) => (
            <div key={plan.id} className={`relative p-8 rounded-[2.5rem] border ${plan.popular ? 'border-indigo-500 bg-indigo-500/5' : 'border-white/10 bg-white/5'} flex flex-col`}>
              {plan.popular && <span className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-500 rounded-full text-xs font-bold">ЛУЧШИЙ ВЫБОР</span>}
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <p className="text-zinc-500 text-sm">{plan.duration}</p>
                </div>
                <div className="text-4xl font-black">{plan.price}₽</div>
              </div>
              <ul className="space-y-4 mb-12 flex-grow">
                {plan.features.map((feat, i) => (
                  <li key={i} className="flex items-center gap-3 text-zinc-300">
                    <Check size={18} className="text-indigo-500" /> {feat}
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => { setSelectedPlan(plan); setModalOpen(true); }}
                className={`w-full py-4 rounded-2xl font-bold transition-all ${plan.popular ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-white text-black hover:bg-zinc-200'}`}
              >
                Выбрать тариф
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:row justify-between gap-8 opacity-50 text-sm">
          <div>© 2026 WASTED VPN. Все права защищены.</div>
          <div className="flex gap-8">
            <a href="#">Приватность</a>
            <a href="#">Условия</a>
            <a href="https://t.me/wastedvpnbot">Telegram</a>
          </div>
        </div>
      </footer>

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-[#111] border border-white/10 p-8 rounded-[2rem] shadow-2xl"
            >
              <button onClick={() => setModalOpen(false)} className="absolute right-6 top-6 text-zinc-500 hover:text-white"><X /></button>
              
              {paymentStep === 'selection' && (
                <div>
                  <h2 className="text-2xl font-bold mb-2">Оформление подписки</h2>
                  <p className="text-zinc-400 mb-8 text-sm">Тариф: {selectedPlan?.name} за {selectedPlan?.price}₽</p>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 ml-1">Ваш Email (для ключа)</label>
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="example@mail.com"
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                    <button 
                      onClick={handlePay}
                      className="w-full py-4 bg-indigo-600 rounded-xl font-bold hover:bg-indigo-500 transition-all mt-4"
                    >
                      Перейти к оплате
                    </button>
                    <p className="text-[10px] text-center text-zinc-600 px-4">
                      Нажимая кнопку, вы соглашаетесь с условиями оферты и политикой конфиденциальности.
                    </p>
                  </div>
                </div>
              )}

              {paymentStep === 'processing' && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
                  <h2 className="text-xl font-bold">Ожидаем оплату...</h2>
                  <p className="text-zinc-500 mt-2 text-sm px-4 leading-relaxed italic">Пожалуйста, завершите платеж в открывшемся окне. Это окно обновится автоматически сразу после подтверждения транзакции банком.</p>
                </div>
              )}

              {paymentStep === 'success' && (
                <div className="text-center py-6">
                  <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check size={40} />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Оплачено!</h2>
                  <p className="text-zinc-400 mb-8 text-sm">Ваш ключ и инструкции отправлены на <span className="text-white font-bold">{email}</span></p>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10 mb-6 flex items-center justify-between overflow-hidden">
                    <code className="text-[10px] text-indigo-400 truncate mr-2 block flex-1 text-left">{vpnLink}</code>
                    <button onClick={() => { navigator.clipboard.writeText(vpnLink); alert('Скопировано'); }} className="text-zinc-500 hover:text-white p-2 shrink-0"><Copy size={16}/></button>
                  </div>
                  <button 
                    onClick={() => setModalOpen(false)}
                    className="w-full py-4 bg-white text-black rounded-xl font-bold hover:bg-zinc-200 transition-all"
                  >
                    Закрыть
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;