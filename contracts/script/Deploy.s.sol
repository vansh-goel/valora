// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {ValoraStreak} from "../src/ValoraStreak.sol";

// Base Sepolia USDC address: 0x036CbD53842c5426634e7929541eC2318f3dCF7e
contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address usdcAddress = vm.envAddress("USDC_ADDRESS");
        
        vm.startBroadcast(deployerPrivateKey);
        
        ValoraStreak valora = new ValoraStreak(usdcAddress);
        
        console.log("ValoraStreak deployed at:", address(valora));
        console.log("USDC address:", usdcAddress);
        
        vm.stopBroadcast();
    }
}

