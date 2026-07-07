const hre = require("hardhat");

async function main() {
  const [funder] = await hre.ethers.getSigners();
  const target = "0x5B38Da6a701c568545dCfcB03FcB875f56beddC4";

  const tx = await funder.sendTransaction({
    to: target,
    value: hre.ethers.parseEther("50"),
  });
  await tx.wait();
  console.log(`Sent 50 ETH to ${target}`);

  const balance = await hre.ethers.provider.getBalance(target);
  console.log(`New balance: ${hre.ethers.formatEther(balance)} ETH`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
