import { expect } from "chai";
import { ethers } from "hardhat";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { MarketCrash } from "../typechain-types";

describe("MarketCrash", function () {
  let marketCrash: MarketCrash;
  let owner: HardhatEthersSigner;
  let player: HardhatEthersSigner;

  beforeEach(async function () {
    [owner, player] = await ethers.getSigners();
    
    const MarketCrashFactory = await ethers.getContractFactory("MarketCrash");
    marketCrash = await MarketCrashFactory.deploy();
    
    // Add a test asset
    await marketCrash.addAsset("BTC", ethers.ZeroAddress); // Using zero address for testing
  });

  it("Should deploy successfully", async function () {
    expect(await marketCrash.getAddress()).to.be.properAddress;
  });

  it("Should start a game with valid bet", async function () {
    const betAmount = ethers.parseEther("0.01");
    
    await expect(marketCrash.connect(player).startGame("BTC", { value: betAmount }))
      .to.emit(marketCrash, "GameStarted");
  });

  it("Should reject bet below minimum", async function () {
    const smallBet = ethers.parseEther("0.0005"); // Below minBet
    
    await expect(marketCrash.connect(player).startGame("BTC", { value: smallBet }))
      .to.be.revertedWith("Bet amount invalid");
  });

  it("Should allow cash out before crash", async function () {
    const betAmount = ethers.parseEther("0.01");
    
    await marketCrash.connect(player).startGame("BTC", { value: betAmount });
    
    // Wait a moment to let multiplier increase
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await expect(marketCrash.connect(player).cashOut(1))
      .to.emit(marketCrash, "CashOut");
  });
});