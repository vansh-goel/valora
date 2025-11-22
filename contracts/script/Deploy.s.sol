// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {ValoraStreak} from "../src/ValoraStreak.sol";

contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        ValoraStreak valora = new ValoraStreak();
        
        console.log("ValoraStreak deployed at:", address(valora));
        console.log("Network: Hedera Testnet");
        
        vm.stopBroadcast();
    }
}

