import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from './context/AppContext';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const { favorites, watched, toggleFavorite, toggleWatched } = useContext(AppContext);
  const [activeFilter, setActiveFilter] = useState('all'); // Corrigido: erro de digitação no useState anterior

  //Listagem principal
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  //Modal de detalhes
  const [selectedEpisodeId, setSelectedEpisodeId] = useState(null);
  const [selectedEpisodeData, setSelectedEpisodeData] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  //Buscar a lista dos episodios
  useEffect(() => {
    setLoading(true);
    const query = `
      query GetEpisodes($name: String) {
        episodes(filter: { name: $name }) {
          results {
            id
            name
            air_date
            episode
            characters { id }
          }
        }
      }
    `;

    fetch('https://rickandmortyapi.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: query,
        variables: { name: searchTerm }
      })
    })
      .then((res) => res.json())
      .then((resJson) => {
        if (resJson.errors) {
          setError(resJson.errors[0]);
        } else {
          setData(resJson.data);
          setError(null);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  }, [searchTerm]); 

  //Função que ira buscar os detalhes dos personagens do episodio clicado
  const handleOpenDetails = (id) => {
    setSelectedEpisodeId(id);
    loadingDetails === false && setLoadingDetails(true);

    const query = `
      query GetEpisodeDetails($id: ID!) {
        episode(id: $id) {
          name
          episode
          air_date
          characters {
            id
            name
            image
            species
            status
          }  
        }
       }
    `;

    fetch('https://rickandmortyapi.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: query,
        variables: { id: id }
      })
    })
    .then((res) => res.json())
    .then((resJson) => {
      if (resJson.data) {
        setSelectedEpisodeData(resJson.data.episode);
      }
      setLoadingDetails(false);
    })
    .catch(() => {
      setLoadingDetails(false);
    });
  };
  
  const isFav = (id) => favorites.includes(id);
  const isWatched = (id) => watched.includes(id);

  return (
    <div className="min-h-screen bg-[#150f21] text-gray-100 font-sans p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-extrabold text-center mb-2 text-purple-400 tracking-wide">Rick and Morty Episodes</h1>
        <p className="text-center text-gray-400 mb-8">Lista de Episódios e controle Pessoal</p>

        {/* Barra de Busca e Filtros Avançados Estilo Abas Unidos */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-10 w-full max-w-3xl mx-auto px-4">
          <input
            type="text"
            placeholder="Buscar episódio pelo nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="p-3 rounded-xl bg-white/[0.03] text-white border border-white/[0.08] w-full md:max-w-md shadow-inner focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all placeholder-white/20 backdrop-blur-md"
          />
          
          {/* Grupo de Filtros Estilo Abas */}
          <div className="flex bg-white/[0.03] border border-white/[0.08] p-1 rounded-xl backdrop-blur-md w-full sm:w-auto overflow-x-auto sm:overflow-x-visible whitespace-nowrap">
            <button
              onClick={() => setActiveFilter('all')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              📺 Todos
            </button>
            <button
              onClick={() => setActiveFilter('favorites')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                activeFilter === 'favorites'
                  ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20'
                  : 'text-gray-400 hover:text-yellow-400/80'
              }`}
            >
              ⭐ Favoritos
            </button>
            <button
              onClick={() => setActiveFilter('watched')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                activeFilter === 'watched'
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'text-gray-400 hover:text-emerald-400/80'
              }`}
            >
              ✓ Assistidos
            </button>
          </div>
        </div>
          
        {/**Loading interno */}
        {loading && (
          <div className="text-center py-12 text-purple-300 text-xl animate-pulse">
            Carregando episódios...
          </div>
        )}
            
        {error && (
          <div className="text-center py-12 text-red-400 text-xl">
            Nenhum Episódio encontrado...
          </div>
        )}

        {/* Grid de Cards dos Episódios */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {data?.episodes?.results
              ?.filter((ep) => {
                if (activeFilter === 'favorites') return isFav(ep.id);
                if (activeFilter === 'watched') return isWatched(ep.id);
                return true;
              })
              ?.map((ep) => (
                <div 
                  key={ep.id}
                  onClick={() => handleOpenDetails(ep.id)} 
                  className={`p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 cursor-pointer flex flex-col justify-between h-full group
                    ${isFav(ep.id) 
                      ? 'bg-yellow-500/[0.06] border-yellow-500/30 shadow-[0_8px_32px_0_rgba(234,179,8,0.03)] hover:border-yellow-400' 
                      : 'bg-white/[0.02] border-white/[0.05] shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] hover:bg-white/[0.04] hover:border-purple-500/30'
                    }`}
                >
                  {/* Conteúdo de Texto */}
                  <div className="space-y-3">
                    {/* Tag de Temporada (Badge) */}
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-extrabold tracking-widest uppercase px-2.5 py-1 rounded-md border inline-block w-fit
                        ${isFav(ep.id) 
                          ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' 
                          : 'bg-white/5 text-gray-300 border-white/10'
                        }`}
                      >
                        {ep.episode}
                      </span>
                    </div>

                    {/* Título e Data */}
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors duration-200 line-clamp-2">
                        {ep.name}
                      </h3>
                      <p className="text-gray-400 text-xs mt-1 font-medium tracking-wide">
                        {ep.air_date}
                      </p>
                    </div>

                    {/* Contador de Personagens */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-xs">✨</span>
                      <p className="text-xs text-purple-300/80 font-medium">
                        {ep.characters?.length || 0} personagens participaram
                      </p>
                    </div>
                  </div>
                  
                  {/* Botões - Fixos no Rodapé */}
                  <div 
                    className="mt-6 flex gap-3 border-t border-white/[0.05] pt-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button 
                      onClick={() => toggleFavorite(ep.id)}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer
                        ${isFav(ep.id) 
                          ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' 
                          : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/5'
                        }`}
                    >
                      {isFav(ep.id) ? '★ Favoritado' : '☆ Favoritar'}
                    </button>
                    <button 
                      onClick={() => toggleWatched(ep.id)}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer
                        ${isWatched(ep.id) 
                          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/5'
                        }`}
                    >
                      {isWatched(ep.id) ? '✓ Assistido' : '○ Marcar assistido'}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* ======== Modal de Detalhes ======== */}
      {selectedEpisodeId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#1a1130] border border-purple-900 w-full max-w-2xl rounded-2xl max-h-[85vh] flex flex-col shadow-2xl">

            {/**Cabeçalho do modal */}
            <div className="p-6 border-b border-purple-900 flex justify-between items-start">
              <div>
                <span className="text-xs font-bold text-purple-400 tracking-widest uppercase block mb-1">
                  {loadingDetails ? 'Carregando...' : selectedEpisodeData?.episode}
                </span>
                <h2 className="text-2xl font-bold text-white">
                  {loadingDetails ? 'Buscando informações...' : selectedEpisodeData?.name}
                </h2>
                {!loadingDetails && selectedEpisodeData?.air_date && (
                  <p className="text-xs text-gray-400 mt-1">Lançamento: {selectedEpisodeData.air_date}</p>
                )}
              </div>
              <button
                onClick={() => { setSelectedEpisodeId(null); setSelectedEpisodeData(null); }}
                className="text-gray-400 hover:text-white bg-[#251845] px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer"
              >
                ✕ Fechar
              </button>
            </div>

            {/**Conteúdo do Modal - Lista de Personagens */}
            <div className="p-6 overflow-auto flex-1">
              {loadingDetails ? (
                <div className="text-center py-12 text-purple-300 animate-pulse text-lg">
                  Carregando lista de personagens...
                </div>  
              ) : (
                <div>
                  <h4 className="text-sm font-semibold text-purple-400 mb-4 uppercase tracking-wider">
                    Personagens neste episódio ({selectedEpisodeData?.characters?.length || 0})
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {selectedEpisodeData?.characters?.map((char) => (
                      <div
                        key={char.id} 
                        className="bg-[#110922] p-3 rounded-xl border border-purple-950 flex items-center gap-3"
                      >
                        <img
                          src={char.image}
                          alt={char.name}
                          className="w-12 h-12 rounded-full border border-purple-500/30 object-cover flex-shrink-0"
                        />
                        <div className="overflow-hidden">
                          <p className="text-sm font-bold text-white truncate">
                            {char.name}  
                          </p>    
                          <p className="text-xs text-gray-400 truncate">
                            {char.species} - <span className={`font-semibold ${char.status === 'Alive' ? 'text-green-400' : char.status === 'Dead' ? 'text-red-400' : 'text-gray-400'}`}>{char.status}</span>
                          </p>
                        </div>
                      </div> 
                    ))}
                  </div>
                </div> 
              )}
            </div>
          </div> 
        </div>
      )}
    </div>  
  );
}