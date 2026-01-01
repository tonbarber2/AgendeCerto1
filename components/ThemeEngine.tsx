
import React, { useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';

const ThemeEngine = () => {
  const { adminSettings } = useAppContext();

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', adminSettings.primaryColor);
    root.style.setProperty('--secondary-color', adminSettings.secondaryColor);
    root.style.setProperty('--accent-color', adminSettings.accentColor);
    
    // Configurações de Fonte
    root.style.setProperty('--app-font-family', adminSettings.fontFamily || 'Inter');

    // Configurações de Cores da Lista (Serviços/Produtos)
    root.style.setProperty('--list-title-color', adminSettings.listTitleColor || (adminSettings.themeMode === 'light' ? '#000000' : '#ffffff'));
    root.style.setProperty('--list-price-color', adminSettings.listPriceColor || adminSettings.primaryColor);
    root.style.setProperty('--list-meta-color', adminSettings.listMetaColor || (adminSettings.themeMode === 'light' ? '#6b7280' : '#9ca3af'));

    // Novas cores de texto personalizadas
    root.style.setProperty('--text-main', adminSettings.textColor);
    root.style.setProperty('--text-muted', adminSettings.mutedTextColor);
    
    // Calcula cores auxiliares (versões com opacidade)
    root.style.setProperty('--primary-color-20', `${adminSettings.primaryColor}33`); // 20% opacity
    root.style.setProperty('--primary-color-10', `${adminSettings.primaryColor}1a`); // 10% opacity

    if (adminSettings.themeMode === 'light') {
      root.style.setProperty('--app-bg', '#ffffff'); // Branco Puro
      root.style.setProperty('--surface-card', '#ffffff'); 
      root.style.setProperty('--surface-card-hover', '#f8fafc'); // gray-50
      root.style.setProperty('--border-main', '#e2e8f0'); // slate-200
      root.style.setProperty('--header-bg', '#ffffff');
      root.classList.add('light-mode');
      root.classList.remove('dark-mode');
    } else {
      root.style.setProperty('--app-bg', '#000000'); // Preto Puro
      root.style.setProperty('--surface-card', '#18181b'); // zinc-900 (leve contraste com preto fundo)
      root.style.setProperty('--surface-card-hover', '#27272a'); // zinc-800
      root.style.setProperty('--border-main', '#27272a'); // zinc-800
      root.style.setProperty('--header-bg', '#09090b'); // zinc-950
      root.classList.add('dark-mode');
      root.classList.remove('light-mode');
    }
  }, [adminSettings]);

  return (
    <style dangerouslySetInnerHTML={{ __html: `
      :root {
        --primary-color: ${adminSettings.primaryColor};
        --secondary-color: ${adminSettings.secondaryColor};
        --accent-color: ${adminSettings.accentColor};
        --text-main: ${adminSettings.textColor};
        --text-muted: ${adminSettings.mutedTextColor};
      }
      
      body { 
        background-color: var(--app-bg) !important;
        color: var(--text-main) !important;
        font-family: var(--app-font-family), sans-serif !important;
        transition: background-color 0.3s ease, color 0.3s ease;
      }
      
      /* Sobrescrita Global de Cores de Texto para Personalização Total */
      .text-white, .text-gray-50, .text-gray-100, .text-gray-200, .text-gray-300, 
      h1, h2, h3, h4, 
      span:not(.text-theme-primary):not(.text-theme-accent):not(.text-red-400):not(.text-green-500):not(.text-white-force):not(.list-item-title):not(.list-item-price):not(.list-item-meta) { 
        color: var(--text-main) !important; 
      }
      
      .text-gray-400, .text-gray-500, .text-gray-600, p, label { 
        color: var(--text-muted) !important; 
      }

      /* Classes específicas para listas (Serviços/Produtos) */
      .list-item-title { color: var(--list-title-color) !important; }
      .list-item-price { color: var(--list-price-color) !important; }
      .list-item-meta { color: var(--list-meta-color) !important; }

      /* Classes para forçar cores específicas independente do tema */
      .text-white-force {
        color: #ffffff !important;
      }

      /* Sobrescrita de Fundos e Superfícies */
      .bg-gray-800, .bg-gray-900\/40, .bg-gray-900\/50, .bg-gray-900\/60, .bg-gray-900\/80 { 
        background-color: var(--surface-card) !important; 
      }
      .hover\\:bg-gray-800\\/30:hover {
        background-color: var(--surface-card-hover) !important;
      }
      .bg-gray-900 { 
        background-color: var(--header-bg) !important; 
      }

      /* Bordas Adaptativas */
      .border-gray-800, .border-gray-700, .border-gray-600 { 
        border-color: var(--border-main) !important; 
      }

      /* Classes utilitárias dinâmicas */
      .bg-theme-primary { background-color: var(--primary-color) !important; }
      .text-theme-primary { color: var(--primary-color) !important; }
      .border-theme-primary { border-color: var(--primary-color) !important; }
      
      /* Botões */
      .btn-primary {
        background-color: var(--primary-color) !important;
        color: #ffffff !important; 
      }
      .btn-outline-primary {
        background-color: var(--primary-color-10) !important;
        border: 1px solid var(--primary-color-20) !important;
        color: var(--primary-color) !important;
      }

      /* Inputs adaptativos */
      input, select, textarea {
        background-color: var(--surface-card) !important;
        color: var(--text-main) !important;
        border-color: var(--border-main) !important;
      }
      input::placeholder {
        color: var(--text-muted) !important;
        opacity: 0.6;
      }

      /* Navegação inferior (Admin) */
      nav.fixed.bottom-0 {
        background-color: var(--surface-card) !important;
        backdrop-blur: 10px;
        border-top: 1px solid var(--border-main) !important;
      }
    ` }} />
  );
};

export default ThemeEngine;
