const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GoalSaver + GoalController", function () {
  let goalSaver, goalController, owner, alice, bob;
  const goalAmount = ethers.parseEther("3");

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();

    const GoalSaver = await ethers.getContractFactory("GoalSaver");
    goalSaver = await GoalSaver.deploy(goalAmount);
    await goalSaver.waitForDeployment();

    const GoalController = await ethers.getContractFactory("GoalController");
    goalController = await GoalController.deploy(await goalSaver.getAddress());
    await goalController.waitForDeployment();

    await goalSaver.setController(await goalController.getAddress());
  });

  it("приймає депозити та накопичує баланс", async function () {
    await goalSaver.connect(alice).deposit({ value: ethers.parseEther("1") });
    await goalSaver.connect(bob).deposit({ value: ethers.parseEther("1") });

    expect(await goalSaver.totalSaved()).to.equal(ethers.parseEther("2"));
    expect(await goalSaver.isGoalReached()).to.equal(false);
  });

  it("не дозволяє зняти кошти, поки ціль не досягнута", async function () {
    await goalSaver.connect(alice).deposit({ value: ethers.parseEther("1") });

    await expect(
      goalController.withdrawFunds(owner.address)
    ).to.be.revertedWith("GoalController: goal not reached yet");
  });

  it("дозволяє зняття коштів власником після досягнення цілі", async function () {
    await goalSaver.connect(alice).deposit({ value: ethers.parseEther("2") });
    await goalSaver.connect(bob).deposit({ value: ethers.parseEther("1") });

    expect(await goalSaver.isGoalReached()).to.equal(true);

    const balanceBefore = await ethers.provider.getBalance(bob.address);
    await goalController.withdrawFunds(bob.address);

    const balanceAfter = await ethers.provider.getBalance(bob.address);
    expect(balanceAfter - balanceBefore).to.equal(goalAmount);
    expect(await goalSaver.getBalance()).to.equal(0);
  });

  it("забороняє повторне зняття коштів", async function () {
    await goalSaver.connect(alice).deposit({ value: ethers.parseEther("3") });
    await goalController.withdrawFunds(owner.address);

    await expect(
      goalController.withdrawFunds(owner.address)
    ).to.be.revertedWith("GoalController: already released");
  });
});
