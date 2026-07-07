// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IGoalSaver {
    function isGoalReached() external view returns (bool);
    function getBalance() external view returns (uint256);
    function withdrawTo(address payable to, uint256 amount) external;
    function owner() external view returns (address);
}

/// @title GoalController - дозволяє зняття коштів з GoalSaver після досягнення цілі
contract GoalController {
    address public owner;
    IGoalSaver public goalSaver;
    bool public released;

    event Released(address indexed to, uint256 amount);
    event GoalSaverLinked(address indexed goalSaver);

    modifier onlyOwner() {
        require(msg.sender == owner, "GoalController: not owner");
        _;
    }

    constructor(address _goalSaver) {
        owner = msg.sender;
        goalSaver = IGoalSaver(_goalSaver);
        emit GoalSaverLinked(_goalSaver);
    }

    /// @notice зняття всіх коштів з GoalSaver на адресу власника, лише якщо ціль досягнута
    function withdrawFunds(address payable to) external onlyOwner {
        require(!released, "GoalController: already released");
        require(goalSaver.isGoalReached(), "GoalController: goal not reached yet");

        uint256 balance = goalSaver.getBalance();
        require(balance > 0, "GoalController: nothing to withdraw");

        released = true;
        goalSaver.withdrawTo(to, balance);
        emit Released(to, balance);
    }

    function checkStatus() external view returns (bool goalReached, uint256 currentBalance) {
        return (goalSaver.isGoalReached(), goalSaver.getBalance());
    }
}
