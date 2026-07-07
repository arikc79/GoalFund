const hre = require("hardhat");

async function main() {
  const goalAmount = hre.ethers.parseEther("5"); // ціль накопичення: 5 ETH

  const GoalSaver = await hre.ethers.getContractFactory("GoalSaver");
  const goalSaver = await GoalSaver.deploy(goalAmount);
  await goalSaver.waitForDeployment();
  console.log("GoalSaver deployed to:", await goalSaver.getAddress());

  const GoalController = await hre.ethers.getContractFactory("GoalController");
  const goalController = await GoalController.deploy(await goalSaver.getAddress());
  await goalController.waitForDeployment();
  console.log("GoalController deployed to:", await goalController.getAddress());

  const tx = await goalSaver.setController(await goalController.getAddress());
  await tx.wait();
  console.log("GoalController linked to GoalSaver");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
