import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Html } from '@react-three/drei';
import { Play, Sparkles, Users, Globe, ChevronRight, RotateCcw, User } from 'lucide-react';
import BoomerangVideoBg from './BoomerangVideoBg';
import './App.css';

const BG_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260511_131941_d136af49-e243-493a-be14-6ff3f24e09e6.mp4';

// --- CONSTANTS ---
const DISTRICTS = [
  { id: 1, name: 'Khu vực 1', color: '#ff6b6b', range: [1, 14] },
  { id: 2, name: 'Khu vực 2', color: '#4dabf7', range: [15, 28] },
  { id: 3, name: 'Khu vực 3', color: '#51cf66', range: [29, 42] },
  { id: 4, name: 'Khu vực 4', color: '#fcc419', range: [43, 56] },
  { id: 5, name: 'Khu vực 5', color: '#cc5de8', range: [57, 70] },
  { id: 6, name: 'Khu vực 6', color: '#ff922b', range: [71, 85] },
];

const SHOP_TYPES = {
  'Tiệm Hoa': { icon: '🌺', maxSize: 3 },
  'Tiệm Vàng': { icon: '💰', maxSize: 4 },
  'Nhà Hàng': { icon: '🍵', maxSize: 5 },
  'Rạp Phim': { icon: '🎬', maxSize: 6 },
  'Tiệm Bánh': { icon: '🥐', maxSize: 4 },
  'Tiệm Giặt ủi': { icon: '👕', maxSize: 4 },
  'Xưởng May': { icon: '🧵', maxSize: 5 },
  'Siêu Thị': { icon: '🛒', maxSize: 6 }
};
const SHOP_KEYS = Object.keys(SHOP_TYPES);

const DEAL_RULES = {
  3: {
    1: { dealTiles: 7, keepTiles: 5, dealShops: 5 },
    2: { dealTiles: 6, keepTiles: 4, dealShops: 4 },
    3: { dealTiles: 6, keepTiles: 4, dealShops: 4 },
    4: { dealTiles: 6, keepTiles: 4, dealShops: 4 },
    5: { dealTiles: 6, keepTiles: 4, dealShops: 4 },
    6: { dealTiles: 6, keepTiles: 4, dealShops: 4 },
  },
  4: {
    1: { dealTiles: 6, keepTiles: 4, dealShops: 4 },
    2: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
    3: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
    4: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
    5: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
    6: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
  },
  5: {
    1: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
    2: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
    3: { dealTiles: 5, keepTiles: 3, dealShops: 3 },
    4: { dealTiles: 4, keepTiles: 2, dealShops: 2 },
    5: { dealTiles: 4, keepTiles: 2, dealShops: 2 },
    6: { dealTiles: 4, keepTiles: 2, dealShops: 2 },
  }
};

const PLAYER_COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#fcc419', '#cc5de8'];

// --- UTILS ---
function getDistrictForTile(tileNumber) { return DISTRICTS.find(d => tileNumber >= d.range[0] && tileNumber <= d.range[1]); }
function getRandomElements(arr, num) { return [...arr].sort(() => 0.5 - Math.random()).slice(0, num); }
function getRandomShops(num) {
  const result = [];
  for (let i = 0; i < num; i++) result.push(SHOP_KEYS[Math.floor(Math.random() * SHOP_KEYS.length)]);
  return result;
}
function getClusterIncome(size, maxSize) {
  let income = 0; let remaining = size;
  while (remaining > 0) {
    let currentSize = Math.min(remaining, maxSize);
    if (currentSize === 1) income += 10000;
    else if (currentSize === 2) income += 20000;
    else if (currentSize === 3) income += (maxSize === 3 ? 50000 : 40000);
    else if (currentSize === 4) income += (maxSize === 4 ? 80000 : 60000);
    else if (currentSize === 5) income += (maxSize === 5 ? 110000 : 80000);
    else if (currentSize >= 6) income += 140000;
    remaining -= currentSize;
  }
  return income;
}
function getNeighbors(tile) {
  const neighbors = [];
  if (tile % 7 !== 1) neighbors.push(tile - 1);
  if (tile % 7 !== 0 && tile < 85) neighbors.push(tile + 1);
  if (tile > 7) neighbors.push(tile - 7);
  if (tile <= 78) neighbors.push(tile + 7);
  return neighbors;
}
function isFrontage(tile) {
  if (tile <= 7) return true;
  if (tile >= 78) return true;
  if (tile % 7 === 1) return true;
  if (tile % 7 === 0) return true;
  return false;
}
function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
}

