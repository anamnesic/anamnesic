import { useEffect } from 'react';

export function useMobileInteraction(sidebarOpen, setSidebarOpen) {
  useEffect(() => {
    if (!sidebarOpen) return;

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    const handleClickOutside = (e) => {
      const sidebar = document.querySelector('aside');
      const hamburger = document.querySelector('header button[aria-label="Abrir menu"]');
      const profileButton = document.querySelector('header button[aria-label="Abrir menu de perfil"]');
      const closeButton = document.querySelector('aside button[aria-label="Fechar menu"]');
      
      // Verificar se o clique foi em qualquer um dos botões que devem abrir a sidebar
      const isClickOnOpenButton = 
        hamburger?.contains(e.target) || 
        profileButton?.contains(e.target);
      
      // Verificar se o clique foi no botão de fechar dentro da sidebar
      const isClickOnCloseButton = closeButton?.contains(e.target);
      
      // Se o clique foi na sidebar (exceto botão fechar) ou em botões de abrir, não fechar
      if (sidebar?.contains(e.target) && !isClickOnCloseButton) {
        return;
      }
      
      // Se o clique foi em botões de abrir, não fazer nada (sidebar já está aberta)
      if (isClickOnOpenButton) {
        return;
      }
      
      // Qualquer outro clique fora fecha a sidebar
      setSidebarOpen(false);
    };

    window.addEventListener('keydown', handleEscape);
    window.addEventListener('click', handleClickOutside);

    return () => {
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('click', handleClickOutside);
    };
  }, [sidebarOpen, setSidebarOpen]);
}