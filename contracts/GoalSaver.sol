// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title GoalSaver - приймає депозити та відстежує прогрес накопичення коштів
contract GoalSaver {
    address public owner;
    uint256 public goalAmount;
    uint256 public totalSaved;
    address public controller;

    mapping(address => uint256) public contributions;

    event Deposited(address indexed contributor, uint256 amount, uint256 totalSaved);
    event ControllerSet(address indexed controller);
    event Withdrawn(address indexed to, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "GoalSaver: not owner");
        _;
    }

    modifier onlyController() {
        require(msg.sender == controller, "GoalSaver: not controller");
        _;
    }

    constructor(uint256 _goalAmount) {
        require(_goalAmount > 0, "GoalSaver: goal must be > 0");
        owner = msg.sender;
        goalAmount = _goalAmount;
    }

    /// @notice прив'язка контракту-контролера, який має право ініціювати зняття
    function setController(address _controller) external onlyOwner {
        require(_controller != address(0), "GoalSaver: zero address");
        controller = _controller;
        emit ControllerSet(_controller);
    }

    /// @notice депозит коштів у накопичувальний фонд
    function deposit() public payable {
        require(msg.value > 0, "GoalSaver: send ETH to deposit");
        contributions[msg.sender] += msg.value;
        totalSaved += msg.value;
        emit Deposited(msg.sender, msg.value, totalSaved);
    }

    receive() external payable {
        deposit();
    }

    function isGoalReached() public view returns (bool) {
        return totalSaved >= goalAmount;
    }

    function progress() external view returns (uint256 saved, uint256 goal, bool reached) {
        return (totalSaved, goalAmount, isGoalReached());
    }

    /// @notice викликається лише GoalController після перевірки досягнення цілі
    function withdrawTo(address payable to, uint256 amount) external onlyController {
        require(amount <= address(this).balance, "GoalSaver: insufficient balance");
        totalSaved -= amount > totalSaved ? totalSaved : amount;
        emit Withdrawn(to, amount);
        (bool success, ) = to.call{value: amount}("");
        require(success, "GoalSaver: transfer failed");
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