// --- R3F COMPONENTS ---
function BoardTile({ tileNumber, district, ownerId, ownerColor, placedShop, frontage, onClick, isHoveredTarget }) {
  const row = Math.floor((tileNumber - 1) / 7);
  const col = (tileNumber - 1) % 7;
  const x = (col - 3) * 1.1; 
  const z = (row - 6) * 1.1; 
  const [hovered, setHovered] = useState(false);

  return (
    <group 
      position={[x, 0, z]} 
      onClick={(e) => { e.stopPropagation(); onClick(tileNumber); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1, 0.2, 1]} />
        <meshStandardMaterial color={hovered && isHoveredTarget ? '#fff' : (district?.color || '#eee')} />
      </mesh>
      {frontage && (
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[1.08, 0.1, 1.08]} />
          <meshStandardMaterial color="#ffd54f" emissive="#ffd54f" emissiveIntensity={0.8} />
        </mesh>
      )}
      <Text position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.3} color="white" outlineWidth={0.02} outlineColor="black">
        {tileNumber.toString()}
      </Text>
      {ownerId && (
        <mesh position={[0.3, 0.2, 0.3]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.2, 16]} />
          <meshStandardMaterial color={ownerColor} />
        </mesh>
      )}
      {placedShop && (
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.7, 0.3, 0.7]} />
          <meshStandardMaterial color="#333" />
          <Html position={[0, 0.16, 0]} center transform rotation={[-Math.PI / 2, 0, 0]}>
            <div style={{ fontSize: '24px', display: 'flex', alignItems: 'center', justifyItems: 'center', pointerEvents: 'none' }}>
              {SHOP_TYPES[placedShop].icon}
            </div>
          </Html>
        </mesh>
      )}
    </group>
  );
}

