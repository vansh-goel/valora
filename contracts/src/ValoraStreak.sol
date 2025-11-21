// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
}

contract ValoraStreak {
    struct Streak {
        address user;
        uint256 pledge;
        uint256 totalDays;
        uint256 daysCompleted;
        uint256 startDate;
        uint256 lastCompletedDate;
        bool claimed;
    }

    IERC20 public usdc;
    address public owner;
    
    mapping(address => Streak) public streaks;
    
    // Separate pots for different streak durations
    mapping(uint256 => uint256) public potBalances; // days -> total balance
    mapping(uint256 => uint256) public potTotalPledged; // days -> total pledged
    mapping(uint256 => address[]) public potWinners; // days -> array of winners
    mapping(uint256 => address[]) public potLosers; // days -> array of losers
    
    uint256 public constant MIN_PLEDGE = 1e6; // 1 USDC (6 decimals)
    uint256 public constant WEEKLY_DAYS = 7;
    uint256 public constant BIWEEKLY_DAYS = 14;
    uint256 public constant MONTHLY_DAYS = 30;
    
    // Default USDC address on Base Sepolia testnet
    address public constant DEFAULT_USDC_BASE_SEPOLIA = 0x036CbD53842c5426634e7929541eC2318f3dCF7e;
    
    event StreakPledged(address indexed user, uint256 duration, uint256 amount);
    event DayCompleted(address indexed user, uint256 day);
    event StreakCompleted(address indexed user, uint256 duration);
    event RewardClaimed(address indexed user, uint256 amount);
    event StreakFailed(address indexed user, uint256 duration, uint256 amount);
    event PotRedistributed(uint256 duration, address[] winners, uint256 totalAmount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor(address _usdc) {
        // If no address provided, use default Base Sepolia USDC address
        address usdcAddress = _usdc == address(0) ? DEFAULT_USDC_BASE_SEPOLIA : _usdc;
        usdc = IERC20(usdcAddress);
        owner = msg.sender;
    }

    function pledgeStreak(uint256 _days, uint256 _amount) external {
        require(
            _days == WEEKLY_DAYS || _days == BIWEEKLY_DAYS || _days == MONTHLY_DAYS,
            "Invalid streak duration"
        );
        require(_amount >= MIN_PLEDGE, "Pledge too low");
        require(streaks[msg.sender].pledge == 0, "Streak already active");
        
        // Transfer USDC from user to contract
        require(
            usdc.transferFrom(msg.sender, address(this), _amount),
            "Transfer failed"
        );
        
        // Update pot balances
        potBalances[_days] += _amount;
        potTotalPledged[_days] += _amount;
        
        streaks[msg.sender] = Streak({
            user: msg.sender,
            pledge: _amount,
            totalDays: _days,
            daysCompleted: 0,
            startDate: block.timestamp,
            lastCompletedDate: 0,
            claimed: false
        });
        
        emit StreakPledged(msg.sender, _days, _amount);
    }

    function markDayComplete(address _user) external {
        Streak storage streak = streaks[_user];
        require(streak.pledge > 0, "No active streak");
        require(!streak.claimed, "Streak already claimed");
        
        uint256 currentDay = (block.timestamp - streak.startDate) / 1 days;
        
        // Can only mark current day or next day (allows for timezone differences)
        require(
            currentDay >= streak.daysCompleted && 
            currentDay <= streak.daysCompleted + 1,
            "Invalid day"
        );
        
        // Check if this is a new day
        if (currentDay > streak.daysCompleted) {
            streak.daysCompleted = currentDay;
            streak.lastCompletedDate = block.timestamp;
            
            emit DayCompleted(_user, currentDay);
            
            // Check if streak is complete
            if (streak.daysCompleted >= streak.totalDays) {
                streak.claimed = true;
                potWinners[streak.totalDays].push(_user);
                emit StreakCompleted(_user, streak.totalDays);
            }
        }
    }

    function claimReward() external {
        Streak storage streak = streaks[msg.sender];
        require(streak.pledge > 0, "No active streak");
        require(streak.daysCompleted >= streak.totalDays, "Streak not complete");
        require(!streak.claimed, "Already claimed");
        
        streak.claimed = true;
        
        // Return original pledge
        uint256 reward = streak.pledge;
        require(usdc.transfer(msg.sender, reward), "Transfer failed");
        
        emit RewardClaimed(msg.sender, reward);
    }

    function markStreakFailed(address _user) external onlyOwner {
        Streak storage streak = streaks[_user];
        require(streak.pledge > 0, "No active streak");
        require(!streak.claimed, "Already claimed");
        
        // Check if streak is actually failed (not completed in time)
        uint256 daysSinceStart = (block.timestamp - streak.startDate) / 1 days;
        require(
            daysSinceStart > streak.totalDays && 
            streak.daysCompleted < streak.totalDays,
            "Streak not failed"
        );
        
        // Mark as failed and add to losers list
        streak.claimed = true;
        potLosers[streak.totalDays].push(_user);
        
        emit StreakFailed(_user, streak.totalDays, streak.pledge);
    }

    function redistributePot(uint256 _days) external onlyOwner {
        require(
            _days == WEEKLY_DAYS || _days == BIWEEKLY_DAYS || _days == MONTHLY_DAYS,
            "Invalid streak duration"
        );
        
        address[] memory winners = potWinners[_days];
        address[] memory losers = potLosers[_days];
        
        require(winners.length > 0, "No winners");
        require(losers.length > 0, "No losers");
        
        // Calculate total lost amount (sum of pledges from losers)
        uint256 totalLost = 0;
        for (uint256 i = 0; i < losers.length; i++) {
            totalLost += streaks[losers[i]].pledge;
        }
        
        // Calculate amount to distribute per winner
        // Formula: (pot_total - sum_of_lost_pledges) / number_of_winners
        // Example: pot=31, lost=25 (10+15), winners=2
        // amount_to_distribute = 31 - 25 = 6
        // each winner gets: 6 / 2 = 3
        // Winners already got their original pledge via claimReward()
        // This gives them the bonus from failed streaks
        uint256 potTotal = potTotalPledged[_days];
        uint256 amountToDistribute = potTotal - totalLost;
        uint256 amountPerWinner = amountToDistribute / winners.length;
        uint256 remainder = amountToDistribute % winners.length;
        
        // Distribute to winners
        for (uint256 i = 0; i < winners.length; i++) {
            uint256 amount = amountPerWinner;
            // Give remainder to first winner
            if (i == 0) {
                amount += remainder;
            }
            
            if (amount > 0) {
                require(usdc.transfer(winners[i], amount), "Transfer failed");
            }
        }
        
        // Update pot balance (reset to 0 after redistribution)
        potBalances[_days] = 0;
        potTotalPledged[_days] = 0;
        
        emit PotRedistributed(_days, winners, amountToDistribute);
    }

    function getUserStreak(address _user) external view returns (Streak memory) {
        return streaks[_user];
    }

    function getPotBalance(uint256 _days) external view returns (uint256) {
        return potBalances[_days];
    }

    function getPotWinners(uint256 _days) external view returns (address[] memory) {
        return potWinners[_days];
    }

    function getPotLosers(uint256 _days) external view returns (address[] memory) {
        return potLosers[_days];
    }
}
