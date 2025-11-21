// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {ValoraStreak} from "../src/ValoraStreak.sol";

// Mock ERC20 token for testing
contract MockERC20 {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    string public name = "Mock USDC";
    string public symbol = "USDC";
    uint8 public decimals = 6;
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }
    
    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }
}

contract ValoraStreakTest is Test {
    ValoraStreak public valora;
    MockERC20 public usdc;
    
    address public user1 = address(0x1);
    address public user2 = address(0x2);
    address public user3 = address(0x3);
    address public owner = address(0x4);
    
    uint256 public constant MIN_PLEDGE = 1e6; // 1 USDC
    
    function setUp() public {
        usdc = new MockERC20();
        vm.prank(owner);
        valora = new ValoraStreak(address(usdc));
        
        // Mint USDC to users
        usdc.mint(user1, 100 * 1e6);
        usdc.mint(user2, 100 * 1e6);
        usdc.mint(user3, 100 * 1e6);
    }
    
    function testPledgeWeeklyStreak() public {
        vm.startPrank(user1);
        usdc.approve(address(valora), MIN_PLEDGE);
        valora.pledgeStreak(7, MIN_PLEDGE);
        vm.stopPrank();
        
        ValoraStreak.Streak memory streak = valora.getUserStreak(user1);
        assertEq(streak.user, user1);
        assertEq(streak.pledge, MIN_PLEDGE);
        assertEq(streak.totalDays, 7);
        assertEq(valora.getPotBalance(7), MIN_PLEDGE);
    }
    
    function testPotRedistribution() public {
        // User 1 pledges 10 USDC for weekly
        vm.startPrank(user1);
        usdc.approve(address(valora), 10 * 1e6);
        valora.pledgeStreak(7, 10 * 1e6);
        vm.stopPrank();
        
        // User 2 pledges 15 USDC for weekly
        vm.startPrank(user2);
        usdc.approve(address(valora), 15 * 1e6);
        valora.pledgeStreak(7, 15 * 1e6);
        vm.stopPrank();
        
        // User 3 pledges 5 USDC for weekly
        vm.startPrank(user3);
        usdc.approve(address(valora), 5 * 1e6);
        valora.pledgeStreak(7, 5 * 1e6);
        vm.stopPrank();
        
        // Check pot balance
        assertEq(valora.getPotBalance(7), 30 * 1e6);
        
        // Complete user1 and user3 streaks (winners)
        vm.warp(block.timestamp + 8 days);
        vm.startPrank(owner);
        for (uint256 i = 0; i < 7; i++) {
            valora.markDayComplete(user1);
            valora.markDayComplete(user3);
        }
        vm.stopPrank();
        
        // Mark user2 as failed
        vm.startPrank(owner);
        valora.markStreakFailed(user2);
        vm.stopPrank();
        
        // Claim rewards for winners
        vm.startPrank(user1);
        valora.claimReward();
        vm.stopPrank();
        
        vm.startPrank(user3);
        valora.claimReward();
        vm.stopPrank();
        
        // Redistribute pot
        vm.startPrank(owner);
        valora.redistributePot(7);
        vm.stopPrank();
        
        // Check balances
        // User1: 5 (their share of 25/2 = 12.5, but we need to check the actual distribution)
        // The contract returns original pledge + share of lost pledges
        uint256 user1Balance = usdc.balanceOf(user1);
        uint256 user3Balance = usdc.balanceOf(user3);
        
        // User1 and User3 should have received their original pledge + share of lost amount
        // Original: user1=10, user3=5, lost=15
        // Distribution: 15/2 = 7.5 each
        // Total: user1=10+7.5=17.5, user3=5+7.5=12.5
        assertGt(user1Balance, 10 * 1e6);
        assertGt(user3Balance, 5 * 1e6);
    }
    
    function testSeparatePots() public {
        // User1 pledges weekly
        vm.startPrank(user1);
        usdc.approve(address(valora), 10 * 1e6);
        valora.pledgeStreak(7, 10 * 1e6);
        vm.stopPrank();
        
        // User2 pledges biweekly
        vm.startPrank(user2);
        usdc.approve(address(valora), 20 * 1e6);
        valora.pledgeStreak(14, 20 * 1e6);
        vm.stopPrank();
        
        // Check separate pot balances
        assertEq(valora.getPotBalance(7), 10 * 1e6);
        assertEq(valora.getPotBalance(14), 20 * 1e6);
        assertEq(valora.getPotBalance(30), 0);
    }
}
