import { ethers } from 'hardhat';

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying with:', deployer.address);
  console.log('Balance:', ethers.formatEther(await ethers.provider.getBalance(deployer.address)));

  const platformWallet = process.env.PLATFORM_WALLET || deployer.address;

  const TontineChain = await ethers.getContractFactory('TontineChain');
  const contract = await TontineChain.deploy(platformWallet);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log('TontineChain deployed to:', address);
  console.log('Platform wallet:', platformWallet);
  console.log('\nAdd to .env:');
  console.log(`CONTRACT_ADDRESS=${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
