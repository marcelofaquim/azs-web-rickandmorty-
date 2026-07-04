//Arquivo para salvar localmente os Ep favoritos

import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

//Buscará o estado salvo no LocalStorage
export const AppProvider = ({ children }) => {
 const[favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('az_favorites');
    return saved ? JSON.parse(saved) : [];
 });

 const [watched, setWatched] = useState(() => {
   const saved = localStorage.getItem('az_watched');
   return saved ? JSON.parse(saved) : [];
 })

 //Salva as atualizações das listagem no LocalStorage
 useEffect(() => {
    localStorage.setItem('az_favorites', JSON.stringify(favorites));
 }, [favorites]);
 
 useEffect(() => {
    localStorage.setItem('az_watched', JSON.stringify(watched));
 }, [watched]);
 
 //Adicionar e remover

 const toggleFavorite = (id) => {
    setFavorites((prev) =>
        prev.includes(id) ? prev.filter((favId) => favId !== id) : [...prev, id]
    );
   };

   const toggleWatched = (id) => {
    setWatched((prev) =>
        prev.includes(id) ? prev.filter((wId) => wId !== id) : [...prev, id]
    );
   };

   return (
    <AppContext.Provider value={{ favorites, watched, toggleFavorite, toggleWatched}}>
      {children}  
    </AppContext.Provider>
   )
 }
 
