// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MarketCrash is ReentrancyGuard, Ownable {
    // Game states
    enum GameState { IDLE, ACTIVE, COMPLETED }
    
    // Asset structure
    struct Asset {
        string symbol;
        address oracleAddress;
        bool isActive;
    }
    
    // Game round structure
    struct GameRound {
        uint256 roundId;
        address player;
        string asset;
        uint256 betAmount;
        uint256 multiplier;
        uint256 crashPoint;
        GameState state;
        uint256 startTime;
        bool cashedOut;
        uint256 cashOutMultiplier;
    }
    
    // Mapping for active games
    mapping(uint256 => GameRound) public games;
    mapping(string => Asset) public supportedAssets;
    
    // Game parameters
    uint256 public currentRoundId;
    uint256 public houseEdge = 2; // 2% house edge
    uint256 public minBet = 0.001 ether;
    uint256 public maxBet = 1 ether;
    
    // Events
    event GameStarted(
        uint256 indexed roundId,
        address indexed player,
        string asset,
        uint256 betAmount
    );
    
    event CashOut(
        uint256 indexed roundId,
        address indexed player,
        uint256 multiplier,
        uint256 payout
    );
    
    event GameCrashed(
        uint256 indexed roundId,
        address indexed player,
        uint256 crashPoint
    );
    
    constructor() Ownable(msg.sender) {}
    
    // Add supported asset (only owner)
    function addAsset(string memory _symbol, address _oracle) external onlyOwner {
        supportedAssets[_symbol] = Asset(_symbol, _oracle, true);
    }
    
    // Start a new game
    function startGame(string memory _assetSymbol) external payable nonReentrant {
        require(msg.value >= minBet && msg.value <= maxBet, "Bet amount invalid");
        require(supportedAssets[_assetSymbol].isActive, "Asset not supported");
        
        currentRoundId++;
        
        // In a real implementation, this would call oracle and VRF
        uint256 crashPoint = generateCrashPoint(_assetSymbol);
        
        games[currentRoundId] = GameRound({
            roundId: currentRoundId,
            player: msg.sender,
            asset: _assetSymbol,
            betAmount: msg.value,
            multiplier: 100, // Starting multiplier (1.00x)
            crashPoint: crashPoint,
            state: GameState.ACTIVE,
            startTime: block.timestamp,
            cashedOut: false,
            cashOutMultiplier: 0
        });
        
        emit GameStarted(currentRoundId, msg.sender, _assetSymbol, msg.value);
    }
    
    // Cash out function
    function cashOut(uint256 _roundId) external nonReentrant {
        GameRound storage game = games[_roundId];
        require(game.player == msg.sender, "Not your game");
        require(game.state == GameState.ACTIVE, "Game not active");
        require(!game.cashedOut, "Already cashed out");
        
        // Calculate current multiplier based on time
        uint256 currentMultiplier = calculateCurrentMultiplier(_roundId);
        require(currentMultiplier < game.crashPoint, "Game already crashed");
        
        uint256 payout = (game.betAmount * currentMultiplier) / 100;
        
        game.cashedOut = true;
        game.cashOutMultiplier = currentMultiplier;
        game.state = GameState.COMPLETED;
        
        // Transfer winnings
        payable(msg.sender).transfer(payout);
        
        emit CashOut(_roundId, msg.sender, currentMultiplier, payout);
    }
    
    // Placeholder functions for VRF and Oracle integration
    function generateCrashPoint(string memory _assetSymbol) internal view returns (uint256) {
        // This will be replaced with actual VRF + market data logic
        return uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, _assetSymbol))) % 400 + 101;
    }
    
    function calculateCurrentMultiplier(uint256 _roundId) internal view returns (uint256) {
        GameRound storage game = games[_roundId];
        uint256 timeElapsed = block.timestamp - game.startTime;
        
        // Simple linear multiplier growth (1% per second)
        uint256 multiplier = 100 + (timeElapsed * 1);
        
        return multiplier > 1000 ? 1000 : multiplier; // Cap at 10.00x
    }
    
    // Admin functions
    function setBetLimits(uint256 _minBet, uint256 _maxBet) external onlyOwner {
        minBet = _minBet;
        maxBet = _maxBet;
    }
    
    function withdrawFees() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
    
    // Get game info
    function getGameInfo(uint256 _roundId) external view returns (GameRound memory) {
        return games[_roundId];
    }
    
    function getCurrentMultiplier(uint256 _roundId) external view returns (uint256) {
        return calculateCurrentMultiplier(_roundId);
    }
    
    // Get contract balance
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}