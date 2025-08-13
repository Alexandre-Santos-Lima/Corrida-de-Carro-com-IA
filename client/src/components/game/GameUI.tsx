import { useRacing } from "../../lib/stores/useRacing";
import { useAudio } from "../../lib/stores/useAudio";
import { useGame } from "../../lib/stores/useGame";

export function GameUI() {
  const { 
    positions, 
    lapTimes, 
    currentLap, 
    totalLaps, 
    raceFinished, 
    raceTime,
    resetRace 
  } = useRacing();
  const { toggleMute, isMuted } = useAudio();
  const { restart } = useGame();
  
  const playerPosition = positions.find((p: any) => p.racerId === 0);
  const playerRank = playerPosition ? positions.indexOf(playerPosition) + 1 : 4;
  
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const ms = Math.floor((time % 1000) / 10);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };
  
  const handleRestart = () => {
    resetRace();
    restart();
  };
  
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Main HUD */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg pointer-events-auto">
        <div className="text-2xl font-bold mb-2">Posição: {playerRank}/4</div>
        <div className="text-lg">Volta: {currentLap}/{totalLaps}</div>
        <div className="text-lg">Tempo: {formatTime(raceTime)}</div>
        {lapTimes.length > 0 && (
          <div className="text-sm mt-2">
            Melhor Volta: {formatTime(Math.min(...lapTimes))}
          </div>
        )}
      </div>
      
      {/* Race positions */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-75 text-white p-4 rounded-lg">
        <h3 className="text-lg font-bold mb-2">Posições</h3>
        {positions.map((pos: any, index: number) => (
          <div key={pos.racerId} className={`text-sm ${pos.racerId === 0 ? 'text-yellow-400 font-bold' : ''}`}>
            {index + 1}. {pos.racerId === 0 ? 'Você' : `Bot ${pos.racerId}`}
          </div>
        ))}
      </div>
      
      {/* Controls help */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg text-sm">
        <div className="font-bold mb-1">Controles:</div>
        <div>W/↑ - Acelerar</div>
        <div>S/↓ - Ré</div>
        <div>A/←, D/→ - Virar</div>
        <div>Espaço - Freio</div>
      </div>
      
      {/* Audio and restart controls */}
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-75 text-white p-4 rounded-lg pointer-events-auto">
        <button 
          onClick={toggleMute}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded mr-2"
        >
          {isMuted ? 'Som' : 'Mudo'}
        </button>
        <button 
          onClick={handleRestart}
          className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded"
        >
          Reiniciar
        </button>
      </div>
      
      {/* Race finished overlay */}
      {raceFinished && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center pointer-events-auto">
          <div className="bg-white p-8 rounded-lg text-center">
            <h2 className="text-3xl font-bold mb-4">Corrida Terminada!</h2>
            <p className="text-xl mb-2">Posição Final: {playerRank}/4</p>
            <p className="text-lg mb-4">Tempo Total: {formatTime(raceTime)}</p>
            {lapTimes.length > 0 && (
              <p className="text-lg mb-4">Melhor Volta: {formatTime(Math.min(...lapTimes))}</p>
            )}
            <button 
              onClick={handleRestart}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-lg"
            >
              Correr Novamente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}