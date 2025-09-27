import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

async function main(): Promise<void> {
  console.log("Deploying MarketCrash dApp...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider?.getBalance(deployer.address))?.toString() || "0");
  
  // Deploy the main contract
  const MarketCrash = await ethers.getContractFactory("MarketCrash");
  const marketCrash = await MarketCrash.deploy();
  
  await marketCrash.waitForDeployment();
  const contractAddress = await marketCrash.getAddress();
  
  console.log("MarketCrash deployed to:", contractAddress);
  console.log("Deployment completed!");
  
  // This address will be used in the frontend
  console.log("\nNext steps:");
  console.log("1. Update NEXT_PUBLIC_CONTRACT_ADDRESS in frontend .env.local");
  console.log("2. Configure the contract address:", contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error(error);
    process.exit(1);
  });