export default function App() {
  // GLOBAL GAME STATE (Local hotseat)
  const [gameState, setGameState] = useState({
    gameStage: 'SETUP', // SETUP, PLAYING, GAMEOVER
    numPlayers: 3,
    players: [],
    round: 1,
    phase: 1,
    availableTilesDeck: Array.from({ length: 85 }, (_, i) => i + 1),
    tileOwnership: {},
    tileShops: {},
    activePlayerTurn: 0,
    drawnCards: [],
    tradeProposal: null,
    incomeReport: null
  });

  // LOCAL UI STATE
  const [selectedToDiscard, setSelectedToDiscard] = useState([]);
  const [localTradeDraft, setLocalTradeDraft] = useState({
    fromPlayer: null, toPlayer: null,
    offerMoney: 0, offerTiles: [], offerShops: [],
    requestMoney: 0, requestTiles: [], requestShops: [],
    status: 'DRAFTING'
  });
  const [selectedShopToPlace, setSelectedShopToPlace] = useState(null);

  // LOBBY / SETUP STATE
  const [gameMode, setGameMode] = useState(null);
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');

  const tiles = Array.from({ length: 85 }, (_, i) => i + 1);

  // --- GAME LOGIC ---
  const handleStartGame = () => {
    if (gameMode === 'local' && gameState.numPlayers) {
      const initialPlayers = Array.from({ length: gameState.numPlayers }, (_, i) => ({
        id: i + 1, name: `Người chơi ${i + 1}`, color: PLAYER_COLORS[i],
        money: 50000, shops: []
      }));
      
      let deck = Array.from({ length: 85 }, (_, i) => i + 1);
      const rules = DEAL_RULES[gameState.numPlayers][1];
      const drawn = getRandomElements(deck, rules.dealTiles);
      deck = deck.filter(t => !drawn.includes(t));

      setGameState({
        ...gameState,
        gameStage: 'PLAYING',
        players: initialPlayers,
        round: 1, phase: 1,
        availableTilesDeck: deck,
        tileOwnership: {}, tileShops: {},
        activePlayerTurn: initialPlayers[0].id,
        drawnCards: drawn,
        tradeProposal: null,
        incomeReport: null
      });
    } else if (gameMode === 'online' && playerName && roomCode) {
      alert("Chế độ Online đã được tắt để tối ưu (Theo yêu cầu). Vui lòng chọn Local!");
    }
  };

  const startPhase1ForNextPlayer = (currentPlayerId, currentDeck, stateToUpdate) => {
    const rules = DEAL_RULES[gameState.numPlayers][stateToUpdate.round];
    const currentIndex = stateToUpdate.players.findIndex(p => p.id === currentPlayerId);
    if (currentIndex + 1 < gameState.numPlayers) {
      const nextPlayerId = stateToUpdate.players[currentIndex + 1].id;
      const drawn = getRandomElements(currentDeck, rules.dealTiles);
      const newDeck = currentDeck.filter(t => !drawn.includes(t));
      
      setGameState({
        ...stateToUpdate,
        activePlayerTurn: nextPlayerId,
        drawnCards: drawn,
        availableTilesDeck: newDeck
      });
    } else {
      const updatedPlayers = stateToUpdate.players.map(p => {
        const newShops = getRandomShops(rules.dealShops);
        return { ...p, shops: [...p.shops, ...newShops] };
      });
      setGameState({
        ...stateToUpdate,
        players: updatedPlayers,
        phase: 3,
        activePlayerTurn: null,
        drawnCards: [],
        tradeProposal: null
      });
    }
  };

  const handleToggleDiscardTile = (tile) => {
    const rules = DEAL_RULES[gameState.numPlayers][gameState.round];
    const maxDiscards = rules.dealTiles - rules.keepTiles;
    if (selectedToDiscard.includes(tile)) {
      setSelectedToDiscard(selectedToDiscard.filter(t => t !== tile));
    } else {
      if (selectedToDiscard.length < maxDiscards) {
        setSelectedToDiscard([...selectedToDiscard, tile]);
      }
    }
  };

  const confirmPhase1Selection = () => {
    const rules = DEAL_RULES[gameState.numPlayers][gameState.round];
    const expectedDiscards = rules.dealTiles - rules.keepTiles;
    if (selectedToDiscard.length !== expectedDiscards) {
      alert(`Bạn phải loại bỏ đúng ${expectedDiscards} thẻ đất!`); return;
    }

    const newOwnership = { ...gameState.tileOwnership };
    gameState.drawnCards.forEach(t => { 
      if (!selectedToDiscard.includes(t)) { newOwnership[t] = gameState.activePlayerTurn; }
    });

    const tempState = { ...gameState, tileOwnership: newOwnership };
    setSelectedToDiscard([]);
    
    startPhase1ForNextPlayer(gameState.activePlayerTurn, gameState.availableTilesDeck, tempState);
  };

  // --- TRADE LOGIC ---
  const toggleTradeItem = (type, item) => {
    const updated = { ...localTradeDraft };
    const arr = updated[type];
    if (arr.includes(item)) updated[type] = arr.filter(i => i !== item);
    else updated[type] = [...arr, item];
    setLocalTradeDraft(updated);
  };

  const submitTrade = () => {
    if (!localTradeDraft.fromPlayer || !localTradeDraft.toPlayer) {
      alert("Vui lòng chọn người gửi và người nhận."); return;
    }
    if (localTradeDraft.fromPlayer === localTradeDraft.toPlayer) {
      alert("Không thể tự trade với chính mình."); return;
    }
    const fromP = gameState.players.find(p => p.id === localTradeDraft.fromPlayer);
    const toP = gameState.players.find(p => p.id === localTradeDraft.toPlayer);
    if (fromP.money < localTradeDraft.offerMoney) { alert(`${fromP.name} không đủ tiền để đề nghị!`); return; }
    if (toP.money < localTradeDraft.requestMoney) { alert(`${toP.name} không có đủ tiền để bạn yêu cầu!`); return; }
    
    const finalizedTrade = { ...localTradeDraft, status: 'PENDING' };
    setGameState({ ...gameState, tradeProposal: finalizedTrade });
  };

  const acceptTrade = () => {
    const proposal = gameState.tradeProposal;
    const newPlayers = gameState.players.map(p => {
      let newMoney = p.money; let newShops = [...p.shops];
      if (p.id === proposal.fromPlayer) {
        newMoney -= parseInt(proposal.offerMoney) || 0;
        newMoney += parseInt(proposal.requestMoney) || 0;
        proposal.offerShops.forEach(s => {
          const idx = newShops.indexOf(s);
          if (idx !== -1) newShops.splice(idx, 1);
        });
        newShops.push(...proposal.requestShops);
      }
      if (p.id === proposal.toPlayer) {
        newMoney -= parseInt(proposal.requestMoney) || 0;
        newMoney += parseInt(proposal.offerMoney) || 0;
        proposal.requestShops.forEach(s => {
          const idx = newShops.indexOf(s);
          if (idx !== -1) newShops.splice(idx, 1);
        });
        newShops.push(...proposal.offerShops);
      }
      return { ...p, money: newMoney, shops: newShops };
    });

    const newOwnership = { ...gameState.tileOwnership };
    proposal.offerTiles.forEach(t => { newOwnership[t] = proposal.toPlayer; });
    proposal.requestTiles.forEach(t => { newOwnership[t] = proposal.fromPlayer; });
    
    setGameState({ 
      ...gameState, 
      players: newPlayers, 
      tileOwnership: newOwnership, 
      tradeProposal: null 
    });
    setLocalTradeDraft({ offerTiles: [], offerShops: [], requestTiles: [], requestShops: [], offerMoney: 0, requestMoney: 0, status: 'DRAFTING', fromPlayer: null, toPlayer: null });
  };

  const rejectTrade = () => {
    setGameState({ ...gameState, tradeProposal: null });
  };

  const handleTileClick = (tileNumber) => {
    if (gameState.phase !== 4 || !selectedShopToPlace) return;
    const ownerId = gameState.tileOwnership[tileNumber];
    if (ownerId !== selectedShopToPlace.playerId) { alert("Bạn chỉ có thể đặt cửa hàng lên ô đất của bạn!"); return; }
    if (gameState.tileShops[tileNumber]) { alert("Ô đất này đã có cửa hàng!"); return; }

    const newTileShops = { ...gameState.tileShops };
    newTileShops[tileNumber] = selectedShopToPlace.shopName;

    const newPlayers = gameState.players.map(p => {
      if (p.id === selectedShopToPlace.playerId) {
        const newShops = [...p.shops];
        newShops.splice(selectedShopToPlace.shopIndex, 1);
        return { ...p, shops: newShops };
      }
      return p;
    });

    setGameState({ ...gameState, tileShops: newTileShops, players: newPlayers });
    setSelectedShopToPlace(null);
  };

  const processIncome = () => {
    const visited = new Set(); const clusters = [];
    for (let i = 1; i <= 85; i++) {
      if (!visited.has(i) && gameState.tileOwnership[i] && gameState.tileShops[i]) {
        const owner = gameState.tileOwnership[i]; const shopType = gameState.tileShops[i];
        const cluster = []; const queue = [i]; visited.add(i);

        while (queue.length > 0) {
          const curr = queue.shift(); cluster.push(curr);
          const neighbors = getNeighbors(curr);
          for (let n of neighbors) {
            if (!visited.has(n) && gameState.tileOwnership[n] === owner && gameState.tileShops[n] === shopType) {
              visited.add(n); queue.push(n);
            }
          }
        }
        clusters.push({ owner, shopType, tiles: cluster, size: cluster.length });
      }
    }

    const report = {};
    gameState.players.forEach(p => { report[p.id] = { total: 0, details: [] }; });

    clusters.forEach(c => {
      const baseAmount = getClusterIncome(c.size, SHOP_TYPES[c.shopType].maxSize);
      const frontageCount = c.tiles.filter(t => isFrontage(t)).length;
      const frontageBonus = frontageCount * 10000;
      const totalAmount = baseAmount + frontageBonus;

      report[c.owner].total += totalAmount;
      if (totalAmount > 0) {
        report[c.owner].details.push({ shopType: c.shopType, size: c.size, baseAmount, frontageBonus, totalAmount });
      }
    });

    const newPlayers = gameState.players.map(p => ({ ...p, money: p.money + report[p.id].total }));
    setGameState({ ...gameState, players: newPlayers, incomeReport: report, phase: 6 });
  };

  const nextRound = () => {
    if (gameState.round === 6) {
      setGameState({ ...gameState, incomeReport: null, gameStage: 'GAMEOVER' });
    } else {
      let deck = [...gameState.availableTilesDeck];
      const rules = DEAL_RULES[gameState.numPlayers][gameState.round + 1];
      const drawn = getRandomElements(deck, rules.dealTiles);
      deck = deck.filter(t => !drawn.includes(t));

      setGameState({ 
        ...gameState, 
        incomeReport: null, 
        round: gameState.round + 1, 
        phase: 1,
        activePlayerTurn: gameState.players[0].id,
        drawnCards: drawn,
        availableTilesDeck: deck
      });
    }
  };

  const resetGame = () => { if (window.confirm("Bạn có chắc muốn đặt lại toàn bộ trò chơi?")) setGameState({...gameState, gameStage: 'SETUP'}); };

  // --- RENDER ---
  if (gameState.gameStage === 'SETUP') {
    return (
      <section className="relative w-full min-h-screen h-screen overflow-hidden bg-[#0c090a] text-white">
        <BoomerangVideoBg src={BG_VIDEO} className="absolute inset-0 w-full h-full opacity-60 scale-105 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c090a] via-transparent to-[#0c090a]/70 z-0 pointer-events-none" />

        <nav className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-6 md:px-12 py-6">
          <div className="flex flex-col items-start gap-0.5">
            <span className="text-2xl md:text-3xl font-bold tracking-widest text-[#f1cd6b] uppercase" style={{ letterSpacing: '0.15em' }}>
              Chinatown
            </span>
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">
              New York 1965 / Board Game Adaptation
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-black/40 backdrop-blur-md rounded-full px-5 py-2 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-[#f1cd6b]" />
            <span className="text-xs tracking-wider text-white/80 font-medium">
              Chinatown vibe coded by <span className="text-[#f1cd6b] font-semibold">Tuan Hung</span>
            </span>
          </div>
        </nav>

        <div className="relative z-10 w-full h-full flex flex-col lg:flex-row items-center justify-between px-6 md:px-16 pt-28 pb-12 gap-8">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl justify-center h-full">
            <h1
              className="font-bold leading-[0.9] text-white text-[2.75rem] sm:text-5xl md:text-6xl lg:text-[5.5rem] uppercase tracking-tighter"
              style={{ letterSpacing: '-0.04em' }}
            >
              Sự trỗi dậy của <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f1cd6b] via-[#f7e0a3] to-white">
                Thương nhân
              </span>
            </h1>
            <p className="mt-6 text-white/70 text-sm sm:text-base md:text-lg leading-relaxed max-w-md">
              Mua đất, xây cửa hàng, và làm chủ các cuộc thương lượng cân não. Tiền tài hay sự sụp đổ đều phụ thuộc vào lời hứa của bạn.
            </p>
          </div>

          <div className="w-full max-w-md bg-[#161213]/85 backdrop-blur-xl rounded-2xl p-6 md:p-8 border border-white/10 shadow-2xl shadow-black/80 flex flex-col justify-center">
            <div className="mb-6">
              <h3 className="text-lg font-semibold tracking-wide text-[#f1cd6b]">Khởi động Phòng Máy</h3>
              <p className="text-xs text-white/50 mt-1">Chọn phương thức thiết lập để tham gia bàn cờ thương mại.</p>
            </div>

            {!gameMode ? (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <button
                  onClick={() => setGameMode('local')}
                  className="group flex items-center justify-between p-4 bg-white/5 hover:bg-[#802329]/30 border border-white/10 hover:border-[#802329]/60 rounded-xl transition-all duration-300 text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-white/5 group-hover:bg-[#802329]/50 text-white group-hover:text-[#f1cd6b] transition-colors">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm tracking-wide">Chơi Local (Hotseat)</h4>
                      <p className="text-xs text-white/50 mt-0.5">Nhiều người chơi chung trên một màn hình máy tính.</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/30 group-hover:text-[#f1cd6b] transition-colors" />
                </button>

                <button
                  onClick={() => setGameMode('online')}
                  className="group flex items-center justify-between p-4 bg-white/5 hover:bg-[#1a3a2a]/30 border border-white/10 hover:border-[#1a3a2a]/60 rounded-xl transition-all duration-300 text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-white/5 group-hover:bg-[#1a3a2a]/50 text-white group-hover:text-[#85AB8B] transition-colors">
                      <Globe className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm tracking-wide">Kết nối Trực tuyến</h4>
                      <p className="text-xs text-white/50 mt-0.5">Tạo hoặc kết nối vào phòng chơi từ xa qua hệ thống Server mạng.</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/30 group-hover:text-[#85AB8B] transition-colors" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-5 animate-fadeIn">
                <button 
                  onClick={() => { setGameMode(null); setGameState({...gameState, numPlayers: null}); }}
                  className="self-start flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Quay lại chọn chế độ
                </button>

                {gameMode === 'local' && (
                  <div className="space-y-4">
                    <label className="text-xs uppercase tracking-widest text-white/60 font-semibold">Chọn số lượng thương nhân:</label>
                    <div className="grid grid-cols-3 gap-3">
                      {[3, 4, 5].map((num) => (
                        <button
                          key={num}
                          onClick={() => setGameState({...gameState, numPlayers: num})}
                          className={`py-3 rounded-xl font-bold border transition-all duration-300 text-sm ${
                            gameState.numPlayers === num
                              ? 'bg-[#802329] border-[#802329] text-white shadow-lg shadow-[#802329]/40 scale-[1.02]'
                              : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
                          }`}
                        >
                          {num} Người
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {gameMode === 'online' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-white/60 font-semibold flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#85AB8B]" /> Danh tính thương nhân:
                      </label>
                      <input
                        type="text"
                        placeholder="Nhập tên của bạn..."
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 focus:border-[#1a3a2a] focus:ring-1 focus:ring-[#1a3a2a] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-white/60 font-semibold flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#85AB8B]" /> Mã số phòng (Room ID):
                      </label>
                      <input
                        type="text"
                        placeholder="Nhập mã phòng ví dụ: 6666661"
                        value={roomCode}
                        onChange={(e) => setRoomCode(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 focus:border-[#1a3a2a] focus:ring-1 focus:ring-[#1a3a2a] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleStartGame}
                  disabled={
                    (gameMode === 'local' && !gameState.numPlayers) ||
                    (gameMode === 'online' && (!playerName || !roomCode))
                  }
                  className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest text-sm transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
                    (gameMode === 'local' && gameState.numPlayers)
                      ? 'bg-[#802329] hover:bg-[#962b32] text-white shadow-[#802329]/30 active:scale-[0.99]'
                      : (gameMode === 'online' && playerName && roomCode)
                      ? 'bg-[#336443] hover:bg-[#3d754f] text-white shadow-[#336443]/30 active:scale-[0.99]'
                      : 'bg-white/5 border border-white/5 text-white/20 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" /> Bắt đầu trò chơi
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="absolute left-6 md:left-12 bottom-6 z-10 hidden sm:flex flex-col gap-1 pointer-events-none">
          <div className="flex items-center gap-1.5 text-white/40">
            <span className="text-[10px] font-semibold uppercase tracking-widest">
              Engine Version 3.4.1 / R3F Powered
            </span>
          </div>
        </div>
      </section>
    );
  }

  if (gameState.gameStage === 'GAMEOVER') {
    const sortedPlayers = [...gameState.players].sort((a, b) => b.money - a.money);
    return (
      <div className="app-container setup-screen">
        <div className="setup-box overlay-panel-2d">
          <h1>KẾT THÚC TRÒ CHƠI</h1>
          <h2>Người chiến thắng: {sortedPlayers[0].name}</h2>
          <div className="leaderboard">
            {sortedPlayers.map((p, idx) => (
              <div key={p.id} className="leaderboard-row">
                <span>#{idx + 1} {p.name}</span>
                <span className="player-money">{formatMoney(p.money)}</span>
              </div>
            ))}
          </div>
          <button className="btn-primary start-btn" onClick={() => setGameState({...gameState, gameStage: 'SETUP'})}>Chơi lại</button>
        </div>
      </div>
    );
  }

  // --- RENDER MAIN GAME ---
  return (
    <div className="app-container app-container-3d">
      <div className="ui-overlay pointer-events-none">
        <header className="header"><h1>Chinatown</h1></header>
        
        <aside className="players-sidebar pointer-events-auto">
          <div className="game-status-panel overlay-panel-2d">
            <div className="status-row">
              <span className="status-label">Vòng:</span>
              <span className="status-value">{gameState.round} / 6</span>
            </div>
            <div className="status-row">
              <span className="status-label">Giai đoạn:</span>
              <span className="status-value">Phase {gameState.phase}</span>
            </div>
            
            {gameState.phase === 1 && (
              <div className="phase-action-box">
                <h4>1. Phát Thẻ Đất</h4>
                <p>Lượt của: <strong>{gameState.players.find(p => p.id === gameState.activePlayerTurn)?.name}</strong></p>
                <button className="btn-primary" onClick={() => document.getElementById('phase1-modal').style.display='flex'}>
                  Chọn bài bỏ (Discard)
                </button>
              </div>
            )}
            {gameState.phase === 3 && (
              <div className="phase-action-box">
                <h4>3. Giao dịch</h4>
                <p>Thực hiện các đề nghị giao dịch tài sản tự do.</p>
                <button className="btn-primary" onClick={() => document.getElementById('trade-modal').style.display='flex'} style={{marginBottom: 10}}>
                  Mở Bảng Giao Dịch
                </button>
                <button className="btn-warning" onClick={() => setGameState({...gameState, phase: 4})}>Kết thúc Giao dịch</button>
              </div>
            )}
            {gameState.phase === 4 && (
              <div className="phase-action-box">
                <h4>4. Xây Cửa Hàng</h4>
                <p>Click cửa hàng trong túi, sau đó click vào đất (3D).</p>
                <button className="btn-primary" onClick={processIncome}>Tính Tiền (Sang Phase 5)</button>
              </div>
            )}
            {gameState.phase === 6 && (
              <div className="phase-action-box">
                <h4>6. Kết Thúc Vòng</h4>
                <p>Đã cộng tiền!</p>
                <button className="btn-primary" onClick={nextRound}>
                  {gameState.round === 6 ? "Kết thúc Game" : "Sang Vòng Tiếp Theo"}
                </button>
              </div>
            )}
          </div>

          <div className="sidebar-actions">
            <button className="btn-warning" onClick={resetGame}>Reset Game</button>
          </div>

          <div className="players-section">
            <div className="players-list">
              {gameState.players.map((player) => (
                <div key={player.id} className="player-card overlay-panel-2d">
                  <div className="player-card-inner">
                    <div className="player-header">
                      <div className="player-avatar" style={{background: player.color}}>
                        P{player.id}
                      </div>
                      <div className="player-info">
                        <span className="player-name">{player.name}</span>
                        <span className="player-money">{formatMoney(player.money)}</span>
                      </div>
                    </div>
                    <div className="player-shops">
                      {player.shops.length > 0 ? (
                        player.shops.map((shop, idx) => {
                          const isSelected = selectedShopToPlace?.playerId === player.id && selectedShopToPlace?.shopIndex === idx;
                          return (
                            <div 
                              key={idx} 
                              className={`shop-badge shop-mini-2d ${isSelected ? 'selected' : ''}`}
                              onClick={() => { 
                                if (gameState.phase === 4) 
                                  setSelectedShopToPlace({ playerId: player.id, shopIndex: idx, shopName: shop }); 
                              }}
                              style={{ cursor: (gameState.phase === 4) ? 'pointer' : 'default' }}
                            >
                              <span className="shop-icon">{SHOP_TYPES[shop].icon}</span>
                              <span className="shop-name">{shop}</span>
                            </div>
                          )
                        })
                      ) : <span className="no-shops">Chưa có cửa hàng</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <section className="board-section-r3f">
        <Canvas camera={{ position: [0, 10, 12], fov: 45 }} shadows>
          <color attach="background" args={['#1a120b']} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
          <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2 - 0.1} maxDistance={25} minDistance={5} />
          <mesh position={[0, -0.2, 0]} receiveShadow><boxGeometry args={[9, 0.2, 16]} /><meshStandardMaterial color="#4e342e" /></mesh>

          {tiles.map(tileNumber => {
            const district = getDistrictForTile(tileNumber);
            const ownerId = gameState.tileOwnership[tileNumber];
            const placedShop = gameState.tileShops[tileNumber];
            const ownerColor = gameState.players.find(p => p.id === ownerId)?.color || '#fff';
            const frontage = isFrontage(tileNumber);

            return (
              <BoardTile 
                key={tileNumber} tileNumber={tileNumber} district={district}
                ownerId={ownerId} ownerColor={ownerColor} placedShop={placedShop} frontage={frontage}
                onClick={handleTileClick}
                isHoveredTarget={gameState.phase === 4 && selectedShopToPlace && ownerId === selectedShopToPlace.playerId}
              />
            );
          })}
        </Canvas>
      </section>

      {/* --- MODALS --- */}
      {gameState.phase === 1 && (
        <div id="phase1-modal" className="modal-overlay pointer-events-auto" style={{ display: gameState.drawnCards.length > 0 ? 'flex' : 'none' }}>
          <div className="modal-content overlay-panel-2d">
            <h2>Lượt phát đất: {gameState.players.find(p => p.id === gameState.activePlayerTurn)?.name}</h2>
            <p style={{color: '#ffeb3b'}}>Hãy chọn loại bỏ <strong>{DEAL_RULES[gameState.numPlayers]?.[gameState.round]?.dealTiles - DEAL_RULES[gameState.numPlayers]?.[gameState.round]?.keepTiles}</strong> thẻ bài.</p>
            <div className="cards-selection-grid">
              {gameState.drawnCards.map(tile => {
                const isDiscarded = selectedToDiscard.includes(tile);
                return (
                  <div key={tile} className={`card-item ${isDiscarded ? 'discarded' : ''}`} style={{ backgroundColor: getDistrictForTile(tile)?.color }} onClick={() => handleToggleDiscardTile(tile)}>
                    <span className="card-number">{tile}</span>
                    {isDiscarded && <div className="discard-x">✖</div>}
                  </div>
                )
              })}
            </div>
            <div className="modal-actions">
              <button className="btn-primary" onClick={confirmPhase1Selection}>Xác nhận & Giữ phần còn lại</button>
            </div>
          </div>
        </div>
      )}

      {/* TRADE MODAL */}
      {gameState.phase === 3 && (
        <div id="trade-modal" className="modal-overlay pointer-events-auto" style={{ display: 'none' }}>
          <div className="modal-content overlay-panel-2d trade-modal-content">
            <h2>Bảng Giao Dịch</h2>
            {gameState.tradeProposal === null ? (
              <div className="trade-drafting">
                <div className="trade-row">
                  <div className="trade-col">
                    <h3>Bên Đề Nghị</h3>
                    <select className="trade-select" value={localTradeDraft.fromPlayer || ''} onChange={e => setLocalTradeDraft({...localTradeDraft, fromPlayer: parseInt(e.target.value)})}>
                      <option value="" disabled>-- Chọn người gửi --</option>
                      {gameState.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    {localTradeDraft.fromPlayer && (
                      <div className="trade-offer-box">
                        <label>Đề nghị Trả Tiền:</label>
                        <input type="number" step="10000" min="0" value={localTradeDraft.offerMoney} onChange={e => setLocalTradeDraft({...localTradeDraft, offerMoney: e.target.value})} className="trade-input" />
                        <label>Đề nghị Trả Thẻ Đất:</label>
                        <div className="trade-items">
                          {tiles.filter(t => gameState.tileOwnership[t] === localTradeDraft.fromPlayer).map(t => (
                            <span key={t} className={`trade-item-badge ${localTradeDraft.offerTiles.includes(t) ? 'selected' : ''}`} onClick={() => toggleTradeItem('offerTiles', t)}>Ô {t}</span>
                          ))}
                        </div>
                        <label>Đề nghị Trả Cửa Hàng:</label>
                        <div className="trade-items">
                          {gameState.players.find(p => p.id === localTradeDraft.fromPlayer)?.shops.map((s, i) => (
                            <span key={i} className={`trade-item-badge ${localTradeDraft.offerShops.includes(s) ? 'selected' : ''}`} onClick={() => toggleTradeItem('offerShops', s)}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="trade-col">
                    <h3>Bên Nhận</h3>
                    <select className="trade-select" value={localTradeDraft.toPlayer || ''} onChange={e => setLocalTradeDraft({...localTradeDraft, toPlayer: parseInt(e.target.value)})}>
                      <option value="" disabled>-- Chọn người nhận --</option>
                      {gameState.players.filter(p => p.id !== localTradeDraft.fromPlayer).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    {localTradeDraft.toPlayer && (
                      <div className="trade-offer-box">
                        <label>Yêu cầu Đưa Tiền:</label>
                        <input type="number" step="10000" min="0" value={localTradeDraft.requestMoney} onChange={e => setLocalTradeDraft({...localTradeDraft, requestMoney: e.target.value})} className="trade-input" />
                        <label>Yêu cầu Đưa Thẻ Đất:</label>
                        <div className="trade-items">
                          {tiles.filter(t => gameState.tileOwnership[t] === localTradeDraft.toPlayer).map(t => (
                            <span key={t} className={`trade-item-badge ${localTradeDraft.requestTiles.includes(t) ? 'selected' : ''}`} onClick={() => toggleTradeItem('requestTiles', t)}>Ô {t}</span>
                          ))}
                        </div>
                        <label>Yêu cầu Đưa Cửa Hàng:</label>
                        <div className="trade-items">
                          {gameState.players.find(p => p.id === localTradeDraft.toPlayer)?.shops.map((s, i) => (
                            <span key={i} className={`trade-item-badge ${localTradeDraft.requestShops.includes(s) ? 'selected' : ''}`} onClick={() => toggleTradeItem('requestShops', s)}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="modal-actions" style={{display:'flex', gap: 10, justifyContent: 'flex-end'}}>
                  <button className="btn-warning" onClick={() => document.getElementById('trade-modal').style.display='none'}>Đóng</button>
                  <button className="btn-primary" onClick={submitTrade}>Đệ Trình Giao Dịch</button>
                </div>
              </div>
            ) : (
              <div className="trade-pending">
                <h3>Xác nhận giao dịch tới {gameState.players.find(p => p.id === gameState.tradeProposal.toPlayer)?.name}</h3>
                <p>{gameState.players.find(p => p.id === gameState.tradeProposal.fromPlayer)?.name} muốn trao đổi!</p>
                <div className="trade-summary">
                  <div><strong>Sẽ đưa:</strong> ${gameState.tradeProposal.offerMoney}, Đất: {gameState.tradeProposal.offerTiles.join(', ')}, Cửa hàng: {gameState.tradeProposal.offerShops.join(', ')}</div>
                  <div><strong>Muốn nhận:</strong> ${gameState.tradeProposal.requestMoney}, Đất: {gameState.tradeProposal.requestTiles.join(', ')}, Cửa hàng: {gameState.tradeProposal.requestShops.join(', ')}</div>
                </div>
                <div className="modal-actions" style={{display:'flex', gap: 10, justifyContent: 'flex-end'}}>
                  <button className="btn-warning" onClick={rejectTrade}>Từ chối</button>
                  <button className="btn-primary" onClick={acceptTrade}>Chấp nhận Trade</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {gameState.phase === 6 && gameState.incomeReport && (
        <div className="modal-overlay pointer-events-auto" style={{ display: 'flex' }}>
          <div className="modal-content overlay-panel-2d">
            <h2>Bảng Tổng Kết Thu Nhập Vòng {gameState.round}</h2>
            <div className="income-report-list">
              {gameState.players.map(p => (
                <div key={p.id} className="report-row">
                  <h4>{p.name}: +{formatMoney(gameState.incomeReport[p.id].total)}</h4>
                  <ul>
                    {gameState.incomeReport[p.id].details.map((d, i) => (
                      <li key={i}>
                        {d.shopType} (Size {d.size}): +{formatMoney(d.baseAmount)}
                        {d.frontageBonus > 0 && <span style={{color: '#ffd54f'}}> (+{formatMoney(d.frontageBonus)} Đất Mặt Tiền)</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn-primary" onClick={() => document.querySelector('.modal-overlay').style.display='none'}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
