import { useState, useRef, useEffect, Fragment } from 'react';
import { Transition } from '@headlessui/react';
import {
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import { aiAPI } from '../services/api';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  guideLink?: boolean;
}

interface AIChatbotProps {
  onOpenGuide?: () => void;
}

export default function AIChatbot({ onOpenGuide }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: 'assistant',
      content: 'Hola! Soy el asistente de BuildApp. Puedo ayudarte con:\n\n- Uso de la plataforma\n- Gestion de proyectos\n- Ventas inmobiliarias\n- Cobranzas\n- Avance de obra\n\nPreguntame lo que necesites!',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [guideShown, setGuideShown] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-open chat after 5 seconds with guide suggestion (only once)
  useEffect(() => {
    if (guideShown) return;
    const seen = localStorage.getItem('buildsys_guide_wizard_seen');
    if (seen === 'true') return;

    const timer = setTimeout(() => {
      setGuideShown(true);
      setIsOpen(true);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          role: 'assistant',
          content: 'Te dejo una guia para que puedas aprovechar todas las caracteristicas de este sistema.',
          timestamp: new Date(),
          guideLink: true,
        },
      ]);
    }, 5000);

    return () => clearTimeout(timer);
  }, [guideShown]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await aiAPI.chat(userMessage.content);

      if (response.data.success) {
        const assistantMessage: Message = {
          id: Date.now() + 1,
          role: 'assistant',
          content: response.data.data.answer,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        const errorMessage: Message = {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'Lo siento, hubo un error al procesar tu consulta. Por favor intenta de nuevo.',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'No pude conectarme con el servicio de IA. Verifica tu conexion e intenta de nuevo.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickQuestions = [
    'Como creo un nuevo proyecto?',
    'Como registro una venta?',
    'Que es el indice CAC?',
  ];

  return (
    <>
      {/* Floating Button */}
      <Transition
        show={!isOpen}
        as={Fragment}
        enter="transition ease-out duration-300"
        enterFrom="opacity-0 scale-50"
        enterTo="opacity-100 scale-100"
        leave="transition ease-in duration-200"
        leaveFrom="opacity-100 scale-100"
        leaveTo="opacity-0 scale-50"
      >
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg hover:scale-110 transition-transform"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          <SparklesIcon className="h-6 w-6 text-white" />
        </button>
      </Transition>

      {/* Chat Window */}
      <Transition
        show={isOpen}
        as={Fragment}
        enter="transition ease-out duration-300"
        enterFrom="opacity-0 scale-95 translate-y-4"
        enterTo="opacity-100 scale-100 translate-y-0"
        leave="transition ease-in duration-200"
        leaveFrom="opacity-100 scale-100 translate-y-0"
        leaveTo="opacity-0 scale-95 translate-y-4"
      >
        <div
          className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] rounded-2xl shadow-2xl overflow-hidden"
          style={{ backgroundColor: 'var(--color-card)', maxHeight: 'calc(100vh - 6rem)' }}
        >
        {/* Header */}
        <div
          className="flex items-center justify-between p-4"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-white/20">
              <SparklesIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Asistente IA</h3>
              <p className="text-xs text-white/80">Powered by Grok</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <XMarkIcon className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Messages */}
        <div
          className="h-80 overflow-y-auto p-4 space-y-4"
          style={{ backgroundColor: 'var(--color-background)' }}
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  message.role === 'user'
                    ? 'rounded-br-md'
                    : 'rounded-bl-md'
                }`}
                style={{
                  backgroundColor:
                    message.role === 'user'
                      ? 'var(--color-primary)'
                      : 'var(--color-card)',
                  color: message.role === 'user' ? 'white' : 'var(--color-text)',
                }}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.guideLink && onOpenGuide && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onOpenGuide();
                    }}
                    className="mt-2 flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 active:scale-95"
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-primary-foreground, white)',
                    }}
                  >
                    <SparklesIcon className="h-3.5 w-3.5" />
                    Abrir Guia de Usuario
                  </button>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div
                className="rounded-2xl rounded-bl-md px-4 py-3"
                style={{ backgroundColor: 'var(--color-card)' }}
              >
                <div className="flex gap-1">
                  <div
                    className="w-2 h-2 rounded-full animate-bounce"
                    style={{ backgroundColor: 'var(--color-primary)', animationDelay: '0ms' }}
                  />
                  <div
                    className="w-2 h-2 rounded-full animate-bounce"
                    style={{ backgroundColor: 'var(--color-primary)', animationDelay: '150ms' }}
                  />
                  <div
                    className="w-2 h-2 rounded-full animate-bounce"
                    style={{ backgroundColor: 'var(--color-primary)', animationDelay: '300ms' }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        {messages.length === 1 && (
          <div
            className="px-4 pb-2 flex flex-wrap gap-2"
            style={{ backgroundColor: 'var(--color-background)' }}
          >
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => setInput(q)}
                className="text-xs px-3 py-1 rounded-full transition-colors"
                style={{
                  backgroundColor: 'var(--color-sidebar-hover)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta..."
              disabled={isLoading}
              className="flex-1 px-4 py-2 rounded-full text-sm outline-none transition-colors"
              style={{
                backgroundColor: 'var(--color-sidebar-hover)',
                color: 'var(--color-text)',
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-2 rounded-full transition-all disabled:opacity-50"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <PaperAirplaneIcon className="h-5 w-5 text-white" />
            </button>
          </div>
        </form>
        </div>
      </Transition>
    </>
  );
}
