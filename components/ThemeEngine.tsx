
import React, { useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';

const ThemeEngine = () => {
  const { adminSettings } = useAppContext();

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', adminSettings.primaryColor);
    root.style.setProperty('--secondary-color', adminSettings.secondaryColor);
    root.style.setProperty('--accent-color', adminSettings.accentColor);
    root.style.setProperty('--app-bg', adminSettings.backgroundColor);
    
    // Novas cores de texto personalizadas
    root.style.setProperty('--text-main', adminSettings.textColor);
    root.style.setProperty('--text-muted', adminSettings.mutedTextColor);
    
    // Calcula cores auxiliares (versões com opacidade)
    root.style.setProperty('--primary-color-20', `${adminSettings.primaryColor}33`); // 20% opacity
    root.style.setProperty('--primary-color-10', `${adminSettings.primaryColor}1a`); // 10% opacity

    if (adminSettings.themeMode === 'light') {
      root.style.setProperty('--surface-card', '#ffffff'); // Branco puro
      root.style.setProperty('--surface-card-hover', '#f1f5f9'); // slate-100
      root.style.setProperty('--border-main', '#e2e8f0'); // slate-200
      root.style.setProperty('--header-bg', '#ffffff');
      root.classList.add('light-mode');
      root.classList.remove('dark-mode');
    } else {
      root.style.setProperty('--surface-card', 'rgba(17, 24, 39, 0.6)'); // gray-900/60
      root.style.setProperty('--surface-card-hover', 'rgba(31, 41, 55, 0.8)'); // gray-800
      root.style.setProperty('--border-main', '#1e293b'); // slate-800
      root.style.setProperty('--header-bg', 'rgba(17, 24, 39, 0.4)');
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
        --app-bg: ${adminSettings.backgroundColor};
        --text-main: ${adminSettings.textColor};
        --text-muted: ${adminSettings.mutedTextColor};
      }
      
      body { 
        background-color: var(--app-bg) !important;
        color: var(--text-main) !important;
        transition: background-color 0.3s ease, color 0.3s ease;
      }
      
      /* Sobrescrita Global de Cores de Texto para Personalização Total */
      .text-white, .text-gray-50, .text-gray-100, .text-gray-200, .text-gray-300, 
      h1, h2, h3, h4, 
      span:not(.text-theme-primary):not(.text-theme-accent):not(.text-red-400):not(.text-green-500):not(.text-white-force) { 
        color: var(--text-main) !important; 
      }
      
      .text-gray-400, .text-gray-500, .text-gray-600, p, label { 
        color: var(--text-muted) !important; 
      }

      /* Classes para forçar cores específicas independente do tema */
      .text-white-force {
        color: #ffffff !important;
      }

      /* Sobrescrita de Fundos e Superfícies */
      .bg-gray-800, .bg-gray-900\/40, .bg-gray-900\/50, .bg-gray-900\/60 { 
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
